CREATE TABLE IF NOT EXISTS oyuncular (id TEXT PRIMARY KEY, ad TEXT NOT NULL, anahtar TEXT NOT NULL, olusma INTEGER, guc INTEGER DEFAULT 0, zafer INTEGER DEFAULT 0, sv INTEGER DEFAULT 1);
CREATE INDEX IF NOT EXISTS oy_guc ON oyuncular(guc);
CREATE TABLE IF NOT EXISTS dunyalar (sunucu TEXT PRIMARY KEY, veri TEXT NOT NULL, surum INTEGER NOT NULL DEFAULT 1);
-- on yeni dünya: dünyaların kendisi Durable Object içindedir, burada yalnız liste ve sıralama durur
CREATE TABLE IF NOT EXISTS dunya_ozet (sunucu TEXT PRIMARY KEY, veri TEXT NOT NULL, guncel INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS zaferler (oyuncu TEXT PRIMARY KEY, ad TEXT NOT NULL, zafer INTEGER NOT NULL DEFAULT 0, fetih INTEGER NOT NULL DEFAULT 0, guncel INTEGER NOT NULL);

-- 1.8.1: apply before worker deployment. No existing records are modified.
CREATE TABLE IF NOT EXISTS siliniyor (oyuncu TEXT PRIMARY KEY);
CREATE TABLE IF NOT EXISTS gizlenen (sahip TEXT NOT NULL, hedef TEXT NOT NULL, PRIMARY KEY(sahip, hedef));
CREATE TABLE IF NOT EXISTS bildirimler (sahip TEXT NOT NULL, hedef TEXT NOT NULL, neden TEXT NOT NULL, zaman INTEGER NOT NULL, PRIMARY KEY(sahip, hedef));
CREATE TABLE IF NOT EXISTS oyuncu_dunya (oyuncu TEXT NOT NULL, sunucu TEXT NOT NULL, PRIMARY KEY(oyuncu,sunucu));
CREATE TABLE IF NOT EXISTS moderasyon_yasak (oyuncu TEXT PRIMARY KEY, gerekce TEXT NOT NULL, zaman INTEGER NOT NULL);

-- Server-safety V2: only exact opaque review pointers and hashes; no copied text.
CREATE TABLE IF NOT EXISTS silme_inceleme (oyuncu TEXT NOT NULL, kapsam TEXT NOT NULL, sunucu TEXT NOT NULL, ref TEXT NOT NULL, ozet TEXT NOT NULL, durum TEXT NOT NULL DEFAULT 'bekle', zaman INTEGER NOT NULL, PRIMARY KEY(oyuncu,kapsam,sunucu,ref));
