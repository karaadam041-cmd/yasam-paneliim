require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const VERI_DOSYASI = path.join(__dirname, "veritabani.json");
const KOTA_DOSYASI = path.join(__dirname, "ai_kotalar.json");
const KUL_DOSYASI = path.join(__dirname, "kullanicilar.json");
const KOD_DOSYASI = path.join(__dirname, "aktivasyon_kodlari.json");

app.use(cors());
app.use(express.json({ limit: "10mb" }));

// Güvenlik: backend/ (.env, kullanicilar.json, server.js) ve .git dışarıya açılmasın
app.use(function (req, res, next) {
  const p = String(req.path || "").toLowerCase();
  if (p.indexOf("/backend") === 0 || p.indexOf("/.git") === 0 || p.indexOf("/.env") !== -1) {
    return res.status(403).send("Yasak");
  }
  next();
});

app.use(express.static(path.join(__dirname, "..")));

function jsonOku(dosya, varsayilan) {
  try {
    if (!fs.existsSync(dosya)) return varsayilan;
    const ham = fs.readFileSync(dosya, "utf8");
    return ham ? JSON.parse(ham) : varsayilan;
  } catch (e) {
    return varsayilan;
  }
}

function jsonYaz(dosya, veri) {
  fs.writeFileSync(dosya, JSON.stringify(veri, null, 2), "utf8");
}

app.get("/api/durum", function (req, res) {
  const kayit = jsonOku(VERI_DOSYASI, { guncelleme: null, veriler: {} });
  res.json({
    durum: "calisiyor",
    sunucuSaati: new Date().toLocaleString("tr-TR"),
    sonYedekleme: kayit.guncelleme || "Henüz yok"
  });
});

app.get("/api/veriler", function (req, res) {
  res.json(jsonOku(VERI_DOSYASI, { guncelleme: null, veriler: {} }));
});

app.post("/api/veriler", function (req, res) {
  const paket = {
    guncelleme: new Date().toISOString(),
    veriler: req.body || {}
  };
  jsonYaz(VERI_DOSYASI, paket);
  res.json({ tamam: true, guncelleme: paket.guncelleme });
});

// === GÜNLÜK 3 ÜCRETSİZ AI KOTASI (IP + CİHAZ BAZLI) ===
app.use("/api/ai", function (req, res, next) {
  if (req.method !== "POST") return next();
  if (req.headers["x-ai-paket-aktif"] === "evet") {
    req.kotaArtir = function () {};
    return next();
  }

  const bugun = new Date().toISOString().slice(0, 10);
  const ip = String(req.headers["x-forwarded-for"] || req.ip || "bilinmeyen").split(",")[0].trim();
  const cihaz = String(req.headers["x-cihaz-id"] || "bilinmeyen");

  const kotalar = jsonOku(KOTA_DOSYASI, {});
  if (!kotalar[bugun]) kotalar[bugun] = { ip: {}, cihaz: {} };

  const ipSayi = kotalar[bugun].ip[ip] || 0;
  const cihazSayi = kotalar[bugun].cihaz[cihaz] || 0;
  const kullanilan = Math.max(ipSayi, cihazSayi);

  if (kullanilan >= 3) {
    return res.status(429).json({
      hata: "Günlük 3 ücretsiz AI hakkın doldu. Sınırsız kullanım için AI Kişisel Koç Paketi'ni açabilirsin.",
      kotaDoldu: true
    });
  }

  req.kotaArtir = function () {
    const guncel = jsonOku(KOTA_DOSYASI, {});
    if (!guncel[bugun]) guncel[bugun] = { ip: {}, cihaz: {} };
    const yeniSayi = Math.max(guncel[bugun].ip[ip] || 0, guncel[bugun].cihaz[cihaz] || 0) + 1;
    guncel[bugun].ip[ip] = yeniSayi;
    guncel[bugun].cihaz[cihaz] = yeniSayi;
    try {
      jsonYaz(KOTA_DOSYASI, guncel);
    } catch (e) {}
    res.setHeader("Access-Control-Expose-Headers", "x-kalan-ai-hak");
    res.setHeader("x-kalan-ai-hak", String(Math.max(0, 3 - yeniSayi)));
  };

  next();
});

// === ÇOKLU KULLANICI KAYIT / GİRİŞ SİSTEMİ ===
function sifreOzeti(sifre) {
  return crypto.createHash("sha256").update(String(sifre || "")).digest("hex");
}

