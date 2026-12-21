-- LampOff köprüsü — grandMA3 (onPC / konsol) ↔ LampOff Pro (telefon)
--
-- grandMA3'te Telnet yok; OSC "/cmd" yalnız komut gönderir, cevap / liste vermez. Bu eklenti MA3'ün içinde
-- çalışır, ağda bir TCP kapısı açar (varsayılan 9810) ve telefona şunları verir:
--   komut (kullanıcının komut satırına yazması gibi), fixture listesi (FID / CID / tip / mod / patch),
--   cue listesi, preset havuzları, seçili sequence'in o anki cue'su (değişince kendiliğinden gönderilir).
--
-- Kurulum (bir kez): LampOff.xml + LampOff.lua dosyalarını MA3'ün kütüphanesine koy
--   Windows onPC : C:\ProgramData\MALightingTechnology\gma3_library\datapools\plugins\
--   macOS onPC   : /Users/Shared/MALightingTechnology/gma3_library/datapools/plugins/
--   Konsol       : USB belleğin kökünde grandMA3/gma3_library/datapools/plugins/
-- MA3 komut satırında (Admin ya da Setup kullanıcısıyla; 1 yerine boş bir Plugin numarası):
--   Import Plugin Library "LampOff.xml" At Plugin 1
--   Plugin "LampOff"                 → başlat (port 9810)
--   Plugin "LampOff" "9811"          → başka port
--   Plugin "LampOff" "kod=1234"      → telefondan bağlanırken bu kod istenir (önerilir)
--   Plugin "LampOff" "stop"          → durdur
--   Plugin "LampOff" "status"        → durum
-- Show kaydedilince eklenti show'da kalır; show her açıldığında Plugin "LampOff" ile yeniden başlatılır.
--
-- Protokol (TCP, satır satır, UTF-8):
--   telefon → MA3 : <id> TAB <işlem> TAB <argüman>       işlem: hello · ping · cmd · patch · cues · presets · state
--   MA3 → telefon : tek satır JSON  {"id":5,"ok":true,...}  ya da olay  {"ev":"state",...}
-- Komutlar CmdIndirect ile kuyruğa girer (konsolda yazılmış gibi): açılan bir onay penceresi eklentiyi kilitlemez.

local pluginName    = select(1, ...)
local componentName = select(2, ...)
local signalTable   = select(3, ...)
local my_handle     = select(4, ...)

local socket = require("socket")

local VERSION      = "1.0.0"
local DEFAULT_PORT = 9810
local MAX_CLIENTS  = 4
local STATE_EVERY  = 0.25          -- sn: seçili sequence / cue değişti mi
local MAX_ROWS     = 5000

_G.__lampoff = _G.__lampoff or { running = false, port = DEFAULT_PORT, key = "", clients = {} }
local st = _G.__lampoff

local function log(fmt, ...)
  local ok, msg = pcall(string.format, fmt, ...)
  if not ok then msg = tostring(fmt) end
  pcall(Printf, "LampOff: " .. msg)
end

---------------------------------------------------------------------------------------------------
-- JSON (yalnız yazma; MA3 sürümüne bağımlı kalmamak için kendi küçük kodlayıcımız)
---------------------------------------------------------------------------------------------------
local ESC = { ['"'] = '\\"', ['\\'] = '\\\\', ['\b'] = '\\b', ['\f'] = '\\f', ['\n'] = '\\n', ['\r'] = '\\r', ['\t'] = '\\t' }
local function jstr(s)
  return '"' .. tostring(s):gsub('[%c"\\]', function(c) return ESC[c] or string.format('\\u%04x', c:byte()) end) .. '"'
end
local function jnum(n)
  if n ~= n or n == math.huge or n == -math.huge then return "null" end
  if n == math.floor(n) and math.abs(n) < 1e15 then return string.format("%d", n) end
  local s = string.format("%.4f", n):gsub("0+$", ""):gsub("%.$", "")
  return s
