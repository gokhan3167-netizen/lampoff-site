CREATE TABLE IF NOT EXISTS onay (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kayit_no TEXT NOT NULL UNIQUE,
  eposta_ozet TEXT NOT NULL UNIQUE,
  eposta TEXT,
  dil TEXT NOT NULL,
  tur TEXT NOT NULL CHECK (tur IN ('kayit','test')),
  durum TEXT NOT NULL,
  deneme INTEGER NOT NULL DEFAULT 0,
  olusturma INTEGER NOT NULL,
  sonraki INTEGER,
  gonderim INTEGER,
  mesaj_no TEXT,
  hata TEXT
);
CREATE INDEX IF NOT EXISTS onay_bekleyen ON onay (durum, sonraki);
CREATE INDEX IF NOT EXISTS onay_mesaj ON onay (mesaj_no);