app.post("/api/kayit", function (req, res) {
  const ad = String((req.body && req.body.ad) || "").trim();
  const eposta = String((req.body && req.body.eposta) || "").trim().toLowerCase();
  const sifre = String((req.body && req.body.sifre) || "");

  if (!ad || !eposta || sifre.length < 4) {
    return res.status(400).json({ hata: "Ad, geçerli e-posta ve en az 4 karakterli şifre gerekli." });
  }

  const liste = jsonOku(KUL_DOSYASI, []);
  for (let i = 0; i < liste.length; i++) {
    if (liste[i].eposta === eposta) {
      return res.status(400).json({ hata: "Bu e-posta ile zaten bir hesap var." });
    }
  }

  const yeni = {
    id: "kul_" + Date.now().toString(36),
    ad: ad,
    eposta: eposta,
    sifreHash: sifreOzeti(sifre),
    moduller: [],
    veriler: {}
  };
  liste.push(yeni);
  jsonYaz(KUL_DOSYASI, liste);

  res.json({
    basarili: true,
    kullanici: { id: yeni.id, ad: yeni.ad, eposta: yeni.eposta },
    moduller: yeni.moduller,
    veriler: yeni.veriler
  });
});

app.post("/api/giris", function (req, res) {
  const eposta = String((req.body && req.body.eposta) || "").trim().toLowerCase();
  const sifre = String((req.body && req.body.sifre) || "");
  const liste = jsonOku(KUL_DOSYASI, []);

  for (let i = 0; i < liste.length; i++) {
    if (liste[i].eposta === eposta && liste[i].sifreHash === sifreOzeti(sifre)) {
      return res.json({
        basarili: true,
        kullanici: { id: liste[i].id, ad: liste[i].ad, eposta: liste[i].eposta },
        moduller: liste[i].moduller || [],
        veriler: liste[i].veriler || {}
      });
    }
  }
  res.status(401).json({ hata: "E-posta veya şifre hatalı." });
});

app.post("/api/kullanici-kaydet", function (req, res) {
  const id = req.body && req.body.kullaniciId;
  if (!id) return res.status(400).json({ hata: "Kullanıcı ID yok." });
  const liste = jsonOku(KUL_DOSYASI, []);
  for (let i = 0; i < liste.length; i++) {
    if (liste[i].id === id) {
      if (Array.isArray(req.body.moduller)) liste[i].moduller = req.body.moduller;
      if (req.body.veriler && typeof req.body.veriler === "object") liste[i].veriler = req.body.veriler;
      jsonYaz(KUL_DOSYASI, liste);
      return res.json({ basarili: true });
    }
  }
  res.status(404).json({ hata: "Kullanıcı bulunamadı." });
});

// === PROFİL DETAY & GÜNCELLEME ===
app.get("/api/profil/:id", function (req, res) {
  const liste = jsonOku(KUL_DOSYASI, []);
  for (let i = 0; i < liste.length; i++) {
    if (liste[i].id === req.params.id) {
      return res.json({
        basarili: true,
        kullanici: {
          id: liste[i].id,
          ad: liste[i].ad,
          eposta: liste[i].eposta,
          telefon: liste[i].telefon || ""
        }
      });
    }
  }
  res.status(404).json({ hata: "Kullanıcı bulunamadı." });
});

app.post("/api/profil-guncelle", function (req, res) {
  const b = req.body || {};
  const id = b.kullaniciId;
  const yeniAd = String(b.ad || "").trim();
  const yeniEposta = String(b.eposta || "").trim().toLowerCase();
  const yeniTelefon = String(b.telefon || "").trim();
  const yeniSifre = String(b.yeniSifre || "");

  if (!id || !yeniAd || !yeniEposta) {
    return res.status(400).json({ hata: "Ad ve e-posta boş bırakılamaz." });
  }

  const liste = jsonOku(KUL_DOSYASI, []);
  for (let j = 0; j < liste.length; j++) {
    if (liste[j].eposta === yeniEposta && liste[j].id !== id) {
      return res.status(400).json({ hata: "Bu e-posta başka bir hesapta kullanılıyor." });
    }
  }

  for (let i = 0; i < liste.length; i++) {
    if (liste[i].id === id) {
      liste[i].ad = yeniAd;
      liste[i].eposta = yeniEposta;
      liste[i].telefon = yeniTelefon;
      if (yeniSifre.length >= 4) {
        liste[i].sifreHash = sifreOzeti(yeniSifre);
      }
      jsonYaz(KUL_DOSYASI, liste);
      return res.json({
        basarili: true,
        kullanici: { id: liste[i].id, ad: liste[i].ad, eposta: liste[i].eposta, telefon: liste[i].telefon }
      });
    }
  }
  res.status(404).json({ hata: "Kullanıcı bulunamadı." });
});