end
local ARRAY = {}
local function enc(v)
  local t = type(v)
  if v == nil then return "null" end
  if t == "boolean" then return v and "true" or "false" end
  if t == "number" then return jnum(v) end
  if t == "string" then return jstr(v) end
  if t == "table" then
    if v[1] ~= nil or getmetatable(v) == ARRAY then
      local o = {}
      for i = 1, #v do o[i] = enc(v[i]) end
      return "[" .. table.concat(o, ",") .. "]"
    end
    local o = {}
    for k, x in pairs(v) do if x ~= nil then o[#o + 1] = jstr(k) .. ":" .. enc(x) end end
    return "{" .. table.concat(o, ",") .. "}"
  end
  return jstr(tostring(v))
end
local function arr(t) return setmetatable(t or {}, ARRAY) end

---------------------------------------------------------------------------------------------------
-- MA3 nesnelerinden güvenli okuma (sürümden sürüme özellik adı değişebilir: hata vermez, nil döner)
---------------------------------------------------------------------------------------------------
local function isH(v) return type(v) == "userdata" or type(v) == "lightuserdata" end
local function field(h, name)
  if not isH(h) then return nil end
  local ok, v = pcall(function() return h[name] end)
  if ok and v ~= nil and type(v) ~= "function" then return v end
  local role = (Enums and Enums.Roles and Enums.Roles.Display) or nil
  if role then ok, v = pcall(h.Get, h, name, role) else ok, v = pcall(h.Get, h, name) end
  if ok and type(v) ~= "function" then return v end
  return nil
end
local function txt(h, name)
  local v = field(h, name)
  if v == nil then return nil end
  if isH(v) then v = field(v, "name") end
  if v == nil then return nil end
  v = tostring(v):gsub("^%s+", ""):gsub("%s+$", "")
  if v == "" then return nil end
  return v
end
local function num(h, name)
  local v = field(h, name)
  if type(v) == "number" then return v end
  if v == nil then return nil end
  return tonumber((tostring(v):match("^%s*([-+]?%d*%.?%d+)")))
end
local function kids(h)
  if not isH(h) then return {} end
  local ok, k = pcall(function() return h:Children() end)
  if ok and type(k) == "table" then return k end
  return {}
end
local function objList(ref)
  local ok, l = pcall(ObjectList, ref)
  if ok and type(l) == "table" then return l end
  return {}
end
local function cueNo(c)
  local n = num(c, "no")
  if not n then return nil end
  return n / 1000   -- Cue.no = numara × 1000 (cue 7 → 7000, cue 2.5 → 2500; onPC 2.5.1'de doğrulanmış)
end
local function secs(t)
  if t == nil then return nil end
  local n = tonumber((tostring(t):match("([-+]?%d*%.?%d+)")))
  return n
end

---------------------------------------------------------------------------------------------------
-- İşlemler
---------------------------------------------------------------------------------------------------
local function showInfo()
  local o = { version = VERSION }
  pcall(function() o.ma = tostring(Version()) end)
  pcall(function() o.show = tostring(Root().MANetSocket:Get("ShowFile")) end)
  pcall(function() o.user = tostring(CurrentUser().name) end)
  return o
end

local function patchRows()
  local rows, seen = arr(), {}
  local function add(fx)
    if not isH(fx) or #rows >= MAX_ROWS then return end
    local key = tostring(fx)
    pcall(function() key = fx:Addr() end)
    if seen[key] then return end
    seen[key] = true
    local r = { fid = txt(fx, "FID"), cid = txt(fx, "CID"), name = txt(fx, "name"), patch = txt(fx, "Patch") }
    local ft = field(fx, "FixtureType")
    if isH(ft) then r.type = txt(ft, "name"); r.make = txt(ft, "Manufacturer") else r.type = txt(fx, "FixtureType") end
    local md = field(fx, "Mode")
    if isH(md) then r.mode = txt(md, "name") else r.mode = txt(fx, "Mode") end
    r.idtype = txt(fx, "IDType")
    if r.fid or r.cid then rows[#rows + 1] = r end
  end
  for _, fx in ipairs(objList("Fixture Thru")) do add(fx) end
  for _, fx in ipairs(objList("Channel Thru")) do add(fx) end
  return rows
end

local function seqOf(arg)
  local n = tonumber(arg)
  if n then return objList("Sequence " .. math.floor(n))[1] end
  local ok, s = pcall(SelectedSequence)
  if ok and isH(s) then return s end
  return nil
end

local function cueRows(arg)
  local seq = seqOf(arg)
  if not seq then return nil, "sequence bulunamadı" end
  local rows = arr()
  for _, c in ipairs(kids(seq)) do
    local no = cueNo(c)
    local nm = txt(c, "name")
    if no and no > 0 and nm ~= "OffCue" and nm ~= "CueZero" then
      local part = kids(c)[1]
      local fade = secs(txt(part, "CueInFade") or txt(part, "CueFade"))
      rows[#rows + 1] = { cue = no, name = nm, fade = fade }
      if #rows >= MAX_ROWS then break end
    end
  end
  return { seq = num(seq, "no"), seqName = txt(seq, "name"), cues = rows }
end

local function presetRows(arg)
  local pool = tonumber(arg)
  if not pool then return nil, "preset havuzu numarası yok" end
  local ph = objList("Preset " .. math.floor(pool))[1]
  local rows = arr()
  for _, p in ipairs(kids(ph)) do
    local no = num(p, "no")
    if no then rows[#rows + 1] = { no = no, name = txt(p, "name") } end
    if #rows >= MAX_ROWS then break end
  end
  return { pool = pool, presets = rows }
end

local function seqState()
  local o = {}
  local seq = seqOf(nil)
  if not seq then return o end
  o.seq = num(seq, "no"); o.seqName = txt(seq, "name")
  local ok, c = pcall(function() return seq.CurrentCue end)
  if ok and isH(c) then o.cue = cueNo(c); o.cueName = txt(c, "name") end
  pcall(function() o.active = seq:HasActivePlayback() and true or false end)
  return o
end

---------------------------------------------------------------------------------------------------
-- Sunucu
---------------------------------------------------------------------------------------------------
local function send(cl, line)
  local data, i, tries = line .. "\n", 1, 0
  while i <= #data do
    local sent, err, last = cl.sock:send(data, i)
    if sent then i = sent + 1
    elseif err == "timeout" then
      i = (last or (i - 1)) + 1; tries = tries + 1
      if tries > 400 then return false end
      coroutine.yield()
    else return false end
  end
  return true
end

local function handle(cl, line)
  local id, op, arg = line:match("^([^\t]*)\t([^\t]*)\t?(.*)$")
  if not op then return enc({ ok = false, error = "biçim" }) end
  local r = { id = tonumber(id) or id }
  if op ~= "hello" and st.key ~= "" and not cl.auth then
    r.ok = false; r.error = "kod"; return enc(r)
  end
  if op == "hello" then
    if st.key ~= "" and arg ~= st.key then r.ok = false; r.error = "kod"; cl.bad = true; return enc(r) end
    cl.auth = true
    r.ok = true; r.info = showInfo(); r.state = seqState()
  elseif op == "ping" then r.ok = true
  elseif op == "cmd" then
    arg = (string.gsub(arg or "", "%c", " "))   -- 18 Ara: kontrol / satır karakterleri komuta girmesin
    local ok, e = pcall(CmdIndirect, arg)
    if not ok then ok, e = pcall(Cmd, arg) end
    r.ok = ok; if not ok then r.error = tostring(e) end
  elseif op == "patch" then r.ok = true; r.rows = patchRows()
  elseif op == "cues" then
    local d, e = cueRows(arg); r.ok = d ~= nil; if d then for k, v in pairs(d) do r[k] = v end else r.error = e end
  elseif op == "presets" then
    local d, e = presetRows(arg); r.ok = d ~= nil; if d then for k, v in pairs(d) do r[k] = v end else r.error = e end
  elseif op == "state" then r.ok = true; r.state = seqState()
  else r.ok = false; r.error = "bilinmeyen işlem: " .. op end
  return enc(r)
end

local function closeAt(i)
  local cl = st.clients[i]
  if cl then pcall(function() cl.sock:close() end) end
  table.remove(st.clients, i)
end

local function serve()
  local server, err = socket.bind("*", st.port)
  if not server then log("port %d açılamadı (%s)", st.port, tostring(err)); st.running = false; return end
  server:settimeout(0)
  st.server = server
  log("v%s dinliyor: port %d%s", VERSION, st.port, st.key ~= "" and " (kodlu)" or "")
  if st.key == "" then log("UYARI: kodsuz çalışıyor, ağdaki herkes komut gönderebilir. Önerilen: Plugin \"LampOff\" \"kod=1234\"") end
  local lastState, lastSig = 0, ""
  while st.running and not st.stop do
    local c = server:accept()
    if c then
      if #st.clients >= MAX_CLIENTS then pcall(function() c:close() end)
      else
        c:settimeout(0)
        pcall(function() c:setoption("tcp-nodelay", true) end)
        local peer = "?"; pcall(function() peer = tostring((c:getpeername())) end)
        st.clients[#st.clients + 1] = { sock = c, buf = "", peer = peer }
        log("telefon bağlandı: %s", peer)
      end
    end
    for i = #st.clients, 1, -1 do
      local cl, closed = st.clients[i], false
      for _ = 1, 32 do
        local line, rerr, partial = cl.sock:receive("*l")
        if line then
          local full = cl.buf .. line; cl.buf = ""
          full = full:gsub("\r$", "")
          if full ~= "" then
            if not send(cl, handle(cl, full)) or cl.bad then closed = true; break end
          end
        else
          if partial and partial ~= "" then cl.buf = cl.buf .. partial end
          if #cl.buf > 65536 then closed = true end
          if rerr == "closed" then closed = true end
          break
        end
      end
      if closed then log("telefon ayrıldı: %s", cl.peer); closeAt(i) end
    end
    local now = socket.gettime()
    if #st.clients > 0 and now - lastState >= STATE_EVERY then
      lastState = now
      local s = seqState()
      local sig = tostring(s.seq) .. "|" .. tostring(s.cue) .. "|" .. tostring(s.cueName) .. "|" .. tostring(s.active)
      if sig ~= lastSig then
        lastSig = sig
        local line = enc({ ev = "state", state = s })
        for i = #st.clients, 1, -1 do
          local cl = st.clients[i]
          if (st.key == "" or cl.auth) and not send(cl, line) then closeAt(i) end
        end
      end
    end
    coroutine.yield()
  end
  for i = #st.clients, 1, -1 do closeAt(i) end
  pcall(function() server:close() end)
  st.server = nil; st.running = false; st.stop = false
  log("durdu")
end

local function Main(display_handle, argument)
  local a = tostring(argument or ""):gsub("^%s+", ""):gsub("%s+$", "")
  if a == "stop" then
    if st.running then st.stop = true; log("durduruluyor") else log("zaten çalışmıyor") end
    st.ignoreCleanup = st.running; return
  end
  if a == "status" then
    log("%s · port %d · %d telefon%s", st.running and "çalışıyor" or "durmuş", st.port, #st.clients, st.key ~= "" and " · kodlu" or "")
    st.ignoreCleanup = st.running; return
  end
  if st.running then log("zaten çalışıyor (port %d). Yeniden başlatmak için önce: Plugin \"LampOff\" \"stop\"", st.port); st.ignoreCleanup = true; return end
  st.port, st.key = DEFAULT_PORT, ""
  for tok in a:gmatch("%S+") do
    local k = tok:match("^kod=(.*)$") or tok:match("^key=(.*)$")
    if k then st.key = k elseif tonumber(tok) then st.port = math.floor(tonumber(tok)) end
  end
  st.running, st.stop, st.clients = true, false, {}
  local ok, e = xpcall(serve, debug and debug.traceback or tostring)
  if not ok then log("hata: %s", tostring(e)); st.running = false end
end

local function Cleanup()
  if st.ignoreCleanup then st.ignoreCleanup = false; return end
  st.stop = true
  for i = #st.clients, 1, -1 do closeAt(i) end
  if st.server then pcall(function() st.server:close() end) end
  st.server = nil; st.running = false
end

return Main, Cleanup
