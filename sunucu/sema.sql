CREATE TABLE IF NOT EXISTS oyuncular (id TEXT PRIMARY KEY, ad TEXT NOT NULL, anahtar TEXT NOT NULL, olusma INTEGER, guc INTEGER DEFAULT 0, zafer INTEGER DEFAULT 0, sv INTEGER DEFAULT 1);
CREATE INDEX IF NOT EXISTS oy_guc ON oyuncular(guc);
CREATE TABLE IF NOT EXISTS dunyalar (sunucu TEXT PRIMARY KEY, veri TEXT NOT NULL, surum INTEGER NOT NULL DEFAULT 1);
-- on yeni dünya: dünyaların kendisi Durable Object içindedir, burada yalnız liste ve sıralama durur
CREATE TABLE IF NOT EXISTS dunya_ozet (sunucu TEXT PRIMARY KEY, veri TEXT NOT NULL, guncel INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS zaferler (oyuncu TEXT PRIMARY KEY, ad TEXT NOT NULL, zafer INTEGER NOT NULL DEFAULT 0, fetih INTEGER NOT NULL DEFAULT 0, guncel INTEGER NOT NULL);