// === ARKADAŞ SERİSİ SİSTEMİ ===
app.post("/api/seri-guncelle", function (req, res) {
  const b = req.body || {};
  const liste = jsonOku(KUL_DOSYASI, []);
  for (let i = 0; i < liste.length; i++) {
    if (liste[i].id === b.kullaniciId) {
      liste[i].seri = typeof b.seri === "number" ? b.seri : (liste[i].seri || 1);
      liste[i].sonAktifGun = b.sonAktifGun || "";
      jsonYaz(KUL_DOSYASI, liste);
      return res.json({ basarili: true });
    }
  }
  res.status(404).json({ hata: "Kullanıcı bulunamadı." });
});

app.post("/api/arkadas-ekle", function (req, res) {
  const b = req.body || {};
  const id = b.kullaniciId;
  const hedefEposta = String(b.arkadasEposta || "").trim().toLowerCase();
  if (!id || !hedefEposta) {
    return res.status(400).json({ hata: "Arkadaş e-postası gerekli." });
  }

  const liste = jsonOku(KUL_DOSYASI, []);
  let ben = null;
  let arkadas = null;
  for (let i = 0; i < liste.length; i++) {
    if (liste[i].id === id) ben = liste[i];
    if (liste[i].eposta === hedefEposta) arkadas = liste[i];
  }

  if (!ben) return res.status(404).json({ hata: "Hesabın bulunamadı." });
  if (!arkadas) return res.status(404).json({ hata: "Bu e-posta ile kayıtlı kullanıcı bulunamadı." });
  if (ben.id === arkadas.id) return res.status(400).json({ hata: "Kendini ekleyemezsin." });

  if (!Array.isArray(ben.arkadaslar)) ben.arkadaslar = [];
  if (ben.arkadaslar.indexOf(arkadas.id) === -1) {
    ben.arkadaslar.push(arkadas.id);
    jsonYaz(KUL_DOSYASI, liste);
  }
  res.json({ basarili: true, ad: arkadas.ad });
});

app.get("/api/arkadaslar/:id", function (req, res) {
  const liste = jsonOku(KUL_DOSYASI, []);
  let ben = null;
  for (let i = 0; i < liste.length; i++) {
    if (liste[i].id === req.params.id) { ben = liste[i]; break; }
  }
  if (!ben) return res.json({ basarili: true, arkadaslar: [] });

  const arkIdler = Array.isArray(ben.arkadaslar) ? ben.arkadaslar : [];
  const sonuc = [];
  for (let j = 0; j < liste.length; j++) {
    if (arkIdler.indexOf(liste[j].id) !== -1) {
      sonuc.push({
        id: liste[j].id,
        ad: liste[j].ad,
        seri: liste[j].seri || 1,
        sonAktifGun: liste[j].sonAktifGun || ""
      });
    }
  }
  res.json({ basarili: true, arkadaslar: sonuc });
});


// === AKTİVASYON & KUPON KODU SİSTEMİ ===
const PAKET_MODUL_HARITASI = {
  biyometri: ["nabiz", "refleks", "nefes", "vucut_radari"],
  sporcu: ["kas_haritasi", "simulasyon", "yorgunluk_sensoru"],
  ai: ["ai_komut", "proaktif_koc", "sesli_gunluk"],
  hepsi: ["nabiz", "refleks", "nefes", "vucut_radari", "kas_haritasi", "simulasyon", "yorgunluk_sensoru", "ai_komut", "proaktif_koc", "sesli_gunluk", "arkadas_serisi"]
};

function kodlariGetir() {
  const varsayilan = [
    { kod: "TAM-TEST-2026", paket: "hepsi", tekKullanimlik: false, kullanildi: false },
    { kod: "BIYO-TEST-2026", paket: "biyometri", tekKullanimlik: false, kullanildi: false },
    { kod: "SPOR-TEST-2026", paket: "sporcu", tekKullanimlik: false, kullanildi: false },
    { kod: "AI-TEST-2026", paket: "ai", tekKullanimlik: false, kullanildi: false }
  ];
  if (!fs.existsSync(KOD_DOSYASI)) {
    try { jsonYaz(KOD_DOSYASI, varsayilan); } catch (e) {}
    return varsayilan;
  }
  return jsonOku(KOD_DOSYASI, varsayilan);
}

