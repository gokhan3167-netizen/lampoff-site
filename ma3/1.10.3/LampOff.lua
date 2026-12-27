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
--   telefon → MA3 : <id> TAB <işlem> TAB <argüman>       işlem: hello · ping · cmd · patch · cues · presets · state · types · retype · patchfx · libfind · libid · libimp · kimlik · cuevals · pos · groups · layouts · layout <no> · execs · gdtfput · gdtfimp
--   MA3 → telefon : tek satır JSON  {"id":5,"ok":true,...}  ya da olay  {"ev":"state",...}
-- Komutlar CmdIndirect ile kuyruğa girer (konsolda yazılmış gibi): açılan bir onay penceresi eklentiyi kilitlemez.

local pluginName    = select(1, ...)
local componentName = select(2, ...)
local signalTable   = select(3, ...)
local my_handle     = select(4, ...)

local socket = require("socket")

local VERSION      = "1.10.3"
local DEFAULT_PORT = 9810
local MAX_CLIENTS  = 4
local IDLE_EVICT   = 30            -- sn: yer doluyken bu kadar süredir susan telefonun yeri yeni gelene verilir (uygulama öndeyken ~5 sn'de bir ping atar)
local HELLO_GRACE  = 3             -- sn: yeni bağlanan, hello demesi için bu kadar süre "kimliksiz" sayılmaz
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

-- Kimlik (1.7, Melis 23 Ara: "fixture'lere kimlik versek pluginle"): LampOff'un tip + mod kimliği fixture tipinin Note alanında durur,
--   [LampOff robe|robinmegapointe|m1|39=Mode 1]      (= sonrası MA3'teki mod adı; bir tipte birden çok olabilir, kullanıcının notu korunur)
-- onPC 2.5.1.1'de denendi: tipte Note tutuyor ve show kapanıp açılınca kalıyor; Tags ve modun Note'u sessizce tutmuyor (yazınca geri oku).
local KIM = "%[LampOff ([^%s=%]]+)=([^%]]*)%]"
local function kimKac(s) return (tostring(s):gsub("[%%%[%]%c]", function(c) return string.format("%%%02X", c:byte()) end)) end
local function kimIds(note, mode)
  local ids = arr()
  if not note or not mode then return ids end
  local want = kimKac(mode)
  for id, m in tostring(note):gmatch(KIM) do if m == want then ids[#ids + 1] = id end end
  return ids
end

local function modeOf(fx)
  local ok, m = pcall(function() return fx:Get("ModeDirect") end)
  if ok and isH(m) then return m end
  local v = field(fx, "ModeDirect"); if isH(v) then return v end
  v = field(fx, "Mode"); if isH(v) then return v end
  return nil
end

local function patchRows()
  local rows, seen = arr(), {}
  local function add(fx)
    if not isH(fx) or #rows >= MAX_ROWS then return end
    -- 1.8.2 (25 Ara, gerçek show, onPC 2.5.1.1): Addr() ayrı fixture'larda aynı gelebiliyor ("Fixture 800" ile CID'si 800 olan Fixture 513;
    -- "Fixture 1001" ile "Channel 1001"). Addr ile ayıklanınca Fixture 800 ve yalnız Channel ID'si olan 15 dimmer listeden düşüyordu.
    -- Kimlik FID + CID: hem FID'i hem CID'i olan fixture iki listede de aynı çifti taşır, bir kez gelir.
    local fid, cid = txt(fx, "FID"), txt(fx, "CID")
    local key = (fid or cid) and (tostring(fid) .. "/" .. tostring(cid)) or tostring(fx)
    if not (fid or cid) then pcall(function() key = fx:Addr() end) end
    if seen[key] then return end
    seen[key] = true
    local r = { fid = fid, cid = cid, name = txt(fx, "name"), patch = txt(fx, "Patch") }
    local ft = field(fx, "FixtureType")
    if isH(ft) then r.type = txt(ft, "name"); r.make = txt(ft, "Manufacturer") else r.type = txt(fx, "FixtureType") end
    local md = field(fx, "Mode")
    if isH(md) then r.mode = txt(md, "name") else r.mode = txt(fx, "Mode") end
    r.idtype = txt(fx, "IDType")
    if isH(ft) then
      local note = txt(ft, "Note")
      if note and note:find("[LampOff ", 1, true) then
        local k = kimIds(note, txt(modeOf(fx), "name")); if #k > 0 then r.kim = k end
      end
    end
    if r.fid or r.cid then rows[#rows + 1] = r end
  end
  for _, fx in ipairs(objList("Fixture Thru")) do add(fx) end
  for _, fx in ipairs(objList("Channel Thru")) do add(fx) end
  return rows
end

---------------------------------------------------------------------------------------------------
-- Fixture tipi (1.1, 21 Ara): show'daki tipler ve bir fixture'ın tipini / modunu değiştirme. MASADA HENÜZ DENENMEDİ.
-- Değişiklik patch kopyasında yapılır (ChangeDestination "ShowData"."Patch"), ChangeDestination Root ile kaydedilir
-- (Patch menüsünün "Save and Exit" sorusu açılmaz; gma3-mcp projesinin onPC 2.5.1 gözlemi). Patch değişikliğinin Oops'u yok.
---------------------------------------------------------------------------------------------------
local function typeRows(pt)
  local rows = arr()
  local fts = field(pt or Patch(), "FixtureTypes")
  for i, ft in ipairs(kids(fts)) do
    local modes, note = arr(), txt(ft, "Note")
    for j, m in ipairs(kids(field(ft, "DMXModes"))) do
      modes[#modes + 1] = { i = j, name = txt(m, "name"), ch = num(m, "TotalFootprint") or num(m, "TOTALFOOTPRINT") }   -- onPC 2.5.1: TotalFootprint (DMXFootprint bir tablo)
      local k = kimIds(note, txt(m, "name")); if #k > 0 then modes[#modes].kim = k end
    end
    rows[#rows + 1] = { i = i, no = num(ft, "no"), name = txt(ft, "name"), short = txt(ft, "ShortName"), make = txt(ft, "Manufacturer"), modes = modes }
  end
  return rows
end

local function findFid(pt, fid)
  local hit
  local function walk(h, depth)
    if hit or depth > 6 then return end
    for _, c in ipairs(kids(h)) do
      if txt(c, "FID") == fid then hit = c; return end
      walk(c, depth + 1)
    end
  end
  for _, sg in ipairs(kids(field(pt, "Stages"))) do walk(field(sg, "Fixtures") or sg, 0); if hit then break end end
  return hit
end

-- Patch kopyası oturumu (21 Ara, onPC 2.5.1.1 denemesinden sonra): kopyaya girip çıkmak CmdIndirect ile (eklentiden Cmd() ile
-- ChangeDestination eklentiyi kilitledi: 1.1'in "retype"inden sonra hiçbir isteğe cevap vermedi). CmdIndirect sonraki karelerde işler,
-- bu yüzden hedefe varılana kadar beklenir. Komut satırındaki "Patch Fixture 5 1.51" MA3'te "Illegal object" verir:
-- adres de kopyada Set("Patch", "U.AAA") ile, tip / mod Set("ModeDirect", <DMX mode>) ile değiştirilir; Root'a dönmek kopyayı
-- sorusuz kaydeder (Oops'u yok). Bilgi: gma3-mcp projesinin onPC 2.5.1 gözlemleri (CmdIndirect, ModeDirect, Set Patch).
local function dest()
  local ok, d = pcall(function() return tostring(CmdObj():Get("Destination", Enums.Roles.Display)) end)
  if ok then return d end
  return nil
end
local function copyOpen()
  local ok, o = pcall(function() local sd = ShowData(); return Patch():Addr() == sd.Patch:Addr() and sd.Patch:Count() > 0 end)
  return ok and o == true
end
local function modalOpen()
  if type(GetTopModal) ~= "function" then return false end
  local ok, m = pcall(GetTopModal)
  return ok and m ~= nil and m ~= false
end
local function waitFor(f, sec)
  for _ = 1, math.floor((sec or 5) / 0.05) do
    local ok, v = pcall(f); if ok and v then return true end
    coroutine.yield(0.05)
  end
  local ok, v = pcall(f); return ok and v and true or false
end
local function disp(h, name)
  if not isH(h) then return nil end
  local ok, v = pcall(function() return h:Get(name, Enums.Roles.Display) end)
  if ok and v ~= nil then v = tostring(v):gsub("^%s+", ""):gsub("%s+$", ""); return v end
  return nil
end
local function sameH(a, b)
  if not isH(a) or not isH(b) then return false end
  if a == b then return true end
  local ok, r = pcall(function() return a:Addr() == b:Addr() end)
  return ok and r == true
end
local function dmxText(a)
  local u, n = tostring(a or ""):match("^(%d+)[%./](%d+)$")
  u, n = tonumber(u), tonumber(n)
  if not u or not n or u < 1 or u > 1024 or n < 1 or n > 512 then return nil end
  return string.format("%d.%03d", u, n)
end
local function enterCopy()
  if copyOpen() then return nil, "Patch kopyası zaten açık (masada Patch menüsü açık olabilir): önce masada Patch'i kapat" end
  if dest() ~= "Root" then return nil, "komut satırı Root'ta değil (" .. tostring(dest()) .. "): masada ChangeDestination Root" end
  if modalOpen() then return nil, "masada açık bir pencere / soru var: önce onu kapat" end
  pcall(CmdIndirect, 'ChangeDestination "ShowData"."Patch"')
  if not waitFor(copyOpen, 6) then pcall(CmdIndirect, "ChangeDestination Root"); return nil, "patch kopyası açılmadı" end
  return ShowData().Patch
end
local function leaveCopy()
  pcall(CmdIndirect, "ChangeDestination Root")   -- kopyayı kaydeder
  return waitFor(function() return not copyOpen() and dest() == "Root" end, 8)
end

-- patchfx <fid> <tip|-> <mod|-> <adres|->   (adres U.A; "-" o kısım değişmez)
local function patchFx(arg)
  local fid, ti, mi, addr = tostring(arg or ""):match("^(%S+)%s+(%S+)%s+(%S+)%s+(%S+)")
  if not fid then return nil, "biçim: fid tip mod adres" end
  ti, mi = tonumber(ti), tonumber(mi)
  local want = nil
  if addr ~= "-" then want = dmxText(addr); if not want then return nil, "adres U.A olmalı (" .. addr .. ")" end end
  if not ti and not want then return nil, "değişecek bir şey yok" end
  local live = Patch()
  if not findFid(live, fid) then return nil, "Fixture " .. fid .. " yok" end
  if ti and not kids(field(live, "FixtureTypes"))[ti] then return nil, "tip " .. ti .. " show'da yok" end
  local cp, e0 = enterCopy(); if not cp then return nil, e0 end
  local err
  local okw, ew = pcall(function()
    local fx = findFid(cp, fid)
    if not fx then err = "kopyada Fixture " .. fid .. " bulunamadı"; return end
    local oldMode, oldPatch = modeOf(fx), disp(fx, "Patch") or ""
    if ti then
      local ft = kids(field(cp, "FixtureTypes"))[ti]
      local md = ft and kids(field(ft, "DMXModes"))[mi or 1]
      if not md then err = "kopyada tip / mod bulunamadı"; return end
      pcall(function() fx:Set("ModeDirect", md) end)
      if not sameH(modeOf(fx), md) then err = "mod atanamadı (ModeDirect tutmadı)"; return end
    end
    if want then
      pcall(function() fx:Set("Patch", want) end)
      if disp(fx, "Patch") ~= want then
        local now = disp(fx, "Patch")
        if ti and oldMode then pcall(function() fx:Set("ModeDirect", oldMode) end) end
        pcall(function() fx:Set("Patch", oldPatch) end)
        err = "adres yazılamadı (" .. want .. ", masada şimdi " .. tostring(now) .. ": adres dolu ya da sığmıyor olabilir); tip de geri alındı"
        return
      end
    end
  end)
  local left = leaveCopy()
  if not okw then return nil, tostring(ew) end
  if err then return nil, err end
  if not left then return nil, "kopyadan Root'a dönülemedi: masada ChangeDestination Root yaz" end
  local fx = findFid(Patch(), fid)
  local ft, md = fx and field(fx, "FixtureType"), fx and modeOf(fx)
  local o = { fid = fid, type = isH(ft) and txt(ft, "name") or nil, mode = isH(md) and txt(md, "name") or nil, patch = fx and disp(fx, "Patch") or nil }
  if want and o.patch ~= want then return nil, "kaydettikten sonra adres " .. tostring(o.patch) .. " (beklenen " .. want .. ")" end
  return o
end
-- Bütün adresleri sıfırla (Melis 21 Ara: "masanın patch'ini komple 0'layıp planıma göre baştan patch"). Fixture'lar, tipleri ve
-- programlama kalır; yalnız Patch alanı boşalır. Patch kopyasında yapılır, Root'a dönüşte kaydolur (MA3'te Oops yok).
local function unpatchAll()
  local cp, e0 = enterCopy(); if not cp then return nil, e0 end
  local n, bad, seen = 0, {}, {}
  local okw, ew = pcall(function()
    local function walk(h, depth)
      if depth > 6 then return end
      for _, c in ipairs(kids(h)) do
        -- 1.8.3 (25 Ara, gerçek show'un canlı ağacında ölçüldü): Addr() ayrı fixture'larda aynı gelebiliyor (Fixture 800 ile CID'si 800 olan
        -- Fixture 513); yalnız Addr'e bakınca Fixture 800 atlanıyor, adresi masada kalıyordu. Anahtara FID ve CID de girer.
        local key = tostring(c); pcall(function() key = c:Addr() end)
        key = tostring(key) .. "|" .. tostring(txt(c, "FID")) .. "|" .. tostring(txt(c, "CID"))
        if not seen[key] then
          seen[key] = true
          local p = disp(c, "Patch")
          if (txt(c, "FID") or txt(c, "CID")) and p and p ~= "" and p ~= "-" then
            pcall(function() c:Set("Patch", "") end)
            local now = disp(c, "Patch")
            if now and now ~= "" and now ~= "-" then bad[#bad + 1] = tostring(txt(c, "FID") or txt(c, "CID")) else n = n + 1 end
          end
        end
        walk(c, depth + 1)
      end
    end
    for _, sg in ipairs(kids(field(cp, "Stages"))) do walk(field(sg, "Fixtures") or sg, 0) end
  end)
  local left = leaveCopy()
  if not okw then return nil, tostring(ew) end
  if not left then return nil, "kopyadan Root'a dönülemedi: masada ChangeDestination Root yaz" end
  local rest = 0
  for _, r in ipairs(patchRows()) do if r.patch and r.patch ~= "" and r.patch ~= "-" then rest = rest + 1 end end
  return { cleared = n, failed = bad, left = rest }
end
-- Yeni fixture (Melis 21 Ara: "planda olup masada olmayanları da ekle"): patch kopyasında ilk Stage'in Fixtures'ına yeni nesne,
-- FID, tip/mod (show'daki tip no / mod no) ve adres. Kontrol edilir; tutmazsa yeni nesne silinir. MASADA DENENECEK.
local function addFx(arg)
  local fid, ti, mi, addr = tostring(arg or ""):match("^(%d+)%s+(%d+)%s+(%d+)%s+(%S+)")
  if not fid then return nil, "biçim: fid tip mod adres|-" end
  ti, mi = tonumber(ti), tonumber(mi)
  local want = nil
  if addr ~= "-" then want = dmxText(addr); if not want then return nil, "adres U.A olmalı (" .. addr .. ")" end end
  if findFid(Patch(), fid) then return nil, "Fixture " .. fid .. " zaten var" end
  if not kids(field(Patch(), "FixtureTypes"))[ti] then return nil, "tip " .. ti .. " show'da yok" end
  local cp, e0 = enterCopy(); if not cp then return nil, e0 end
  local err
  local okw, ew = pcall(function()
    local st = kids(field(cp, "Stages"))[1]
    local fxs = st and (field(st, "Fixtures") or st)
    if not isH(fxs) then err = "kopyada Stage / Fixtures bulunamadı"; return end
    local fx
    for _, how in ipairs({ "Acquire", "Append" }) do
      if not isH(fx) then pcall(function() fx = fxs[how](fxs) end) end
    end
    if not isH(fx) then err = "yeni fixture nesnesi yaratılamadı"; return end
    local function undo() pcall(function() fxs:Delete(fxs:Count()) end) end
    pcall(function() fx:Set("FID", tonumber(fid)) end)
    if txt(fx, "FID") ~= fid then undo(); err = "FID " .. fid .. " atanamadı"; return end
    local ft = kids(field(cp, "FixtureTypes"))[ti]
    local md = ft and kids(field(ft, "DMXModes"))[mi or 1]
    if not md then undo(); err = "kopyada tip / mod bulunamadı"; return end
    pcall(function() fx:Set("ModeDirect", md) end)
    if not sameH(modeOf(fx), md) then undo(); err = "mod atanamadı"; return end
    if want then
      pcall(function() fx:Set("Patch", want) end)
      if disp(fx, "Patch") ~= want then undo(); err = "adres yazılamadı (" .. want .. ": dolu ya da sığmıyor olabilir)"; return end
    end
  end)
  local left = leaveCopy()
  if not okw then return nil, tostring(ew) end
  if err then return nil, err end
  if not left then return nil, "kopyadan Root'a dönülemedi: masada ChangeDestination Root yaz" end
  local fx = findFid(Patch(), fid)
  if not fx then return nil, "kaydettikten sonra Fixture " .. fid .. " görünmüyor" end
  return { fid = fid, patch = disp(fx, "Patch") }
end
-- fxad <fid>|<katman>|<ad>[;<fid>|<katman>|<ad>…]: tek patch kopyasında fixture adı ve katmanı (23 Ara, Melis: her tip kendi Layer'ında).
-- Ad boşsa dokunulmaz. Katman yalnız fixture'ın katmanı yoksa yazılır; o adda katman yoksa açılır. Yazılan geri okunur, tutmayan "failed"da.
local function fxAd(arg)
  local want = {}
  for part in tostring(arg or ""):gmatch("[^;]+") do
    local fid, lay, nm = part:match("^%s*(%d+)|([^|]*)|([^|]*)$")
    if not fid then return nil, "biçim: fid|katman|ad" end
    want[#want + 1] = { fid = fid, lay = lay, nm = nm }
  end
  if #want == 0 then return nil, "fixture yok" end
  local cp, e0 = enterCopy(); if not cp then return nil, e0 end
  local made, why = 0, nil
  local okw, ew = pcall(function()
    local ls = field(cp, "Layers")
    if not isH(ls) then for _, c in ipairs(kids(cp)) do if (txt(c, "name") or ""):match("Layers$") then ls = c end end end
    local byName = {}
    for _, l in ipairs(kids(ls)) do local n = txt(l, "name"); if n then byName[n:lower()] = l end end   -- MA3 katman adında büyük / küçük harf ayırmaz: "dimmer" varken "Dimmer" açılırsa adı "Dimmer#2" olur (23 Ara, onPC 2.5.1.1)
    local function layer(n)
      if byName[n:lower()] then return byName[n:lower()] end
      if not isH(ls) then why = "masada katman listesi bulunamadı"; return nil end
      local l
      for _, how in ipairs({ "Acquire", "Append" }) do if not isH(l) then pcall(function() l = ls[how](ls) end) end end
      if not isH(l) then why = "katman açılamadı"; return nil end
      pcall(function() l:Set("Name", n) end)
      if txt(l, "name") ~= n then why = "katmana ad verilemedi (" .. tostring(txt(l, "name")) .. ")" end   -- masa adı değiştirdiyse yine de kullan: boş katman kalmasın
      byName[n:lower()] = l; made = made + 1; return l
    end
    for _, w in ipairs(want) do
      local fx = findFid(cp, w.fid)
      if fx then
        if w.nm ~= "" then pcall(function() fx:Set("Name", w.nm) end) end
        if w.lay ~= "" and not txt(fx, "Layer") then local l = layer(w.lay); if l then pcall(function() fx:Set("Layer", l) end) end end
      end
    end
  end)
  local left = leaveCopy()
  if not okw then return nil, tostring(ew) end
  if not left then return nil, "kopyadan Root'a dönülemedi: masada ChangeDestination Root yaz" end
  local bad, layers = arr(), {}
  for _, w in ipairs(want) do
    local fx = findFid(Patch(), w.fid)
    local l = fx and txt(fx, "Layer")
    if l then layers[l] = (layers[l] or 0) + 1 end
    if not fx or (w.nm ~= "" and txt(fx, "name") ~= w.nm) or (w.lay ~= "" and not l) then bad[#bad + 1] = w.fid end
  end
  return { written = #want - #bad, failed = bad, made = made, layers = layers, why = why }
end
-- kimlik <tip no> <mod no> <kimlik>[;<tip no> <mod no> <kimlik>…]: tek patch kopyasında hepsi. Bir kimlik show'da tek yerde durur:
-- başka tip / modda varsa oradan alınır. Yazılan geri okunur; tutmayan "failed"da döner.
local function kimYaz(arg)
  local want, n = {}, 0
  for part in tostring(arg or ""):gmatch("[^;]+") do
    local ti, mi, id = part:match("^%s*(%d+)%s+(%d+)%s+([^%s=%[%]]+)%s*$")
    if not ti then return nil, "biçim: tip mod kimlik" end
    if not want[id] then n = n + 1 end
    want[id] = { ti = tonumber(ti), mi = tonumber(mi) }
  end
  if n == 0 then return nil, "kimlik yok" end
  local cp, e0 = enterCopy(); if not cp then return nil, e0 end
  local okw, ew = pcall(function()
    for i, ft in ipairs(kids(field(cp, "FixtureTypes"))) do
      local note, modes = txt(ft, "Note") or "", kids(field(ft, "DMXModes"))
      local new = note:gsub("%s*" .. KIM, function(id) if want[id] then return "" end end)
      for id, w in pairs(want) do
        if w.ti == i and modes[w.mi] then new = new .. (new ~= "" and " " or "") .. "[LampOff " .. id .. "=" .. kimKac(txt(modes[w.mi], "name")) .. "]" end
      end
      if new ~= note then pcall(function() ft:Set("Note", new) end) end
    end
  end)
  local left = leaveCopy()
  if not okw then return nil, tostring(ew) end
  if not left then return nil, "kopyadan Root'a dönülemedi: masada ChangeDestination Root yaz" end
  local types, failed = typeRows(Patch()), arr()
  for id, w in pairs(want) do
    local m, hit = types[w.ti] and types[w.ti].modes[w.mi], false
    for _, k in ipairs(m and m.kim or {}) do if k == id then hit = true end end
    if not hit then failed[#failed + 1] = id end
  end
  return { types = types, written = n - #failed, failed = failed }
end
local function retype(arg)
  local fid, ti, mi = tostring(arg or ""):match("^(%S+)%s+(%d+)%s+(%d+)")
  if not fid then return nil, "biçim: fid tip mod" end
  return patchFx(fid .. " " .. ti .. " " .. mi .. " -")
end

-- GDTF'i telefondan al (gdtfput: ad parça toplam base64), kullanıcı fixture kütüphanesine yaz, show'a import et (gdtfimp: ad).
-- Import biçimi gma3-mcp projesinin onPC 2.5.1 gözlemi: kopyanın FixtureTypes'ında  Import <no> /File "<dosya>" /Path "<klasör>". MASADA HENÜZ DENENMEDİ.
local B64 = {}
do local a = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"; for i = 1, 64 do B64[a:byte(i)] = i - 1 end end
local function unb64(str)
  local out, bits, n = {}, 0, 0
  for i = 1, #str do
    local v = B64[str:byte(i)]
    if v then
      bits = bits * 64 + v; n = n + 6
      if n >= 8 then n = n - 8; local b = math.floor(bits / 2 ^ n) % 256; out[#out + 1] = string.char(b); bits = bits % 2 ^ n end
    end
    if #out >= 4096 then out = { table.concat(out) } end
  end
  return table.concat(out)
end
local function userFixDir()
  local ok, d = pcall(function() return GetPath(Enums.PathType.UserFixtures) end)
  if ok and d and d ~= "" then return d end
  ok, d = pcall(GetPath, "fixturetypes")
  if ok and d and d ~= "" then return d end
  return nil
end
local function gdtfPut(arg)
  local name, i, n, data = tostring(arg or ""):match("^(%S+)%s+(%d+)%s+(%d+)%s+(%S*)$")
  if not name or not name:match("^[%w%._@%-]+%.gdtf$") then return nil, "biçim: ad.gdtf parça toplam veri" end
  i, n = tonumber(i), tonumber(n)
  st.up = st.up or {}
  if i == 1 then st.up[name] = {} end
  local u = st.up[name]; if not u then return nil, "ilk parça gelmedi" end
  u[i] = unb64(data)
  if i < n then return { got = i } end
  for k = 1, n do if not u[k] then return nil, "eksik parça " .. k end end
  local dir = userFixDir(); if not dir then return nil, "kullanıcı fixture klasörü bulunamadı" end
  local path = dir .. "/" .. name
  local f, e = io.open(path, "wb"); if not f then return nil, "yazılamadı: " .. tostring(e) end
  f:write(table.concat(u)); f:close(); st.up[name] = nil
  return { path = path }
end
-- Masanın kendi fixture kütüphanesi (Melis 21 Ara: önce masanın kütüphanesi, GDTF yalnız orada yoksa). Kaynaklar ve Import
-- biçimi gma3-mcp projesinin onPC 2.5.1 gözlemi: PathType GrandMA3Library (*.xml), GrandMA2Library (*.pxml), UserFixtures
-- (*.xml, *.gdtf); kopyanın FixtureTypes'ında  Import <no> /File "<dosya>" /Path "<klasör>".
local LIBS = {
  { id = "ma3", pt = "GrandMA3Library", ext = { "xml" } },
  { id = "ma2", pt = "GrandMA2Library", ext = { "pxml" } },
  { id = "user", pt = "UserFixtures", ext = { "xml", "gdtf" } },
}
local function libDir(id)
  for _, src in ipairs(LIBS) do
    if src.id == id then
      local ok, p = pcall(function() return GetPath(Enums.PathType[src.pt]) end)
      if ok and type(p) == "string" and p ~= "" then return p end
      if id == "user" then return userFixDir() end
      return nil
    end
  end
  return nil
end
-- libfind <kelimeler>: her kelime dosya adında geçen kütüphane dosyaları (en çok 60). 1.7.1: ayraçsız da bakılır
-- ("MegaPointe" → "robe@robin mega_pointe.pxml", 23 Ara onPC 2.5.1)
local function libFind(q)
  local words = {}
  for w in (tostring(q or ""):lower():gsub("[_@]", " ")):gmatch("%S+") do words[#words + 1] = w end
  if #words == 0 then return nil, "arama boş" end
  local out, seen, dirs = arr(), {}, arr()
  for _, src in ipairs(LIBS) do
    local dir = libDir(src.id)
    local info = { src = src.id, dir = dir, n = 0 }; dirs[#dirs + 1] = info
    if dir then
      for _, ext in ipairs(src.ext) do
        local ok, list = pcall(DirList, dir, "*." .. ext)
        if not ok then info.err = tostring(list) end
        if ok and type(list) == "table" then
          info.n = info.n + #list
          for _, e in ipairs(list) do
            local n = type(e) == "table" and e.name or e
            if type(n) == "string" and #out < 60 and not seen[src.id .. n] then
              local h, all = n:lower():gsub("[_@]", " "), true
              local hs = h:gsub("[^a-z0-9]", "")
              for _, w in ipairs(words) do
                local ws = w:gsub("[^a-z0-9]", "")
                if not h:find(w, 1, true) and not (#ws > 2 and hs:find(ws, 1, true)) then all = false; break end
              end
              if all then seen[src.id .. n] = true; out[#out + 1] = { src = src.id, file = n } end
            end
          end
        end
      end
    end
  end
  return { files = out, dirs = dirs }
end
-- libid <üretici@model>[;<üretici@model>…] (1.7): arama değil, bakma. Dosya adının üretici@model kısmı harf / rakam olarak birebir aynı olan
-- dosya; önce MA3, sonra kullanıcı, sonra MA2 kütüphanesi. MA2 kütüphanesinde aynı dosyanın sonu boşluklu eşi var ("x .pxml"), kısa ad alınır.
local function libKey(s)
  local mk, md = tostring(s or ""):lower():gsub("%+", "plus"):match("^([^@]*)@([^@]*)")
  if not mk then return nil end
  mk, md = mk:gsub("[^a-z0-9]", ""), md:gsub("[^a-z0-9]", "")
  if md == "" then return nil end
  return mk .. "@" .. md
end
local function libId(arg)
  local want, out, any = {}, {}, false
  for q in tostring(arg or ""):gmatch("[^;]+") do local k = libKey(q); if k then want[k] = want[k] or {}; table.insert(want[k], q); any = true end end
  if not any then return nil, "biçim: üretici@model" end
  for _, id in ipairs({ "ma3", "user", "ma2" }) do
    local dir, src = libDir(id), nil
    for _, x in ipairs(LIBS) do if x.id == id then src = x end end
    for _, ext in ipairs(dir and src.ext or {}) do
      local ok, list = pcall(DirList, dir, "*." .. ext)
      for _, e in ipairs(ok and type(list) == "table" and list or {}) do
        local n = type(e) == "table" and e.name or e
        if type(n) == "string" then
          local base = n:gsub("%.%w+$", "")
          local k = select(2, base:gsub("@", "")) == 1 and libKey(base) or nil
          for _, q in ipairs(k and want[k] or {}) do
            local h = out[q]
            if not h or (h.src == id and #n < #h.file) then out[q] = { src = id, file = n } end
          end
        end
      end
    end
  end
  return { found = out }
end
local function importFile(dir, name)
  if not tostring(name or ""):match("^[^\"/\\%c]+%.%w+$") then return nil, "dosya adı" end   -- 1.7: ad boşluk, &, ' , # içerebilir; tırnak ve klasör ayracı olamaz
  local cp, e0 = enterCopy(); if not cp then return nil, e0 end
  local before = #kids(field(cp, "FixtureTypes"))
  pcall(CmdIndirect, 'ChangeDestination "FixtureTypes"')
  waitFor(function() return dest() == "FixtureTypes" end, 4)
  pcall(CmdIndirect, string.format('Import %d /File "%s" /Path "%s"', before + 1, name, dir))
  local after = before
  waitFor(function() after = #kids(field(cp, "FixtureTypes")); return after > before end, 30)
  leaveCopy()
  if after <= before then return nil, "import olmadı (" .. name .. ")" end
  local live = Patch(); local lt = kids(field(live, "FixtureTypes"))
  return { types = typeRows(live), type = txt(lt[#lt], "name") }
end
-- libimp <kaynak> <dosya>
local function libImport(arg)
  local id, name = tostring(arg or ""):match("^(%S+)%s+(.+)$")   -- uygulama TAB'ı boşluğa çevirir; dosya adında boşluk olabilir
  if not id then return nil, "biçim: kaynak dosya" end
  local dir = libDir(id); if not dir then return nil, id .. " kütüphanesinin klasörü bulunamadı" end
  return importFile(dir, name)
end
local function gdtfImport(name)
  if not tostring(name or ""):match("^[%w%._@%-]+%.gdtf$") then return nil, "dosya adı" end
  local dir = userFixDir(); if not dir then return nil, "kullanıcı fixture klasörü bulunamadı" end
  return importFile(dir, name)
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

-- cuevals <sequence> <cue> (1.5): cue'da KAYITLI değerler, ışık yakmadan, yalnız okuma (GetPresetData; onPC 2.5.1.1'de 21 Ara denendi).
-- rows: [FID (1.9: Fixture ID yoksa "C" + Channel ID), özellik, mutlak %, adım sayısı (1'den çoksa efekt), fiziksel alt, fiziksel üst]. Önceki cue'dan süren (tracking) değerler
-- burada YOKTUR; uygulama cue'ları sırayla okuyup biriktirir. rel: göreli değer sayısı, bad: çözülemeyen kanal sayısı.
local CV_ATTR = { Dimmer = true, Pan = true, Tilt = true, ColorRGB_R = true, ColorRGB_G = true, ColorRGB_B = true,
  ColorAdd_R = true, ColorAdd_G = true, ColorAdd_B = true, ColorSub_C = true, ColorSub_M = true, ColorSub_Y = true, Zoom = true }
-- 1.10: gobo çarkı, prizma, iris, focus, frost. Yüzde burada yalnız o işlevin aralığına göredir, fixture'dan fixture'a değişir; onun yerine kanalın
-- 24 bit DMX değeri (absolute_value) verilir. Yalnız presetvals'ta ve "cuevals … tam"da; öbür cue okumaları eskisi gibi "other" sayar.
local function hamAttr(n)
  return n == "Iris" or n == "Focus" or n:match("^Focus%d+$") or n:match("^Frost%d+$") or n:match("^Gobo%d+$") or n:match("^Gobo%d+Pos$") or n:match("^Gobo%d+PosRotate$")
    or n:match("^Prism%d+$") or n:match("^Prism%d+Pos$") or n:match("^Prism%d+PosRotate$")
end
local function cvRange(k, name)
  local lo, hi
  pcall(function()
    local cf = GetChannelFunction(k, GetAttributeIndex(name))
    lo, hi = num(cf, "PhysicalFrom"), num(cf, "PhysicalTo")
  end)
  if lo and hi and lo > hi then lo, hi = hi, lo end   -- 21 Ara onPC 2.5.1.1: kanal ters (270 → -270) olsa da yüzde hep küçük açıdan büyüğe
  return lo, hi
end
-- GetPresetData tablosu → satırlar (cue part'ı ve preset aynı biçimde). Döner: göreli sayısı, çözülemeyen sayısı
-- kip (1.10.1): 8. alan kanalın preset_store_mode'u, 2 = Global (aynı tip + mod), 3 = Universal (özelliği olan hepsi). MA3 böyle preset'te değeri yalnız bir
-- örnek fixture'da saklar (onPC 2.5.1.1, 27 Ara); uygulama öbür fixture'lara kendisi açar.
local function dataRows(d, rows, other, tam, kip)
  local rel, bad = 0, 0
  for k, v in pairs(type(d) == "table" and d or {}) do
    if type(k) == "number" and type(v) == "table" and type(v[1]) == "table" then
      local name, fid, cid
      pcall(function() name = GetAttributeByUIChannel(k).name end)
      pcall(function()
        local sf = GetSubfixture(GetUIChannel(k).sf_index)
        fid = txt(sf, "FID")
        for _ = 1, 4 do   -- piksel / parça: üst fixture
          if fid and fid ~= "None" then break end
          if not cid then local c = txt(sf, "CID"); if c and tostring(c):match("^%d") then cid = c end end
          sf = sf:Parent(); fid = txt(sf, "FID")
        end
        if not cid and not (fid and tostring(fid):match("^%d")) then local c = txt(sf, "CID"); if c and tostring(c):match("^%d") then cid = c end end
      end)
      -- 1.9.0: Fixture ID'si olmayan ama Channel ID'si olan fixture (gerçek show'da dimmer'lar) "C<numara>" ile gelir
      if not (fid and tostring(fid):match("^%d")) and cid then fid = "C" .. tostring(cid) end
      name = name and tostring(name) or nil
      local once = #rows
      if not name or not fid or not (tostring(fid):match("^%d") or tostring(fid):match("^C%d")) then bad = bad + 1
      elseif tam and hamAttr(name) and type(v[1].absolute_value) == "number" then
        local n = 0
        for i in pairs(v) do if type(i) == "number" then n = n + 1 end end
        rows[#rows + 1] = arr({ tostring(fid), name, tonumber(v[1].absolute) or 0, n, false, false, math.floor(v[1].absolute_value) })
      elseif not CV_ATTR[name] then other[name] = (other[name] or 0) + 1
      else
        local a, n = v[1].absolute, 0
        for i in pairs(v) do if type(i) == "number" then n = n + 1 end end
        if type(a) == "number" then
          local row = arr({ tostring(fid), name, a, n })
          if name == "Pan" or name == "Tilt" then local lo, hi = cvRange(k, name); if lo and hi then row[5], row[6] = lo, hi end end
          rows[#rows + 1] = row
        elseif v[1].relative ~= nil then rel = rel + 1
        else bad = bad + 1 end
      end
      local m = kip and #rows > once and tonumber(v.preset_store_mode)
      if m == 2 or m == 3 then local r = rows[#rows]; for i = 5, 7 do if r[i] == nil then r[i] = false end end; r[8] = m end
    end
  end
  return rel, bad
end
-- "11 21 C1002" → her fixture'da hangi özelliklerin kanalı var (piksel / parça dahil). Uygulama tip başına bir örnek sorar; yalnız okuma.
local function ozellikRows(arg)
  if type(GetUIChannels) ~= "function" then return nil, "bu MA3 sürümü kanal listesini vermiyor (GetUIChannels yok)" end
  local rows, n = arr(), 0
  for id in tostring(arg or ""):gmatch("%S+") do
    local c, no = id:match("^(C?)(%d+)$"); n = n + 1; if n > 100 then break end
    local h = no and objList((c == "C" and "Channel " or "Fixture ") .. no)[1]
    if h then
      local ad, L, say, ar = {}, arr(), 0, {}
      local function bak(o, d)
        say = say + 1; if say > 64 then return end   -- çok pikselli tipte ilk parçalar yeter
        local ok, u = pcall(GetUIChannels, o)
        for _, i in ipairs(ok and type(u) == "table" and u or {}) do
          local ok2, a = pcall(function() return GetAttributeByUIChannel(i).name end); a = ok2 and a and tostring(a)
          if a and not ad[a] and (CV_ATTR[a] or hamAttr(a)) then ad[a] = true; L[#L + 1] = a
            if a == "Pan" or a == "Tilt" or a == "Zoom" then local lo, hi = cvRange(i, a); if lo and hi then ar[a] = arr({ lo, hi }) end end
          end
        end
        if d < 3 then for _, k in ipairs(kids(o)) do bak(k, d + 1) end end
      end
      bak(h, 0); rows[#rows + 1] = { id = id, ad = L, ar = ar }
    end
  end
  return { rows = rows }
end
local function cueVals(arg)
  local sn, cn, tam = tostring(arg or ""):match("^(%d+)%s+([%d%.]+)%s*(%a*)$")
  if not sn then return nil, "biçim: sequence cue" end
  if type(GetPresetData) ~= "function" then return nil, "bu MA3 sürümü cue değerlerini vermiyor (GetPresetData yok)" end
  local seq = seqOf(sn); if not seq then return nil, "sequence bulunamadı" end
  local cue
  for _, c in ipairs(kids(seq)) do local n = cueNo(c); if n and math.abs(n - tonumber(cn)) < 0.0005 then cue = c; break end end
  if not cue then return nil, "cue bulunamadı" end
  local rows, rel, bad, other, dist = arr(), 0, 0, {}, nil
  for _, part in ipairs(kids(cue)) do
    dist = dist or txt(part, "TrackingDistance")   -- cue'da değil part'ta
    local ok, d = pcall(GetPresetData, part, false, false)
    if not ok then return nil, "cue değerleri okunamadı: " .. tostring(d) end
    local a, b = dataRows(d, rows, other, tam == "tam"); rel, bad = rel + a, bad + b
  end
  return { rows = rows, rel = rel, bad = bad, other = other, tracking = txt(seq, "Tracking"), release = txt(cue, "Release"), dist = dist }
end

-- 3D konumlar (1.6, 22 Ara, Gökhan: "masadan çektiğimiz her şeyi plana kaydedebilmeliyiz"). PosX / PosY / PosZ metre; X + = stage left,
-- Y + = upstage, Z + = yukarı (gma3-mcp projesinin onPC 2.5.1 gözlemi). MASADA HENÜZ DENENMEDİ.
-- Grouping fixture'ın içindekinin konumu üstüne göredir: üsttekiler toplanır; üstte dönüş varsa hesaplanmaz, bad = true döner.
local function posRows()
  local rows, seen = arr(), {}
  local function add(fx)
    if not isH(fx) or #rows >= MAX_ROWS then return end
    local fid, cid = txt(fx, "FID"), txt(fx, "CID")
    local key = tostring(fid) .. "/" .. tostring(cid)
    if seen[key] then return end
    seen[key] = true
    local x, y, z = num(fx, "PosX"), num(fx, "PosY"), num(fx, "PosZ")
    if not (x and y and z) then return end
    local bad, h = nil, fx
    for _ = 1, 6 do
      local ok, p = pcall(function() return h:Parent() end)
      if not ok or not isH(p) then break end
      local a, b, c = num(p, "PosX"), num(p, "PosY"), num(p, "PosZ")
      if not (a and b and c) then break end
      for _, r in ipairs({ "RotX", "RotY", "RotZ" }) do if math.abs(num(p, r) or 0) > 0.01 then bad = true end end
      x, y, z, h = x + a, y + b, z + c, p
    end
    rows[#rows + 1] = { fid = fid, cid = cid, x = x, y = y, z = z, bad = bad }
  end
  for _, fx in ipairs(objList("Fixture Thru")) do add(fx) end
  for _, fx in ipairs(objList("Channel Thru")) do add(fx) end
  return rows
end

-- Gruplar: SelectionData tablosundaki sf_index → fixture. Üyesi okunamayan grup bad = okunamayan sayısı ile döner. MASADA HENÜZ DENENMEDİ.
local function groupRows()
  local rows = arr()
  for _, g in ipairs(objList("Group Thru")) do
    local no = num(g, "no")
    if no then
      local ids, seen, bad, sel = arr(), {}, 0, field(g, "SelectionData")
      if type(sel) == "table" then
        local keys = {}
        for k in pairs(sel) do if type(k) == "number" then keys[#keys + 1] = k end end
        table.sort(keys)
        for _, k in ipairs(keys) do
          local v, id = sel[k], nil
          local i = type(v) == "table" and (v.sf_index or v.SF_INDEX) or (type(v) == "number" and v or nil)
          if i then pcall(function()
            local sf = GetSubfixture(i)
            for _ = 1, 5 do
              local f, c = txt(sf, "FID"), txt(sf, "CID")
              if f and f:match("^%d") then id = "F" .. f; break end
              if c and c:match("^%d") then id = "C" .. c; break end
              sf = sf:Parent()
            end
          end) end
          if not id then bad = bad + 1 elseif not seen[id] then seen[id] = true; ids[#ids + 1] = id end
        end
      else bad = 1 end
      rows[#rows + 1] = { no = no, name = txt(g, "name"), ids = ids, bad = bad }
    end
    if #rows >= MAX_ROWS then break end
  end
  return rows
end

-- 1.10 (27 Ara): Layout havuzu ve bir layout'un elemanları. Okuma LampOff Remote'un eklentisinden (8 Ara; gerçek show verisiyle denendi): özellik adları
-- MA3 sürümüne göre değişebildiği için birkaç ad denenir. PosX / PosY işaretsiz 16 bit gelebilir, uygulama çevirir (ma3.js readLayouts).
local function numOf(h, names) for _, n in ipairs(names) do local v = num(h, n); if v then return v end end end
local function txtOf(h, names) for _, n in ipairs(names) do local v = txt(h, n); if v then return v end end end
local function layoutList()
  local rows = arr()
  for _, l in ipairs(objList("Layout Thru")) do
    local no = num(l, "no"); if no then rows[#rows + 1] = { no = no, name = txt(l, "name"), count = #kids(l) } end
  end
  return { rows = rows }
end
local function layoutRows(arg)
  local n = tonumber(arg)
  local l = n and objList("Layout " .. math.floor(n))[1] or nil
  if not l then return nil, "layout bulunamadı" end
  local rows = arr()
  for _, e in ipairs(kids(l)) do
    local r = { x = numOf(e, { "PosX", "PositionX", "X" }), y = numOf(e, { "PosY", "PositionY", "Y" }),
      w = numOf(e, { "PositionW", "Width", "W", "SizeW" }), h = numOf(e, { "PositionH", "Height", "H", "SizeH" }),
      text = txtOf(e, { "CustomText", "CustomTextText", "Text" }), visible = txt(e, "Visible") }
    local o = field(e, "Object")
    if not isH(o) and txt(e, "AssignType") == "Fixture" then   -- 1.10.3: patch'e fixture eklenince Object boşalıyor, numara duruyor (onPC 2.5.1.1, 27 Ara)
      local i = tostring(txt(e, "ID") or ""):match("^%d+$"); o = i and objList("Fixture " .. i)[1] or nil
    end
    if isH(o) then r.objName = txt(o, "name"); r.fid = txt(o, "FID"); r.cid = txt(o, "CID") end
    -- görünüş: özellik adları masanın kendi menü dosyasından (layout_element_editor.uixml); renk yazısı "RRGGBBAA" (1.8 export'u). Appearance elemanda yoksa nesnedeki geçerli
    r.ve, r.vb, r.bs = txt(e, "VisibilityElement"), txt(e, "VisibilityBorder"), num(e, "BorderSize")
    r.bc, r.tc = txt(e, "BorderColor"), txt(e, "CustomTextColor")
    local ap = field(e, "Appearance"); if not isH(ap) and isH(o) then ap = field(o, "Appearance") end
    if isH(ap) then
      local a, b, c, d = field(ap, "BackR"), field(ap, "BackG"), field(ap, "BackB"), field(ap, "BackAlpha")
      if type(a) == "number" and type(b) == "number" and type(c) == "number" then r.ap = a .. "," .. b .. "," .. c .. "," .. (type(d) == "number" and d or 255) end
    end
    rows[#rows + 1] = r
    if #rows >= MAX_ROWS then break end
  end
  return { rows = rows }
end
-- Executor'ler (1.10): yalnız üzerinde Sequence olanlar. Yalnız okuma. MASADA HENÜZ DENENMEDİ.
local function execRows()
  local rows = arr()
  for _, p in ipairs(objList("Page Thru")) do
    local pg = num(p, "no")
    for _, e in ipairs(pg and kids(p) or {}) do
      local no, o, cls = num(e, "no"), field(e, "Object"), nil
      if no and isH(o) then
        pcall(function() cls = o:GetClass() end)
        if cls == nil or cls == "Sequence" then rows[#rows + 1] = { page = pg, no = no, name = txt(o, "name"), seq = num(o, "no") } end
      end
      if #rows >= MAX_ROWS then return { rows = rows } end
    end
  end
  return { rows = rows }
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

-- presetvals <havuz> <no> (1.6): preset'in içindeki değerler, yalnız okuma. Fixture'a bağlı olmayan (Universal) içerik satır vermeyebilir. MASADA HENÜZ DENENMEDİ.
local function presetVals(arg)
  local pool, no = tostring(arg or ""):match("^(%d+)%s+(%d+)$")
  if not pool then return nil, "biçim: havuz preset" end
  if type(GetPresetData) ~= "function" then return nil, "bu MA3 sürümü preset değerlerini vermiyor (GetPresetData yok)" end
  local ph = objList("Preset " .. pool)[1]
  for _, p in ipairs(kids(ph)) do
    if num(p, "no") == tonumber(no) then
      local ok, d = pcall(GetPresetData, p, false, false)
      if not ok then return nil, "preset okunamadı: " .. tostring(d) end
      local rows, other = arr(), {}
      local rel, bad = dataRows(d, rows, other, true, true)
      return { rows = rows, rel = rel, bad = bad, other = other }
    end
  end
  return nil, "preset bulunamadı"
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
  elseif op == "cuevals" then
    local ok, d, e = pcall(cueVals, arg)
    if ok and d then r.ok = true; for k, v in pairs(d) do r[k] = v end else r.ok = false; r.error = ok and e or tostring(d) end
  elseif op == "pos" or op == "groups" then
    local ok, t = pcall(op == "pos" and posRows or groupRows); r.ok = ok; if ok then r.rows = t else r.error = tostring(t) end
  elseif op == "layouts" or op == "layout" or op == "execs" or op == "ozellik" then
    local ok, d, e = pcall(({ layouts = layoutList, layout = layoutRows, execs = execRows, ozellik = ozellikRows })[op], arg)
    if ok and d then r.ok = true; r.rows = d.rows else r.ok = false; r.error = ok and e or tostring(d) end
  elseif op == "presets" then
    local d, e = presetRows(arg); r.ok = d ~= nil; if d then for k, v in pairs(d) do r[k] = v end else r.error = e end
  elseif op == "presetvals" then
    local d, e = presetVals(arg); r.ok = d ~= nil; if d then for k, v in pairs(d) do r[k] = v end else r.error = e end
  elseif op == "state" then r.ok = true; r.state = seqState()
  elseif op == "types" then
    local ok, t = pcall(typeRows); r.ok = ok; if ok then r.types = t else r.error = tostring(t) end
  elseif op == "gdtfput" or op == "gdtfimp" or op == "libfind" or op == "libid" or op == "libimp" or op == "kimlik" then
    local fn = ({ gdtfput = gdtfPut, gdtfimp = gdtfImport, libfind = libFind, libid = libId, libimp = libImport, kimlik = kimYaz })[op]
    local ok, d, e = pcall(fn, arg)
    if ok and d then r.ok = true; for k, v in pairs(d) do r[k] = v end else r.ok = false; r.error = ok and e or tostring(d) end
  elseif op == "addfx" then
    local ok, d, e = pcall(addFx, arg)
    if ok and d then r.ok = true; for k, v in pairs(d) do r[k] = v end else r.ok = false; r.error = ok and e or tostring(d) end
  elseif op == "fxad" then
    local ok, d, e = pcall(fxAd, arg)
    if ok and d then r.ok = true; for k, v in pairs(d) do r[k] = v end else r.ok = false; r.error = ok and e or tostring(d) end
  elseif op == "unpatchall" then
    local ok, d, e = pcall(unpatchAll)
    if ok and d then r.ok = true; for k, v in pairs(d) do r[k] = v end else r.ok = false; r.error = ok and e or tostring(d) end
  elseif op == "retype" or op == "patchfx" then
    local ok, d, e = pcall(op == "retype" and retype or patchFx, arg)
    if ok and d then r.ok = true; for k, v in pairs(d) do r[k] = v end else r.ok = false; r.error = ok and e or tostring(d) end
  else r.ok = false; r.error = "bilinmeyen işlem: " .. op end
  return enc(r)
end

local function closeAt(i)
  local cl = st.clients[i]
  if cl then pcall(function() cl.sock:close() end) end
  table.remove(st.clients, i)
end

-- 1.8.1 (23 Ara, Melis'in PC'si, onPC 2.5.1.1 Windows): RST ile kopan bağlantıda (telefon Wi-Fi'den çıktı, uygulama öldürüldü) luasocket
-- 3.0-rc1 … 3.1.0 süre 0 iken receive'den "closed" DÖNDÜRMEZ, hep "timeout" döndürür (wsocket.c socket_recv ilk WSAECONNRESET'ten sonra
-- beklemeye düşer; düzeltmesi yalnız master'da). 1.8.0'da böyle kopan her telefon 4 yerden birini kalıcı tutuyor, dördü dolunca kimse
-- bağlanamıyordu. İki önlem:
--   1) select'in "okunabilir" dediği ama hiç veri vermeyen soket ölüdür (kapanmış / sıfırlanmış bağlantı okunabilir görünür): saniyede bir
--      bakılır, üst üste 3 kez böyleyse kapatılır.
--   2) select işaret vermese de: yer doluyken yeni gelen için önce hello dememiş bağlantı, yoksa IDLE_EVICT'ten uzun süredir susan telefon
--      çıkarılır. Sessiz ama sağlam telefon (ekranı kapalı) yer dolmadıkça atılmaz; atılırsa uygulama kendiliğinden yeniden bağlanır.
local function readable()
  local socks = {}
  for i, cl in ipairs(st.clients) do socks[i] = cl.sock end
  local ok, r = pcall(socket.select, socks, nil, 0)
  if ok and type(r) == "table" then return r end
  return nil
end

local function victim(now)
  local vi, vt
  for i, cl in ipairs(st.clients) do
    if not cl.auth and now - cl.since > HELLO_GRACE and (not vt or cl.since < vt) then vi, vt = i, cl.since end
  end
  if vi then return vi, "hello demedi" end
  for i, cl in ipairs(st.clients) do
    if now - cl.last > IDLE_EVICT and (not vt or cl.last < vt) then vi, vt = i, cl.last end
  end
  if vi then return vi, string.format("%d sn'dir sessiz", math.floor(now - vt)) end
  return nil
end

-- işlem hata verirse (beklenmeyen nesne, sürüm farkı) sunucu ve öbür telefonlar etkilenmez; isteyen telefona hata döner
local function answer(cl, line)
  local ok, out = pcall(handle, cl, line)
  if ok then return out end
  log("işlem hatası: %s", tostring(out))
  local id = line:match("^([^\t]*)")
  local ok2, out2 = pcall(enc, { id = tonumber(id) or id, ok = false, error = "eklenti hatası: " .. tostring(out) })
  return ok2 and out2 or '{"ok":false,"error":"eklenti hatası"}'
end

local function serve()
  local server, err = socket.bind("*", st.port)
  if not server then log("port %d açılamadı (%s)", st.port, tostring(err)); st.running = false; return end
  server:settimeout(0)
  st.server = server
  log("v%s dinliyor: port %d%s", VERSION, st.port, st.key ~= "" and " (kodlu)" or "")
  if st.key == "" then log("UYARI: kodsuz çalışıyor, ağdaki herkes komut gönderebilir. Önerilen: Plugin \"LampOff\" \"kod=1234\"") end
  local lastState, lastSig, lastProbe, lastFull = 0, "", 0, 0
  while st.running and not st.stop do
    local now = socket.gettime()
    local rd = nil
    if #st.clients > 0 and now - lastProbe >= 1 then lastProbe = now; rd = readable() end
    for i = #st.clients, 1, -1 do
      local cl, closed, got, why = st.clients[i], false, false, nil
      for _ = 1, 32 do
        local line, rerr, partial = cl.sock:receive("*l")
        if line then
          got = true
          local full = cl.buf .. line; cl.buf = ""
          full = full:gsub("\r$", "")
          if full ~= "" then
            if not send(cl, answer(cl, full)) or cl.bad then closed = true; break end
          end
          cl.last = socket.gettime()   -- işlem bittikten sonraki saat: uzun süren işlemin sahibi "sessiz" görünmesin
        else
          if partial and partial ~= "" then cl.buf = cl.buf .. partial; got = true end
          if #cl.buf > 65536 then closed = true end
          if rerr and rerr ~= "timeout" then closed = true end   -- "closed" ve başka her hata: bağlantı bitti
          break
        end
      end
      if not closed and rd then
        if rd[cl.sock] and not got then
          cl.dead = (cl.dead or 0) + 1
          if cl.dead >= 3 then closed = true; why = "bağlantı kopmuş" end
        else cl.dead = 0 end
      end
      if closed then log("telefon ayrıldı: %s%s", cl.peer, why and " (" .. why .. ")" or ""); closeAt(i) end
    end
    -- Yeni bağlantı, bekleyen mesajlar okunduktan SONRA alınır: o arada kapanmış bağlantının yeri aynı turda boşalmış olur. Tur uzun sürdüyse
    -- (patch kopyası, cue değerleri: bir telefonun işlemi saniyelerce sürer, öbürlerinin ping'i okunamaz) yeni bağlantı bir sonraki tura
    -- kalır; yoksa ping'i sırada bekleyen sağlam telefon "sessiz" sayılıp çıkarılırdı.
    local t1 = socket.gettime()
    local c = nil
    if t1 - now < 1 then c = server:accept() end
    now = t1
    if c then
      if #st.clients >= MAX_CLIENTS then
        local v, why = victim(now)
        if v then log("yer dolu: %s çıkarıldı (%s)", st.clients[v].peer, why); closeAt(v) end
      end
      if #st.clients >= MAX_CLIENTS then
        -- uygulama nedeni göstersin diye (1.8.1): {"ev":"dolu"}; eski uygulama bilmediği olayı yok sayar
        pcall(function() c:settimeout(0); c:send(enc({ ev = "dolu", n = MAX_CLIENTS }) .. "\n") end)
        pcall(function() c:close() end)
        if now - lastFull > 30 then lastFull = now; log("yer yok: %d telefon bağlı ve hepsi canlı, yeni bağlantı reddedildi", #st.clients) end
      else
        c:settimeout(0)
        pcall(function() c:setoption("tcp-nodelay", true) end)
        local peer = "?"; pcall(function() peer = tostring((c:getpeername())) end)
        st.clients[#st.clients + 1] = { sock = c, buf = "", peer = peer, since = now, last = now }
        log("telefon bağlandı: %s", peer)
      end
    end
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
    local who, now = {}, socket.gettime()
    for i, cl in ipairs(st.clients) do who[i] = string.format("%s %d sn", tostring(cl.peer), math.floor(now - (cl.last or now))) end   -- sn: son mesajından beri
    log("%s · port %d · %d telefon%s%s", st.running and "çalışıyor" or "durmuş", st.port, #st.clients, st.key ~= "" and " · kodlu" or "", #who > 0 and " (" .. table.concat(who, ", ") .. ")" or "")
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
  if not ok then
    -- 1.8.1: hatayla çıkınca telefonlar ve port açık kalmasın (telefon bağlı sanıyor, yeniden başlatınca "port açılamadı" oluyordu)
    log("hata: %s", tostring(e))
    for i = #st.clients, 1, -1 do closeAt(i) end
    if st.server then pcall(function() st.server:close() end) end
    st.server = nil; st.running = false; st.stop = false
  end
end

local function Cleanup()
  if st.ignoreCleanup then st.ignoreCleanup = false; return end
  st.stop = true
  for i = #st.clients, 1, -1 do closeAt(i) end
  if st.server then pcall(function() st.server:close() end) end
  st.server = nil; st.running = false
end

return Main, Cleanup