app.post("/api/kod-kullan", function (req, res) {
  const b = req.body || {};
  const girilenKod = String(b.kod || "").trim().toUpperCase();
  const kullaniciId = b.kullaniciId || "";

  if (!girilenKod) {
    return res.status(400).json({ hata: "Aktivasyon kodu boş olamaz." });
  }

  const kodlar = kodlariGetir();
  let bulunan = null;
  for (let i = 0; i < kodlar.length; i++) {
    if (String(kodlar[i].kod || "").trim().toUpperCase() === girilenKod) {
      bulunan = kodlar[i];
      break;
    }
  }

  if (!bulunan) {
    return res.status(404).json({ hata: "Geçersiz aktivasyon kodu." });
  }
  if (bulunan.tekKullanimlik !== false && bulunan.kullanildi) {
    return res.status(400).json({ hata: "Bu aktivasyon kodu daha önce kullanılmış." });
  }

  let acilacakModuller = [];
  if (Array.isArray(bulunan.moduller)) {
    acilacakModuller = bulunan.moduller;
  } else if (bulunan.paket && PAKET_MODUL_HARITASI[bulunan.paket]) {
    acilacakModuller = PAKET_MODUL_HARITASI[bulunan.paket];
  }

  if (bulunan.tekKullanimlik !== false) {
    bulunan.kullanildi = true;
    bulunan.kullananId = kullaniciId || "misafir";
    bulunan.kullanmaTarihi = new Date().toISOString();
    jsonYaz(KOD_DOSYASI, kodlar);
  }

  if (kullaniciId) {
    const liste = jsonOku(KUL_DOSYASI, []);
    for (let j = 0; j < liste.length; j++) {
      if (liste[j].id === kullaniciId) {
        const mevcut = Array.isArray(liste[j].moduller) ? liste[j].moduller : [];
        for (let m = 0; m < acilacakModuller.length; m++) {
          if (mevcut.indexOf(acilacakModuller[m]) === -1) mevcut.push(acilacakModuller[m]);
        }
        liste[j].moduller = mevcut;
        jsonYaz(KUL_DOSYASI, liste);
        break;
      }
    }
  }

  res.json({
    basarili: true,
    paket: bulunan.paket || "ozel",
    acilanModuller: acilacakModuller,
    mesaj: "Paket başarıyla aktifleştirildi!"
  });
});

app.post("/api/ai", async function (req, res) {
  const anahtar = process.env.GEMINI_API_KEY;
  if (!anahtar) {
    return res.status(500).json({ hata: "Sunucuda GEMINI_API_KEY tanimli degil." });
  }
  const istem = (req.body && req.body.istem) || "";
  const contents = (req.body && Array.isArray(req.body.contents))
    ? req.body.contents
    : (istem ? [{ parts: [{ text: istem }] }] : null);

  if (!contents) {
    return res.status(400).json({ hata: "istem veya contents bos olamaz." });
  }

  const modeller = ["gemini-3.8-flash", "gemini-3.5-flash-lite", "gemini-3-flash-preview"];
  for (let i = 0; i < modeller.length; i++) {
    try {
      const yanit = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/" + modeller[i] + ":generateContent",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": anahtar },
          signal: AbortSignal.timeout(12000),
          body: JSON.stringify({
            contents: contents,
            generationConfig: { thinkingConfig: { thinkingBudget: 0 } }
          })
        }
      );
      const veri = await yanit.json();
      if (veri.candidates && veri.candidates[0]) {
        if (typeof req.kotaArtir === "function") req.kotaArtir();
        return res.json({
          cevap: veri.candidates[0].content.parts[0].text,
          model: modeller[i]
        });
      }
      console.log("Gemini hata (" + modeller[i] + "):", JSON.stringify(veri));
    } catch (e) {
      console.error("Baglanti hatasi (" + modeller[i] + "):", e.message);
    }
  }
  res.status(502).json({ hata: "Gemini su an yanit vermedi." });
});

app.listen(PORT, function () {
  console.log("Yasam Panelim sunucusu calisiyor: http://localhost:" + PORT);
});
