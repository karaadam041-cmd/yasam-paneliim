const bugunTarih = new Date().toLocaleDateString("tr-TR");
if (localStorage.getItem("sonSuTarihi") !== bugunTarih) {
  localStorage.setItem("gunlukSu", "0");
  localStorage.setItem("sonSuTarihi", bugunTarih);
}
// 1. VERİLERİN
const sporProgrami = [
  { gun: "Pazartesi", baslik: "Göğüs & Arka Kol", hareketler: ["elmas şınav 3xtükeniş", "dirsek üzerinde 3x12", "sandalye dips"] },
  { gun: "Salı", baslik: "Sırt & Ön Kol", hareketler: ["Lat Pulldown ağır kilo 3x6", "geniş tutuş pull up 3xtükeniş", "L-sit"] },
  { gun: "Çarşamba", baslik: "Aktif Dinlenme", hareketler: ["45 dk tempolu yürüyüş", "15 dk esneme"] },
  { gun: "Perşembe", baslik: "Bacak & Karın", hareketler: ["pistol Squat 4x10", "Leg Press 3x12", "Plank 3x45 sn"] },
  { gun: "Cuma", baslik: "Omuz & Kardiyo", hareketler: ["pike push up 4x10", "Lateral Raise 3x15", "ön omuz ve arka omuz 3x15"] },
  { gun: "Cumartesi", baslik: "Tam Vücut / Esneme", hareketler: ["Hafif tempo koşu 30-45 dk", "Core hareketleri"] },
  { gun: "Pazar", baslik: "Dinlenme Günü", hareketler: ["Vücudu dinlendir, bol su iç"] }
];

const diyetProgrami = [
  { ogun: "Öğle Yemeği", saat: "13:00", icerik: ["150g ızgara tavuk göğsü", "4 yemek kaşığı bulgur pilavı", "Bol yeşillikli salata"] },
  { ogun: "Ara Öğün", saat: "16:30", icerik: ["10 çiğ badem", "1 küçük muz veya elma", "Şekersiz Türk kahvesi"] },
  { ogun: "Akşam Yemeği", saat: "belirli değil", icerik: ["yurtta ne çıkarsa o (esneklik sağlanabilir)"] }
];

const varsayilanTarifler = [
  {
    isim: "muzlu kakaolu yulaf",
    sure: "10 dk",
    malzemeler: ["1 muz", "kakao", "60 gr yulaf", "Tarçın"],
    yapilis: "yulafı süt ile ıslat biraz çekince diğer malzemeleri ekle."
  },
  {
    isim: "ton balığı dürüm",
    sure: "10 dk",
    malzemeler: ["1 kutu ton balığı", "1 büyük lavaş", "2 yemek kaşığı yoğurt", "turşu", "marul ve baharat"],
    yapilis: "lavaşa ilk olarak ton balığı üzerine marul sonra yoğurt turşu ve baharat.",
    protein: "30 35 gr protein."
  },
  {
    isim: "lor + muz kusma garanti",
    sure: "5 dk",
    malzemeler: ["lor", "muz", "protein süt veya normal süt", "kakao"],
    yapilis: "loru tabağa al sonra muzu dilimleyip diz üzerine süt + biraz kakao."
  }
];

// 2. SEKME GEÇİŞLERİ
const sekmeler = document.querySelectorAll(".sekme-btn");
const paneller = document.querySelectorAll(".panel");

sekmeler.forEach((buton) => {
  buton.addEventListener("click", () => {
    sekmeler.forEach((b) => b.classList.remove("aktif"));
    paneller.forEach((p) => p.classList.remove("aktif"));

    buton.classList.add("aktif");
    document.getElementById(buton.dataset.hedef).classList.add("aktif");
  
  if (buton.dataset.hedef === "gelisim") {
    gelisimiCiz();
  }

  });
});

// 3. SPOR VE İLERLEME ÇUBUĞU
function buHaftaninPazartesisi() {
  const bugun = new Date();
  const gun = bugun.getDay(); // Pazar=0, Pazartesi=1 ... Cumartesi=6
  const fark = gun === 0 ? -6 : 1 - gun;
  const pazartesi = new Date(bugun);
  pazartesi.setDate(bugun.getDate() + fark);
  return pazartesi.getFullYear() + "-" + (pazartesi.getMonth() + 1) + "-" + pazartesi.getDate();
}

const buHafta = buHaftaninPazartesisi();
const kayitliHafta = localStorage.getItem("aktifHafta");

if (kayitliHafta && kayitliHafta !== buHafta) {
  const eskiTamamlanan = JSON.parse(localStorage.getItem("tamamlananSporlar")) || [];
  const eskiAgirlik = JSON.parse(localStorage.getItem("agirlikKayitlari")) || {};
  const arsiv = JSON.parse(localStorage.getItem("haftaArsivi")) || [];

  arsiv.push({
    hafta: kayitliHafta,
    tamamlanan: eskiTamamlanan.length + "/7 (" + (eskiTamamlanan.join(", ") || "yok") + ")",
    agirliklar: eskiAgirlik
  });

  localStorage.setItem("haftaArsivi", JSON.stringify(arsiv.slice(-12)));
  localStorage.setItem("tamamlananSporlar", JSON.stringify([]));
}

localStorage.setItem("aktifHafta", buHafta);
let tamamlananlar = JSON.parse(localStorage.getItem("tamamlananSporlar")) || [];

function ilerlemeGuncelle() {
  const toplam = sporProgrami.length;
  const biten = tamamlananlar.length;
  const yuzde = Math.round((biten / toplam) * 100);

  document.getElementById("spor-ozet").textContent = biten + " / " + toplam + " gün";
  document.getElementById("spor-cubuk").style.width = yuzde + "%";
}
      let agirlikKayitlari = JSON.parse(localStorage.getItem("agirlikKayitlari")) || {};

function sporlariCiz() {
  const kutu = document.getElementById("spor-listesi");
  kutu.innerHTML = "";

  sporProgrami.forEach((item) => {
    const yapildiMi = tamamlananlar.includes(item.gun);
    const kart = document.createElement("div");
    kart.className = "kart " + (yapildiMi ? "tamamlandi" : "");

    const baslik = document.createElement("div");
    baslik.className = "kart-baslik";
    baslik.innerHTML = "<span>" + item.gun + "</span><small>" + item.baslik + "</small>";
    kart.appendChild(baslik);

    const liste = document.createElement("ul");
    const ekstra = (JSON.parse(localStorage.getItem("eklenenHareketler")) || {})[item.gun] || [];
    item.hareketler.concat(ekstra).forEach((h, sira) => {
      const li = document.createElement("li");
      li.className = "hareket-satir";

      const yazi = document.createElement("span");
      yazi.textContent = h;

      const anahtar = item.gun + "-" + sira;
      const input = document.createElement("input");
      input.type = "text";
      input.className = "agirlik-input";
      input.placeholder = "Son kilo/tekrar (ör: 40 kg x 8)";
      input.value = agirlikKayitlari[anahtar] || "";

      const rmkutu = document.createElement("div");
      rmkutu.innerHTML = hesapla1RmBilgisi(input.value);

      input.addEventListener("input", () => {
        agirlikKayitlari[anahtar] = input.value;
        localStorage.setItem("agirlikKayitlari", JSON.stringify(agirlikKayitlari));
        rmkutu.innerHTML = hesapla1RmBilgisi(input.value);
      });

      li.appendChild(yazi);
      if (sira >= item.hareketler.length) {
  const ekstraSira = sira - item.hareketler.length;
  const silBtn = document.createElement("button");
  silBtn.type = "button";
  silBtn.textContent = "×";
  silBtn.title = "Hareketi çıkar";
  silBtn.style.cssText =
    "margin-left: 8px; background: rgba(239, 68, 68, 0.2); color: #f87171; border: none; border-radius: 6px; padding: 1px 7px; cursor: pointer; font-weight: bold;";

  silBtn.addEventListener("click", () => {
    const tumEklenenler = JSON.parse(localStorage.getItem("eklenenHareketler") || "{}");
    if (tumEklenenler[item.gun]) {
      tumEklenenler[item.gun].splice(ekstraSira, 1);
      localStorage.setItem("eklenenHareketler", JSON.stringify(tumEklenenler));
      sporlariCiz();
      if (typeof kasDengesiCiz === "function") {
        kasDengesiCiz();
      }
    }
  });

  yazi.appendChild(silBtn);
}
      li.appendChild(input);
      li.appendChild(rmkutu)
      liste.appendChild(li);
    });
    kart.appendChild(liste);

    const baslatBtn = document.createElement("button");
baslatBtn.type = "button";
baslatBtn.textContent = "▶️ Antrenmanı Başlat";
baslatBtn.className = "kucuk-btn";
baslatBtn.style.cssText = "width: 100%; margin-bottom: 8px; background: rgba(59, 130, 246, 0.2); color: #60a5fa; border: 1px solid rgba(59, 130, 246, 0.4);";
baslatBtn.addEventListener("click", () => {
  antrenmaniBaslat(item);
});
kart.appendChild(baslatBtn);

    const btn = document.createElement("button");
    btn.className = "tik-btn";
    btn.textContent = yapildiMi ? "✓ Tamamlandı" : "Tamamla";
    btn.addEventListener("click", () => {
      if (tamamlananlar.includes(item.gun)) {
        tamamlananlar = tamamlananlar.filter((g) => g !== item.gun);
      } else {
        tamamlananlar.push(item.gun);
      }
      localStorage.setItem("tamamlananSporlar", JSON.stringify(tamamlananlar));
      sporlariCiz();
      ilerlemeGuncelle();
    });
    kart.appendChild(btn);

    kutu.appendChild(kart);
  });

  ilerlemeGuncelle();
}

// 4. GÜNLÜK SU SAYACI
let suLitre = parseFloat(localStorage.getItem("gunlukSu")) || 0;

function suGuncelle() {
  document.getElementById("su-sayac").textContent = suLitre.toFixed(2) + " L";
}

document.getElementById("su-ekle-btn").addEventListener("click", () => {
  suLitre = suLitre + 0.25;
  localStorage.setItem("gunlukSu", suLitre);
  suGuncelle();
});

document.getElementById("su-sifirla-btn").addEventListener("click", () => {
  suLitre = 0;
  localStorage.setItem("gunlukSu", suLitre);
  suGuncelle();
});

// 5. DİYET LİSTESİ
function diyetiCiz() {
  const kutu = document.getElementById("diyet-listesi");
  kutu.innerHTML = diyetProgrami.map((item) => {
    const icerikHtml = item.icerik.map((y) => "<li>" + y + "</li>").join("");
    return (
      '<div class="kart">' +
        '<div class="kart-baslik">' +
          "<span>" + item.ogun + "</span>" +
          "<small>" + item.saat + "</small>" +
        "</div>" +
        "<ul>" + icerikHtml + "</ul>" +
      "</div>"
    );
  }).join("");
}

// 6. TARİFLER (EKLEME VE SİLME)
let tarifler = JSON.parse(localStorage.getItem("benimTariflerim")) || varsayilanTarifler;

function tarifleriCiz() {
  const kutu = document.getElementById("tarif-listesi");
  kutu.innerHTML = "";

  tarifler.forEach((t, sira) => {
    const kart = document.createElement("div");
    kart.className = "kart";

    const malzemeHtml = t.malzemeler.map((m) => "<li>" + m + "</li>").join("");
    const proteinHtml = t.protein
      ? '<p style="font-size: 0.85rem; color: #10b981; font-weight: 600;">' + t.protein + "</p>"
      : "";

    kart.innerHTML =
      '<div class="kart-baslik">' +
        "<span>" + t.isim + "</span>" +
        "<small>" + t.sure + "</small>" +
      "</div>" +
      "<ul>" + malzemeHtml + "</ul>" +
      '<p style="font-size: 0.9rem; color: #cbd5e1;">' + t.yapilis + "</p>" +
      proteinHtml +
      '<button class="sil-btn">Tarifi Sil</button>';

    kart.querySelector(".sil-btn").addEventListener("click", () => {
      tarifler.splice(sira, 1);
      localStorage.setItem("benimTariflerim", JSON.stringify(tarifler));
      tarifleriCiz();
    });

    kutu.appendChild(kart);
  });
}

document.getElementById("tarif-formu").addEventListener("submit", (e) => {
  e.preventDefault();

  const yeniTarif = {
    isim: document.getElementById("tarif-isim").value.trim(),
    sure: document.getElementById("tarif-sure").value.trim(),
    malzemeler: document.getElementById("tarif-malzeme").value.split(",").map((m) => m.trim()),
    protein: document.getElementById("tarif-protein").value.trim(),
    yapilis: document.getElementById("tarif-yapilis").value.trim()
  };

  tarifler.push(yeniTarif);
  localStorage.setItem("benimTariflerim", JSON.stringify(tarifler));
  e.target.reset();
  tarifleriCiz();
});

// BAŞLANGIÇ ÇİZİMLERİ
sporlariCiz();
diyetiCiz();
tarifleriCiz();
suGuncelle();
// 7. HAFTALIK GELİŞİM FOTOĞRAFLARI (IndexedDB - Büyük Hafıza)
let kiloGrafikNesnesi = null;

function dbAc() {
  return new Promise((coz, reddet) => {
    const istek = indexedDB.open("YasamPaneliDB", 1);
    istek.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains("gelisim")) {
        db.createObjectStore("gelisim", { keyPath: "id", autoIncrement: true });
      }
    };
    istek.onsuccess = (e) => coz(e.target.result);
    istek.onerror = (e) => reddet(e.target.error);
  });
}

async function tumGelisimleriGetir() {
  const db = await dbAc();
  return new Promise((coz) => {
    const islem = db.transaction("gelisim", "readonly");
    const istek = islem.objectStore("gelisim").getAll();
    istek.onsuccess = () => coz(istek.result || []);
  });
}

function grafikCiz(kayitlar) {
  if (typeof Chart === "undefined") return;
  const tuval = document.getElementById("kilo-grafigi");
  if (!tuval) return;

  const etiketler = kayitlar.map((k) => k.tarih);
  const kilolar = kayitlar.map((k) => {
    const temiz = String(k.kilo).replace(",", ".").replace(/[^0-9.]/g, "");
    return parseFloat(temiz) || 0;
  });

  if (kiloGrafikNesnesi) {
    kiloGrafikNesnesi.destroy();
  }

  kiloGrafikNesnesi = new Chart(tuval, {
    type: "line",
    data: {
      labels: etiketler,
      datasets: [
        {
          label: "Kilo Değişimi (kg)",
          data: kilolar,
          borderColor: "#10b981",
          backgroundColor: "rgba(16, 185, 129, 0.15)",
          borderWidth: 3,
          tension: 0.3,
          fill: true,
          pointRadius: 5,
          pointBackgroundColor: "#10b981"
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { labels: { color: "#f1f5f9" } }
      },
      scales: {
        x: { ticks: { color: "#94a3b8" }, grid: { color: "#334155" } },
        y: { ticks: { color: "#94a3b8" }, grid: { color: "#334155" } }
      }
    }
  });
}

async function gelisimiCiz() {
  const kutu = document.getElementById("gelisim-listesi");
  kutu.innerHTML = "";

  const kayitlar = await tumGelisimleriGetir();
  grafikCiz(kayitlar);

  const tersten = kayitlar.slice().reverse();
  tersten.forEach((kayit) => {
    const kart = document.createElement("div");
    kart.className = "kart";

    kart.innerHTML =
      '<div class="kart-baslik">' +
        "<span>" + kayit.kilo + "</span>" +
        "<small>" + kayit.tarih + "</small>" +
      "</div>" +
      '<img class="gelisim-img" src="' + kayit.foto + '" alt="Gelişim fotoğrafı" />' +
      '<p style="font-size: 0.9rem; color: #cbd5e1;">' + (kayit.not || "") + "</p>" +
      '<button class="sil-btn">Kaydı Sil</button>';

    kart.querySelector(".sil-btn").addEventListener("click", async () => {
      const silDb = await dbAc();
      const silIslem = silDb.transaction("gelisim", "readwrite");
      silIslem.objectStore("gelisim").delete(kayit.id);
      silIslem.oncomplete = () => gelisimiCiz();
    });

    kutu.appendChild(kart);
  });
}

document.getElementById("gelisim-formu").addEventListener("submit", (e) => {
  e.preventDefault();

  const dosya = document.getElementById("gelisim-foto").files[0];
  if (!dosya) return;

  const okuyucu = new FileReader();
  okuyucu.onload = function (olay) {
    const img = new Image();
    img.onload = async function () {
      const tuval = document.createElement("canvas");
      const maxGenislik = 600;
      const oran = maxGenislik / img.width;
      tuval.width = maxGenislik;
      tuval.height = img.height * oran;

      tuval.getContext("2d").drawImage(img, 0, 0, tuval.width, tuval.height);
      const kucukFoto = tuval.toDataURL("image/jpeg", 0.8);

      const notKutusu = document.getElementById("gelisim-not");
      const yeniKayit = {
        tarih: new Date().toLocaleDateString("tr-TR"),
        kilo: document.getElementById("gelisim-kilo").value.trim(),
        not: notKutusu ? notKutusu.value.trim() : "",
        foto: kucukFoto
      };

      const db = await dbAc();
      const islem = db.transaction("gelisim", "readwrite");
      islem.objectStore("gelisim").add(yeniKayit);
      islem.oncomplete = () => {
        e.target.reset();
        gelisimiCiz();
      };
    };
    img.src = olay.target.result;
  };
  okuyucu.readAsDataURL(dosya);
});

gelisimiCiz();

// 8. VERİLERİ TANIYAN AKILLI AI KOÇ (GEMINI API)
const anahtarInput = document.getElementById("ai-anahtar");
const kayitliAnahtar = localStorage.getItem("geminiApiAnahtari");
if (kayitliAnahtar) {
  anahtarInput.value = kayitliAnahtar;
}

document.getElementById("anahtar-kaydet-btn").addEventListener("click", () => {
  const deger = anahtarInput.value.trim();
  if (!deger) return;
  localStorage.setItem("geminiApiAnahtari", deger);
  alert("API Anahtarı cihazına kaydedildi!");
});

function fotoKucultBase64(dosya) {
  return new Promise((coz) => {
    const okuyucu = new FileReader();
    okuyucu.onload = (olay) => {
      const img = new Image();
      img.onload = () => {
        const tuval = document.createElement("canvas");
        const maxGenislik = 700;
        const oran = maxGenislik / img.width;
        tuval.width = maxGenislik;
        tuval.height = img.height * oran;
        tuval.getContext("2d").drawImage(img, 0, 0, tuval.width, tuval.height);
        const veriUrl = tuval.toDataURL("image/jpeg", 0.8);
        coz(veriUrl.split(",")[1]);
      };
      img.src = olay.target.result;
    };
    okuyucu.readAsDataURL(dosya);
  });
}

async function aiGonder(soruMetni) {
  const anahtar = localStorage.getItem("geminiApiAnahtari") || anahtarInput.value.trim();
  const cevapKutusu = document.getElementById("ai-cevap");

  if (!anahtar) {
    cevapKutusu.textContent = "Önce yukarıdaki kutuya Gemini API anahtarını yapıştırıp 'Anahtarı Kaydet' butonuna basmalısın.";
    return;
  }

  const foto1 = document.getElementById("ai-foto").files[0];
  const foto2 = document.getElementById("ai-foto-2").files[0];

  cevapKutusu.textContent = "Fotoğraflar ve veriler inceleniyor, lütfen bekle...";

  const gelisimGecmisi = await tumGelisimleriGetir();
  const kiloOzeti = gelisimGecmisi.length > 0
    ? gelisimGecmisi.map((g) => g.tarih + ": " + g.kilo).join(" -> ")
    : "Henüz kilo kaydı yok";

  const programOzeti = sporProgrami.map((s) => s.gun + " (" + s.baslik + "): " + s.hareketler.join(", ")).join(" | ");

  const arsivListesi = JSON.parse(localStorage.getItem("haftaArsivi")) || [];
  const arsivOzeti = arsivListesi.length > 0
    ? arsivListesi.map((a) => a.hafta + " haftası: " + a.tamamlanan).join(" | ")
    : "Henüz geçmiş hafta kaydı yok";

  const guncelAgirliklar = Object.entries(agirlikKayitlari)
    .filter((cift) => cift[1].trim() !== "")
    .map((cift) => cift[0] + ": " + cift[1])
    .join(", ") || "Henüz girilmedi";

  const sistemTalimati =
    "Sen kullanıcının kişisel fitness koçu ve beslenme asistanısın. " +
    "SADECE kullanıcının sorduğu konuya odaklan, konu dışına çıkma. " +
    "Eğer fotoğraf gönderip vücut, kas veya iki fotoğraf arası değişim yorumu isterse kesinlikle yemek tarifi yazma; sadece kas gruplarını, duruşu, pozu ve iki fotoğraf arasındaki somut farkları detaylıca yorumla. " +
    "Sadece tarif veya beslenme sorarsa yurt şartlarına uygun pratik yüksek proteinli çözümler ver. Türkçe ve net cevapla.\n\n" +
    "KULLANICININ GÜNCEL VERİLERİ:\n" +
    "- Bu hafta tamamlanan sporlar: " + (tamamlananlar.join(", ") || "Henüz yok") + " (" + tamamlananlar.length + "/7)\n" +
    "- Bugünkü su tüketimi: " + suLitre.toFixed(2) + " L\n" +
    "- Kilo geçmişi: " + kiloOzeti + "\n" +
    "- Haftalık spor programı: " + programOzeti + "\n" +
    "- Güncel ağırlık/tekrar notları: " + guncelAgirliklar + "\n" +
    "- Geçmiş haftalar arşivi: " + arsivOzeti + "\n\n" +
    "KULLANICI SORUSU: " + soruMetni;

  const parcalar = [{ text: sistemTalimati }];

  if (foto1) {
    const b1 = await fotoKucultBase64(foto1);
    parcalar.push({ inlineData: { mimeType: "image/jpeg", data: b1 } });
  }

  if (foto2) {
    const b2 = await fotoKucultBase64(foto2);
    parcalar.push({ inlineData: { mimeType: "image/jpeg", data: b2 } });
  }

    const modeller = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3-flash-preview"];
  let sonHata = "";

  for (let i = 0; i < modeller.length; i++) {
    try {
      const yanit = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/" + modeller[i] + ":generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": anahtar
          },
          body: JSON.stringify({
            contents: [{ parts: parcalar }]
          })
        }
      );

      const veri = await yanit.json();
      if (yanit.ok) {
        cevapKutusu.textContent = veri.candidates[0].content.parts[0].text;
        return;
      }
      sonHata = veri.error ? veri.error.message : "Bağlantı başarısız.";
    } catch (hata) {
      sonHata = hata.message;
    }
  }

  cevapKutusu.textContent = "Şu an modeller yanıt vermiyor: " + sonHata;
    
  }

document.getElementById("ai-formu").addEventListener("submit", (e) => {
  e.preventDefault();
  const soru = document.getElementById("ai-soru").value.trim();
  if (!soru) {
    document.getElementById("ai-cevap").textContent = "Lütfen bir soru yaz veya iki fotoğraf seçip 'İki Fotoğrafı Karşılaştır' butonuna bas.";
    return;
  }
  aiGonder(soru);
});

document.getElementById("ai-kiyasla-btn").addEventListener("click", () => {
  const f1 = document.getElementById("ai-foto").files[0];
  const f2 = document.getElementById("ai-foto-2").files[0];
  if (!f1 || !f2) {
    document.getElementById("ai-cevap").textContent = "Karşılaştırma yapabilmem için yukarıdaki iki kutudan da birer fotoğraf seçmelisin (1. Önce, 2. Sonra).";
    return;
  }
  aiGonder("1. fotoğraf eski halim, 2. fotoğraf yeni halim. Bu iki fotoğrafı kas gelişimi, yağ oranı görünümü, duruş ve form değişimi açısından detaylıca karşılaştır. Yemek tarifi verme.");
});
function onizlemeBagla(inputId, imgId) {
  document.getElementById(inputId).addEventListener("change", (e) => {
    const dosya = e.target.files[0];
    const img = document.getElementById(imgId);
    if (dosya) {
      img.src = URL.createObjectURL(dosya);
      img.style.display = "block";
    } else {
      img.style.display = "none";
    }
  });
}

onizlemeBagla("ai-foto", "ai-onizleme-1");
onizlemeBagla("ai-foto-2", "ai-onizleme-2");

function sesliKonus(metin) {
  if (!("speechSynthesis" in window)) {
    return;
  }
  window.speechSynthesis.cancel();
  const konusma = new SpeechSynthesisUtterance(metin);
  konusma.lang = "tr-TR";
  konusma.rate = 1;
  window.speechSynthesis.speak(konusma);
}

// 9. SET ARASI DİNLENME SAYACI
let sayacZamanlayici = null;
let kalanSaniye = 0;

function bipSesiCal() {
  try {
    const sesCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osilator = sesCtx.createOscillator();
    osilator.type = "sine";
    osilator.frequency.setValueAtTime(880, sesCtx.currentTime);
    osilator.connect(sesCtx.destination);
    osilator.start();
    osilator.stop(sesCtx.currentTime + 0.35);
  } catch (e) {}
}

function sayacBaslat(saniye) {
  clearInterval(sayacZamanlayici);
  kalanSaniye = saniye;
  const ekran = document.getElementById("dinlenme-sure");
  ekran.textContent = kalanSaniye + " sn";

  sayacZamanlayici = setInterval(() => {
    kalanSaniye--;
    if (kalanSaniye <= 0) {
      clearInterval(sayacZamanlayici);
      ekran.textContent = "Süre Doldu!";
      bipSesiCal();
      sesliKonus("Dinlenme bitti, siradaki sete geçebilirsin.");
    } else {
      ekran.textContent = kalanSaniye + " sn";
    }
  }, 1000);
}

document.querySelectorAll(".sayac-btn").forEach((btn) => {
  btn.addEventListener("click", () => sayacBaslat(parseInt(btn.dataset.sn, 10)));
});

document.getElementById("sayac-durdur-btn").addEventListener("click", () => {
  clearInterval(sayacZamanlayici);
  document.getElementById("dinlenme-sure").textContent = "Hazır";
});

// 10. GELİŞMİŞ HAREKET REHBERİ (EKİPMAN, TIKLANABİLİR SVG VE PROGRAMA EKLEME)
const hareketRehberi = [
  {
    isim: "Elmas Şınav (Diamond Push-Up)",
    kategori: "Göğüs",
    ekipman: "Ekipmansız",
    seviye: "Orta",
    anaKaslar: ["İç Göğüs", "Arka Kol (Triceps)"],
    yardimciKaslar: ["Ön Omuz", "Karın (Core)"],
    anaBolgeler: ["gogus", "triceps"],
    yardimciBolgeler: ["onOmuz", "karin"],
    adimlar: [
      "Ellerini göğüs hizasında başparmak ve işaret parmakların elmas şekli oluşturacak şekilde birleştir.",
      "Vücudunu baştan topuğa düz tut, kalçayı düşürme.",
      "Dirseklerini gövdene yakın tutarak göğsün ellerine yaklaşana kadar in ve yukarı it."
    ],
    ipucu: "Dirsekleri yanlara çok açma; omuzu korur ve yükü tam iç göğüs ile arka kola verir."
  },
  {
    isim: "Bench Press",
    kategori: "Göğüs",
    ekipman: "Bar / Sehpa",
    seviye: "Orta",
    anaKaslar: ["Orta Göğüs"],
    yardimciKaslar: ["Ön Omuz", "Arka Kol (Triceps)"],
    anaBolgeler: ["gogus"],
    yardimciBolgeler: ["onOmuz", "triceps"],
    adimlar: [
      "Sırtını sehpaya yasla, kürek kemiklerini hafifçe sık ve ayaklarını yere sağlam bas.",
      "Barı omuz genişliğinden biraz geniş kavra ve göğüs ucunun hizasına kontrollü indir.",
      "Göğsünden sektirmeden güçlüce yukarı it."
    ],
    ipucu: "Bileklerini geriye bükme, bar avuç içinin tam köküne otursun."
  },
  {
    isim: "Incline Dumbbell Press",
    kategori: "Göğüs",
    ekipman: "Dambıl",
    seviye: "Orta",
    anaKaslar: ["Üst Göğüs"],
    yardimciKaslar: ["Ön Omuz", "Arka Kol (Triceps)"],
    anaBolgeler: ["gogus"],
    yardimciBolgeler: ["onOmuz", "triceps"],
    adimlar: [
      "Sehpayı 30-45 derece eğime getir ve dambılları göğüs hizasında tut.",
      "Dirseklerin gövdenle 45 derece açı yapacak şekilde kontrollü indir.",
      "Yukarıda dambılları birbirine vurmadan üst göğsü sıkarak it."
    ],
    ipucu: "Sehpayı çok dik (60+ derece) yaparsan yük göğüsten omuza kayar."
  },
  {
    isim: "Klasik Şınav (Push-Up)",
    kategori: "Göğüs",
    ekipman: "Ekipmansız",
    seviye: "Başlangıç",
    anaKaslar: ["Göğüs"],
    yardimciKaslar: ["Ön Omuz", "Arka Kol (Triceps)", "Karın"],
    anaBolgeler: ["gogus"],
    yardimciBolgeler: ["onOmuz", "triceps", "karin"],
    adimlar: [
      "Ellerini omuz genişliğinden biraz geniş şekilde yere koy.",
      "Gövdeni tek parça halinde göğsün yere değmeye yaklaşana kadar indir.",
      "Nefes vererek başlangıç pozisyonuna it."
    ],
    ipucu: "Kalçayı yukarı kaldırma veya belini çukurlaştırma."
  },
  {
    isim: "Lat Pulldown",
    kategori: "Sırt",
    ekipman: "Makine",
    seviye: "Başlangıç",
    anaKaslar: ["Kanat (Latissimus)"],
    yardimciKaslar: ["Ön Kol (Biceps)", "Arka Omuz"],
    anaBolgeler: ["sirt"],
    yardimciBolgeler: ["biceps", "arkaOmuz"],
    adimlar: [
      "Barı omuz genişliğinden geniş kavra ve diz pedlerinin altına sıkıca otur.",
      "Gövdeni hafifçe geriye yatırıp göğsünü yukarı çıkar.",
      "Dirseklerini aşağı bastırarak barı üst göğsüne çek."
    ],
    ipucu: "Koldan değil, dirseklerini cebine çekiyormuş gibi sırtından çek."
  },
  {
    isim: "Geniş Tutuş Pull-Up (Barfiks)",
    kategori: "Sırt",
    ekipman: "Ekipmansız",
    seviye: "İleri",
    anaKaslar: ["Kanat (V-Form)", "Üst Sırt"],
    yardimciKaslar: ["Ön Kol (Biceps)", "Arka Omuz", "Karın"],
    anaBolgeler: ["sirt"],
    yardimciBolgeler: ["biceps", "arkaOmuz", "karin"],
    adimlar: [
      "Barı omuzdan geniş şekilde avuçlar karşıya bakacak biçimde tut.",
      "Kürek kemiklerini aşağı bastırarak çenen barı geçene kadar kendini çek.",
      "2 saniyede kontrollü şekilde aşağı in."
    ],
    ipucu: "Sallanmamak için karın ve bacak kaslarını hafifçe sık."
  },
  {
    isim: "Seated Cable Row (Oturarak Kürek)",
    kategori: "Sırt",
    ekipman: "Makine",
    seviye: "Başlangıç",
    anaKaslar: ["Orta Sırt (Kalınlık)", "Kanat"],
    yardimciKaslar: ["Ön Kol (Biceps)", "Arka Omuz"],
    anaBolgeler: ["sirt"],
    yardimciBolgeler: ["biceps", "arkaOmuz"],
    adimlar: [
      "Ayaklarını platforma daya, dizlerin çok hafif bükülü ve sırtın dik olsun.",
      "Tutamacı karnına doğru çekip kürek kemiklerini birbirine yapıştır.",
      "Sırtını kambur yapmadan kontrollü şekilde öne sal."
    ],
    ipucu: "Çekerken gövdeni geriye çok yatırma, yükü belinden değil sırtından al."
  },
  {
    isim: "Dumbbell / Barbell Row",
    kategori: "Sırt",
    ekipman: "Dambıl / Bar",
    seviye: "Orta",
    anaKaslar: ["Orta Sırt", "Kanat"],
    yardimciKaslar: ["Arka Omuz", "Ön Kol (Biceps)", "Arka Bacak"],
    anaBolgeler: ["sirt"],
    yardimciBolgeler: ["arkaOmuz", "biceps", "arkaBacak"],
    adimlar: [
      "Kalçanı geriye itip gövdeni yere yaklaşık 45 derece eğ, sırtın düz kalsın.",
      "Ağırlığı kalça hizana doğru dirseklerini geriye çekerek kaldır.",
      "En üstte 1 saniye sıkıp yavaşça indir."
    ],
    ipucu: "Belini kesinlikle yuvarlama; karın kaslarını sıkılı tut."
  },
  {
    isim: "Pike Push-Up",
    kategori: "Omuz",
    ekipman: "Ekipmansız",
    seviye: "Orta",
    anaKaslar: ["Ön Omuz", "Yan Omuz"],
    yardimciKaslar: ["Arka Kol (Triceps)", "Üst Göğüs"],
    anaBolgeler: ["onOmuz"],
    yardimciBolgeler: ["triceps", "gogus"],
    adimlar: [
      "Kalçanı yukarı kaldırarak vücudunu ters V şekline getir.",
      "Başının tepesini ellerinin biraz önündeki noktaya doğru indir.",
      "Omuzlarınla zemini iterek başlangıca dön."
    ],
    ipucu: "Ayaklarını ellerine yaklaştırdıkça omuz yükü artar."
  },
  {
    isim: "Lateral Raise (Yana Açış)",
    kategori: "Omuz",
    ekipman: "Dambıl",
    seviye: "Başlangıç",
    anaKaslar: ["Yan Omuz (Genişlik)"],
    yardimciKaslar: ["Ön Omuz", "Arka Omuz"],
    anaBolgeler: ["onOmuz"],
    yardimciBolgeler: ["arkaOmuz"],
    adimlar: [
      "İki elinde dambılla dik dur, dirseklerin çok hafif bükülü kalsın.",
      "Kollarını omuz hizasına kadar yanlara aç; serçe parmağın hafif yukarı baksın.",
      "Ağırlığı düşürmeden yavaşça indir."
    ],
    ipucu: "Omuzlarını kulaklarına çekme; ağırlığı yanlara uzağa itmeye odaklan."
  },
  {
    isim: "Overhead Shoulder Press",
    kategori: "Omuz",
    ekipman: "Dambıl / Bar",
    seviye: "Orta",
    anaKaslar: ["Ön Omuz", "Yan Omuz"],
    yardimciKaslar: ["Arka Kol (Triceps)", "Üst Sırt"],
    anaBolgeler: ["onOmuz"],
    yardimciBolgeler: ["triceps", "sirt"],
    adimlar: [
      "Dambıl veya barı omuz hizasında tut, karnını sık.",
      "Ağırlığı başının üzerine doğru düz bir çizgide it.",
      "Kulak hizana kadar kontrollü geri indir."
    ],
    ipucu: "Yukarı iterken belini geriye aşırı bükme."
  },
  {
    isim: "Face Pull / Rear Delt Fly",
    kategori: "Omuz",
    ekipman: "Makine / Dambıl",
    seviye: "Başlangıç",
    anaKaslar: ["Arka Omuz (Rear Delt)"],
    yardimciKaslar: ["Üst Sırt", "Ön Kol (Biceps)"],
    anaBolgeler: ["arkaOmuz"],
    yardimciBolgeler: ["sirt", "biceps"],
    adimlar: [
      "Halatı göz hizasında tut (veya öne eğilip dambılları yanlara aç).",
      "Dirseklerini yüksekte tutarak halatı alnına/yüzüne doğru çek.",
      "Arka omuzların kasıldığını hissedip yavaşça bırak."
    ],
    ipucu: "Duruş bozukluğunu düzeltir ve sırt/omuz dengesini korur."
  },
    {
    isim: "Biceps Curl (Çanta / Dambıl)",
    kategori: "Ön Kol",
    ekipman: "Ekipmansız (Çanta) / Dambıl",
    seviye: "Başlangıç",
    anaBolgeler: ["biceps"],
    yardimciBolgeler: ["karin"],
    anaKaslar: ["Biceps (Uzun & Kısa Baş)", "Ön Kol (Bilek-Dirsek)"],
    yardimciKaslar: ["Karın (Denge İçin)"],
    adimlar: [
      "Ayakta dik dur, dirseklerini vücudunun iki yanına sabitle.",
      "Avuç içlerin karşıya bakacak şekilde ağırlığı nefes vererek yukarı kaldır.",
      "Tepede biceps kasını 1 saniye sık, sonra 2-3 saniyede kontrollü indir."
    ],
    ipucu: "Ağırlığı kaldırırken belinden veya omuzlarından sallanarak güç alma; sadece dirseğin bükülsün."
  },
  {
    isim: "Hammer Curl (Çekiç Tutuş)",
    kategori: "Ön Kol",
    ekipman: "Ekipmansız (Su Şişesi) / Dambıl",
    seviye: "Başlangıç",
    anaBolgeler: ["biceps"],
    yardimciBolgeler: [],
    anaKaslar: ["Brachialis (Kolu Kalınlaştıran Kas)", "Brachioradialis (Ön Kol)", "Biceps"],
    yardimciKaslar: [],
    adimlar: [
      "Ağırlıkları avuç içlerin birbirine (vücuduna) bakacak şekilde çekiç gibi tut.",
      "Dirseklerini sabit tutarak ağırlığı omuzlarına doğru kaldır.",
      "Bileğini döndürmeden kontrollü şekilde başlangıç pozisyonuna indir."
    ],
    ipucu: "Kola dışarıdan bakıldığında kalın ve güçlü görünüm veren asıl hareket budur."
  },
  {
    isim: "Dar Tutuş Chin-Up (Avuç İçi Bize)",
    kategori: "Ön Kol",
    ekipman: "Barfiks Demiri",
    seviye: "Orta / İleri",
    anaBolgeler: ["biceps", "sirt"],
    yardimciBolgeler: ["karin"],
    anaKaslar: ["Biceps (Tüm Başlar)", "Alt Kanat (Latissimus)"],
    yardimciKaslar: ["Karın (Core)", "Kavrama Kasları"],
    adimlar: [
      "Barı omuz genişliğinde ve avuç içlerin sana bakacak şekilde kavra.",
      "Çeneni barın üzerine çıkarana kadar kendini kollarınla yukarı çek.",
      "İnerken kollarını tamamen kilitlemeden kontrollü şekilde aşağı bırak."
    ],
    ipucu: "Kendi vücut ağırlığınla biceps geliştirebileceğin en etkili harekettir."
  },
  {
    isim: "Sandalye Dips",
    kategori: "Arka Kol",
    ekipman: "Ekipmansız",
    seviye: "Başlangıç",
    anaBolgeler: ["triceps"],
    yardimciBolgeler: ["onOmuz", "gogus"],
    anaKaslar: ["Triceps (Yan & İç Baş)"],
    yardimciKaslar: ["Ön Omuz", "Alt Göğüs"],
    adimlar: [
      "Ellerini sandalyenin kenarına omuz genişliğinde koy, ayaklarını öne uzat.",
      "Sırtını sandalyeye yakın tutarak dirseklerini geriye doğru bük ve in.",
      "Kolların 90 derece olunca avuç içlerinle sandalyeyi iterek yukarı kalk."
    ],
    ipucu: "Dirseklerin yanlara açılmasın, geriye baksın. Zorlaştırmak için dizlerini düz uzat."
  },
  {
    isim: "Elmas Şınav (Diamond Push-Up)",
    kategori: "Arka Kol",
    ekipman: "Ekipmansız",
    seviye: "Orta",
    anaBolgeler: ["triceps", "gogus"],
    yardimciBolgeler: ["onOmuz", "karin"],
    anaKaslar: ["Triceps (İç & Yan Baş)", "İç Göğüs"],
    yardimciKaslar: ["Ön Omuz", "Karın (Core)"],
    adimlar: [
      "Şınav pozisyonunda ellerini göğsünün altında birleştir; başparmak ve işaret parmakların üçgen yapsın.",
      "Vücudunu düz bir çizgi gibi tutarak göğsünü ellerine doğru indir.",
      "Arka kollarınla yeri iterek başlangıç pozisyonuna dön."
    ],
    ipucu: "Bileklerin ağrıyorsa ellerini tamamen yapıştırmak yerine aralarında 3-4 parmak boşluk bırakabilirsin."
  },
  {
    isim: "Overhead Triceps Extension",
    kategori: "Arka Kol",
    ekipman: "Ekipmansız (Su Şişesi) / Dambıl",
    seviye: "Başlangıç",
    anaBolgeler: ["triceps"],
    yardimciBolgeler: ["karin"],
    anaKaslar: ["Triceps (Uzun Baş - Kola Hacim Veren Kısım)"],
    yardimciKaslar: ["Karın (Denge İçin)"],
    adimlar: [
      "Ağırlığı iki elinle başının üzerine kaldır, kolların kulaklarının yanında olsun.",
      "Üst kollarını oynatmadan sadece dirseklerini bükerek ağırlığı ensene doğru indir.",
      "Arka kolunu hissederek ağırlığı tekrar başının üzerine it."
    ],
    ipucu: "Tricepsin en büyük parçası olan uzun baş sadece kol başın yukarısındayken tam gerilir."
  },
  {
    isim: "Pistol Squat",
    kategori: "Bacak",
    ekipman: "Ekipmansız",
    seviye: "İleri",
    anaKaslar: ["Ön Bacak (Quads)", "Kalça"],
    yardimciKaslar: ["Arka Bacak", "Karın (Denge)"],
    anaBolgeler: ["onBacak", "kalca"],
    yardimciBolgeler: ["arkaBacak", "karin"],
    adimlar: [
      "Tek ayak üzerinde dengede dur, diğer bacağını düz şekilde öne uzat.",
      "Kalçanı geriye ve aşağı indirerek kontrollü çömel.",
      "Topuğundan iterek yukarı kalk."
    ],
    ipucu: "Denge için kollarını öne uzat; zorlanırsan arkana sandalye koyarak çalış."
  },
  {
    isim: "Leg Press",
    kategori: "Bacak",
    ekipman: "Makine",
    seviye: "Başlangıç",
    anaKaslar: ["Ön Bacak (Quads)", "Kalça"],
    yardimciKaslar: ["Arka Bacak"],
    anaBolgeler: ["onBacak", "kalca"],
    yardimciBolgeler: ["arkaBacak"],
    adimlar: [
      "Sırtını ve belini koltuğa tam yasla, ayaklarını omuz genişliğinde koy.",
      "Dizlerini göğsüne doğru 90 dereceye kadar kontrollü indir.",
      "Topuklarından iterek yukarı kaldır ama dizlerini kilitleme."
    ],
    ipucu: "İnişte belin koltuktan ayrılmasın."
  },
  {
    isim: "Barbell / Goblet Squat",
    kategori: "Bacak",
    ekipman: "Dambıl / Bar",
    seviye: "Orta",
    anaKaslar: ["Ön Bacak (Quads)", "Kalça"],
    yardimciKaslar: ["Arka Bacak", "Karın", "Alt Sırt"],
    anaBolgeler: ["onBacak", "kalca"],
    yardimciBolgeler: ["arkaBacak", "karin", "sirt"],
    adimlar: [
      "Ayaklarını omuz genişliğinde aç, parmak uçların hafif dışa baksın.",
      "Göğsünü dik tutup kalçanı geriye vererek uylukların yere paralel olana kadar çömel.",
      "Ayak tabanından yeri iterek güçlüce kalk."
    ],
    ipucu: "Dizlerin içe çökmesin, ayak parmaklarınla aynı yöne baksın."
  },
  {
    isim: "Romanian Deadlift (RDL)",
    kategori: "Bacak",
    ekipman: "Dambıl / Bar",
    seviye: "Orta",
    anaKaslar: ["Arka Bacak (Hamstring)", "Kalça"],
    yardimciKaslar: ["Sırt", "Karın"],
    anaBolgeler: ["arkaBacak", "kalca"],
    yardimciBolgeler: ["sirt", "karin"],
    adimlar: [
      "Dizlerin çok hafif bükülü kalsın, sırtını düz tut.",
      "Kalçanı geriye iterek ağırlığı bacaklarına yakın şekilde diz altına indir.",
      "Kalçanı öne iterek dik pozisyona dön."
    ],
    ipucu: "Belini bükme; hareket tamamen kalça menteşesinden yapılmalı."
  },
  {
    isim: "Plank",
    kategori: "Karın",
    ekipman: "Ekipmansız",
    seviye: "Başlangıç",
    anaKaslar: ["Tüm Karın (Core)"],
    yardimciKaslar: ["Ön Omuz", "Kalça"],
    anaBolgeler: ["karin"],
    yardimciBolgeler: ["onOmuz", "kalca"],
    adimlar: [
      "Dirseklerini omuzlarının tam altına yerleştir ve parmak uçlarında yüksel.",
      "Başından topuğuna düz bir çizgi oluştur.",
      "Karnını ve kalçanı sıkıp düzenli nefes alarak süreyi tamamla."
    ],
    ipucu: "Belin çukurlaşmaya başlarsa seti bitir veya kalçanı hafif yukarı al."
  },
  {
    isim: "L-Sit (Core & Denge)",
    kategori: "Karın",
    ekipman: "Ekipmansız",
    seviye: "İleri",
    anaKaslar: ["Alt Karın", "Tüm Core"],
    yardimciKaslar: ["Ön Omuz", "Arka Kol (Triceps)", "Ön Bacak"],
    anaBolgeler: ["karin"],
    yardimciBolgeler: ["onOmuz", "triceps", "onBacak"],
    adimlar: [
      "Ellerini yere veya paralel bara koyup omuzlarını aşağı bastırarak kendini kaldır.",
      "Bacaklarını dizlerini bükmeden öne doğru L şeklinde uzat.",
      "Dengeyi koruyarak pozisyonu tut."
    ],
    ipucu: "Başlangıçta dizlerini göğsüne çekerek (Tuck L-Sit) başlayabilirsin."
  },
  {
    isim: "Hanging Leg Raise",
    kategori: "Karın",
    ekipman: "Ekipmansız",
    seviye: "Orta",
    anaKaslar: ["Alt Karın", "Karın"],
    yardimciKaslar: ["Ön Bacak", "Kanat (Tutuş)"],
    anaBolgeler: ["karin"],
    yardimciBolgeler: ["onBacak", "sirt"],
    adimlar: [
      "Barfiks barına asıl, sallanmayı durdur.",
      "Bacaklarını göğsüne doğru yukarı kaldırırken kalçanı hafifçe öne kıvır.",
      "Sallanmadan yavaşça aşağı indir."
    ],
    ipucu: "Bacakları sallamak yerine leğen kemiğini yukarı kıvırmaya odaklan."
  },
  {
    isim: "Russian Twist",
    kategori: "Karın",
    ekipman: "Ekipmansız",
    seviye: "Başlangıç",
    anaKaslar: ["Yan Karın (Oblikler)", "Karın"],
    yardimciKaslar: ["Ön Bacak"],
    anaBolgeler: ["karin"],
    yardimciBolgeler: ["onBacak"],
    adimlar: [
      "Yere otur, dizlerini bük ve gövdeni hafifçe geriye yatır.",
      "Ellerini birleştirip gövdeni bir sağa bir sola çevir.",
      "Her dönüşte yan karın kaslarını sık."
    ],
    ipucu: "Sadece kollarını değil, tüm üst gövdeni (omuzlarını) çevir."
  }
];

let aktifKasFiltresi = "Tümü";
let sadeceEkipmansiz = false;
let aktifBolgeFiltresi = null;
let seciliHareketAdi = hareketRehberi[0].isim;

function vucutSvgOlustur(anaBolgeler, yardimciBolgeler) {
  function renk(bolge) {
    if (anaBolgeler.includes(bolge)) return "#10b981";
    if (yardimciBolgeler.includes(bolge)) return "#f59e0b";
    return "#334155";
  }

  const onSvg =
    '<div class="vucut-figuru">' +
      '<svg viewBox="0 0 120 230">' +
        '<circle cx="60" cy="22" r="14" fill="#475569" />' +
        '<rect x="53" y="36" width="14" height="8" rx="3" fill="#475569" />' +
        '<ellipse data-bolge="onOmuz" style="cursor:pointer" cx="26" cy="54" rx="10" ry="8" fill="' + renk("onOmuz") + '" />' +
        '<ellipse data-bolge="onOmuz" style="cursor:pointer" cx="94" cy="54" rx="10" ry="8" fill="' + renk("onOmuz") + '" />' +
        '<path data-bolge="gogus" style="cursor:pointer" d="M35 46 Q60 44 85 46 L82 72 Q60 76 38 72 Z" fill="' + renk("gogus") + '" />' +
        '<rect data-bolge="karin" style="cursor:pointer" x="42" y="75" width="36" height="44" rx="8" fill="' + renk("karin") + '" />' +
        '<rect data-bolge="biceps" style="cursor:pointer" x="17" y="64" width="12" height="34" rx="6" fill="' + renk("biceps") + '" />' +
        '<rect data-bolge="biceps" style="cursor:pointer" x="91" y="64" width="12" height="34" rx="6" fill="' + renk("biceps") + '" />' +
        '<rect x="15" y="100" width="10" height="28" rx="5" fill="#475569" />' +
        '<rect x="95" y="100" width="10" height="28" rx="5" fill="#475569" />' +
        '<rect data-bolge="onBacak" style="cursor:pointer" x="37" y="123" width="20" height="52" rx="8" fill="' + renk("onBacak") + '" />' +
        '<rect data-bolge="onBacak" style="cursor:pointer" x="63" y="123" width="20" height="52" rx="8" fill="' + renk("onBacak") + '" />' +
        '<rect x="39" y="178" width="15" height="42" rx="6" fill="#475569" />' +
        '<rect x="66" y="178" width="15" height="42" rx="6" fill="#475569" />' +
      "</svg>" +
      "<span>Ön (Kasa Tıkla)</span>" +
    "</div>";

  const arkaSvg =
    '<div class="vucut-figuru">' +
      '<svg viewBox="0 0 120 230">' +
        '<circle cx="60" cy="22" r="14" fill="#475569" />' +
        '<rect x="53" y="36" width="14" height="8" rx="3" fill="#475569" />' +
        '<ellipse data-bolge="arkaOmuz" style="cursor:pointer" cx="26" cy="54" rx="10" ry="8" fill="' + renk("arkaOmuz") + '" />' +
        '<ellipse data-bolge="arkaOmuz" style="cursor:pointer" cx="94" cy="54" rx="10" ry="8" fill="' + renk("arkaOmuz") + '" />' +
        '<path data-bolge="sirt" style="cursor:pointer" d="M35 46 L85 46 L76 96 L44 96 Z" fill="' + renk("sirt") + '" />' +
        '<rect x="44" y="98" width="32" height="16" rx="4" fill="#475569" />' +
        '<rect data-bolge="triceps" style="cursor:pointer" x="17" y="64" width="12" height="34" rx="6" fill="' + renk("triceps") + '" />' +
        '<rect data-bolge="triceps" style="cursor:pointer" x="91" y="64" width="12" height="34" rx="6" fill="' + renk("triceps") + '" />' +
        '<rect x="15" y="100" width="10" height="28" rx="5" fill="#475569" />' +
        '<rect x="95" y="100" width="10" height="28" rx="5" fill="#475569" />' +
        '<rect data-bolge="kalca" style="cursor:pointer" x="37" y="116" width="21" height="22" rx="8" fill="' + renk("kalca") + '" />' +
        '<rect data-bolge="kalca" style="cursor:pointer" x="62" y="116" width="21" height="22" rx="8" fill="' + renk("kalca") + '" />' +
        '<rect data-bolge="arkaBacak" style="cursor:pointer" x="38" y="140" width="19" height="38" rx="7" fill="' + renk("arkaBacak") + '" />' +
        '<rect data-bolge="arkaBacak" style="cursor:pointer" x="63" y="140" width="19" height="38" rx="7" fill="' + renk("arkaBacak") + '" />' +
        '<rect x="39" y="180" width="15" height="40" rx="6" fill="#475569" />' +
        '<rect x="66" y="180" width="15" height="40" rx="6" fill="#475569" />' +
      "</svg>" +
      "<span>Arka (Kasa Tıkla)</span>" +
    "</div>";

  const aciklama =
    '<div style="display:flex; justify-content:center; gap:16px; font-size:0.78rem; margin-top:6px;">' +
      '<span style="color:#10b981;">● Çok İyi Çalıştırır</span>' +
      '<span style="color:#f59e0b;">● Kısmen Çalıştırır</span>' +
    "</div>";

  return '<div class="vucut-harita-kutu">' + onSvg + arkaSvg + "</div>" + aciklama;
}

function hareketDetayCiz(hareket) {
  const detayKutu = document.getElementById("hareket-detay");
  if (!hareket) {
    detayKutu.innerHTML = "<p>Bu filtreye uygun hareket bulunamadı.</p>";
    return;
  }

  const anaRozetler = hareket.anaKaslar
    .map((k) => '<span class="kas-rozet">' + k + "</span>")
    .join("");
  const yardimciRozetler = hareket.yardimciKaslar
    .map((k) => '<span class="kas-rozet" style="color:#f59e0b; border-color:#f59e0b; background:rgba(245,158,11,0.12);">' + k + "</span>")
    .join("");
  const adimHtml = hareket.adimlar.map((a) => "<li>" + a + "</li>").join("");

  const gunSecenekleri = sporProgrami
    .map((s) => '<option value="' + s.gun + '">' + s.gun + " (" + s.baslik + ")</option>")
    .join("");
     
let bolgeMetniHtml = '<div class="calisan-bolgeler-ozet">';

if (hareket.anaKaslar && hareket.anaKaslar.length > 0) {
  bolgeMetniHtml +=
    '<p class="bolge-satir"><span class="nokta-ana">●</span> <strong>Çok İyi Çalıştırır:</strong> ' +
    hareket.anaKaslar.join(", ") +
    "</p>";
}

if (hareket.yardimciKaslar && hareket.yardimciKaslar.length > 0) {
  bolgeMetniHtml +=
    '<p class="bolge-satir"><span class="nokta-yardimci">●</span> <strong>Kısmen Çalıştırır:</strong> ' +
    hareket.yardimciKaslar.join(", ") +
    "</p>";
}

bolgeMetniHtml += "</div>";

  detayKutu.innerHTML =
    '<div class="kart-baslik">' +
      "<span>" + hareket.isim + "</span>" +
      "<small>" + hareket.ekipman + " • " + hareket.seviye + "</small>" +
    "</div>" +
    '<div style="display:flex; flex-direction:column; gap:4px;">' +
      '<div><small style="color:#10b981; font-weight:600; margin-right:6px;">Çok iyi çalıştırır:</small>' + anaRozetler + "</div>" +
      (yardimciRozetler ? '<div><small style="color:#f59e0b; font-weight:600; margin-right:6px;">Kısmen çalıştırır:</small>' + yardimciRozetler + "</div>" : "") +
    "</div>" +
    vucutSvgOlustur(hareket.anaBolgeler, hareket.yardimciBolgeler) +
  bolgeMetniHtml +

    '<h4 style="margin-top: 8px; color: #f1f5f9;">Nasıl Yapılır?</h4>' +
    "<ul>" + adimHtml + "</ul>" +
    '<p style="font-size: 0.85rem; color: #10b981;"><strong>İpucu:</strong> ' + hareket.ipucu + "</p>" +
    '<div class="program-ekle-bar">' +
      '<select id="program-gun-sec">' + gunSecenekleri + "</select>" +
      '<button type="button" id="programa-ekle-btn" class="kucuk-btn">+ Programıma Ekle</button>' +
    "</div>";

  detayKutu.querySelectorAll("[data-bolge]").forEach((kasSekli) => {
    kasSekli.addEventListener("click", () => {
      aktifBolgeFiltresi = kasSekli.dataset.bolge;
      hareketListesiCiz();
    });
  });

  document.getElementById("programa-ekle-btn").addEventListener("click", () => {
    const secilenGun = document.getElementById("program-gun-sec").value;
    const eklenenler = JSON.parse(localStorage.getItem("eklenenHareketler")) || {};
    if (!eklenenler[secilenGun]) eklenenler[secilenGun] = [];
    eklenenler[secilenGun].push(hareket.isim + " 3x10");
    localStorage.setItem("eklenenHareketler", JSON.stringify(eklenenler));
    sporlariCiz();
    kasDengesiCiz();
    alert(hareket.isim + " -> " + secilenGun + " gününe eklendi!");
  });
}

function hareketListesiCiz() {
  const listeKutu = document.getElementById("hareket-secim-listesi");
  listeKutu.innerHTML = "";

  const suzulen = hareketRehberi.filter((h) => {
    const katUygun = aktifKasFiltresi === "Tümü" || h.kategori === aktifKasFiltresi;
    const yurtUygun = !sadeceEkipmansiz || h.ekipman === "Ekipmansız";
    const bolgeUygun = !aktifBolgeFiltresi || h.anaBolgeler.includes(aktifBolgeFiltresi) || h.yardimciBolgeler.includes(aktifBolgeFiltresi);
    return katUygun && yurtUygun && bolgeUygun;
  });

  if (!suzulen.some((h) => h.isim === seciliHareketAdi) && suzulen.length > 0) {
    seciliHareketAdi = suzulen[0].isim;
  }

  suzulen.forEach((h) => {
    const btn = document.createElement("button");
    btn.className = "hareket-oge-btn " + (h.isim === seciliHareketAdi ? "aktif" : "");
    btn.innerHTML = "<span>" + h.isim + "</span><small>" + h.ekipman + "</small>";

    btn.addEventListener("click", () => {
      seciliHareketAdi = h.isim;
      hareketListesiCiz();
    });

    listeKutu.appendChild(btn);
  });

  const secili = suzulen.find((h) => h.isim === seciliHareketAdi);
  hareketDetayCiz(secili);
}

document.querySelectorAll("#kas-filtreleri .filtre-btn").forEach((btn) => {
  if (btn.id === "yurt-filtre-btn") return;
  btn.addEventListener("click", () => {
    document.querySelectorAll("#kas-filtreleri .filtre-btn").forEach((b) => {
      if (b.id !== "yurt-filtre-btn") b.classList.remove("aktif");
    });
    btn.classList.add("aktif");
    aktifKasFiltresi = btn.dataset.kas;
    aktifBolgeFiltresi = null;
    hareketListesiCiz();
  });
});

document.getElementById("yurt-filtre-btn").addEventListener("click", (e) => {
  sadeceEkipmansiz = !sadeceEkipmansiz;
  e.target.classList.toggle("aktif", sadeceEkipmansiz);
  hareketListesiCiz();
});

hareketListesiCiz();
// 11. HAFTALIK & AYLIK KAS DENGESİ ANALİZİ (RADAR GRAFİK)
let kasRadarGrafigi = null;
let analizModu = "haftalik";

function anaKasGrubunaCevir(bolgeId) {
  if (bolgeId === "gogus") return "Göğüs";
  if (bolgeId === "sirt") return "Sırt";
  if (bolgeId === "omuz" || bolgeId === "onOmuz" || bolgeId === "yanOmuz" || bolgeId === "arkaOmuz") return "Omuz";
  if (bolgeId === "biceps" || bolgeId === "on-kol") return "Ön Kol";
  if (bolgeId === "triceps" || bolgeId === "arka-kol") return "Arka Kol";
  if (bolgeId === "karin") return "Karın";
  return "Bacak";
}

function tamamlananGunleriCikar(veri) {
  if (!veri) return [];
  if (Array.isArray(veri)) return veri;
  if (Array.isArray(veri.gunler)) return veri.gunler;
  if (Array.isArray(veri.tamamlananlar)) return veri.tamamlananlar;
  if (veri.tamamlanan && typeof veri.tamamlanan === "object") {
    return Object.keys(veri.tamamlanan).filter(function (g) {
      return veri.tamamlanan[g] === true;
    });
  }
  if (typeof veri === "object") {
    return Object.keys(veri).filter(function (g) {
      return veri[g] === true;
    });
  }
  return [];
}

function gunPuaniniEkle(gunAdi, puanlar, eklenenler) {
  const gunVerisi = sporProgrami.find(function (s) {
    return s.gun === gunAdi;
  });
  if (!gunVerisi) return;

  const gununHareketleri = (gunVerisi.hareketler || []).concat(eklenenler[gunVerisi.gun] || []);

  gununHareketleri.forEach(function (metin) {
    const kucukMetin = metin.toLowerCase();

    hareketRehberi.forEach(function (h) {
      const temizIsim = h.isim.split("(")[0].trim().toLowerCase();
      if (kucukMetin.indexOf(temizIsim) !== -1) {
        (h.anaBolgeler || []).forEach(function (b) {
          puanlar[anaKasGrubunaCevir(b)] += 2;
        });
        (h.yardimciBolgeler || []).forEach(function (b) {
          puanlar[anaKasGrubunaCevir(b)] += 1;
        });
      }
    });
  });
}

function kasDengesiCiz() {
  const tuval = document.getElementById("kas-dengesi-grafik");
  const yorumKutusu = document.getElementById("kas-dengesi-yorum");
  if (!tuval || typeof Chart === "undefined") return;

  const puanlar = {
    "Göğüs": 0,
    "Sırt": 0,
    "Omuz": 0,
    "Ön Kol": 0,
    "Arka Kol": 0,
    "Bacak": 0,
    "Karın": 0
  };

  const eklenenler = JSON.parse(localStorage.getItem("eklenenHareketler") || "{}");
  let toplamTamamlananGun = 0;

  if (analizModu === "haftalik") {
    sporProgrami.forEach(function (gunVerisi) {
      gunPuaniniEkle(gunVerisi.gun, puanlar, eklenenler);
    });
  } else {
    const buHafta = tamamlananGunleriCikar(JSON.parse(localStorage.getItem("tamamlananSporlar") || "{}"));
    const arsiv = JSON.parse(localStorage.getItem("haftaArsivi") || "[]");
    const sonUcHafta = arsiv.slice(-3);

    buHafta.forEach(function (gunAdi) {
      toplamTamamlananGun += 1;
      gunPuaniniEkle(gunAdi, puanlar, eklenenler);
    });

    sonUcHafta.forEach(function (eskiHafta) {
      const eskiGunler = tamamlananGunleriCikar(eskiHafta);
      eskiGunler.forEach(function (gunAdi) {
        toplamTamamlananGun += 1;
        gunPuaniniEkle(gunAdi, puanlar, eklenenler);
      });
    });
  }

  const etiketler = Object.keys(puanlar);
  const degerler = Object.values(puanlar);

  if (kasRadarGrafigi) {
    kasRadarGrafigi.destroy();
  }

  kasRadarGrafigi = new Chart(tuval, {
    type: "radar",
    data: {
      labels: etiketler,
      datasets: [{
        label: analizModu === "haftalik" ? "Haftalık Plan Yükü" : "Son 4 Hafta Gerçekleşen Yük",
        data: degerler,
        backgroundColor: analizModu === "haftalik" ? "rgba(16, 185, 129, 0.25)" : "rgba(59, 130, 246, 0.25)",
        borderColor: analizModu === "haftalik" ? "#10b981" : "#3b82f6",
        pointBackgroundColor: analizModu === "haftalik" ? "#10b981" : "#3b82f6",
        borderWidth: 2
      }]
    },
    options: {
      scales: {
        r: {
          beginAtZero: true,
          ticks: { stepSize: 2, color: "#94a3b8", backdropColor: "transparent" },
          grid: { color: "rgba(148, 163, 184, 0.2)" },
          angleLines: { color: "rgba(148, 163, 184, 0.2)" },
          pointLabels: { color: "#f1f5f9", font: { size: 12 } }
        }
      },
      plugins: {
        legend: { labels: { color: "#f1f5f9" } }
      }
    }
  });

  let enYuksek = etiketler[0];
  let enDusuk = etiketler[0];
  etiketler.forEach(function (etiket) {
    if (puanlar[etiket] > puanlar[enYuksek]) enYuksek = etiket;
    if (puanlar[etiket] < puanlar[enDusuk]) enDusuk = etiket;
  });

  if (analizModu === "aylik" && puanlar[enYuksek] === 0) {
    yorumKutusu.textContent = "Son 4 haftada henüz tamamlanmış antrenman yok. Günleri 'Tamamla' yaptıkça aylık gerçek grafiğin dolacak.";
  } else if (puanlar[enYuksek] === 0) {
    yorumKutusu.textContent = "Henüz eşleşen hareket bulunamadı.";
  } else {
    const baslik = analizModu === "haftalik"
      ? "Haftalık Plan Analizi:"
      : "Aylık Gerçekleşen (" + toplamTamamlananGun + " gün tamamlandı):";

    yorumKutusu.innerHTML =
      "<strong>" + baslik + "</strong> En yoğun bölgen <strong>" +
      enYuksek + "</strong> (" + puanlar[enYuksek] +
      " puan), en az yük alan bölgen <strong>" +
      enDusuk + "</strong> (" + puanlar[enDusuk] + " puan).";
  }
}

const haftalikBtn = document.getElementById("analiz-haftalik-btn");
const aylikBtn = document.getElementById("analiz-aylik-btn");

if (haftalikBtn && aylikBtn) {
  haftalikBtn.addEventListener("click", function () {
    analizModu = "haftalik";
    haftalikBtn.classList.add("aktif");
    aylikBtn.classList.remove("aktif");
    kasDengesiCiz();
  });

  aylikBtn.addEventListener("click", function () {
    analizModu = "aylik";
    aylikBtn.classList.add("aktif");
    haftalikBtn.classList.remove("aktif");
    kasDengesiCiz();
  });
}

kasDengesiCiz();
// 12. AKILLI 1RM VE AĞIRLIK ARTIŞ ÖNERİSİ
function hesapla1RmBilgisi(kayitMetni) {
  if (!kayitMetni) return "";
  const sayilar = kayitMetni.replace(/,/g, ".").match(/\d+(?:\.\d+)?/g);
  if (!sayilar || sayilar.length < 2) return "";

  const kilo = parseFloat(sayilar[0]);
  const tekrar = parseFloat(sayilar[1]);
  if (kilo <= 0 || tekrar <= 0 || tekrar > 30) return "";

  const birRm = Math.round(kilo * (1 + tekrar / 30) * 10) / 10;
  let oneri = "Aynı kiloda 10 tekrara ulaşmayı hedefle.";
  if (tekrar >= 10) {
    oneri = "Güç artışı hazır! Sonraki sette " + (kilo + 2.5) + " kg dene.";
  }

  return (
    '<div class="bir-rm-bilgi" style="font-size: 0.78rem; color: #38bdf8; margin-top: 3px;">' +
    "Tahmini 1RM: <strong>" + birRm + " kg</strong> • " + oneri +
    "</div>"
  );
}
// 13. VERİ YEDEKLEME (JSON İNDİR & YÜKLE)
const yedekAnahtarlari = [
  "tamamlananSporlar",
  "aktifHafta",
  "haftaArsivi",
  "agirlikKayitlari",
  "eklenenHareketler",
  "gunlukSu",
  "sonSuTarihi",
  "benimTariflerim"
];

const yedekIndirBtn = document.getElementById("yedek-indir-btn");
if (yedekIndirBtn) {
  yedekIndirBtn.addEventListener("click", function () {
    const yedekPaketi = {};
    yedekAnahtarlari.forEach(function (anahtar) {
      const deger = localStorage.getItem(anahtar);
      if (deger !== null) {
        yedekPaketi[anahtar] = deger;
      }
    });

    const jsonMetin = JSON.stringify(yedekPaketi, null, 2);
    const dosya = new Blob([jsonMetin], { type: "application/json" });
    const geciciLink = document.createElement("a");
    geciciLink.href = URL.createObjectURL(dosya);
    geciciLink.download = "yasam-panelim-yedek.json";
    geciciLink.click();
    URL.revokeObjectURL(geciciLink.href);
  });
}

const yedekYukleInput = document.getElementById("yedek-yukle-input");
if (yedekYukleInput) {
  yedekYukleInput.addEventListener("change", function (e) {
    const secilenDosya = e.target.files[0];
    if (!secilenDosya) return;

    const okuyucu = new FileReader();
    okuyucu.onload = function (olay) {
      try {
        const icerik = JSON.parse(olay.target.result);
        yedekAnahtarlari.forEach(function (anahtar) {
          if (icerik[anahtar] !== undefined) {
            localStorage.setItem(anahtar, icerik[anahtar]);
          }
        });
        alert("Yedek başarıyla yüklendi! Sayfa yenileniyor.");
        location.reload();
      } catch (hata) {
        alert("Geçersiz yedek dosyası seçildi.");
      }
    };
    okuyucu.readAsText(secilenDosya);
  });
}
// 14. ÇEVRİMDIŞI PWA (SERVICE WORKER)
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js").catch(function (hata) {
    console.log("Service Worker kaydı:", hata);
  });
}

let onerilenDinlenmeSaniye = 90;

function akilliDinlenmeBul(hareketAdi) {
  const ad = hareketAdi.toLowerCase();
  if (
    ad.indexOf("squat") !== -1 ||
    ad.indexOf("leg press") !== -1 ||
    ad.indexOf("pulldown") !== -1 ||
    ad.indexOf("pull") !== -1 ||
    ad.indexOf("barfiks") !== -1 ||
    ad.indexOf("row") !== -1 ||
    ad.indexOf("ağır") !== -1
  ) {
    return { saniye: 150, neden: "Büyük Kas / Ağır Set (Önerilen: 2.5 dk)" };
  }
  if (
    ad.indexOf("şınav") !== -1 ||
    ad.indexOf("push") !== -1 ||
    ad.indexOf("dips") !== -1 ||
    ad.indexOf("omuz") !== -1 ||
    ad.indexOf("göğüs") !== -1
  ) {
    return { saniye: 90, neden: "Orta Kas / İtme Hareketi (Önerilen: 1.5 dk)" };
  }
  return { saniye: 60, neden: "İzole / Küçük Kas & Core (Önerilen: 1 dk)" };
}

// 15. CANLI ANTRENMAN MODU (GUIDED PLAYER)
let modalGunVerisi = null;
let modalHareketler = [];
let modalSira = 0;
let modalSureSayac = null;
let modalGecenSaniye = 0;
let modalDinlenmeSayac = null;
let modalKalanDinlenme = 0;

function sureFormatla(sn) {
  const dk = String(Math.floor(sn / 60)).padStart(2, "0");
  const kal = String(sn % 60).padStart(2, "0");
  return dk + ":" + kal;
}

function modalHareketiGoster() {

  const hareketAdi = modalHareketler[modalSira];
  document.getElementById("modal-ilerleme").textContent =
    "Hareket " + (modalSira + 1) + " / " + modalHareketler.length;
  document.getElementById("modal-hareket-adi").textContent = hareketAdi;

  const dinlenmeBilgisi = akilliDinlenmeBul(hareketAdi);
  onerilenDinlenmeSaniye = dinlenmeBilgisi.saniye;
  document.getElementById("modal-dinlenme-neden").textContent = dinlenmeBilgisi.neden;
  document.getElementById("modal-akilli-dinlen-btn").textContent =
    "Seti Bitir (" + onerilenDinlenmeSaniye + " sn)";

  const anahtar = modalGunVerisi.gun + "-" + modalSira;
  const input = document.getElementById("modal-agirlik-input");
  input.value = agirlikKayitlari[anahtar] || "";
  document.getElementById("modal-1rm-kutu").innerHTML = hesapla1RmBilgisi(input.value);

  document.getElementById("modal-onceki-btn").disabled = modalSira === 0;
  document.getElementById("modal-sonraki-btn").textContent =
    modalSira === modalHareketler.length - 1 ? "Antrenmanı Bitir" : "Sonraki Hareket →";
}

function modalDinlenmeBaslat(saniye) {
  clearInterval(modalDinlenmeSayac);
  modalKalanDinlenme = saniye;
  const gosterge = document.getElementById("modal-dinlenme-gosterge");
  gosterge.textContent = modalKalanDinlenme + " sn";

  modalDinlenmeSayac = setInterval(function () {
    modalKalanDinlenme -= 1;
    if (modalKalanDinlenme <= 0) {
      clearInterval(modalDinlenmeSayac);
      gosterge.textContent = "Süre Doldu!";
      if (typeof bipSesiCal === "function") bipSesiCal();
      if (typeof sesliKonus === "function") {
        sesliKonus("Dinlenme bitti, sıradaki sete geçebilirsin.");
      }
    } else {
      gosterge.textContent = modalKalanDinlenme + " sn";
    }
  }, 1000);
}

function antrenmaniBaslat(gunVerisi) {
  const ekstra = (JSON.parse(localStorage.getItem("eklenenHareketler") || "{}"))[gunVerisi.gun] || [];
  modalGunVerisi = gunVerisi;
  modalHareketler = (gunVerisi.hareketler || []).concat(ekstra);
  if (modalHareketler.length === 0) return;

  modalSira = 0;
  modalGecenSaniye = 0;
  document.getElementById("modal-gun-adi").textContent = gunVerisi.gun + " • " + gunVerisi.baslik;
  document.getElementById("modal-toplam-sure").textContent = "00:00";
  document.getElementById("modal-dinlenme-gosterge").textContent = "Hazır";
  document.getElementById("antrenman-modali").style.display = "flex";

  clearInterval(modalSureSayac);
  modalSureSayac = setInterval(function () {
    modalGecenSaniye += 1;
    document.getElementById("modal-toplam-sure").textContent = sureFormatla(modalGecenSaniye);
  }, 1000);

  modalHareketiGoster();
}

function antrenmanModaliniKapat() {
  clearInterval(modalSureSayac);
  clearInterval(modalDinlenmeSayac);
  document.getElementById("antrenman-modali").style.display = "none";
}

const modalAgirlikInput = document.getElementById("modal-agirlik-input");
if (modalAgirlikInput) {
  modalAgirlikInput.addEventListener("input", function () {
    if (!modalGunVerisi) return;
    const anahtar = modalGunVerisi.gun + "-" + modalSira;
    agirlikKayitlari[anahtar] = modalAgirlikInput.value;
    localStorage.setItem("agirlikKayitlari", JSON.stringify(agirlikKayitlari));
    document.getElementById("modal-1rm-kutu").innerHTML = hesapla1RmBilgisi(modalAgirlikInput.value);
  });
}

const modalKapatBtn = document.getElementById("modal-kapat-btn");
if (modalKapatBtn) {
  modalKapatBtn.addEventListener("click", function () {
    antrenmanModaliniKapat();
    sporlariCiz();
  });
}
const modalAkilliBtn = document.getElementById("modal-akilli-dinlen-btn");
const modal60 = document.getElementById("modal-set-bitir-60");
const modal120 = document.getElementById("modal-set-bitir-120");
if (modalAkilliBtn) modalAkilliBtn.addEventListener("click", function () { modalDinlenmeBaslat(onerilenDinlenmeSaniye); });
if (modal60) modal60.addEventListener("click", function () { modalDinlenmeBaslat(60); });
if (modal120) modal120.addEventListener("click", function () { modalDinlenmeBaslat(120); });

const modalOnceki = document.getElementById("modal-onceki-btn");
const modalSonraki = document.getElementById("modal-sonraki-btn");
if (modalOnceki) {
  modalOnceki.addEventListener("click", function () {
    if (modalSira > 0) {
      modalSira -= 1;
      modalHareketiGoster();
    }
  });
}
if (modalSonraki) {
  modalSonraki.addEventListener("click", function () {
    if (modalSira < modalHareketler.length - 1) {
      modalSira += 1;
      modalHareketiGoster();
    } else {
      const bitenSure = sureFormatla(modalGecenSaniye);
      const tamamlanan = JSON.parse(localStorage.getItem("tamamlananSporlar") || "{}");
      if (Array.isArray(tamamlanan)) {
        if (tamamlanan.indexOf(modalGunVerisi.gun) === -1) tamamlanan.push(modalGunVerisi.gun);
      } else {
        tamamlanan[modalGunVerisi.gun] = true;
      }
      localStorage.setItem("tamamlananSporlar", JSON.stringify(tamamlanan));
      antrenmanModaliniKapat();
      sporlariCiz();
      if (confirm("Tebrikler! " + modalGunVerisi.gun + " antrenmanını " + bitenSure + " sürede tamamladın! Başarı kartını (PNG) indirmek ister misin?")) {
        basariKartiIndir(modalGunVerisi.gun, bitenSure, modalHareketler.length);
      }
    }
  });
}
// 16. KİŞİSEL MAKRO HEDEFİ & GÜNLÜK TAKİP (1. AŞAMA)
const makroBugun = new Date().toLocaleDateString("tr-TR");
if (localStorage.getItem("sonMakroTarihi") !== makroBugun) {
  localStorage.setItem("gunlukMakrolar", JSON.stringify({ kalori: 0, protein: 0, karb: 0, yag: 0, ogunler: [] }));
  localStorage.setItem("sonMakroTarihi", makroBugun);
}

function makroCubuklariCiz() {
  const kutu = document.getElementById("makro-ozet-cubuklar");
  if (!kutu) return;

  const hedef = JSON.parse(localStorage.getItem("makroHedefleri") || "null");
  const bugun = JSON.parse(localStorage.getItem("gunlukMakrolar") || '{"kalori":0,"protein":0,"karb":0,"yag":0,"ogunler":[]}');

  if (!hedef) {
    kutu.innerHTML = '<span style="color: #94a3b8;">Yukarıdan kilo, boy ve yaşını girip hedefini hesapla.</span>';
    return;
  }

  function satirOlustur(baslik, alinan, toplam, birim, renk) {
    const yuzde = Math.min(100, Math.round((alinan / toplam) * 100));
    const kalan = Math.max(0, toplam - alinan);
    return (
      '<div style="margin-bottom: 8px;">' +
      '<div style="display:flex; justify-content:space-between; font-size:0.85rem;">' +
      "<span><strong>" + baslik + ":</strong> " + alinan + " / " + toplam + " " + birim + "</span>" +
      '<span style="color:#94a3b8;">Kalan: ' + kalan + " " + birim + "</span>" +
      "</div>" +
      '<div style="background:#0f172a; height:8px; border-radius:6px; overflow:hidden; margin-top:4px;">' +
      '<div style="width:' + yuzde + "%; background:" + renk + '; height:100%;"></div>' +
      "</div>" +
      "</div>"
    );
  }

  const aktVeri = JSON.parse(localStorage.getItem("gunlukAktivite") || '{"adim":0,"hareketler":[]}');
  const aktKilo = Number(hedef.kilo) > 0 ? Number(hedef.kilo) : 70;
  let aktYakilan = Math.round((Number(aktVeri.adim) || 0) * 0.00057 * aktKilo);
  if (Array.isArray(aktVeri.hareketler)) {
    for (let a = 0; a < aktVeri.hareketler.length; a++) {
      aktYakilan += Number(aktVeri.hareketler[a].kcal) || 0;
    }
  }
  const aktSpor = JSON.parse(localStorage.getItem("tamamlananSporlar") || "[]");
  if (aktSpor.length > 0) aktYakilan += 150;
  const guncelKaloriHedef = Number(hedef.kalori) + aktYakilan;

  kutu.innerHTML =
    satirOlustur("Kalori (+" + aktYakilan + " kcal yakım dahil)", bugun.kalori, guncelKaloriHedef, "kcal", "#38bdf8") +
    satirOlustur("Protein", bugun.protein, hedef.protein, "g", "#10b981") +
    satirOlustur("Karbonhidrat", bugun.karb, hedef.karb, "g", "#f59e0b") +
    satirOlustur("Yağ", bugun.yag, hedef.yag, "g", "#a855f7");
}

const makroHesaplaBtn = document.getElementById("makro-hesapla-btn");
if (makroHesaplaBtn) {
  makroHesaplaBtn.addEventListener("click", function () {
    const kilo = parseFloat(document.getElementById("hedef-kilo").value);
    const boy = parseFloat(document.getElementById("hedef-boy").value);
    const yas = parseFloat(document.getElementById("hedef-yas").value);
    const amac = document.getElementById("hedef-amac").value;

    if (!kilo || !boy || !yas) {
      alert("Lütfen kilo, boy ve yaş bilgilerini gir!");
      return;
    }

    const bmr = 10 * kilo + 6.25 * boy - 5 * yas + 5;
    let kalori = Math.round(bmr * 1.55);
    if (amac === "al") kalori += 300;
    if (amac === "ver") kalori -= 400;

    const protein = Math.round(kilo * 1.8);
    const yag = Math.round(kilo * 0.8);
    const karb = Math.max(50, Math.round((kalori - (protein * 4 + yag * 9)) / 4));

    const hedefler = { kilo: kilo, boy: boy, yas: yas, amac: amac, kalori: kalori, protein: protein, karb: karb, yag: yag };
    localStorage.setItem("makroHedefleri", JSON.stringify(hedefler));
    makroCubuklariCiz();
  });
}

const aiBeslenmeBtn = document.getElementById("ai-beslenme-rehber-btn");
if (aiBeslenmeBtn) {
  aiBeslenmeBtn.addEventListener("click", async function () {
    const apiAnahtari = localStorage.getItem("geminiApiAnahtari");
    const hedef = JSON.parse(localStorage.getItem("makroHedefleri") || "null");
    const cikti = document.getElementById("ai-beslenme-tavsiye");

    if (!apiAnahtari) {
      cikti.textContent = "Önce AI Koç sekmesinden Gemini API anahtarını kaydetmelisin.";
      return;
    }
    if (!hedef) {
      cikti.textContent = "Önce yukarıdan 'Hedefimi Hesapla & Kaydet' butonuna bas.";
      return;
    }

    cikti.textContent = "Kişisel beslenme rehberin hazırlanıyor...";
    const amacMetin = hedef.amac === "al" ? "Temiz kilo alma (lean bulk)" : hedef.amac === "ver" ? "Yağ yakma" : "Kiloyu koruma";
    const istem =
    aiHafizaMetniGetir() +
    "Kullanıcı bilgileri: " + hedef.kilo + " kg, " + hedef.boy + " cm, " + hedef.yas + " yaş. " +
    "Günlük hedefler: " + hedef.kalori + " kcal, " + hedef.protein + "g protein, " + hedef.karb + "g karbonhidrat, " + hedef.yag + "g yağ. " +
    "Yurtta kalan bir öğrenciye göre temiz beslenmek için nelere dikkat etmeli ve pratik neler yiyebilir? Kullanıcıya kesinlikle soru sorma, doğrudan rehberi yaz.";

    const modeller = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3-flash-preview"];
    for (let i = 0; i < modeller.length; i++) {
      try {
        const yanit = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/" + modeller[i] + ":generateContent?key=" + apiAnahtari,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: istem }] }] })
          }
        );
        const veri = await yanit.json();
        if (veri.candidates && veri.candidates[0]) {
          cikti.textContent = veri.candidates[0].content.parts[0].text;
          return;
        }
      } catch (e) {}
    }
    cikti.textContent = "AI şu an yanıt veremedi, birazdan tekrar dene.";
  });
}

makroCubuklariCiz();
// 17. AI ÖĞÜN ANALİZİ & OTOMATİK MAKRO KAYDI (2. AŞAMA)
  function bugunkuOgunleriCiz() {
  const liste = document.getElementById("bugunku-ogunler-listesi");
  if (!liste) return;
  const bugun = JSON.parse(localStorage.getItem("gunlukMakrolar") || '{"ogunler":[]}');
  liste.innerHTML = "";

  (bugun.ogunler || []).forEach(function (o, sira) {
    const li = document.createElement("li");
    li.style.marginBottom = "4px";
    li.innerHTML =
      "<strong>" + (o.yemek || o.ad || o.isim || "Öğün") + "</strong> (" + (o.kalori || o.kcal || 0) + " kcal, " + (o.protein || o.p || 0) + "g P, " + (o.karb || o.k || 0) + "g K, " + (o.yag || o.y || 0) + "g Y)";

    const sil = document.createElement("button");
    sil.type = "button";
    sil.textContent = "🗑️";
    sil.style.cssText = "background:none; border:none; color:#f87171; cursor:pointer; font-weight:700; margin-left:8px;";
    sil.addEventListener("click", function () {
      const guncel = JSON.parse(localStorage.getItem("gunlukMakrolar"));
      const cikarilan = guncel.ogunler.splice(sira, 1)[0];
      guncel.kalori = Math.max(0, guncel.kalori - (cikarilan.kalori || cikarilan.kcal || 0));
      guncel.protein = Math.max(0, guncel.protein - (cikarilan.protein || cikarilan.p || 0));
      guncel.karb = Math.max(0, guncel.karb - (cikarilan.karb || cikarilan.k || 0));
      guncel.yag = Math.max(0, guncel.yag - (cikarilan.yag || cikarilan.y || 0));
      localStorage.setItem("gunlukMakrolar", JSON.stringify(guncel));
      makroCubuklariCiz();
      bugunkuOgunleriCiz();
    });

    li.appendChild(sil);
    liste.appendChild(li);
  });
}


function dosyayiBase64Yap(dosya) {
  return new Promise(function (resolve, reject) {
    const okuyucu = new FileReader();
    okuyucu.onload = function () {
      resolve({
        mimeType: dosya.type || "image/jpeg",
        data: okuyucu.result.split(",")[1]
      });
    };
    okuyucu.onerror = reject;
    okuyucu.readAsDataURL(dosya);
  });
}

const ogunEkleBtn = document.getElementById("ogun-ekle-btn");
if (ogunEkleBtn) {
  ogunEkleBtn.addEventListener("click", async function () {
    const apiAnahtari = localStorage.getItem("geminiApiAnahtari");
    const yazi = document.getElementById("ogun-yazi-input").value.trim();
    const fotoInput = document.getElementById("ogun-foto-input");
    const fotoDosya = fotoInput.files[0];
    const cikti = document.getElementById("ogun-ai-tavsiye");

    if (!apiAnahtari) {
      cikti.textContent = "Önce AI Koç sekmesinden Gemini API anahtarını kaydetmelisin.";
      return;
    }
    if (!yazi && !fotoDosya) {
      cikti.textContent = "Lütfen ne yediğini yaz veya yemeğin fotoğrafını seç.";
      return;
    }

    cikti.textContent = "Öğün analiz ediliyor ve makrolara ekleniyor...";

    const hedef = JSON.parse(localStorage.getItem("makroHedefleri") || '{"kalori":2500,"protein":130,"karb":300,"yag":65}');
    const bugun = JSON.parse(localStorage.getItem("gunlukMakrolar") || '{"kalori":0,"protein":0,"karb":0,"yag":0,"ogunler":[]}');

    const kalanKalori = Math.max(0, hedef.kalori - bugun.kalori);
    const kalanProtein = Math.max(0, hedef.protein - bugun.protein);

    const istem =
      "Kullanıcının yediği öğün: '" + (yazi || "Fotoğraftaki yemek") + "'. " +
      "Bu öğünün yaklaşık kalori, protein, karbonhidrat ve yağ değerlerini tahmin et. " +
      "Ayrıca kullanıcının bu öğün ÖNCESİ kalan açığı " + kalanKalori + " kcal ve " + kalanProtein + "g proteindi. " +
      "Bu öğünü düştükten sonra kalan açığına göre yurtta/evde kolay bulabileceği 1-2 pratik yemek tavsiyesi ver. " +
      "CEVABI SADECE ŞU JSON FORMATINDA VER, BAŞKA HİÇBİR YAZI EKLEME: " +
      '{"yemek": "Kısa yemek adı", "kalori": 0, "protein": 0, "karb": 0, "yag": 0, "tavsiye": "Kalan açığa göre öneri"}';

    const parcalar = [{ text: istem }];
    if (fotoDosya) {
      const resimVeri = await dosyayiBase64Yap(fotoDosya);
      parcalar.push({ inlineData: resimVeri });
    }

    const modeller = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3-flash-preview"];
    for (let i = 0; i < modeller.length; i++) {
      try {
        const yanit = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/" + modeller[i] + ":generateContent?key=" + apiAnahtari,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: parcalar }] })
          }
        );
        const veri = await yanit.json();
        if (veri.candidates && veri.candidates[0]) {
          const hamMetin = veri.candidates[0].content.parts[0].text;
          const eslesme = hamMetin.match(/\{[\s\S]*\}/);
          if (eslesme) {
            const sonuc = JSON.parse(eslesme[0]);
            bugun.kalori += Number(sonuc.kalori) || 0;
            bugun.protein += Number(sonuc.protein) || 0;
            bugun.karb += Number(sonuc.karb) || 0;
            bugun.yag += Number(sonuc.yag) || 0;
            bugun.ogunler = bugun.ogunler || [];
            bugun.ogunler.push({
              yemek: sonuc.yemek || yazi || "Öğün",
              kalori: Number(sonuc.kalori) || 0,
              protein: Number(sonuc.protein) || 0,
              karb: Number(sonuc.karb) || 0,
              yag: Number(sonuc.yag) || 0
            });

            localStorage.setItem("gunlukMakrolar", JSON.stringify(bugun));
            makroCubuklariCiz();
            bugunkuOgunleriCiz();

            cikti.textContent = "Kaydedildi! " + (sonuc.tavsiye || "");
            document.getElementById("ogun-yazi-input").value = "";
            fotoInput.value = "";
            return;
          }
        }
      } catch (e) {}
    }
    cikti.textContent = "Analiz sırasında hata oluştu, birazdan tekrar dene.";
  });
}

bugunkuOgunleriCiz();
// 18. AI YURT ŞEFİ (DOLAPTAKİ MALZEMELERLE TARİF)
const sefUretBtn = document.getElementById("sef-tarif-uret-btn");
if (sefUretBtn) {
  sefUretBtn.addEventListener("click", async function () {
    const apiAnahtari = localStorage.getItem("geminiApiAnahtari");
    const malzemeler = document.getElementById("sef-malzeme-input").value.trim();
    const sonucKutu = document.getElementById("sef-tarif-sonuc");

    if (!apiAnahtari) {
      sonucKutu.textContent = "Önce AI Koç sekmesinden Gemini API anahtarını kaydetmelisin.";
      return;
    }
    if (!malzemeler) {
      sonucKutu.textContent = "Lütfen elindeki malzemeleri yaz.";
      return;
    }

    sonucKutu.textContent = "Kalan makrolarına göre yurt tarifi hazırlanıyor...";

    const hedef = JSON.parse(localStorage.getItem("makroHedefleri") || '{"kalori":2500,"protein":130}');
    const bugun = JSON.parse(localStorage.getItem("gunlukMakrolar") || '{"kalori":0,"protein":0}');
    const kalanKalori = Math.max(0, hedef.kalori - bugun.kalori);
    const kalanProtein = Math.max(0, hedef.protein - bugun.protein);

    const istem =
      "Kullanıcının elindeki malzemeler: '" + malzemeler + "'. " +
      "Bugün kalan açığı: " + kalanKalori + " kcal ve " + kalanProtein + "g protein. " +
      "Bu malzemelerle yurtta kolayca yapılabilecek, kalan açığa uygun 1 pratik tarif üret. " +
      "CEVABI SADECE ŞU JSON FORMATINDA VER: " +
      '{"isim": "Tarif Adı", "protein": "Ör. 35g protein • 450 kcal", "malzemeler": ["Malzeme 1", "Malzeme 2", "Hazırlanış: Kısa yapılış adımı"]}';

    const modeller = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3-flash-preview"];
    for (let i = 0; i < modeller.length; i++) {
      try {
        const yanit = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/" + modeller[i] + ":generateContent?key=" + apiAnahtari,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: istem }] }] })
          }
        );
        const veri = await yanit.json();
        if (veri.candidates && veri.candidates[0]) {
          const eslesme = veri.candidates[0].content.parts[0].text.match(/\{[\s\S]*\}/);
          if (eslesme) {
            const yeniTarif = JSON.parse(eslesme[0]);
            const listeHtml = (yeniTarif.malzemeler || []).map(function (m) {
              return "<li>" + m + "</li>";
            }).join("");

            sonucKutu.innerHTML =
              '<div style="background: rgba(15,23,42,0.6); padding: 12px; border-radius: 10px; border: 1px solid #334155;">' +
              '<strong style="color:#10b981;">' + yeniTarif.isim + "</strong> (" + (yeniTarif.protein || "") + ")" +
              '<ul style="margin: 8px 0; padding-left: 18px;">' + listeHtml + "</ul>" +
              '<button type="button" id="sef-kaydet-btn" class="kucuk-btn">Tariflerime Kaydet</button>' +
              "</div>";

            document.getElementById("sef-kaydet-btn").addEventListener("click", function () {
              tarifler.push({
                isim: yeniTarif.isim,
                protein: yeniTarif.protein || "",
                malzemeler: Array.isArray(yeniTarif.malzemeler) ? yeniTarif.malzemeler : []
              });
              localStorage.setItem("benimTariflerim", JSON.stringify(tarifler));
              tarifleriCiz();
              this.textContent = "Kaydedildi ✓";
              this.disabled = true;
            });
            return;
          }
        }
      } catch (e) {}
    }
    sonucKutu.textContent = "Tarif üretilemedi, birazdan tekrar dene.";
  });
}
// 19. ANTRENMAN SONU İNDİRİLEBİLİR BAŞARI KARTI (CANVAS PNG)
function basariKartiIndir(gunAdi, sureMetni, hareketSayisi) {
  const tuval = document.createElement("canvas");
  tuval.width = 800;
  tuval.height = 1000;
  const ctx = tuval.getContext("2d");

  // Arka plan
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, 800, 1000);

  // Dış çerçeve
  ctx.strokeStyle = "#10b981";
  ctx.lineWidth = 6;
  ctx.strokeRect(30, 30, 740, 940);

  // Üst etiket
  ctx.fillStyle = "#10b981";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText("YAŞAM PANELİM • ANTRENMAN KARNESİ", 70, 100);

  // Tarih
  ctx.fillStyle = "#94a3b8";
  ctx.font = "22px sans-serif";
  ctx.fillText(new Date().toLocaleDateString("tr-TR"), 70, 145);

  // Ana Başlık
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 56px sans-serif";
  ctx.fillText(gunAdi + " Tamamlandı!", 70, 240);

  // İstatistik Kutuları
  const bugunMakro = JSON.parse(localStorage.getItem("gunlukMakrolar") || '{"protein":0,"kalori":0}');
  const suDeger = Number(localStorage.getItem("gunlukSu") || 0);
  const suLitre = suDeger.toFixed(2) + " L";

  const kutular = [
    { baslik: "Toplam Süre", deger: sureMetni, y: 310 },
    { baslik: "Tamamlanan Hareket", deger: hareketSayisi + " Egzersiz", y: 470 },
    { baslik: "Günlük Protein & Kalori", deger: bugunMakro.protein + "g Protein • " + bugunMakro.kalori + " kcal", y: 630 },
    { baslik: "Günlük Su", deger: suLitre, y: 790 }
  ];

  kutular.forEach(function (k) {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(70, k.y, 660, 120);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "22px sans-serif";
    ctx.fillText(k.baslik, 100, k.y + 42);
    ctx.fillStyle = "#10b981";
    ctx.font = "bold 36px sans-serif";
    ctx.fillText(k.deger, 100, k.y + 90);
  });

  // İndirme
  const link = document.createElement("a");
  link.href = tuval.toDataURL("image/png");
  link.download = "antrenman-karnesi-" + gunAdi.toLowerCase() + ".png";
  link.click();
}
// 20. AI FORM & DURUŞ KONTROLÜ
const formFotoInput = document.getElementById("form-foto-input");
const formOnizleme = document.getElementById("form-foto-onizleme");

if (formFotoInput && formOnizleme) {
  formFotoInput.addEventListener("change", function () {
    const dosya = formFotoInput.files[0];
    if (!dosya) {
      formOnizleme.style.display = "none";
      return;
    }
    const okuyucu = new FileReader();
    okuyucu.onload = function (e) {
      formOnizleme.src = e.target.result;
      formOnizleme.style.display = "block";
    };
    okuyucu.readAsDataURL(dosya);
  });
}

const formAnalizBtn = document.getElementById("form-analiz-btn");
if (formAnalizBtn) {
  formAnalizBtn.addEventListener("click", async function () {
    const apiAnahtari = localStorage.getItem("geminiApiAnahtari");
    const hareket = document.getElementById("form-hareket-sec").value;
    const dosya = formFotoInput ? formFotoInput.files[0] : null;
    const cikti = document.getElementById("form-analiz-sonuc");

    if (!apiAnahtari) {
      cikti.textContent = "Önce AI Koç sekmesinden Gemini API anahtarını kaydetmelisin.";
      return;
    }
    if (!dosya) {
      cikti.textContent = "Lütfen kontrol edilecek hareket fotoğrafını seç.";
      return;
    }

    cikti.textContent = "Duruşun ve eklem açıların analiz ediliyor...";

    const istem =
      "Sen bir spor biyomekaniği ve form koçusun. Kullanıcı '" + hareket + "' hareketini yaparken fotoğrafını attı. " +
      "Lütfen şu 3 başlıkta kısa ve net değerlendirme yap: " +
      "1) Doğru görünen noktalar, 2) Omurga/bel/eklem açılarında dikkat edilmesi gereken veya hatalı olabilecek noktalar, " +
      "3) Bir sonraki sette formu düzeltmek için tek cümlelik somut ipucu.";

    const resimVeri = await dosyayiBase64Yap(dosya);
    const modeller = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3-flash-preview"];

    for (let i = 0; i < modeller.length; i++) {
      try {
        const yanit = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/" + modeller[i] + ":generateContent?key=" + apiAnahtari,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: istem }, { inlineData: resimVeri }] }] })
          }
        );
        const veri = await yanit.json();
        if (veri.candidates && veri.candidates[0]) {
          cikti.textContent = veri.candidates[0].content.parts[0].text;
          return;
        }
      } catch (e) {}
    }
    cikti.textContent = "Form analizi şu an yapılamadı, birazdan tekrar dene.";
  });
}
// 21. AI KİŞİSEL HAFIZASI (TÜM AI ÖZELLİKLERİNE BAĞLI)
const aiHafizaInput = document.getElementById("ai-hafiza-input");
const aiHafizaKaydetBtn = document.getElementById("ai-hafiza-kaydet-btn");
const aiHafizaDurum = document.getElementById("ai-hafiza-durum");

if (aiHafizaInput) {
  aiHafizaInput.value = localStorage.getItem("aiKullaniciHafizasi") || "";
}

if (aiHafizaKaydetBtn && aiHafizaInput) {
  aiHafizaKaydetBtn.addEventListener("click", function () {
    localStorage.setItem("aiKullaniciHafizasi", aiHafizaInput.value.trim());
    if (aiHafizaDurum) {
      aiHafizaDurum.textContent = "Kaydedildi ✓";
      setTimeout(function () { aiHafizaDurum.textContent = ""; }, 2000);
    }
  });
}

function aiHafizaMetniGetir() {
  const not = localStorage.getItem("aiKullaniciHafizasi");
  if (!not) return "";
  return "KULLANICI ÖZEL NOTLARI (BUNLARI KESİNLİKLE DİKKATE AL): " + not + ". ";
}
// 22. EKSİK MAKROYA GÖRE OTOMATİK MARKET LİSTESİ
function marketListesiniCiz() {
  const ul = document.getElementById("market-listesi-ul");
  if (!ul) return;

  const liste = JSON.parse(localStorage.getItem("marketListesi") || "[]");
  ul.innerHTML = "";

  if (liste.length === 0) {
    ul.innerHTML = '<li style="color:#94a3b8; font-size:0.85rem;">Henüz liste oluşturulmadı.</li>';
    return;
  }

  liste.forEach(function (urun, sira) {
    const li = document.createElement("li");
    li.style.cssText = "display:flex; align-items:center; gap:10px; padding:6px 0; border-bottom:1px solid rgba(51,65,85,0.5);";

    const kutu = document.createElement("input");
    kutu.type = "checkbox";
    kutu.checked = Boolean(urun.alindi);
    kutu.addEventListener("change", function () {
      const guncel = JSON.parse(localStorage.getItem("marketListesi") || "[]");
      if (guncel[sira]) {
        guncel[sira].alindi = kutu.checked;
        localStorage.setItem("marketListesi", JSON.stringify(guncel));
        marketListesiniCiz();
      }
    });

    const yazi = document.createElement("span");
    yazi.textContent = urun.ad;
    if (urun.alindi) {
      yazi.style.textDecoration = "line-through";
      yazi.style.color = "#64748b";
    }

    li.appendChild(kutu);
    li.appendChild(yazi);
    ul.appendChild(li);
  });
}

const marketOlusturBtn = document.getElementById("market-olustur-btn");
if (marketOlusturBtn) {
  marketOlusturBtn.addEventListener("click", async function () {
    const apiAnahtari = localStorage.getItem("geminiApiAnahtari");
    const durum = document.getElementById("market-durum");

    if (!apiAnahtari) {
      durum.textContent = "Önce AI Koç sekmesinden Gemini API anahtarını kaydetmelisin.";
      return;
    }

    durum.textContent = "Hedeflerine uygun haftalık yurt market listesi hazırlanıyor...";
    const hedef = JSON.parse(localStorage.getItem("makroHedefleri") || '{"kalori":2500,"protein":130,"karb":300,"yag":65}');
    const bugun = JSON.parse(localStorage.getItem("gunlukMakrolar") || '{"protein":0}');
    const kalanProtein = Math.max(0, hedef.protein - bugun.protein);

    const istem =
      aiHafizaMetniGetir() +
      "Kullanıcının günlük hedefi " + hedef.kalori + " kcal ve " + hedef.protein + "g protein. " +
      "Bugün henüz " + kalanProtein + "g protein açığı var. " +
      "Yurtta kalan bir öğrencinin bu hedefleri tutturabilmesi için 1 haftalık pratik, bütçe dostu market alışveriş listesi çıkar (7-10 kalem, miktarıyla). " +
      'CEVABI SADECE JSON DİZİSİ OLARAK VER, BAŞKA YAZI YAZMA: ["Örnek 1", "Örnek 2"]';

    const modeller = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3-flash-preview"];
    for (let i = 0; i < modeller.length; i++) {
      try {
        const yanit = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/" + modeller[i] + ":generateContent?key=" + apiAnahtari,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: istem }] }] })
          }
        );
        const veri = await yanit.json();
        if (veri.candidates && veri.candidates[0]) {
          const eslesme = veri.candidates[0].content.parts[0].text.match(/\[[\s\S]*\]/);
          if (eslesme) {
            const urunler = JSON.parse(eslesme[0]).map(function (u) {
              return { ad: u, alindi: false };
            });
            localStorage.setItem("marketListesi", JSON.stringify(urunler));
            marketListesiniCiz();
            durum.textContent = "Market listen hazır!";
            return;
          }
        }
      } catch (e) {}
    }
    durum.textContent = "Liste oluşturulamadı, birazdan tekrar dene.";
  });
}

const marketTemizleBtn = document.getElementById("market-temizle-btn");
if (marketTemizleBtn) {
  marketTemizleBtn.addEventListener("click", function () {
    const liste = JSON.parse(localStorage.getItem("marketListesi") || "[]");
    const kalanlar = liste.filter(function (u) { return !u.alindi; });
    localStorage.setItem("marketListesi", JSON.stringify(kalanlar));
    marketListesiniCiz();
  });
}

marketListesiniCiz();
// 23. HAFTALIK KENDİNİ GÜNCELLEYEN AI PROGRAM MOTORU
const aiOptimizeBtn = document.getElementById("ai-program-optimize-btn");
if (aiOptimizeBtn) {
  aiOptimizeBtn.addEventListener("click", async function () {
    const apiAnahtari = localStorage.getItem("geminiApiAnahtari");
    const sonucKutu = document.getElementById("ai-optimize-sonuc");

    if (!apiAnahtari) {
      sonucKutu.textContent = "Önce AI Koç sekmesinden Gemini API anahtarını kaydetmelisin.";
      return;
    }

    sonucKutu.textContent = "Programın, ağırlıkların ve kas dengen analiz ediliyor...";

    const eklenenler = JSON.parse(localStorage.getItem("eklenenHareketler") || "{}");
    const programOzet = sporProgrami.map(function (s) {
      const tumu = (s.hareketler || []).concat(eklenenler[s.gun] || []);
      return s.gun + " (" + s.baslik + "): " + tumu.join(", ");
    }).join(" | ");

    const istem =
      aiHafizaMetniGetir() +
      "Kullanıcının mevcut haftalık programı: " + programOzet + ". " +
      "Kayıtlı ağırlık verileri: " + JSON.stringify(agirlikKayitlari) + ". " +
      "Eksik kalan kas gruplarını dengelemek için bu programa 1 veya 2 net hareket eklemesi öner (sadece mevcut gün isimlerinden Pazartesi, Salı, Çarşamba, Perşembe, Cuma, Cumartesi, Pazar kullan). " +
      "CEVABI SADECE ŞU JSON FORMATINDA VER: " +
      '{"ozet": "Neden bu eklemeleri önerdiğinin 2 cümlelik açıklaması", "eklemeler": [{"gun": "Salı", "hareket": "Hammer Curl 3x12"}]}';

    const modeller = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3-flash-preview"];
    for (let i = 0; i < modeller.length; i++) {
      try {
        const yanit = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/" + modeller[i] + ":generateContent?key=" + apiAnahtari,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: istem }] }] })
          }
        );
        const veri = await yanit.json();
        if (veri.candidates && veri.candidates[0]) {
          const eslesme = veri.candidates[0].content.parts[0].text.match(/\{[\s\S]*\}/);
          if (eslesme) {
            const oneri = JSON.parse(eslesme[0]);
            const listeHtml = (oneri.eklemeler || []).map(function (e) {
              return "<li><strong>" + e.gun + ":</strong> " + e.hareket + "</li>";
            }).join("");

            sonucKutu.innerHTML =
              '<div style="background: rgba(15,23,42,0.6); padding: 12px; border-radius: 10px; border: 1px solid #334155;">' +
              "<p style=\"margin:0 0 8px; color:#94a3b8;\">" + (oneri.ozet || "") + "</p>" +
              '<ul style="margin: 0 0 10px; padding-left: 18px;">' + listeHtml + "</ul>" +
              '<button type="button" id="ai-oneri-uygula-btn" class="kucuk-btn">Öneriyi Programıma Uygula</button>' +
              "</div>";

            document.getElementById("ai-oneri-uygula-btn").addEventListener("click", function () {
              const guncel = JSON.parse(localStorage.getItem("eklenenHareketler") || "{}");
              (oneri.eklemeler || []).forEach(function (e) {
                const gecerliGun = sporProgrami.some(function (s) { return s.gun === e.gun; });
                if (gecerliGun && e.hareket) {
                  if (!guncel[e.gun]) guncel[e.gun] = [];
                  guncel[e.gun].push(e.hareket);
                }
              });
              localStorage.setItem("eklenenHareketler", JSON.stringify(guncel));
              sporlariCiz();
              if (typeof kasDengesiCiz === "function") kasDengesiCiz();
              this.textContent = "Programına Uygulandı ✓";
              this.disabled = true;
            });
            return;
          }
        }
      } catch (e) {}
    }
    sonucKutu.textContent = "Optimizasyon şu an yapılamadı, birazdan tekrar dene.";
  });
}
// 24. ELLER SERBEST SESLİ KOMUT (WEB SPEECH RECOGNITION)
const sesliKomutBtn = document.getElementById("modal-sesli-komut-btn");
const sesliDurum = document.getElementById("modal-sesli-durum");

if (sesliKomutBtn) {
  sesliKomutBtn.addEventListener("click", function () {
    const SesTanima = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SesTanima) {
      if (sesliDurum) sesliDurum.textContent = "Bu tarayıcı sesli komutu desteklemiyor (Chrome veya Edge kullan).";
      return;
    }

    const tanima = new SesTanima();
    tanima.lang = "tr-TR";
    tanima.interimResults = false;
    tanima.maxAlternatives = 1;

    if (sesliDurum) sesliDurum.textContent = "Dinleniyor... Konuşabilirsin.";

    tanima.onresult = function (olay) {
      const komut = olay.results[0][0].transcript.toLowerCase();
      if (sesliDurum) sesliDurum.textContent = 'Algılanan: "' + komut + '"';

      if (komut.indexOf("bitir") !== -1 || komut.indexOf("dinlen") !== -1) {
        const btn = document.getElementById("modal-akilli-dinlen-btn");
        if (btn) btn.click();
      } else if (komut.indexOf("sonraki") !== -1 || komut.indexOf("ileri") !== -1) {
        const btn = document.getElementById("modal-sonraki-btn");
        if (btn) btn.click();
      } else if (komut.indexOf("önceki") !== -1 || komut.indexOf("geri") !== -1) {
        const btn = document.getElementById("modal-onceki-btn");
        if (btn) btn.click();
      } else {
        const sayilar = komut.replace(/,/g, ".").match(/\d+(?:\.\d+)?/g);
        if (sayilar && sayilar.length >= 2) {
          const input = document.getElementById("modal-agirlik-input");
          if (input) {
            input.value = sayilar[0] + " x " + sayilar[1];
            input.dispatchEvent(new Event("input"));
            if (typeof sesliKonus === "function") {
              sesliKonus(sayilar[0] + " kilo " + sayilar[1] + " tekrar kaydedildi.");
            }
          }
        }
      }
    };

    tanima.onerror = function (hata) {
      if (sesliDurum) sesliDurum.textContent = "Mikrofon hatası: " + hata.error;
    };

    tanima.start();
  });
}
// 25. AŞIRI YÜKLENME (OVERTRAINING) & DELOAD ALGORİTMASI
function deloadAnalizCiz() {
  const alan = document.getElementById("deload-skor-alani");
  const btn = document.getElementById("deload-mod-btn");
  if (!alan) return;

  const tamamlananHam = JSON.parse(localStorage.getItem("tamamlananSporlar") || "{}");
  const buHaftaGun = Array.isArray(tamamlananHam)
    ? tamamlananHam.length
    : Object.keys(tamamlananHam).filter(function (k) { return tamamlananHam[k] === true; }).length;

  const arsiv = JSON.parse(localStorage.getItem("haftaArsivi") || "[]");
  let agirSetSayisi = 0;

  Object.keys(agirlikKayitlari || {}).forEach(function (anahtar) {
    const metin = String(agirlikKayitlari[anahtar] || "").replace(/,/g, ".");
    const sayilar = metin.match(/\d+(?:\.\d+)?/g);
    if (sayilar && sayilar.length >= 2) {
      const tekrar = parseFloat(sayilar[1]);
      if (tekrar > 0 && tekrar <= 8) {
        agirSetSayisi += 1;
      }
    }
  });

  const hedef = JSON.parse(localStorage.getItem("makroHedefleri") || '{"protein":130}');
  const bugun = JSON.parse(localStorage.getItem("gunlukMakrolar") || '{"protein":0}');
  const proteinOrani = hedef.protein > 0 ? bugun.protein / hedef.protein : 1;

  // 0-100 arası Risk Skoru Hesabı
  let skor = buHaftaGun * 10 + Math.min(30, agirSetSayisi * 5);
  if (arsiv.length >= 3) skor += 15;
  if (proteinOrani < 0.5) skor += 15;
  skor = Math.min(100, skor);

  let durumRenk = "#10b981";
  let durumBaslik = "Toparlanma İyi (Normal Yük)";
  let tavsiye = "Sinir sistemin ve kasların hazır. Planına tam gaz devam edebilirsin.";

  if (skor > 70) {
    durumRenk = "#ef4444";
    durumBaslik = "Yüksek Yük / Overtraining Riski!";
    tavsiye = "Çok fazla ağır set ve yoğunluk birikmiş. Bu hafta Deload (ağırlıkları %30 ve setleri yarıya düşürme) önerilir.";
  } else if (skor > 40) {
    durumRenk = "#f59e0b";
    durumBaslik = "Orta Yorgunluk (Dikkatli İlerle)";
    tavsiye = "Antrenman hacmin yükseliyor. Proteinini tamamla ve uykunu aksatma.";
  }

  const deloadAcik = localStorage.getItem("deloadModu") === "acik";
  const deloadUyarisi = deloadAcik
    ? '<div style="margin-top:8px; padding:8px; background:rgba(245,158,11,0.15); border:1px solid #f59e0b; border-radius:8px; color:#fbbf24;"><strong>DELOAD MODU AKTİF:</strong> Bu hafta tüm hareketlerde setleri yarıya indir ve tükenişe gitme.</div>'
    : "";

  alan.innerHTML =
    '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">' +
    '<strong style="color:' + durumRenk + ';">' + durumBaslik + "</strong>" +
    '<span style="font-weight:bold; color:' + durumRenk + ';">Risk Skoru: ' + skor + " / 100</span>" +
    "</div>" +
    '<div style="background:#0f172a; height:8px; border-radius:6px; overflow:hidden; margin-bottom:8px;">' +
    '<div style="width:' + skor + "%; background:" + durumRenk + '; height:100%;"></div>' +
    "</div>" +
    '<p style="margin:0; color:#94a3b8; font-size:0.85rem;">' + tavsiye +
    " (Bu hafta: " + buHaftaGun + " gün • Ağır set: " + agirSetSayisi + ")</p>" +
    deloadUyarisi;

  if (btn) {
    btn.textContent = deloadAcik ? "Deload Modunu Kapat" : "Deload Modunu Aç";
    if (deloadAcik) btn.classList.add("aktif");
    else btn.classList.remove("aktif");
  }
}

const deloadBtn = document.getElementById("deload-mod-btn");
if (deloadBtn) {
  deloadBtn.addEventListener("click", function () {
    const suAnAcik = localStorage.getItem("deloadModu") === "acik";
    localStorage.setItem("deloadModu", suAnAcik ? "kapali" : "acik");
    deloadAnalizCiz();
  });
}

deloadAnalizCiz();
// 26. ÇOK SAYFALI PROFESYONEL PDF GELİŞİM RAPORU (jsPDF)
function trTemizle(metin) {
  return String(metin || "")
    .replace(/ğ/g, "g").replace(/Ğ/g, "G")
    .replace(/ü/g, "u").replace(/Ü/g, "U")
    .replace(/ş/g, "s").replace(/Ş/g, "S")
    .replace(/ı/g, "i").replace(/İ/g, "I")
    .replace(/ö/g, "o").replace(/Ö/g, "O")
    .replace(/ç/g, "c").replace(/Ç/g, "C");
}

const pdfRaporBtn = document.getElementById("pdf-rapor-btn");
if (pdfRaporBtn) {
  pdfRaporBtn.addEventListener("click", function () {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      alert("PDF kütüphanesi henüz yüklenmedi, internet bağlantını kontrol edip sayfayı yenile.");
      return;
    }

    const jsPDF = window.jspdf.jsPDF;
    const doc = new jsPDF();

    // --- 1. SAYFA: GENEL ÖZET & RADAR GRAFİK ---
    doc.setFontSize(20);
    doc.setTextColor(16, 185, 129);
    doc.text("YASAM PANELIM - GELISIM RAPORU", 15, 20);

    doc.setFontSize(11);
    doc.setTextColor(100, 116, 139);
    doc.text("Tarih: " + new Date().toLocaleDateString("tr-TR"), 15, 28);

    doc.setDrawColor(203, 213, 225);
    doc.line(15, 32, 195, 32);

    const hedef = JSON.parse(localStorage.getItem("makroHedefleri") || '{"kalori":0,"protein":0,"karb":0,"yag":0}');
    const bugun = JSON.parse(localStorage.getItem("gunlukMakrolar") || '{"kalori":0,"protein":0,"karb":0,"yag":0}');
    const suMl = Number(localStorage.getItem("gunlukSu") || 0);
    const deload = localStorage.getItem("deloadModu") === "acik" ? "AKTIF" : "Normal Yuk";

    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text("1. Gunluk Beslenme & Toparlanma Ozeti", 15, 44);

    doc.setFontSize(11);
    doc.text("- Gunluk Su: " + (suMl / 1000).toFixed(2) + " L", 20, 54);
    doc.text("- Kalori: " + bugun.kalori + " / " + hedef.kalori + " kcal", 20, 62);
    doc.text("- Protein: " + bugun.protein + " / " + hedef.protein + " g", 20, 70);
    doc.text("- Antrenman Modu: " + deload, 20, 78);

    doc.setFontSize(13);
    doc.text("2. Haftalik Kas Dengesi Analizi", 15, 95);

    const radarTuval = document.getElementById("kas-dengesi-grafik");
    if (radarTuval && radarTuval.width > 0) {
      const grafikResim = radarTuval.toDataURL("image/png");
      doc.addImage(grafikResim, "PNG", 30, 102, 145, 115);
    }

    const yorum = document.getElementById("kas-dengesi-yorum");
    if (yorum && yorum.textContent) {
      const satirlar = doc.splitTextToSize(trTemizle(yorum.textContent), 175);
      doc.setFontSize(10);
      doc.text(satirlar, 15, 228);
    }

    // --- 2. SAYFA: AGIRLIK KAYITLARI & 1RM REKORLARI ---
    doc.addPage();
    doc.setFontSize(16);
    doc.setTextColor(16, 185, 129);
    doc.text("3. KAYITLI AGIRLIKLAR & TAHMINI 1RM", 15, 20);

    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    let y = 35;

    const kayitAnahtarlari = Object.keys(agirlikKayitlari || {});
    if (kayitAnahtarlari.length === 0) {
      doc.text("Henuz kayitli agirlik bulunmuyor.", 15, y);
    } else {
      kayitAnahtarlari.forEach(function (anahtar) {
        const deger = agirlikKayitlari[anahtar];
        if (!deger) return;

        let rmEk = "";
        const sayilar = String(deger).replace(/,/g, ".").match(/\d+(?:\.\d+)?/g);
        if (sayilar && sayilar.length >= 2) {
          const k = parseFloat(sayilar[0]);
          const t = parseFloat(sayilar[1]);
          if (k > 0 && t > 0 && t <= 30) {
            rmEk = "  [Tahmini 1RM: " + (Math.round(k * (1 + t / 30) * 10) / 10) + " kg]";
          }
        }

        if (y > 275) {
          doc.addPage();
          y = 20;
        }
        doc.text(trTemizle("- " + anahtar + ": " + deger + rmEk), 15, y);
        y += 9;
      });
    }

    doc.save("yasam-panelim-rapor.pdf");
  });
}
// 27. AKILLI BİLDİRİM & HATIRLATICI SİSTEMİ
function bildirimGonder(baslik, mesaj) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.ready
      .then(function (kayit) {
        kayit.showNotification(baslik, {
          body: mesaj,
          vibrate: [200, 100, 200]
        });
      })
      .catch(function () {
        new Notification(baslik, { body: mesaj });
      });
  } else {
    new Notification(baslik, { body: mesaj });
  }
}

const bildirimBtn = document.getElementById("bildirim-izin-btn");
if (bildirimBtn) {
  if ("Notification" in window && Notification.permission === "granted" && localStorage.getItem("bildirimAktif") === "evet") {
    bildirimBtn.textContent = "Bildirimler Açık ✓";
    bildirimBtn.classList.add("aktif");
  }

  bildirimBtn.addEventListener("click", function () {
    if (!("Notification" in window)) {
      alert("Bu tarayıcı bildirimleri desteklemiyor.");
      return;
    }

    Notification.requestPermission().then(function (izin) {
      if (izin === "granted") {
        localStorage.setItem("bildirimAktif", "evet");
        bildirimBtn.textContent = "Bildirimler Açık ✓";
        bildirimBtn.classList.add("aktif");
        bildirimGonder("Yaşam Panelim", "Harika! Hatırlatıcı bildirimlerin artık aktif.");
      } else {
        alert("Bildirim izni verilmedi. Tarayıcı ayarlarından izin verebilirsin.");
      }
    });
  });
}

function gunlukHatirlatmaKontrol() {
  if (localStorage.getItem("bildirimAktif") !== "evet") return;
  const saat = new Date().getHours();
  const bugun = new Date().toLocaleDateString("tr-TR");
  if (saat < 16 || localStorage.getItem("sonBildirimTarihi") === bugun) return;

  const suDeger = Number(localStorage.getItem("gunlukSu") || 0);
  if (suDeger < 2) {
    bildirimGonder("Su Hatırlatıcısı", "Bugün şu ana kadar " + suDeger.toFixed(2) + " L su içtin. Hedefe ulaşmayı unutma!");
    localStorage.setItem("sonBildirimTarihi", bugun);
  }
}

setInterval(gunlukHatirlatmaKontrol, 30 * 60 * 1000);
// 28. CANLI KAMERA İLE AI TEKRAR SAYACI (MEDIAPIPE POSE)
let poseNesnesi = null;
let poseKameraAkisi = null;
let poseCalisiyor = false;
let poseTekrar = 0;
let poseAsama = "yukari";

function aciHesapla(a, b, c) {
  const radyan = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let aci = Math.abs((radyan * 180.0) / Math.PI);
  if (aci > 180.0) aci = 360.0 - aci;
  return Math.round(aci);
}

function poseKareIsle(sonuclar) {
  const tuval = document.getElementById("pose-canvas");
  if (!tuval) return;
  const ctx = tuval.getContext("2d");

  ctx.save();
  ctx.clearRect(0, 0, tuval.width, tuval.height);
  ctx.drawImage(sonuclar.image, 0, 0, tuval.width, tuval.height);

  if (sonuclar.poseLandmarks) {
    if (typeof window.drawConnectors === "function" && window.POSE_CONNECTIONS) {
      window.drawConnectors(ctx, sonuclar.poseLandmarks, window.POSE_CONNECTIONS, { color: "#10b981", lineWidth: 3 });
    }
    if (typeof window.drawLandmarks === "function") {
      window.drawLandmarks(ctx, sonuclar.poseLandmarks, { color: "#38bdf8", lineWidth: 2, radius: 3 });
    }

    const secim = document.getElementById("pose-hareket-sec").value;
    const noktalar = sonuclar.poseLandmarks;
    let aci = 0;

    if (secim === "sinav") {
      aci = aciHesapla(noktalar[11], noktalar[13], noktalar[15]);
      if (aci < 95) poseAsama = "asagi";
      if (aci > 155 && poseAsama === "asagi") {
        poseAsama = "yukari";
        poseTekrar += 1;
        if (typeof sesliKonus === "function") sesliKonus(String(poseTekrar));
      }
    } else if (secim === "curl") {
      aci = aciHesapla(noktalar[11], noktalar[13], noktalar[15]);
      if (aci > 145) poseAsama = "asagi";
      if (aci < 50 && poseAsama === "asagi") {
        poseAsama = "yukari";
        poseTekrar += 1;
        if (typeof sesliKonus === "function") sesliKonus(String(poseTekrar));
      }
    } else if (secim === "press") {
      aci = aciHesapla(noktalar[11], noktalar[13], noktalar[15]);
      if (aci < 85) poseAsama = "asagi";
      if (aci > 155 && poseAsama === "asagi") {
        poseAsama = "yukari";
        poseTekrar += 1;
        if (typeof sesliKonus === "function") sesliKonus(String(poseTekrar));
      }
    } else {
      aci = aciHesapla(noktalar[23], noktalar[25], noktalar[27]);
      if (aci < 100) poseAsama = "asagi";
      if (aci > 160 && poseAsama === "asagi") {
        poseAsama = "yukari";
        poseTekrar += 1;
        if (typeof sesliKonus === "function") sesliKonus(String(poseTekrar));
      }
    }
    
    document.getElementById("pose-tekrar-sayi").textContent = poseTekrar;
    document.getElementById("pose-aci-deger").textContent = aci + "°";
    document.getElementById("pose-durum-yazi").textContent = poseAsama === "asagi" ? "İniş algılandı!" : "Yukarı pozisyon";
  }

  ctx.restore();
}

const poseBaslatBtn = document.getElementById("pose-baslat-btn");
const poseDurdurBtn = document.getElementById("pose-durdur-btn");

if (poseBaslatBtn) {
  poseBaslatBtn.addEventListener("click", async function () {
    if (typeof window.Pose === "undefined") {
      alert("MediaPipe kütüphanesi henüz yüklenmedi, internet bağlantını kontrol et.");
      return;
    }

    const video = document.getElementById("pose-video");
    const durum = document.getElementById("pose-durum-yazi");
    poseTekrar = 0;
    poseAsama = "yukari";
    document.getElementById("pose-tekrar-sayi").textContent = "0";
    durum.textContent = "Kamera ve model başlatılıyor...";

    if (!poseNesnesi) {
      poseNesnesi = new window.Pose({
        locateFile: function (dosya) {
          return "https://cdn.jsdelivr.net/npm/@mediapipe/pose/" + dosya;
        }
      });
      poseNesnesi.setOptions({
        modelComplexity: 0,
        smoothLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
      });
      poseNesnesi.onResults(poseKareIsle);
    }

    try {
      poseKameraAkisi = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
      video.srcObject = poseKameraAkisi;
      await video.play();
      poseCalisiyor = true;
      durum.textContent = "Aktif! Hareket edebilirsin.";

      async function kareGonder() {
        if (!poseCalisiyor) return;
        if (video.readyState >= 2) {
          await poseNesnesi.send({ image: video });
        }
        requestAnimationFrame(kareGonder);
      }
      kareGonder();
    } catch (hata) {
      durum.textContent = "Kamera açılamadı: " + hata.message;
    }
  });
}

if (poseDurdurBtn) {
  poseDurdurBtn.addEventListener("click", function () {
    poseCalisiyor = false;
    if (poseKameraAkisi) {
      poseKameraAkisi.getTracks().forEach(function (t) { t.stop(); });
      poseKameraAkisi = null;
    }
    document.getElementById("pose-durum-yazi").textContent = "Durduruldu.";
  });
}
// 29. KAMERA İLE MARKET BARKOD OKUYUCU (OPEN FOOD FACTS API)
let barkodTarayici = null;

async function barkodUrunGetir(kod) {
  const sonucKutu = document.getElementById("barkod-sonuc-kutu");
  if (!kod || !sonucKutu) return;

  sonucKutu.textContent = "Ürün veritabanında aranıyor (" + kod + ")...";

  try {
    const yanit = await fetch("https://world.openfoodfacts.org/api/v2/product/" + encodeURIComponent(kod.trim()) + ".json");
    const veri = await yanit.json();

    if (veri.status !== 1 || !veri.product) {
      sonucKutu.textContent = "Bu barkod veritabanında bulunamadı. Fotoğraf/yazı ile öğün eklemeyi kullanabilirsin.";
      return;
    }

    const urun = veri.product;
    const besin = urun.nutriments || {};
    const ad = urun.product_name || urun.brands || "Bilinmeyen Ürün";
    const kcal100 = Math.round(Number(besin["energy-kcal_100g"] || 0));
    const pro100 = Math.round(Number(besin["proteins_100g"] || 0) * 10) / 10;
    const karb100 = Math.round(Number(besin["carbohydrates_100g"] || 0) * 10) / 10;
    const yag100 = Math.round(Number(besin["fat_100g"] || 0) * 10) / 10;

    sonucKutu.innerHTML =
      '<div style="background: rgba(15,23,42,0.6); padding: 12px; border-radius: 10px; border: 1px solid #334155;">' +
      '<strong style="color:#10b981;">' + ad + "</strong>" +
      '<p style="margin:6px 0; font-size:0.85rem; color:#94a3b8;">100g Değerleri: ' +
      kcal100 + " kcal • " + pro100 + "g Protein • " + karb100 + "g Karb • " + yag100 + "g Yağ</p>" +
      '<div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-top:8px;">' +
      '<input type="number" id="barkod-gramaj-input" class="agirlik-input" value="100" style="max-width:100px;">' +
      '<span style="font-size:0.85rem;">gram yedim</span>' +
      '<button type="button" id="barkod-makro-ekle-btn" class="kucuk-btn">Makrolarıma Ekle</button>' +
      "</div>" +
      "</div>";

    document.getElementById("barkod-makro-ekle-btn").addEventListener("click", function () {
      const gram = parseFloat(document.getElementById("barkod-gramaj-input").value) || 100;
      const carpan = gram / 100;
      const bugun = JSON.parse(localStorage.getItem("gunlukMakrolar") || '{"kalori":0,"protein":0,"karb":0,"yag":0,"ogunler":[]}');

      const ekKalori = Math.round(kcal100 * carpan);
      const ekPro = Math.round(pro100 * carpan);
      const ekKarb = Math.round(karb100 * carpan);
      const ekYag = Math.round(yag100 * carpan);

      bugun.kalori += ekKalori;
      bugun.protein += ekPro;
      bugun.karb += ekKarb;
      bugun.yag += ekYag;
      bugun.ogunler = bugun.ogunler || [];
      bugun.ogunler.push({
        yemek: ad + " (" + gram + "g)",
        kalori: ekKalori,
        protein: ekPro,
        karb: ekKarb,
        yag: ekYag
      });

      localStorage.setItem("gunlukMakrolar", JSON.stringify(bugun));
      if (typeof makroCubuklariCiz === "function") makroCubuklariCiz();
      if (typeof bugunkuOgunleriCiz === "function") bugunkuOgunleriCiz();
      this.textContent = "Eklendi ✓";
      this.disabled = true;
    });
  } catch (hata) {
    sonucKutu.textContent = "Bağlantı hatası oluştu: " + hata.message;
  }
}

const barkodKameraBtn = document.getElementById("barkod-kamera-btn");
const barkodDurdurBtn = document.getElementById("barkod-durdur-btn");
const barkodAraBtn = document.getElementById("barkod-ara-btn");

if (barkodAraBtn) {
  barkodAraBtn.addEventListener("click", function () {
    const kod = document.getElementById("barkod-manuel-input").value;
    barkodUrunGetir(kod);
  });
}

if (barkodKameraBtn) {
  barkodKameraBtn.addEventListener("click", function () {
    if (typeof window.Html5Qrcode === "undefined") {
      alert("Barkod kütüphanesi henüz yüklenmedi.");
      return;
    }
    if (!barkodTarayici) {
      barkodTarayici = new window.Html5Qrcode("barkod-okuyucu-alan");
    }
    barkodTarayici.start(
      { facingMode: "environment" },
      { fps: 10, qrbox: { width: 250, height: 150 } },
      function (okunanKod) {
        document.getElementById("barkod-manuel-input").value = okunanKod;
        barkodTarayici.stop().catch(function () {});
        barkodUrunGetir(okunanKod);
      },
      function () {}
    ).catch(function (hata) {
      document.getElementById("barkod-sonuc-kutu").textContent = "Kamera açılamadı: " + hata;
    });
  });
}

if (barkodDurdurBtn) {
  barkodDurdurBtn.addEventListener("click", function () {
    if (barkodTarayici) {
      barkodTarayici.stop().catch(function () {});
    }
  });
}
const makroSifirlaBtn = document.getElementById("makro-sifirla-btn");
if (makroSifirlaBtn) {
  makroSifirlaBtn.addEventListener("click", function () {
    localStorage.setItem("gunlukMakrolar", JSON.stringify({ kalori: 0, protein: 0, karb: 0, yag: 0, ogunler: [] }));
    if (typeof makroCubuklariCiz === "function") makroCubuklariCiz();
    if (typeof bugunkuOgunleriCiz === "function") bugunkuOgunleriCiz();
  });
}
// 30. KAMERADAN NABIZ SENSÖRÜ (PPG) ===
(function () {
  const baslatBtn = document.getElementById("nabiz-baslat-btn");
  const durdurBtn = document.getElementById("nabiz-durdur-btn");
  const kaydetBtn = document.getElementById("nabiz-kaydet-btn");
  const video = document.getElementById("nabiz-video");
  const gizliTuval = document.getElementById("nabiz-gizli-tuval");
  const grafikTuval = document.getElementById("nabiz-grafik-tuval");
  const bpmYazi = document.getElementById("nabiz-bpm-deger");
  const durumYazi = document.getElementById("nabiz-durum-yazi");
  const gecmisListe = document.getElementById("nabiz-gecmis-liste");

  if (!baslatBtn || !video || !gizliTuval || !grafikTuval) return;

  const gizliCtx = gizliTuval.getContext("2d", { willReadFrequently: true });
  const grafikCtx = grafikTuval.getContext("2d");

  let akis = null;
  let animasyonId = null;
  let aktifMi = false;
  let hamVeri = [];
  let temizDalga = [];
  let tepeAraliklari = [];
  let sonTepeZamani = 0;
  let sonBpm = 0;
  let baslangicZamani = 0;

  function nabizGecmisiniCiz() {
    const kayitlar = JSON.parse(localStorage.getItem("nabizKayitlari") || "[]");
    gecmisListe.innerHTML = "";
    kayitlar.slice(-5).reverse().forEach(function (k) {
      const satir = document.createElement("div");
      satir.textContent = k.tarih + " - " + k.bpm + " BPM (" + k.bolge + ")";
      gecmisListe.appendChild(satir);
    });
  }

  function bolgeBul(bpm) {
    if (bpm < 60) return "Düşük / Dinlenme";
    if (bpm <= 100) return "Normal Dinlenme";
    if (bpm <= 135) return "Yağ Yakım Bölgesi";
    if (bpm <= 165) return "Kardiyo Bölgesi";
    return "Maksimum Efor";
  }

  function grafigiCiz() {
    const w = grafikTuval.width;
    const h = grafikTuval.height;
    grafikCtx.clearRect(0, 0, w, h);

    if (temizDalga.length < 2) return;

    let min = Math.min.apply(null, temizDalga);
    let max = Math.max.apply(null, temizDalga);
    if (max - min < 0.01) max = min + 1;

    grafikCtx.beginPath();
    grafikCtx.strokeStyle = "#f43f5e";
    grafikCtx.lineWidth = 2.5;

    for (let i = 0; i < temizDalga.length; i++) {
      const x = (i / 119) * w;
      const norm = (temizDalga[i] - min) / (max - min);
      const y = h - 12 - norm * (h - 24);
      if (i === 0) grafikCtx.moveTo(x, y);
      else grafikCtx.lineTo(x, y);
    }
    grafikCtx.stroke();
  }

  function kareIsle() {
    if (!aktifMi) return;

    if (video.readyState >= 2) {
      gizliCtx.drawImage(video, 0, 0, 50, 50);
      const piksel = gizliCtx.getImageData(0, 0, 50, 50).data;

      let rToplam = 0;
      let gToplam = 0;
      const adet = piksel.length / 4;

      for (let i = 0; i < piksel.length; i += 4) {
        rToplam += piksel[i];
        gToplam += piksel[i + 1];
      }

      const rOrt = rToplam / adet;
      const gOrt = gToplam / adet;

      if (rOrt < 90 || rOrt < gOrt * 1.3) {
        durumYazi.textContent = "Parmağını kameraya ve flaşa tam kapat...";
        hamVeri = [];
        temizDalga = [];
        tepeAraliklari = [];
        baslangicZamani = Date.now();
      } else {
        hamVeri.push(rOrt);
        if (hamVeri.length > 22) hamVeri.shift();

        if (hamVeri.length >= 6) {
          let tabanTop = 0;
          for (let j = 0; j < hamVeri.length; j++) tabanTop += hamVeri[j];
          const taban = tabanTop / hamVeri.length;

          const son4 = hamVeri.slice(-4);
          let yumusakTop = 0;
          for (let m = 0; m < son4.length; m++) yumusakTop += son4[m];
          const yumusak = yumusakTop / son4.length;

          const sinyal = yumusak - taban;
          temizDalga.push(sinyal);
          if (temizDalga.length > 120) temizDalga.shift();

          const simdi = Date.now();
      const kalanSn = Math.max(0, Math.ceil((15000 - (simdi - baslangicZamani)) / 1000));
      if (simdi - baslangicZamani < 2000) {
        durumYazi.textContent = "Işık dengeleniyor, parmağını sabit tut... (" + kalanSn + " sn)";
      } else {
        durumYazi.textContent = (sonBpm > 0 ? bolgeBul(sonBpm) : "Nabız hesaplanıyor...") + " — " + kalanSn + " sn kaldı";
      
            const pencere = temizDalga.slice(-45);
            const tepeMax = Math.max.apply(null, pencere);
            const dinamikEsik = Math.max(0.12, tepeMax * 0.55);

            const n = temizDalga.length;
            if (n >= 4) {
              const s2 = temizDalga[n - 3];
              const s1 = temizDalga[n - 2];
              const s0 = temizDalga[n - 1];

              if (s1 > s2 && s1 > s0 && s1 > dinamikEsik) {
                const fark = simdi - sonTepeZamani;
                if (fark > 420 && fark < 1500) {
                  tepeAraliklari.push(fark);
                  if (tepeAraliklari.length > 7) tepeAraliklari.shift();

                  if (tepeAraliklari.length >= 4) {
                    const sirali = tepeAraliklari.slice().sort(function (a, b) { return a - b; });
                    const ortanca = sirali[Math.floor(sirali.length / 2)];
                    sonBpm = Math.round(60000 / ortanca);
                    bpmYazi.textContent = sonBpm + " BPM";
                    durumYazi.textContent = bolgeBul(sonBpm);
                    kaydetBtn.style.display = "inline-block";
                  }
                }
                sonTepeZamani = simdi;
              }
            }
          }
          grafigiCiz();
        }
      }
    }

   if (baslangicZamani > 0 && Date.now() - baslangicZamani >= 15000) {
      olcumuDurdur();
      if (sonBpm > 0 && kaydetBtn) kaydetBtn.click();
      durumYazi.textContent = nabizDurumYorumu(sonBpm) + (sonBpm > 0 ? " (Otomatik kaydedildi)" : "");
      const taraBtn = document.getElementById("proaktif-tara-btn");
      if (taraBtn) taraBtn.click();
      return;
    }


    animasyonId = requestAnimationFrame(kareIsle);
  }

function nabizDurumYorumu(bpm) {
    if (!bpm || bpm <= 0) {
      return "Ölçüm bitti ama net nabız alınamadı. Parmağını flaşa tam oturtup tekrar dene.";
    }
    if (bpm < 60) {
      return "Ölçüm tamamlandı (" + bpm + " BPM • Atletik/Dinlenme): Kalbin çok verimli çalışıyor, toparlanman harika.";
    }
    if (bpm <= 75) {
      return "Ölçüm tamamlandı (" + bpm + " BPM • İdeal Dinlenme): Sinir sistemin dengede, antrenmana ve gün içi tempoya hazırsın.";
    }
    if (bpm <= 95) {
      return "Ölçüm tamamlandı (" + bpm + " BPM • Hafif Yüksek): Yeni hareket etmiş olabilirsin veya stres/kafein/uykusuzluk etkisi var. Su içip 2 dk dinlen.";
    }
    return "Ölçüm tamamlandı (" + bpm + " BPM • Yüksek): Dinlenme halindeysen 4-7-8 nefes egzersiziyle nabzını düşürebilirsin.";
  }

  function olcumuDurdur() {
    aktifMi = false;
    if (animasyonId) cancelAnimationFrame(animasyonId);
    if (akis) {
      akis.getTracks().forEach(function (t) { t.stop(); });
      akis = null;
    }
    baslatBtn.style.display = "inline-block";
    durdurBtn.style.display = "none";
  }

  baslatBtn.addEventListener("click", async function () {
    try {
      akis = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 320 },
          height: { ideal: 240 }
        }
      });
      video.srcObject = akis;
      await video.play();

      const track = akis.getVideoTracks()[0];
      if (track && typeof track.getCapabilities === "function") {
        const ozellikler = track.getCapabilities();
        if (ozellikler && ozellikler.torch) {
          try {
            await track.applyConstraints({ advanced: [{ torch: true }] });
          } catch (e) {}
        }
      }

      hamVeri = [];
      temizDalga = [];
      tepeAraliklari = [];
      sonTepeZamani = 0;
      sonBpm = 0;
      baslangicZamani = Date.now();
      aktifMi = true;

      baslatBtn.style.display = "none";
      durdurBtn.style.display = "inline-block";
      kaydetBtn.style.display = "none";
      bpmYazi.textContent = "-- BPM";
      durumYazi.textContent = "Kamera açılıyor...";
      kareIsle();
    } catch (hata) {
      durumYazi.textContent = "Kamera açılamadı: " + hata.message;
    }
  });

  durdurBtn.addEventListener("click", function () {
    olcumuDurdur();
    durumYazi.textContent = sonBpm > 0 ? "Ölçüm tamamlandı (" + bolgeBul(sonBpm) + ")" : "Ölçüm durduruldu.";
  });

  kaydetBtn.addEventListener("click", function () {
    if (sonBpm <= 0) return;
    const kayitlar = JSON.parse(localStorage.getItem("nabizKayitlari") || "[]");
    const simdi = new Date();
    const tarihMetin = simdi.toLocaleDateString("tr-TR") + " " + simdi.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    kayitlar.push({ tarih: tarihMetin, bpm: sonBpm, bolge: bolgeBul(sonBpm) });
    localStorage.setItem("nabizKayitlari", JSON.stringify(kayitlar));
    nabizGecmisiniCiz();
    durumYazi.textContent = "Nabız kaydedildi!";
  });

  nabizGecmisiniCiz();
})();
// 31. TEMASSIZ REFLEKS ARENASI & EL JEST MOTORU ===
(function () {
  const baslatBtn = document.getElementById("refleks-baslat-btn");
  const durdurBtn = document.getElementById("refleks-durdur-btn");
  const video = document.getElementById("refleks-video");
  const tuval = document.getElementById("refleks-tuval");
  const ortYazi = document.getElementById("refleks-ort-yazi");
  const enIyiYazi = document.getElementById("refleks-eniyi-yazi");
  const jestYazi = document.getElementById("refleks-jest-yazi");
  const durumYazi = document.getElementById("refleks-durum-yazi");
  const gecmisListe = document.getElementById("refleks-gecmis-liste");

  if (!baslatBtn || !video || !tuval) return;

  const ctx = tuval.getContext("2d");
  let handsModel = null;
  let akis = null;
  let animasyonId = null;
  let aktifMi = false;

  let hedef = null;
  let hedefBaslangic = 0;
  let reaksiyonlar = [];
  const toplamHedef = 10;

  function bipSesiCal() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const sesCtx = new AudioCtx();
      const osc = sesCtx.createOscillator();
      const gain = sesCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = 880;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(sesCtx.destination);
      osc.start();
      osc.stop(sesCtx.currentTime + 0.08);
    } catch (e) {}
  }

  function gecmisiCiz() {
    const kayitlar = JSON.parse(localStorage.getItem("refleksKayitlari") || "[]");
    gecmisListe.innerHTML = "";
    kayitlar.slice(-5).reverse().forEach(function (k) {
      const satir = document.createElement("div");
      satir.textContent = k.tarih + " - Ort: " + k.ort + " ms (En iyi: " + k.enIyi + " ms) - " + k.durum;
      gecmisListe.appendChild(satir);
    });
  }

  function jestAlgila(noktalar) {
    let acikParmak = 0;
    if (noktalar[8].y < noktalar[6].y) acikParmak++;
    if (noktalar[12].y < noktalar[10].y) acikParmak++;
    if (noktalar[16].y < noktalar[14].y) acikParmak++;
    if (noktalar[20].y < noktalar[18].y) acikParmak++;

    if (acikParmak === 0) return "Yumruk";
    if (acikParmak === 2) return "2 Parmak";
    if (acikParmak >= 4) return "Açık El";
    return acikParmak + " Parmak";
  }

  function yeniHedefOlustur() {
    const marj = 65;
    hedef = {
      x: marj + Math.random() * (tuval.width - marj * 2),
      y: marj + Math.random() * (tuval.height - marj * 2),
      r: 30
    };
    hedefBaslangic = performance.now();
  }

  function sinirDurumuBul(ort) {
    if (ort < 550) return "Sinir Sistemi Çok Keskin";
    if (ort < 850) return "Normal Hazırlık";
    return "Yorgunluk Belirtisi";
  }

  function testiBitir() {
    durdur();
    if (reaksiyonlar.length === 0) return;

    let toplam = 0;
    let enIyi = reaksiyonlar[0];
    for (let i = 0; i < reaksiyonlar.length; i++) {
      toplam += reaksiyonlar[i];
      if (reaksiyonlar[i] < enIyi) enIyi = reaksiyonlar[i];
    }
    const ort = Math.round(toplam / reaksiyonlar.length);
    const durum = sinirDurumuBul(ort);

    ortYazi.textContent = "Ortalama: " + ort + " ms";
    enIyiYazi.textContent = "En İyi: " + enIyi + " ms";
    durumYazi.textContent = "Test bitti! Durum: " + durum;

    const kayitlar = JSON.parse(localStorage.getItem("refleksKayitlari") || "[]");
    const simdi = new Date();
    const tarih = simdi.toLocaleDateString("tr-TR") + " " + simdi.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    kayitlar.push({ tarih: tarih, ort: ort, enIyi: enIyi, durum: durum });
    localStorage.setItem("refleksKayitlari", JSON.stringify(kayitlar));
    gecmisiCiz();
  }

  function sonuclariIsle(sonuclar) {
    if (!aktifMi) return;

    const w = tuval.width;
    const h = tuval.height;

    ctx.save();
    ctx.clearRect(0, 0, w, h);
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(sonuclar.image, 0, 0, w, h);
    ctx.restore();

    if (hedef) {
      ctx.beginPath();
      ctx.arc(hedef.x, hedef.y, hedef.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#38bdf8";
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 16px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText((reaksiyonlar.length + 1) + "/" + toplamHedef, hedef.x, hedef.y);
    }

    if (sonuclar.multiHandLandmarks && sonuclar.multiHandLandmarks.length > 0) {
      const noktalar = sonuclar.multiHandLandmarks[0];
      const isaretUcu = noktalar[8];
      const parmakX = (1 - isaretUcu.x) * w;
      const parmakY = isaretUcu.y * h;

      ctx.beginPath();
      ctx.arc(parmakX, parmakY, 12, 0, Math.PI * 2);
      ctx.fillStyle = "#4ade80";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();

      jestYazi.textContent = "Jest: " + jestAlgila(noktalar);

      if (hedef) {
        const mesafe = Math.hypot(parmakX - hedef.x, parmakY - hedef.y);
        if (mesafe <= hedef.r + 14) {
          const gecenSure = Math.round(performance.now() - hedefBaslangic);
          reaksiyonlar.push(gecenSure);
          bipSesiCal();
          durumYazi.textContent = "Son dokunuş: " + gecenSure + " ms (" + reaksiyonlar.length + "/" + toplamHedef + ")";

          if (reaksiyonlar.length >= toplamHedef) {
            testiBitir();
            return;
          } else {
            yeniHedefOlustur();
          }
        }
      }
    } else {
      jestYazi.textContent = "Jest: El aranıyor...";
    }
  }

  async function kareDongusu() {
    if (!aktifMi) return;
    if (video.readyState >= 2 && handsModel) {
      await handsModel.send({ image: video });
    }
    animasyonId = requestAnimationFrame(kareDongusu);
  }

  function durdur() {
    aktifMi = false;
    if (animasyonId) cancelAnimationFrame(animasyonId);
    if (akis) {
      akis.getTracks().forEach(function (t) { t.stop(); });
      akis = null;
    }
    baslatBtn.style.display = "inline-block";
    durdurBtn.style.display = "none";
  }

  baslatBtn.addEventListener("click", async function () {
    if (typeof window.Hands !== "function") {
      durumYazi.textContent = "MediaPipe Hands yüklenemedi, index.html script etiketini kontrol et.";
      return;
    }

    try {
      durumYazi.textContent = "Kamera ve el modeli hazırlanıyor...";
      akis = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 420 } }
      });
      video.srcObject = akis;
      await video.play();

      if (!handsModel) {
        handsModel = new window.Hands({
          locateFile: function (dosya) {
            return "https://cdn.jsdelivr.net/npm/@mediapipe/hands/" + dosya;
          }
        });
        handsModel.setOptions({
          maxNumHands: 1,
          modelComplexity: 1,
          minDetectionConfidence: 0.6,
          minTrackingConfidence: 0.6
        });
        handsModel.onResults(sonuclariIsle);
      }

      reaksiyonlar = [];
      ortYazi.textContent = "Ortalama: -- ms";
      enIyiYazi.textContent = "En İyi: -- ms";
      aktifMi = true;
      baslatBtn.style.display = "none";
      durdurBtn.style.display = "inline-block";
      yeniHedefOlustur();
      kareDongusu();
    } catch (hata) {
      durumYazi.textContent = "Kamera açılamadı: " + hata.message;
    }
  });

  durdurBtn.addEventListener("click", function () {
    durdur();
    durumYazi.textContent = "Test durduruldu.";
  });

  gecmisiCiz();
})();
// 32. TEMASSIZ EL HAREKETİ ANTRENMAN KUMANDASI ===
(function () {
  const kumandaBtn = document.getElementById("jest-kumanda-btn");
  const durumYazi = document.getElementById("jest-kumanda-durum");
  const video = document.getElementById("jest-video");
  const modal = document.getElementById("antrenman-modali");

  if (!kumandaBtn || !video || !modal) return;

  let handsModel = null;
  let akis = null;
  let animasyonId = null;
  let aktifMi = false;

  let sonJest = "";
  let ayniJestSayaci = 0;
  let sonKomutZamani = 0;

  function jestBul(noktalar) {
    let acik = 0;
    if (noktalar[8].y < noktalar[6].y) acik++;
    if (noktalar[12].y < noktalar[10].y) acik++;
    if (noktalar[16].y < noktalar[14].y) acik++;
    if (noktalar[20].y < noktalar[18].y) acik++;

    if (acik === 0) return "Yumruk";
    if (acik === 2) return "2 Parmak";
    if (acik >= 4) return "Açık El";
    return "Belirsiz";
  }

  function sayacButonunuTetikle() {
    const butonlar = modal.querySelectorAll("button");
    for (let i = 0; i < butonlar.length; i++) {
      if (butonlar[i].id === "tempo-baslat-btn" || butonlar[i].id === "jest-kumanda-btn") continue

      const metin = (butonlar[i].textContent || "").toLowerCase();
      if (metin.indexOf("dinlen") !== -1 || metin.indexOf("başlat") !== -1 || metin.indexOf("durdur") !== -1) {
        butonlar[i].click();
        return true;
      }
    }
    return false;
  }

  function komutCalistir(jest) {
    const simdi = Date.now();
    if (simdi - sonKomutZamani < 1800) return;

    if (jest === "Açık El") {
      const sonraki = document.getElementById("modal-sonraki-btn");
      if (sonraki) sonraki.click();
      if (typeof sesliKonus === "function") sesliKonus("Sonraki hareket");
      durumYazi.textContent = "Komut: Açık El -> Sonraki Hareket";
      sonKomutZamani = simdi;
    } else if (jest === "2 Parmak") {
      const onceki = document.getElementById("modal-onceki-btn");
      if (onceki) onceki.click();
      if (typeof sesliKonus === "function") sesliKonus("Önceki hareket");
      durumYazi.textContent = "Komut: 2 Parmak -> Önceki Hareket";
      sonKomutZamani = simdi;
    } else if (jest === "Yumruk") {
      if (sayacButonunuTetikle()) {
        if (typeof sesliKonus === "function") sesliKonus("Sayaç");
        durumYazi.textContent = "Komut: Yumruk -> Sayaç Tetiklendi";
        sonKomutZamani = simdi;
      }
    }
  }

  function sonuclariIsle(sonuclar) {
    if (!aktifMi) return;
    if (sonuclar.multiHandLandmarks && sonuclar.multiHandLandmarks.length > 0) {
      const jest = jestBul(sonuclar.multiHandLandmarks[0]);
      if (jest !== "Belirsiz" && jest === sonJest) {
        ayniJestSayaci++;
        if (ayniJestSayaci >= 5) {
          komutCalistir(jest);
          ayniJestSayaci = 0;
        }
      } else {
        sonJest = jest;
        ayniJestSayaci = 1;
      }
    } else {
      sonJest = "";
      ayniJestSayaci = 0;
    }
  }

  async function kareDongusu() {
    if (!aktifMi) return;
    if (getComputedStyle(modal).display === "none") {
      kumandayiKapat();
      return;
    }
    if (video.readyState >= 2 && handsModel) {
      await handsModel.send({ image: video });
    }
    animasyonId = requestAnimationFrame(kareDongusu);
  }

  function kumandayiKapat() {
    aktifMi = false;
    if (animasyonId) cancelAnimationFrame(animasyonId);
    if (akis) {
      akis.getTracks().forEach(function (t) { t.stop(); });
      akis = null;
    }
    kumandaBtn.textContent = "El Kumandası: Kapalı";
    kumandaBtn.classList.remove("aktif");
    durumYazi.textContent = "Açık El: Sonraki | 2 Parmak: Önceki | Yumruk: Sayaç/Dinlen";
  }

  kumandaBtn.addEventListener("click", async function () {
    if (aktifMi) {
      kumandayiKapat();
      return;
    }
    if (typeof window.Hands !== "function") {
      durumYazi.textContent = "El modeli yüklenemedi.";
      return;
    }
    try {
      akis = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 320 }, height: { ideal: 240 } }
      });
      video.srcObject = akis;
      await video.play();

      if (!handsModel) {
        handsModel = new window.Hands({
          locateFile: function (dosya) {
            return "https://cdn.jsdelivr.net/npm/@mediapipe/hands/" + dosya;
          }
        });
        handsModel.setOptions({
          maxNumHands: 1,
          modelComplexity: 0,
          minDetectionConfidence: 0.65,
          minTrackingConfidence: 0.6
        });
        handsModel.onResults(sonuclariIsle);
      }

      aktifMi = true;
      kumandaBtn.textContent = "El Kumandası: Açık";
      kumandaBtn.classList.add("aktif");
      durumYazi.textContent = "El hareketleri dinleniyor...";
      kareDongusu();
    } catch (hata) {
      durumYazi.textContent = "Kamera açılamadı: " + hata.message;
    }
  });
})();
// 33. MİKROFONLU NEFES & TOPARLANMA KOÇU (WEB AUDIO API) ===
(function () {
  const modSec = document.getElementById("nefes-mod-sec");
  const baslatBtn = document.getElementById("nefes-baslat-btn");
  const durdurBtn = document.getElementById("nefes-durdur-btn");
  const tuval = document.getElementById("nefes-tuval");
  const fazYazi = document.getElementById("nefes-faz-yazi");
  const turYazi = document.getElementById("nefes-tur-yazi");

  if (!baslatBtn || !tuval || !modSec) return;

  const ctx = tuval.getContext("2d");
  let akis = null;
  let audioCtx = null;
  let analyser = null;
  let veriDizisi = null;
  let animasyonId = null;
  let aktifMi = false;

  let fazlar = [];
  let fazIndex = 0;
  let fazBaslangic = 0;
  let turSayisi = 0;

  function fazlariHazirla() {
    if (modSec.value === "478") {
      return [
        { ad: "Nefes Al", sure: 4000, renk: "#38bdf8" },
        { ad: "Tut", sure: 7000, renk: "#facc15" },
        { ad: "Nefes Ver", sure: 8000, renk: "#4ade80" }
      ];
    }
    return [
      { ad: "Nefes Al", sure: 4000, renk: "#38bdf8" },
      { ad: "Tut", sure: 4000, renk: "#facc15" },
      { ad: "Nefes Ver", sure: 4000, renk: "#4ade80" },
      { ad: "Bekle", sure: 4000, renk: "#a78bfa" }
    ];
  }

  function seansiDurdur() {
    aktifMi = false;
    if (animasyonId) cancelAnimationFrame(animasyonId);
    if (akis) {
      akis.getTracks().forEach(function (t) { t.stop(); });
      akis = null;
    }
    if (audioCtx) {
      audioCtx.close().catch(function () {});
      audioCtx = null;
    }
    baslatBtn.style.display = "inline-block";
    durdurBtn.style.display = "none";
    fazYazi.textContent = "Durduruldu";
  }

  function kareCiz() {
    if (!aktifMi) return;

    const w = tuval.width;
    const h = tuval.height;
    ctx.clearRect(0, 0, w, h);

    let sesSiddeti = 0;
    if (analyser && veriDizisi) {
      analyser.getByteFrequencyData(veriDizisi);
      let top = 0;
      for (let i = 0; i < veriDizisi.length; i++) top += veriDizisi[i];
      sesSiddeti = top / veriDizisi.length;

      const cubukSayisi = 36;
      const cubukGenislik = w / cubukSayisi;
      for (let j = 0; j < cubukSayisi; j++) {
        const deger = veriDizisi[j] || 0;
        const cubukYukseklik = (deger / 255) * (h * 0.45);
        ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
        ctx.fillRect(j * cubukGenislik, h - cubukYukseklik, cubukGenislik - 2, cubukYukseklik);
      }
    }

    const simdi = Date.now();
    let suankiFaz = fazlar[fazIndex];
    let gecen = simdi - fazBaslangic;

    if (gecen >= suankiFaz.sure) {
      fazIndex++;
      if (fazIndex >= fazlar.length) {
        fazIndex = 0;
        turSayisi++;
        turYazi.textContent = "Tamamlanan Tur: " + turSayisi;
      }
      suankiFaz = fazlar[fazIndex];
      fazBaslangic = simdi;
      gecen = 0;
      if (typeof sesliKonus === "function") sesliKonus(suankiFaz.ad);
    }

    const oran = Math.min(1, gecen / suankiFaz.sure);
    let yaricap = 45;
    if (suankiFaz.ad === "Nefes Al") {
      yaricap = 32 + oran * 50;
    } else if (suankiFaz.ad === "Tut") {
      yaricap = 82;
    } else if (suankiFaz.ad === "Nefes Ver") {
      yaricap = 82 - oran * 50;
    } else {
      yaricap = 32;
    }

    const kalanSn = Math.ceil((suankiFaz.sure - gecen) / 1000);
    fazYazi.textContent = suankiFaz.ad + " (" + kalanSn + " sn)";

    ctx.beginPath();
    ctx.arc(w / 2, h / 2 - 10, yaricap + (sesSiddeti * 0.12), 0, Math.PI * 2);
    ctx.fillStyle = suankiFaz.renk + "33";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = suankiFaz.renk;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 18px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(suankiFaz.ad + " " + kalanSn, w / 2, h / 2 - 10);

    animasyonId = requestAnimationFrame(kareCiz);
  }

  baslatBtn.addEventListener("click", async function () {
    try {
      akis = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioCtx();
      const kaynak = audioCtx.createMediaStreamSource(akis);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 128;
      kaynak.connect(analyser);
      veriDizisi = new Uint8Array(analyser.frequencyBinCount);

      fazlar = fazlariHazirla();
      fazIndex = 0;
      turSayisi = 0;
      fazBaslangic = Date.now();
      aktifMi = true;

      turYazi.textContent = "Tamamlanan Tur: 0";
      baslatBtn.style.display = "none";
      durdurBtn.style.display = "inline-block";
      if (typeof sesliKonus === "function") sesliKonus(fazlar[0].ad);
      kareCiz();
    } catch (hata) {
      fazYazi.textContent = "Mikrofon açılamadı: " + hata.message;
    }
  });

  durdurBtn.addEventListener("click", seansiDurdur);
})();
// 34. 15 SANİYELİK SESLİ GÜNLÜK & ENERJİ ANALİZİ ===
(function () {
  const kayitBtn = document.getElementById("gunluk-kayit-btn");
  const analizBtn = document.getElementById("gunluk-analiz-btn");
  const sayacYazi = document.getElementById("gunluk-sayac-yazi");
  const metinKutusu = document.getElementById("gunluk-metin");
  const sonucKutu = document.getElementById("gunluk-sonuc-kutu");
  const gecmisListe = document.getElementById("gunluk-gecmis-liste");

  if (!kayitBtn || !analizBtn || !metinKutusu) return;

  let dinlemeAktif = false;
  let tanima = null;
  let zamanlayici = null;

  function gecmisiCiz() {
    const kayitlar = JSON.parse(localStorage.getItem("sesliGunlukKayitlari") || "[]");
    gecmisListe.innerHTML = "";
    kayitlar.slice(-5).reverse().forEach(function (k) {
      const satir = document.createElement("div");
      satir.textContent = k.tarih + " | " + k.ruhHali + " | Enerji: " + k.enerji + "/10, Stres: " + k.stres + "/10 - " + k.tavsiye;
      gecmisListe.appendChild(satir);
    });
  }

  function dinlemeyiBitir() {
    dinlemeAktif = false;
    if (zamanlayici) clearInterval(zamanlayici);
    if (tanima) {
      try { tanima.stop(); } catch (e) {}
    }
    kayitBtn.textContent = "15 Sn Sesli Anlat";
    sayacYazi.textContent = "Kayıt tamamlandı.";
  }

  kayitBtn.addEventListener("click", function () {
    if (dinlemeAktif) {
      dinlemeyiBitir();
      return;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      sayacYazi.textContent = "Tarayıcı ses tanımayı desteklemiyor, metni elle yazabilirsin.";
      return;
    }

    tanima = new SpeechRec();
    tanima.lang = "tr-TR";
    tanima.continuous = true;
    tanima.interimResults = true;

    const mevcutMetin = metinKutusu.value.trim();
    tanima.onresult = function (olay) {
      let biriken = "";
      for (let i = 0; i < olay.results.length; i++) {
        biriken += olay.results[i][0].transcript + " ";
      }
      metinKutusu.value = (mevcutMetin ? mevcutMetin + " " : "") + biriken.trim();
    };

    tanima.onerror = function () {
      dinlemeyiBitir();
      sayacYazi.textContent = "Ses alınamadı, mikrofon iznini kontrol et.";
    };

    dinlemeAktif = true;
    let kalan = 15;
    kayitBtn.textContent = "Dinlemeyi Bitir";
    sayacYazi.textContent = "Dinleniyor: " + kalan + " sn";

    try {
      tanima.start();
    } catch (e) {
      dinlemeyiBitir();
      return;
    }

    zamanlayici = setInterval(function () {
      kalan--;
      if (kalan <= 0) {
        dinlemeyiBitir();
      } else {
        sayacYazi.textContent = "Dinleniyor: " + kalan + " sn";
      }
    }, 1000);
  });

  analizBtn.addEventListener("click", async function () {
    const metin = metinKutusu.value.trim();
    if (!metin) {
      sayacYazi.textContent = "Önce birkaç cümle anlat veya yaz.";
      return;
    }

    const apiAnahtari = localStorage.getItem("geminiApiAnahtari");
    if (!apiAnahtari) {
      sayacYazi.textContent = "Önce Gemini API anahtarını kaydetmelisin.";
      return;
    }

    sayacYazi.textContent = "AI analiz ediyor...";
    const istem =
      "Aşağıdaki günlük notunu analiz et ve SADECE geçerli JSON döndür, başka hiçbir açıklama veya markdown yazma. " +
      "Format: {\"enerji\": 1-10 arası tam sayı, \"stres\": 1-10 arası tam sayı, \"ruhHali\": \"1-2 kelimelik durum\", \"tavsiye\": \"stres 6 veya üzerindeyse kullanıcının anlattığı duruma göre hiç uzatmadan 1-2 cümlelik net rahatlama/çözüm önerisi; stres düşükse spor ve gün için 1-2 cümlelik net öneri\"}. " +
      "Kullanıcıya soru sorma, nasihat verme. Not: " + metin;

    const modeller = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3-flash-preview"];
    for (let i = 0; i < modeller.length; i++) {
      try {
        const yanit = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/" + modeller[i] + ":generateContent?key=" + apiAnahtari,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: istem }] }] })
          }
        );
        const veri = await yanit.json();
        if (veri.candidates && veri.candidates[0]) {
          const ham = veri.candidates[0].content.parts[0].text;
          const eslesme = ham.match(/\{[\s\S]*\}/);
          if (eslesme) {
            const sonuc = JSON.parse(eslesme[0]);
              const stresliMi = Number(sonuc.stres) >= 6;
            const nefesButonuHtml = stresliMi
              ? "<div style=\"margin-top:8px;\"><button type=\"button\" id=\"gunluk-nefese-git-btn\" class=\"bolge-btn aktif\">4-7-8 Nefesle Nabzı Düşür</button></div>"
              : "";

            sonucKutu.style.display = "block";
            sonucKutu.innerHTML =
              "<div><span class=\"gunluk-rozet\">Ruh Hali: " + sonuc.ruhHali + "</span>" +
              "<span class=\"gunluk-rozet\">Enerji: " + sonuc.enerji + "/10</span>" +
              "<span class=\"gunluk-rozet\">Stres: " + sonuc.stres + "/10</span></div>" +
              "<div>" + sonuc.tavsiye + "</div>" +
              nefesButonuHtml;

            const nefeseGitBtn = document.getElementById("gunluk-nefese-git-btn");
            if (nefeseGitBtn) {
              nefeseGitBtn.addEventListener("click", function () {
                const modSec = document.getElementById("nefes-mod-sec");
                const nefesBolum = document.getElementById("nefes-bolumu");
                if (modSec) modSec.value = "478";
                if (nefesBolum) nefesBolum.scrollIntoView({ behavior: "smooth" });
              });
            }
            const kayitlar = JSON.parse(localStorage.getItem("sesliGunlukKayitlari") || "[]");
            const simdi = new Date();
            const tarih = simdi.toLocaleDateString("tr-TR") + " " + simdi.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
            kayitlar.push({
              tarih: tarih,
              metin: metin,
              enerji: sonuc.enerji,
              stres: sonuc.stres,
              ruhHali: sonuc.ruhHali,
              tavsiye: sonuc.tavsiye
            });
            localStorage.setItem("sesliGunlukKayitlari", JSON.stringify(kayitlar));
            gecmisiCiz();
            sayacYazi.textContent = "Analiz kaydedildi.";
            return;
          }
        }
      } catch (e) {}
    }
    sayacYazi.textContent = "AI şu an analiz edemedi, birazdan tekrar dene.";
  });

  gecmisiCiz();
})();
// 35. GÜNLÜK ADIM, KALORİ & AKTİVİTE ÖZETİ ===
(function () {
  const sensorBtn = document.getElementById("adim-sensor-btn");
  const ekle1000Btn = document.getElementById("adim-ekle-1000");
  const ekle2500Btn = document.getElementById("adim-ekle-2500");
  const manuelInput = document.getElementById("adim-manuel-input");
  const manuelBtn = document.getElementById("adim-manuel-btn");

  const hareketInput = document.getElementById("aktivite-hareket-input");
  const kaloriInput = document.getElementById("aktivite-kalori-input");
  const hareketEkleBtn = document.getElementById("aktivite-hareket-ekle-btn");

  const adimYazi = document.getElementById("aktivite-adim-sayi");
  const yakilanYazi = document.getElementById("aktivite-yakilan-kcal");
  const netYazi = document.getElementById("aktivite-net-kcal");
  const hikayeKutu = document.getElementById("aktivite-gunluk-hikaye");
  const gecmisListe = document.getElementById("aktivite-gecmis-liste");

  if (!adimYazi || !hikayeKutu) return;

  const bugunTarih = new Date().toLocaleDateString("tr-TR");
  let sensorAktif = false;
  let sonAdimZamani = 0;

  function veriyiGetir() {
    const kayitliTarih = localStorage.getItem("sonAktiviteTarihi");
    let veri = JSON.parse(localStorage.getItem("gunlukAktivite") || "null");

    if (!veri) {
      veri = { adim: 0, hareketler: [] };
    }

    if (kayitliTarih && kayitliTarih !== bugunTarih) {
      const gecmis = JSON.parse(localStorage.getItem("aktiviteGecmisi") || "[]");
      const ozet = hesapla(veri);
      gecmis.push({
        tarih: kayitliTarih,
        adim: veri.adim,
        yakilan: ozet.toplamYakilan,
        hareketSayisi: veri.hareketler.length
      });
      localStorage.setItem("aktiviteGecmisi", JSON.stringify(gecmis.slice(-14)));
      veri = { adim: 0, hareketler: [] };
      localStorage.setItem("gunlukAktivite", JSON.stringify(veri));
    }

    localStorage.setItem("sonAktiviteTarihi", bugunTarih);
    return veri;
  }

  function hesapla(veri) {
    const hedef = JSON.parse(localStorage.getItem("makroHedefleri") || "{}");
    const kilo = Number(hedef.kilo) > 0 ? Number(hedef.kilo) : 70;
    const makrolar = JSON.parse(localStorage.getItem("gunlukMakrolar") || "{}");
    const alinanKcal = Number(makrolar.kalori) || 0;

    const adimKcal = Math.round(veri.adim * 0.00057 * kilo);
    let ekstraKcal = 0;
    for (let i = 0; i < veri.hareketler.length; i++) {
      ekstraKcal += Number(veri.hareketler[i].kcal) || 0;
    }

    const tamamlanan = JSON.parse(localStorage.getItem("tamamlananSporlar") || "[]");
    const sporKcal = tamamlanan.length > 0 ? 150 : 0;
    const toplamYakilan = adimKcal + ekstraKcal + sporKcal;

    return {
      kilo: kilo,
      adimKcal: adimKcal,
      ekstraKcal: ekstraKcal,
      sporKcal: sporKcal,
      toplamYakilan: toplamYakilan,
      alinanKcal: alinanKcal,
      netKcal: alinanKcal - toplamYakilan,
      tamamlananGunSayisi: tamamlanan.length
    };
  }

  function ekraniGuncelle() {
    const veri = veriyiGetir();
    const ozet = hesapla(veri);
    if (typeof makroCubuklariCiz === "function") makroCubuklariCiz();

    adimYazi.textContent = veri.adim.toLocaleString("tr-TR");
    yakilanYazi.textContent = ozet.toplamYakilan + " kcal";
    netYazi.textContent = ozet.netKcal + " kcal";

    let hareketMetni = "Henüz ekstra hareket eklenmedi";
    if (veri.hareketler.length > 0) {
      const isimler = veri.hareketler.map(function (h) {
        return h.ad + " (" + h.kcal + " kcal)";
      });
      hareketMetni = isimler.join(", ");
    }

    hikayeKutu.innerHTML =
      "<strong>Bugün Neler Oldu (" + bugunTarih + "):</strong><br>" +
      "Bugün <strong>" + veri.adim.toLocaleString("tr-TR") + " adım</strong> yürüdün (~" + ozet.adimKcal + " kcal). " +
      "Haftalık planda işaretli <strong>" + ozet.tamamlananGunSayisi + " gün</strong> antrenman kaydın var. " +
      "Ekstra hareketler: <strong>" + hareketMetni + "</strong>.<br>" +
      "Toplam tahmini yakım: <strong>" + ozet.toplamYakilan + " kcal</strong> | " +
      "Bugün alınan: <strong>" + ozet.alinanKcal + " kcal</strong>.";

    const gecmis = JSON.parse(localStorage.getItem("aktiviteGecmisi") || "[]");
    gecmisListe.innerHTML = "";
    gecmis.slice(-5).reverse().forEach(function (g) {
      const satir = document.createElement("div");
      satir.textContent = g.tarih + " - " + g.adim + " adım | Yakılan: " + g.yakilan + " kcal | Hareket: " + g.hareketSayisi;
      gecmisListe.appendChild(satir);
    });
  }

  function adimEkle(miktar) {
    const veri = veriyiGetir();
    veri.adim = Math.max(0, veri.adim + miktar);
    localStorage.setItem("gunlukAktivite", JSON.stringify(veri));
    ekraniGuncelle();
  }

  if (ekle1000Btn) ekle1000Btn.addEventListener("click", function () { adimEkle(1000); });
  if (ekle2500Btn) ekle2500Btn.addEventListener("click", function () { adimEkle(2500); });

  if (manuelBtn && manuelInput) {
    manuelBtn.addEventListener("click", function () {
      const yeniAdim = parseInt(manuelInput.value, 10);
      if (isNaN(yeniAdim) || yeniAdim < 0) return;
      const veri = veriyiGetir();
      veri.adim = yeniAdim;
      localStorage.setItem("gunlukAktivite", JSON.stringify(veri));
      manuelInput.value = "";
      ekraniGuncelle();
    });
  }

  if (hareketEkleBtn && hareketInput && kaloriInput) {
    hareketEkleBtn.addEventListener("click", function () {
      const ad = hareketInput.value.trim();
      const kcal = parseInt(kaloriInput.value, 10) || 0;
      if (!ad) return;
      const veri = veriyiGetir();
      veri.hareketler.push({ ad: ad, kcal: kcal });
      localStorage.setItem("gunlukAktivite", JSON.stringify(veri));
      hareketInput.value = "";
      kaloriInput.value = "";
      ekraniGuncelle();
    });
  }

  function ivmeDinle(olay) {
    if (!sensorAktif) return;
    const ivme = olay.accelerationIncludingGravity;
    if (!ivme) return;
    const buyukluk = Math.sqrt((ivme.x || 0) * (ivme.x || 0) + (ivme.y || 0) * (ivme.y || 0) + (ivme.z || 0) * (ivme.z || 0));
    const fark = Math.abs(buyukluk - 9.81);
    const simdi = Date.now();
    if (fark > 2.3 && simdi - sonAdimZamani > 360) {
      sonAdimZamani = simdi;
      adimEkle(1);
    }
  }

  if (sensorBtn) {
    sensorBtn.addEventListener("click", async function () {
      if (sensorAktif) {
        sensorAktif = false;
        window.removeEventListener("devicemotion", ivmeDinle);
        sensorBtn.textContent = "Canlı Adım Sayarı Aç";
        return;
      }

      if (typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function") {
        try {
          const izin = await DeviceMotionEvent.requestPermission();
          if (izin !== "granted") return;
        } catch (e) {
          return;
        }
      }

      sensorAktif = true;
      window.addEventListener("devicemotion", ivmeDinle);
      sensorBtn.textContent = "Adım Sayar Açık (Durdur)";
    });
  }

  if (manuelBtn && manuelBtn.parentElement) {
    const sifirlaAktiviteBtn = document.createElement("button");
    sifirlaAktiviteBtn.type = "button";
    sifirlaAktiviteBtn.className = "bolge-btn";
    sifirlaAktiviteBtn.style.background = "#dc2626";
    sifirlaAktiviteBtn.style.color = "#ffffff";
    sifirlaAktiviteBtn.textContent = "Bugünü Sıfırla";
    sifirlaAktiviteBtn.addEventListener("click", function () {
      localStorage.setItem("gunlukAktivite", JSON.stringify({ adim: 0, hareketler: [] }));
      ekraniGuncelle();
    });
    manuelBtn.parentElement.appendChild(sifirlaAktiviteBtn);
  }

  ekraniGuncelle();
})();
  // 36. 4 SEKMELİ TEMİZ MENÜ SİSTEMİ
(function () {
  const cubuk = document.getElementById("sekme-cubugu");
  if (!cubuk) return;

  const butonlar = cubuk.querySelectorAll(".alt-sekme-btn");
  const adaylar = document.querySelectorAll("main section, main .kart, body > .kart, footer > *");
  const bolumler = [];

  for (let i = 0; i < adaylar.length; i++) {
    const el = adaylar[i];
    if (el.id === "antrenman-modali" || el.id === "sekme-cubugu") continue;
    if (el.closest("#antrenman-modali") || el.closest("header")) continue;
    if (el.parentElement && el.parentElement.closest("section, .kart")) continue;
    bolumler.push(el);
  }

  function sekmeBelirle(el) {
    const id = (el.id || "").toLowerCase();
    const baslikEl = el.querySelector("h1, h2, h3, strong");
    const baslik = baslikEl ? baslikEl.textContent : el.textContent.slice(0, 80);
    const metin = (id + " " + baslik).toLowerCase();

    if (
      metin.indexOf("nabız") !== -1 ||
      metin.indexOf("ppg") !== -1 ||
      metin.indexOf("refleks") !== -1 ||
      metin.indexOf("nefes") !== -1 ||
      metin.indexOf("poz") !== -1 ||
      metin.indexOf("kamera") !== -1 ||
      metin.indexOf("barkod") !== -1
    ) {
      return "lab";
    }

    if (
      metin.indexOf("şef") !== -1 ||
      metin.indexOf("tarif") !== -1 ||
      metin.indexOf("market") !== -1 ||
      metin.indexOf("pdf") !== -1 ||
      metin.indexOf("rapor") !== -1 ||
      metin.indexOf("yedek") !== -1 ||
      metin.indexOf("bildirim") !== -1 ||
      metin.indexOf("hafıza") !== -1 ||
      metin.indexOf("api") !== -1
    ) {
      return "mutfak";
    }

    if (
      metin.indexOf("spor") !== -1 ||
      metin.indexOf("program") !== -1 ||
      metin.indexOf("kas") !== -1 ||
      metin.indexOf("deload") !== -1 ||
      metin.indexOf("rehber") !== -1 ||
      metin.indexOf("hareket") !== -1 ||
      metin.indexOf("gelişim") !== -1 ||
      metin.indexOf("başarı") !== -1 ||
      metin.indexOf("fotoğraf") !== -1
    ) {
      return "antrenman";
    }

    return "bugun";
  }

  function sekmeAc(secilen) {
    for (let i = 0; i < butonlar.length; i++) {
      const btn = butonlar[i];
      if (btn.getAttribute("data-sekme") === secilen) {
        btn.classList.add("aktif");
      } else {
        btn.classList.remove("aktif");
      }
    }

    for (let j = 0; j < bolumler.length; j++) {
      const el = bolumler[j];
      const aitSekme = sekmeBelirle(el);
      if (secilen === "tumu" || aitSekme === secilen) {
        el.style.display = "";
      } else {
        el.style.display = "none";
      }
    }

    localStorage.setItem("aktifSekme", secilen);
    window.dispatchEvent(new Event("resize"));
  }

  for (let k = 0; k < butonlar.length; k++) {
    butonlar[k].addEventListener("click", function () {
      sekmeAc(this.getAttribute("data-sekme"));
    });
  }

  const kayitliSekme = localStorage.getItem("aktifSekme") || "bugun";
  sekmeAc(kayitliSekme);
})();
// 37. HEDEF BAZLI TEMPO & TUT (GERİLİM SÜRESİ) KOÇU ===
(function () {
  const modalKutu = document.querySelector(".antrenman-modal-kutu");
  const sesliBtn = document.getElementById("modal-sesli-komut-btn");
  const tempoKutu = document.getElementById("tempo-koc-kutu");
  const jestKutu = document.querySelector(".jest-kumanda-kutu");
  if (modalKutu && sesliBtn && sesliBtn.parentElement && tempoKutu) {
    const tumTempoKutulari = document.querySelectorAll(".tempo-koc-kutu");
  for (let t = 1; t < tumTempoKutulari.length; t++) {
    tumTempoKutulari[t].remove();
  }
  const tumGostergeler = document.querySelectorAll(".tempo-gosterge");
  for (let g = 0; g < tumGostergeler.length; g++) {
    if (!tumGostergeler[g].closest(".tempo-koc-kutu")) tumGostergeler[g].remove();
  }
    if (modalKutu && tempoKutu) {
    modalKutu.appendChild(tempoKutu);
    if (jestKutu) modalKutu.appendChild(jestKutu);
    if (sesliBtn && sesliBtn.parentElement) modalKutu.appendChild(sesliBtn.parentElement);
  }
}
  const hedefSec = document.getElementById("tempo-hedef-sec");
  const agirlikInput = document.getElementById("tempo-agirlik-input");
  const aiBtn = document.getElementById("tempo-ai-btn");
  const aiNot = document.getElementById("tempo-ai-not");
  const baslatBtn = document.getElementById("tempo-baslat-btn");
  const durdurBtn = document.getElementById("tempo-durdur-btn");
  const fazYazi = document.getElementById("tempo-faz-yazi");
  const tutYazi = document.getElementById("tempo-tut-yazi");

  if (!hedefSec || !baslatBtn || !durdurBtn) return;

  const profiller = {
    hacim: { ad: "Hacim", kaldir: 3, bekle: 1, indir: 3, hedefTut: 56 },
    mikro_yirtik: { ad: "Mikro Yırtık Negatif", kaldir: 3, bekle: 0, indir: 4, hedefTut: 56 },
    kuvvet: { ad: "Kuvvet", kaldir: 1, bekle: 0, indir: 2, hedefTut: 18 },
    dayaniklilik: { ad: "Dayanıklılık", kaldir: 1, bekle: 0, indir: 2, hedefTut: 54 }
  };

  let ozelProfil = null;
  let zamanlayici = null;
  let gecenSn = 0;
  let tekrar = 0;
  let uyarildiMi = false;
  let tekSesCtx = null;
  let ekranKilidi = null;

  async function ekranUyanikTut(acikMi) {
    try {
      if (acikMi && "wakeLock" in navigator && !ekranKilidi) {
        ekranKilidi = await navigator.wakeLock.request("screen");
      } else if (!acikMi && ekranKilidi) {
        await ekranKilidi.release();
        ekranKilidi = null;
      }
    } catch (e) {}
  }

  function tonCal(frekans, sure) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!tekSesCtx) tekSesCtx = new AudioCtx();
      if (tekSesCtx.state === "suspended") tekSesCtx.resume();
      const osc = tekSesCtx.createOscillator();
      const gain = tekSesCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = frekans;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(tekSesCtx.destination);
      osc.start();
      osc.stop(tekSesCtx.currentTime + sure);
    } catch (e) {}
  }

  function aktifProfilGetir() {
    if (ozelProfil) return ozelProfil;
    return profiller[hedefSec.value] || profiller.hacim;
  }

  function durumGuncelle() {
    const p = aktifProfilGetir();
    tutYazi.textContent = "TUT: " + gecenSn + " / " + p.hedefTut + " sn | Tekrar: " + tekrar;
  }

  function tempoyuDurdur() {
    if (zamanlayici) {
      clearInterval(zamanlayici);
      zamanlayici = null;
    }
    ekranUyanikTut(false);
    baslatBtn.style.display = "inline-block";
    durdurBtn.style.display = "none";
    fazYazi.textContent = "Set tamamlandı (" + gecenSn + " sn TUT)";
  }

  hedefSec.addEventListener("change", function () {
    ozelProfil = null;
    if (aiNot) aiNot.textContent = "";
    gecenSn = 0;
    tekrar = 0;
    durumGuncelle();
  });

  if (aiBtn) {
    aiBtn.addEventListener("click", async function () {
      const apiAnahtari = localStorage.getItem("geminiApiAnahtari");
      if (!apiAnahtari) {
        if (aiNot) aiNot.textContent = "Önce Gemini API anahtarını kaydetmelisin.";
        return;
      }

      const baslikEl = document.querySelector("#antrenman-modali h2, #antrenman-modali h3");
      const hareketAdi = baslikEl ? baslikEl.textContent.trim() : "Ağırlık hareketi";
      const kilo = agirlikInput && agirlikInput.value ? agirlikInput.value : "vücut ağırlığı / orta";
      const seciliHedef = hedefSec.options[hedefSec.selectedIndex].text;

      if (aiNot) aiNot.textContent = "AI ağırlığa göre tempo modelliyor...";

      const istem =
        "Hareket: " + hareketAdi + ". Seçilen ağırlık: " + kilo + " kg. Hedef: " + seciliHedef + ". " +
        "Bu ağırlık ve hedef için en verimli tekrar temposunu (saniye cinsinden tam sayı) ve toplam set TUT süresini hesapla. " +
        "SADECE geçerli JSON döndür, başka açıklama yazma: " +
        "{\"kaldir\": 1-4 arası tam sayı, \"bekle\": 0-2 arası tam sayı, \"indir\": 2-5 arası tam sayı, \"hedefTut\": 18-65 arası tam sayı, \"neden\": \"1 kısa cümlelik spor bilimi açıklaması\"}";

      const modeller = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3-flash-preview"];
      for (let i = 0; i < modeller.length; i++) {
        try {
          const yanit = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/" + modeller[i] + ":generateContent?key=" + apiAnahtari,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ contents: [{ parts: [{ text: istem }] }] })
            }
          );
          const veri = await yanit.json();
          if (veri.candidates && veri.candidates[0]) {
            const ham = veri.candidates[0].content.parts[0].text;
            const eslesme = ham.match(/\{[\s\S]*\}/);
            if (eslesme) {
              const s = JSON.parse(eslesme[0]);
              ozelProfil = {
                ad: "AI Özel",
                kaldir: Math.max(1, Number(s.kaldir) || 3),
                bekle: Math.max(0, Number(s.bekle) || 0),
                indir: Math.max(2, Number(s.indir) || 4),
                hedefTut: Math.max(15, Number(s.hedefTut) || 50)
              };
              gecenSn = 0;
              tekrar = 0;
              durumGuncelle();
              if (aiNot) {
                aiNot.textContent =
                  "AI Tempo: " + ozelProfil.kaldir + " sn Kaldır - " + ozelProfil.bekle + " sn Bekle - " +
                  ozelProfil.indir + " sn Negatif İndir | " + (s.neden || "");
              }
              return;
            }
          }
        } catch (e) {}
      }
      if (aiNot) aiNot.textContent = "AI şu an yanıt veremedi, varsayılan profili kullanabilirsin.";
    });
  }

  baslatBtn.addEventListener("click", function () {
    if (zamanlayici) {
       clearInterval(zamanlayici);
       zamanlayici = null;
    }
    ekranUyanikTut(true);
    const p = aktifProfilGetir();
    const turSure = p.kaldir + p.bekle + p.indir;

    gecenSn = 0;
    tekrar = 0;
    uyarildiMi = false;
    baslatBtn.style.display = "none";
    durdurBtn.style.display = "inline-block";

    if (typeof sesliKonus === "function") sesliKonus(p.ad + " temposu başlıyor");
    durumGuncelle();

    zamanlayici = setInterval(function () {
      const turIci = gecenSn % turSure;
      let faz = "";

      if (turIci < p.kaldir) {
        faz = "Kaldır (" + (turIci + 1) + "/" + p.kaldir + ")";
        tonCal(660, 0.08);
        if (turIci === 0 && navigator.vibrate) navigator.vibrate(60);
      } else if (turIci < p.kaldir + p.bekle) {
        faz = "Bekle (" + (turIci - p.kaldir + 1) + "/" + p.bekle + ")";
        tonCal(440, 0.07);
      } else {
        faz = "Negatif İndir (" + (turIci - p.kaldir - p.bekle + 1) + "/" + p.indir + ")";
        tonCal(320, 0.07);
        if (turIci === p.kaldir + p.bekle && navigator.vibrate) navigator.vibrate(35);
      }

      fazYazi.textContent = faz;
      gecenSn++;

      if (gecenSn % turSure === 0) {
        tekrar++;
      }

      if (!uyarildiMi && gecenSn >= p.hedefTut) {
        uyarildiMi = true;
        if (typeof sesliKonus === "function") sesliKonus("Hedef gerilim süresi tamamlandı");
        if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
        tempoyuDurdur();
      }

    

      durumGuncelle();
    }, 1000);
  });

  durdurBtn.addEventListener("click", tempoyuDurdur);
  durumGuncelle();
})();
// 38. TEK TIKLA RIR AĞIRLIK KOÇU & JUNK VOLUME UYARISI ===
(function () {
  const modalKutu = document.querySelector(".antrenman-modal-kutu");
  if (!modalKutu) return;

  const rirKutu = document.createElement("div");
  rirKutu.className = "rir-koc-kutu";
  rirKutu.id = "rir-koc-kutu";
  rirKutu.innerHTML =
    "<div style=\"font-weight:600; font-size:0.92rem; color:#4ade80;\">Set Sonu RIR & Ağırlık Koçu</div>" +
    "<div class=\"rir-butonlar\">" +
    "<button type=\"button\" class=\"bolge-btn rir-btn-kolay\" data-rir=\"kolay\">Kolay (3+ Kaldı)</button>" +
    "<button type=\"button\" class=\"bolge-btn rir-btn-ideal\" data-rir=\"ideal\">Tam Kıvamında (1-2)</button>" +
    "<button type=\"button\" class=\"bolge-btn rir-btn-tukendim\" data-rir=\"tukendim\">Tükendim (0)</button>" +
    "</div>" +
    "<div id=\"rir-set-sayac\" style=\"font-size:0.84rem; color:#94a3b8;\">Bu oturumda kaydedilen set: 0</div>" +
    "<div id=\"rir-tavsiye-yazi\">Set bitince yukarıdan zorluk seç, ağırlık önerisi al.</div>" +
    "<div style=\"margin-top:8px; text-align:center;\">" +
    "<button type=\"button\" id=\"rir-ozete-aktar-btn\" class=\"bolge-btn aktif\">Antrenmanı Günlük Özete Kaydet</button>" +
    "</div>";

  const sesliBtn = document.getElementById("modal-sesli-komut-btn");
  if (sesliBtn && sesliBtn.parentElement && sesliBtn.parentElement.parentElement === modalKutu) {
    modalKutu.insertBefore(rirKutu, sesliBtn.parentElement);
  } else {
    modalKutu.appendChild(rirKutu);
  }

  const setSayacYazi = document.getElementById("rir-set-sayac");
  const tavsiyeYazi = document.getElementById("rir-tavsiye-yazi");
  const ozeteAktarBtn = document.getElementById("rir-ozete-aktar-btn");
  const butonlar = rirKutu.querySelectorAll("[data-rir]");

  let toplamSet = 0;
  let hareketSetleri = {};
  let yapilanHareketListesi = [];

  function aktifHareketAdiGetir() {
    const baslikEl = modalKutu.querySelector("h2, h3");
    return baslikEl ? baslikEl.textContent.trim() : "Antrenman Hareketi";
  }

  function agirlikOku() {
    const tempoKilo = document.getElementById("tempo-agirlik-input");
    if (tempoKilo && Number(tempoKilo.value) > 0) return Number(tempoKilo.value);
    const modalInput = modalKutu.querySelector("input[type=\"text\"]");
    if (modalInput && modalInput.value) {
      const eslesme = modalInput.value.match(/\d+(\.\d+)?/);
      if (eslesme) return Number(eslesme[0]);
    }
    return 0;
  }

  for (let i = 0; i < butonlar.length; i++) {
    butonlar[i].addEventListener("click", function () {
      const durum = this.getAttribute("data-rir");
      const hareket = aktifHareketAdiGetir();
      const kilo = agirlikOku();

      toplamSet++;
      hareketSetleri[hareket] = (hareketSetleri[hareket] || 0) + 1;
      if (yapilanHareketListesi.indexOf(hareket) === -1) {
        yapilanHareketListesi.push(hareket);
      }

      const buHareketSet = hareketSetleri[hareket];
      setSayacYazi.textContent = "Bu oturumda toplam set: " + toplamSet + " | " + hareket + ": " + buHareketSet + ". set";

      let mesaj = "";
      if (durum === "kolay") {
        mesaj = kilo > 0
          ? "Hafif kaldı -> Sonraki sete " + (kilo + 2.5) + " kg dene (+2.5 kg)."
          : "Hafif kaldı -> Sonraki sette ağırlığı 2.5 kg artır veya 2 tekrar ekle.";
      } else if (durum === "ideal") {
        mesaj = kilo > 0
          ? "Tam hipertrofi bölgesi -> " + kilo + " kg ile devam et."
          : "Tam hipertrofi bölgesi -> Aynı ağırlık ve kontrollü tempoyla devam et.";
      } else {
        mesaj = kilo > 0
          ? "Tükenişe ulaştın -> Form bozulmaması için sonraki sete " + Math.max(0, Math.round(kilo * 0.9)) + " kg'a in."
          : "Tükenişe ulaştın -> Sonraki sette kiloyu %10 düşür ve en az 2 dk dinlen.";
      }

      tavsiyeYazi.classList.remove("rir-uyari");
      if (buHareketSet >= 5 || toplamSet >= 12) {
        mesaj += " | JUNK VOLUME UYARISI: Bu kasta yeterli uyarı verildi, fazlası verimi düşürür.";
        tavsiyeYazi.classList.add("rir-uyari");
      }

      tavsiyeYazi.textContent = mesaj;
    });
  }

  if (ozeteAktarBtn) {
    ozeteAktarBtn.addEventListener("click", function () {
      if (toplamSet === 0) {
        tavsiyeYazi.textContent = "Önce en az 1 set kaydetmelisin.";
        return;
      }

      const bugun = new Date().toLocaleDateString("tr-TR");
      let veri = JSON.parse(localStorage.getItem("gunlukAktivite") || "null");
      if (!veri) veri = { adim: 0, hareketler: [] };

      const yakilanKcal = toplamSet * 18;
      const ad = "Antrenman (" + toplamSet + " set: " + yapilanHareketListesi.join(", ") + ")";
      veri.hareketler.push({ ad: ad, kcal: yakilanKcal });

      localStorage.setItem("sonAktiviteTarihi", bugun);
      localStorage.setItem("gunlukAktivite", JSON.stringify(veri));

      tavsiyeYazi.textContent = "Günlük Özete aktarıldı: " + toplamSet + " set (~" + yakilanKcal + " kcal).";
      if (typeof sesliKonus === "function") sesliKonus("Antrenman günlük özete kaydedildi");
    });
  }
})();
// 39. 1 SANİYELİK FAVORİ ÖĞÜN ŞABLONLARI ===
(function () {
  const sifirlaBtn = document.getElementById("makro-sifirla-btn");
  if (!sifirlaBtn) return;

  const makroKarti = sifirlaBtn.closest(".kart, section") || sifirlaBtn.parentElement.parentElement;
  if (!makroKarti) return;

  const varsayilanSablonlar = [
    { ad: "Yurt Kahvaltısı (3 Yumurta + Yulaf)", kcal: 520, p: 32, k: 54, y: 18 },
    { ad: "Tavuk Pilav Ayran", kcal: 680, p: 45, k: 82, y: 16 },
    { ad: "Ton Balıklı Sandviç", kcal: 430, p: 34, k: 44, y: 11 }
  ];

  function sablonlariGetir() {
    const kayitli = JSON.parse(localStorage.getItem("favoriOgunSablonlari") || "null");
    if (!kayitli) {
      localStorage.setItem("favoriOgunSablonlari", JSON.stringify(varsayilanSablonlar));
      return varsayilanSablonlar.slice();
    }
    return kayitli;
  }

  const kutu = document.createElement("div");
  kutu.className = "favori-ogun-kutu";
  kutu.innerHTML =
    "<div style=\"font-weight:600; font-size:0.92rem; color:#38bdf8;\">1 Saniyelik Favori Öğünler</div>" +
    "<div id=\"favori-ogun-liste\" class=\"favori-ogun-liste\"></div>" +
    "<div class=\"favori-ogun-form\">" +
    "<input id=\"fav-ad\" type=\"text\" placeholder=\"Öğün adı\" class=\"aktivite-input\" style=\"flex:1; min-width:140px;\">" +
    "<label style=\"font-size:0.75rem; color:#94a3b8; display:flex; flex-direction:column;\">Kalori<input id=\"fav-kcal\" type=\"number\" min=\"0\" placeholder=\"kcal\" class=\"favori-kucuk-input\"></label>" +
    "<label style=\"font-size:0.75rem; color:#4ade80; display:flex; flex-direction:column;\">Protein(g)<input id=\"fav-p\" type=\"number\" min=\"0\" placeholder=\"Prot\" class=\"favori-kucuk-input\"></label>" +
    "<label style=\"font-size:0.75rem; color:#facc15; display:flex; flex-direction:column;\">Karb(g)<input id=\"fav-k\" type=\"number\" min=\"0\" placeholder=\"Karb\" class=\"favori-kucuk-input\"></label>" +
    "<label style=\"font-size:0.75rem; color:#a78bfa; display:flex; flex-direction:column;\">Yağ(g)<input id=\"fav-y\" type=\"number\" min=\"0\" placeholder=\"Yağ\" class=\"favori-kucuk-input\"></label>" +
    "<button id=\"fav-ai-doldur-btn\" type=\"button\" class=\"bolge-btn\">AI Doldur</button>" +
    "<button id=\"fav-kaydet-btn\" type=\"button\" class=\"bolge-btn aktif\">Şablon Ekle</button>" +
    "</div>" +
    "<div id=\"fav-durum\" style=\"font-size:0.82rem; color:#4ade80; margin-top:6px;\"></div>";

  makroKarti.appendChild(kutu);

  const listeEl = document.getElementById("favori-ogun-liste");
  const durumEl = document.getElementById("fav-durum");
  const kaydetBtn = document.getElementById("fav-kaydet-btn");

function makroCubuklariniYenile(eklenen) {
    const mevcut = JSON.parse(localStorage.getItem("gunlukMakrolar") || '{"kalori":0,"protein":0,"karb":0,"yag":0,"ogunler":[]}');
    const ogunler = Array.isArray(mevcut.ogunler) ? mevcut.ogunler : [];

    ogunler.push({
      ad: eklenen.ad,
      isim: eklenen.ad,
      kcal: eklenen.kcal,
      kalori: eklenen.kcal,
      p: eklenen.p,
      protein: eklenen.p,
      k: eklenen.k,
      karb: eklenen.k,
      y: eklenen.y,
      yag: eklenen.y
    });

    const yeni = {
      kalori: (Number(mevcut.kalori) || 0) + eklenen.kcal,
      protein: (Number(mevcut.protein) || 0) + eklenen.p,
      karb: (Number(mevcut.karb) || 0) + eklenen.k,
      yag: (Number(mevcut.yag) || 0) + eklenen.y,
      ogunler: ogunler
    };
    localStorage.setItem("gunlukMakrolar", JSON.stringify(yeni));

    if (typeof makroCubuklariCiz === "function") {
      makroCubuklariCiz();
    }
    if (typeof ogunListesiniCiz === "function") {
      ogunListesiniCiz();
    }
  }
  
  function listeyiCiz() {
    const sablonlar = sablonlariGetir();
    listeEl.innerHTML = "";

    sablonlar.forEach(function (s, index) {
      const cip = document.createElement("div");
      cip.className = "favori-ogun-cip";
      cip.innerHTML =
        "<span>+ " + s.ad + " (" + s.kcal + " kcal, " + s.p + "g P)</span>" +
        "<span class=\"favori-ogun-sil\" title=\"Sil\">×</span>";

      cip.addEventListener("click", function (e) {
        if (e.target.classList.contains("favori-ogun-sil")) {
          const guncel = sablonlariGetir();
          guncel.splice(index, 1);
          localStorage.setItem("favoriOgunSablonlari", JSON.stringify(guncel));
          listeyiCiz();
          return;
        }
        makroCubuklariniYenile(s);
        durumEl.textContent = s.ad + " eklendi (+" + s.kcal + " kcal, +" + s.p + "g protein).";
      });

      listeEl.appendChild(cip);
    });
  }

  if (kaydetBtn) {
    kaydetBtn.addEventListener("click", function () {
      const ad = document.getElementById("fav-ad").value.trim();
      const kcal = parseInt(document.getElementById("fav-kcal").value, 10) || 0;
      const p = parseInt(document.getElementById("fav-p").value, 10) || 0;
      const k = parseInt(document.getElementById("fav-k").value, 10) || 0;
      const y = parseInt(document.getElementById("fav-y").value, 10) || 0;

      if (!ad || kcal <= 0) {
        durumEl.textContent = "Öğün adı ve kalori girmelisin.";
        return;
      }

      const guncel = sablonlariGetir();
      guncel.push({ ad: ad, kcal: kcal, p: p, k: k, y: y });
      localStorage.setItem("favoriOgunSablonlari", JSON.stringify(guncel));

      document.getElementById("fav-ad").value = "";
      document.getElementById("fav-kcal").value = "";
      document.getElementById("fav-p").value = "";
      document.getElementById("fav-k").value = "";
      document.getElementById("fav-y").value = "";
      durumEl.textContent = ad + " şablonlara kaydedildi.";
      listeyiCiz();
    });
  }

const aiDoldurBtn = document.getElementById("fav-ai-doldur-btn");
  if (aiDoldurBtn) {
    aiDoldurBtn.addEventListener("click", async function () {
      const ad = document.getElementById("fav-ad").value.trim();
      if (!ad) {
        durumEl.textContent = "Önce yemek adını yaz (ör. Körili tavuk pilav).";
        return;
      }
      const apiAnahtari = localStorage.getItem("geminiApiAnahtari");
      if (!apiAnahtari) {
        durumEl.textContent = "Önce Gemini API anahtarını kaydetmelisin.";
        return;
      }

      durumEl.textContent = "AI ortalama porsiyon değerlerini hesaplıyor...";
      const istem =
        "Türkiye'de dışarıdan/restorandan söylenen 1 standart porsiyon \"" + ad + "\" için ortalama besin değerlerini tahmin et. " +
        "SADECE geçerli JSON döndür, başka açıklama yazma: " +
        "{\"kcal\": tam sayı, \"p\": protein gram tam sayı, \"k\": karbonhidrat gram tam sayı, \"y\": yağ gram tam sayı}";

      const modeller = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3-flash-preview"];
      for (let i = 0; i < modeller.length; i++) {
        try {
          const yanit = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/" + modeller[i] + ":generateContent?key=" + apiAnahtari,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ contents: [{ parts: [{ text: istem }] }] })
            }
          );
          const veri = await yanit.json();
          if (veri.candidates && veri.candidates[0]) {
            const ham = veri.candidates[0].content.parts[0].text;
            const eslesme = ham.match(/\{[\s\S]*\}/);
            if (eslesme) {
              const d = JSON.parse(eslesme[0]);
              document.getElementById("fav-kcal").value = Number(d.kcal) || 0;
              document.getElementById("fav-p").value = Number(d.p) || 0;
              document.getElementById("fav-k").value = Number(d.k) || 0;
              document.getElementById("fav-y").value = Number(d.y) || 0;
              durumEl.textContent = "Değerler dolduruldu, istersen düzenleyip 'Şablon Ekle'ye bas.";
              return;
            }
          }
        } catch (e) {}
      }
      durumEl.textContent = "AI şu an yanıt veremedi, birazdan tekrar dene.";
    });
  }

  listeyiCiz();
})();
// 40. GÜNLÜK BESLENME ARŞİVİ & HAFTALIK KALORİ AÇIĞI RAPORU ===
(function () {
  const sifirlaBtn = document.getElementById("makro-sifirla-btn");
  if (!sifirlaBtn) return;

  const makroKarti = sifirlaBtn.closest(".kart, section") || sifirlaBtn.parentElement.parentElement;
  if (!makroKarti) return;

  const kutu = document.createElement("div");
  kutu.className = "haftalik-arsiv-kutu";
  kutu.id = "haftalik-arsiv-kutu";
  kutu.innerHTML =
    "<div style=\"display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;\">" +
    "<span style=\"font-weight:600; font-size:0.95rem; color:#38bdf8;\">Günlük Kayıtlar & Haftalık Kalori Açığı</span>" +
    "<div style=\"display:flex; gap:6px; flex-wrap:wrap;\">" +
    "<button type=\"button\" id=\"arsiv-guncelle-btn\" class=\"bolge-btn\">Bugünü Kaydet</button>" +
    "<button type=\"button\" id=\"arsiv-ai-yorum-btn\" class=\"bolge-btn aktif\">Haftalık AI Değerlendirme</button>" +
    "</div></div>" +
    "<div id=\"haftalik-ozet-satir\" class=\"haftalik-ozet-satir\"></div>" +
    "<div id=\"haftalik-gun-liste\" class=\"haftalik-gun-liste\"></div>" +
    "<div id=\"haftalik-ai-cikti\" class=\"gunluk-sonuc\" style=\"display:none;\"></div>";

  makroKarti.appendChild(kutu);

  const ozetSatir = document.getElementById("haftalik-ozet-satir");
  const gunListe = document.getElementById("haftalik-gun-liste");
  const aiCikti = document.getElementById("haftalik-ai-cikti");
  const guncelleBtn = document.getElementById("arsiv-guncelle-btn");
  const aiYorumBtn = document.getElementById("arsiv-ai-yorum-btn");

  function bugunuArsiveKaydet() {
    const bugunTarih = new Date().toLocaleDateString("tr-TR");
    const hedef = JSON.parse(localStorage.getItem("makroHedefleri") || "{}");
    const bugun = JSON.parse(localStorage.getItem("gunlukMakrolar") || '{"kalori":0,"protein":0,"karb":0,"yag":0}');
    const akt = JSON.parse(localStorage.getItem("gunlukAktivite") || '{"adim":0,"hareketler":[]}');

    const kilo = Number(hedef.kilo) > 0 ? Number(hedef.kilo) : 70;
    let yakilan = Math.round((Number(akt.adim) || 0) * 0.00057 * kilo);
    if (Array.isArray(akt.hareketler)) {
      for (let i = 0; i < akt.hareketler.length; i++) {
        yakilan += Number(akt.hareketler[i].kcal) || 0;
      }
    }
    const spor = JSON.parse(localStorage.getItem("tamamlananSporlar") || "[]");
    if (spor.length > 0) yakilan += 150;

    const bazHedef = Number(hedef.kalori) || 2400;
    const guncelHedef = bazHedef + yakilan;
    const alinan = Number(bugun.kalori) || 0;
    const fark = alinan - guncelHedef;

    let arsiv = JSON.parse(localStorage.getItem("beslenmeGecmisi") || "[]");
    const kayit = {
      tarih: bugunTarih,
      alinan: alinan,
      yakilan: yakilan,
      hedef: guncelHedef,
      fark: fark,
      protein: Number(bugun.protein) || 0,
      karb: Number(bugun.karb) || 0,
      yag: Number(bugun.yag) || 0
    };

    let bulundu = false;
    for (let j = 0; j < arsiv.length; j++) {
      if (arsiv[j].tarih === bugunTarih) {
        arsiv[j] = kayit;
        bulundu = true;
        break;
      }
    }
    if (!bulundu) arsiv.push(kayit);

    arsiv = arsiv.slice(-30);
    localStorage.setItem("beslenmeGecmisi", JSON.stringify(arsiv));
  }

  function arsiviCiz() {
    bugunuArsiveKaydet();
    const arsiv = JSON.parse(localStorage.getItem("beslenmeGecmisi") || "[]");
    const son7 = arsiv.slice(-7);

    let topFark = 0;
    let topProt = 0;
    let topAlinan = 0;
    for (let i = 0; i < son7.length; i++) {
      topFark += Number(son7[i].fark) || 0;
      topProt += Number(son7[i].protein) || 0;
      topAlinan += Number(son7[i].alinan) || 0;
    }

    const gunSayi = son7.length || 1;
    const ortFark = Math.round(topFark / gunSayi);
    const ortProt = Math.round(topProt / gunSayi);
    const ortAlinan = Math.round(topAlinan / gunSayi);
    const farkMetin = ortFark <= 0 ? Math.abs(ortFark) + " kcal AÇIK" : ortFark + " kcal FAZLA";

    ozetSatir.innerHTML =
      "<span class=\"haftalik-ozet-hap\">Kayıtlı Gün: " + son7.length + "</span>" +
      "<span class=\"haftalik-ozet-hap\">Ort. Alınan: " + ortAlinan + " kcal</span>" +
      "<span class=\"haftalik-ozet-hap\">Ort. Denge: " + farkMetin + "</span>" +
      "<span class=\"haftalik-ozet-hap\">Ort. Protein: " + ortProt + " g</span>";

    gunListe.innerHTML = "";
    son7.slice().reverse().forEach(function (g) {
      const satir = document.createElement("div");
      satir.className = "haftalik-gun-satir";
      const durumSinif = g.fark <= 0 ? "acik-yesil" : "fazla-turuncu";
      const durumYazi = g.fark <= 0 ? Math.abs(g.fark) + " kcal açık" : "+" + g.fark + " kcal fazla";

      satir.innerHTML =
        "<span><strong>" + g.tarih + "</strong> | Alınan: " + g.alinan + " kcal (Hedef: " + g.hedef + ") | Prot: " + g.protein + "g</span>" +
        "<span class=\"" + durumSinif + "\">" + durumYazi + "</span>";
      gunListe.appendChild(satir);
    });
  }

  if (guncelleBtn) {
    guncelleBtn.addEventListener("click", arsiviCiz);
  }

  makroKarti.addEventListener("click", function () {
    setTimeout(arsiviCiz, 400);
  });

  if (aiYorumBtn) {
    aiYorumBtn.addEventListener("click", async function () {
      arsiviCiz();
      const arsiv = JSON.parse(localStorage.getItem("beslenmeGecmisi") || "[]").slice(-7);
      const apiAnahtari = localStorage.getItem("geminiApiAnahtari");
      if (!apiAnahtari) {
        aiCikti.style.display = "block";
        aiCikti.textContent = "Önce Gemini API anahtarını kaydetmelisin.";
        return;
      }

      aiCikti.style.display = "block";
      aiCikti.textContent = "AI son 7 günlük beslenme ve kalori dengeni inceliyor...";

      const ozetVeri = arsiv.map(function (g) {
        return g.tarih + ": Alınan " + g.alinan + " kcal, Hedef " + g.hedef + " kcal, Fark " + g.fark + " kcal, Protein " + g.protein + "g, Karb " + g.karb + "g, Yağ " + g.yag + "g";
      }).join(" | ");

      const istem =
        "Kullanıcının son günlere ait beslenme kayıtları: " + ozetVeri + ". " +
        "Bu verilere göre bu haftayı kısaca özetle ve önümüzdeki hafta neyi artırıp neyi azaltması gerektiğini 3-4 net maddeyle yaz. Kullanıcıya soru sorma.";

      const modeller = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3-flash-preview"];
      for (let i = 0; i < modeller.length; i++) {
        try {
          const yanit = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/" + modeller[i] + ":generateContent?key=" + apiAnahtari,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ contents: [{ parts: [{ text: istem }] }] })
            }
          );
          const veri = await yanit.json();
          if (veri.candidates && veri.candidates[0]) {
            aiCikti.textContent = veri.candidates[0].content.parts[0].text;
            return;
          }
        } catch (e) {}
      }
      aiCikti.textContent = "AI şu an yanıt veremedi, birazdan tekrar dene.";
    });
  }

  arsiviCiz();
})();
// 41. HEDEF KİLOYA VARIŞ & KALORİ AÇIĞI TAHMİN SİMÜLATÖRÜ ===
(function () {
  const sifirlaBtn = document.getElementById("makro-sifirla-btn");
  if (!sifirlaBtn) return;

  const makroKarti = sifirlaBtn.closest(".kart, section") || sifirlaBtn.parentElement.parentElement;
  if (!makroKarti) return;

  const kutu = document.createElement("div");
  kutu.className = "tahmin-sim-kutu";
  kutu.innerHTML =
    "<div style=\"font-weight:600; font-size:0.95rem; color:#4ade80;\">12 Haftalık Kilo & Hedef Simülatörü</div>" +
    "<div class=\"tahmin-kontrol\">" +
    "<label style=\"font-size:0.82rem; color:#94a3b8; display:flex; flex-direction:column;\">Hedef Kilo (kg)" +
    "<input id=\"tahmin-hedef-kilo\" type=\"number\" min=\"35\" max=\"180\" step=\"0.5\" class=\"favori-kucuk-input\" style=\"width:90px;\"></label>" +
    "<div class=\"tahmin-surgu-kutu\">" +
    "<span id=\"tahmin-surgu-etiket\">Ekstra Kalori Değişimi: 0 kcal/gün</span>" +
    "<input id=\"tahmin-surgu\" type=\"range\" min=\"-500\" max=\"500\" step=\"50\" value=\"0\">" +
    "</div></div>" +
    "<div id=\"tahmin-ozet-yazi\" style=\"font-size:0.88rem; color:#e2e8f0; margin-bottom:8px;\"></div>" +
    "<div class=\"tahmin-grafik-alan\"><canvas id=\"tahmin-kilo-tuval\" height=\"150\"></canvas></div>";

  makroKarti.appendChild(kutu);

  const hedefKiloInput = document.getElementById("tahmin-hedef-kilo");
  const surgu = document.getElementById("tahmin-surgu");
  const surguEtiket = document.getElementById("tahmin-surgu-etiket");
  const ozetYazi = document.getElementById("tahmin-ozet-yazi");
  const tuval = document.getElementById("tahmin-kilo-tuval");

  let tahminGrafik = null;

  function ortalamaFarkBul() {
    const arsiv = JSON.parse(localStorage.getItem("beslenmeGecmisi") || "[]").slice(-7);
    if (arsiv.length === 0) return 0;
    let top = 0;
    for (let i = 0; i < arsiv.length; i++) top += Number(arsiv[i].fark) || 0;
    return Math.round(top / arsiv.length);
  }

  function simuleEt() {
    const hedefObj = JSON.parse(localStorage.getItem("makroHedefleri") || "{}");
    const baslangicKilo = Number(hedefObj.kilo) > 0 ? Number(hedefObj.kilo) : 70;
    if (!hedefKiloInput.value) {
      hedefKiloInput.value = baslangicKilo;
    }

    const hedefKilo = Number(hedefKiloInput.value) || baslangicKilo;
    const gercekFark = ortalamaFarkBul();
    const ekstra = Number(surgu.value) || 0;
    const toplamGunlukFark = gercekFark + ekstra;

    surguEtiket.textContent = "Ekstra Kalori Değişimi: " + (ekstra > 0 ? "+" + ekstra : ekstra) + " kcal/gün";

    const gunlukKg = toplamGunlukFark / 7700;
    const haftalar = [0, 2, 4, 8, 12];
    const kiloVerisi = haftalar.map(function (h) {
      return Number((baslangicKilo + gunlukKg * h * 7).toFixed(1));
    });

    const onIkiHaftaSonu = kiloVerisi[kiloVerisi.length - 1];
    let varisMetni = "Mevcut dengeyle kilon sabit kalıyor.";

    if (Math.abs(baslangicKilo - hedefKilo) < 0.2) {
      varisMetni = "Zaten hedef kilondasın (" + baslangicKilo + " kg).";
    } else if (hedefKilo < baslangicKilo && gunlukKg < 0) {
      const gun = Math.ceil((hedefKilo - baslangicKilo) / gunlukKg);
      varisMetni = "Hedefin olan " + hedefKilo + " kg'a tahmini varış: ~" + gun + " gün.";
    } else if (hedefKilo > baslangicKilo && gunlukKg > 0) {
      const gun = Math.ceil((hedefKilo - baslangicKilo) / gunlukKg);
      varisMetni = "Hedefin olan " + hedefKilo + " kg'a tahmini varış: ~" + gun + " gün.";
    } else if (hedefKilo !== baslangicKilo) {
      varisMetni = "Mevcut günlük denge (" + toplamGunlukFark + " kcal) seni hedefin ters yönüne götürüyor, sürgüyü ayarla.";
    }

    ozetYazi.innerHTML =
      "Son 7 gün ort. denge: <strong>" + gercekFark + " kcal/gün</strong> | " +
      "Simülasyonla 12 hafta sonu: <strong>" + onIkiHaftaSonu + " kg</strong><br>" + varisMetni;

    if (typeof window.Chart === "function" && tuval) {
      if (tahminGrafik) tahminGrafik.destroy();
      tahminGrafik = new window.Chart(tuval.getContext("2d"), {
        type: "line",
        data: {
          labels: ["Bugün", "2. Hafta", "4. Hafta", "8. Hafta", "12. Hafta"],
          datasets: [{
            label: "Tahmini Kilo (kg)",
            data: kiloVerisi,
            borderColor: "#4ade80",
            backgroundColor: "rgba(74, 222, 128, 0.15)",
            fill: true,
            tension: 0.3
          }]
        },
        options: {
          plugins: { legend: { labels: { color: "#e2e8f0" } } },
          scales: {
            x: { ticks: { color: "#94a3b8" } },
            y: { ticks: { color: "#94a3b8" } }
          }
        }
      });
    }
  }

  surgu.addEventListener("input", simuleEt);
  hedefKiloInput.addEventListener("input", simuleEt);
  simuleEt();
})();
// 42. TEK CÜMLELİK AI KOMUTA MERKEZİ (MULTI-ACTION AGENT) ===
(function () {
  const sekmeCubugu = document.getElementById("sekme-cubugu");
  if (!sekmeCubugu || !sekmeCubugu.parentElement) return;

  const kutu = document.createElement("div");
  kutu.className = "ai-komuta-kutu";
  kutu.id = "ai-komuta-kutu";
  kutu.innerHTML =
    "<div class=\"ai-komuta-satir\">" +
    "<input id=\"ai-komuta-input\" type=\"text\" placeholder=\"Tek cümlede yaz: Örn. 5000 adım attım, 500 ml su içtim, 1 tavuk pilav yedim\">" +
    "<button id=\"ai-komuta-ses-btn\" type=\"button\" class=\"bolge-btn\">Sesle Söyle</button>" +
    "<button id=\"ai-komuta-calistir-btn\" type=\"button\" class=\"bolge-btn aktif\">Paneli Güncelle</button>" +
    "</div>" +
    "<div id=\"ai-komuta-durum\"></div>";

  sekmeCubugu.parentElement.insertBefore(kutu, sekmeCubugu.nextSibling);

  const input = document.getElementById("ai-komuta-input");
  const sesBtn = document.getElementById("ai-komuta-ses-btn");
  const calistirBtn = document.getElementById("ai-komuta-calistir-btn");
  const durum = document.getElementById("ai-komuta-durum");

  if (sesBtn) {
    sesBtn.addEventListener("click", function () {
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRec) {
        durum.textContent = "Tarayıcı ses tanımayı desteklemiyor, yazarak kullanabilirsin.";
        return;
      }
      const tanima = new SpeechRec();
      tanima.lang = "tr-TR";
      tanima.interimResults = false;
      durum.textContent = "Dinleniyor, komutu söyle...";
      tanima.onresult = function (olay) {
        input.value = olay.results[0][0].transcript;
        calistirBtn.click();
      };
      tanima.onerror = function () {
        durum.textContent = "Ses alınamadı, mikrofon iznini kontrol et.";
      };
      tanima.start();
    });
  }

  function aksiyonlariUygula(s) {
    const bugun = new Date().toLocaleDateString("tr-TR");
    const ekleAdim = Number(s.ekleAdim) || 0;
    const ekleSu = Number(s.ekleSuMl) || 0;

    if (ekleAdim > 0 || (s.egzersiz && s.egzersiz.ad)) {
      let akt = JSON.parse(localStorage.getItem("gunlukAktivite") || "null");
      if (!akt) akt = { adim: 0, hareketler: [] };
      if (ekleAdim > 0) akt.adim = (Number(akt.adim) || 0) + ekleAdim;
      if (s.egzersiz && s.egzersiz.ad) {
        akt.hareketler.push({ ad: s.egzersiz.ad, kcal: Number(s.egzersiz.kcal) || 0 });
      }
      localStorage.setItem("sonAktiviteTarihi", bugun);
      localStorage.setItem("gunlukAktivite", JSON.stringify(akt));
      const adimEl = document.getElementById("aktivite-adim-sayi");
      if (adimEl) adimEl.textContent = akt.adim.toLocaleString("tr-TR");
    }

    if (ekleSu > 0) {
      const suMevcut = Number(localStorage.getItem("gunlukSu")) || 0;
      const yeniSu = suMevcut + (ekleSu / 1000);
      localStorage.setItem("gunlukSu", String(yeniSu));
      localStorage.setItem("sonSuTarihi", bugun);
      if (typeof suLitre !== "undefined") suLitre = yeniSu;
      const suSayacEl = document.getElementById("su-sayac");
      if (suSayacEl) suSayacEl.textContent = yeniSu.toFixed(2) + " L";
    }
    if (s.ogun && (Number(s.ogun.kcal) > 0 || Number(s.ogun.kalori) > 0)) {
      const m = JSON.parse(localStorage.getItem("gunlukMakrolar") || '{"kalori":0,"protein":0,"karb":0,"yag":0,"ogunler":[]}');
      const ogunler = Array.isArray(m.ogunler) ? m.ogunler : [];
      const o = s.ogun;
      const kcalDeger = Number(o.kcal || o.kalori) || 0;
      const pDeger = Number(o.p || o.protein) || 0;
      const kDeger = Number(o.k || o.karb) || 0;
      const yDeger = Number(o.y || o.yag) || 0;
      ogunler.push({
        yemek: o.ad || o.yemek || o.isim || "Öğün",
        ad: o.ad || o.yemek || o.isim || "Öğün",
        isim: o.ad || o.yemek || o.isim || "Öğün",
        kcal: kcalDeger,
        kalori: kcalDeger,
        p: pDeger,
        protein: pDeger,
        k: kDeger,
        karb: kDeger,
        y: yDeger,
        yag: yDeger,
        saat: new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })
      });
      const yeniM = {
        kalori: (Number(m.kalori) || 0) + kcalDeger,
        protein: (Number(m.protein) || 0) + pDeger,
        karb: (Number(m.karb) || 0) + kDeger,
        yag: (Number(m.yag) || 0) + yDeger,
        ogunler: ogunler
      };
      localStorage.setItem("gunlukMakrolar", JSON.stringify(yeniM));
      if (typeof makroCubuklariCiz === "function") makroCubuklariCiz();
      if (typeof bugunkuOgunleriCiz === "function") bugunkuOgunleriCiz();
    }

    const arsivBtn = document.getElementById("arsiv-guncelle-btn");
    if (arsivBtn) arsivBtn.click();

    durum.textContent = s.ozet || "Komut işlendi ve panel güncellendi.";
     if (typeof sesliKonus === "function" && s.ozet) sesliKonus(s.ozet);
  }
  
      
  calistirBtn.addEventListener("click", async function () {
    const komut = input.value.trim();
    if (!komut) {
      durum.textContent = "Önce bir komut yaz veya söyle.";
      return;
    }
    
    durum.textContent = "AI komutu ayrıştırıyor ve ilgili panellere işliyor...";

    const istem =
        "Kullanıcının şu cümlesindeki spor, adım, su ve yemek verilerini çıkar. " +
        "SADECE geçerli JSON döndür, başka açıklama yazma. Bahsedilmeyen adım, su veya egzersiz değerlerini 0 veya null bırak. " +
        "ÖNEMLİ: Eğer cümlede bir yemek veya içecek geçiyorsa ama kalorisi yazılmamışsa, Türkiye standart porsiyonlarına göre GERÇEKÇİ tahmini kcal, p (protein g), k (karb g), y (yağ g) değerlerini mutlaka hesaplayıp yaz (asla 0 bırakma). " +
        "Format: {\"ekleAdim\": tam sayi, \"ekleSuMl\": tam sayi, \"ogun\": {\"ad\": \"...\", \"kcal\": 0, \"p\": 0, \"k\": 0, \"y\": 0}, \"egzersiz\": {\"ad\": \"...\", \"kcal\": 0}, \"ozet\": \"Kısa Türkçe özet\"} " +
        "Cümle: " + komut;

   // Önce kendi güvenli backend (/api/ai) sunucumuzu dene
      let sunucuHata = "";
      try {
        const sunucuYanit = await fetch("/api/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ istem: istem })
        });
        const sunucuVeri = await sunucuYanit.json().catch(function () { return {}; });
        if (sunucuYanit.ok) {
          const eslesme = (sunucuVeri.cevap || "").match(/\{[\s\S]*\}/);
          if (eslesme) {
            aksiyonlariUygula(JSON.parse(eslesme[0]));
            input.value = "";
            return;
          }
        } else if (sunucuVeri && sunucuVeri.hata) {
          sunucuHata = sunucuVeri.hata;
        }
      } catch (e) {}

      const apiAnahtari = localStorage.getItem("geminiApiAnahtari");
      if (!apiAnahtari || apiAnahtari === "SUNUCU_PROXY_AKTIF") {
        durum.textContent = sunucuHata || "AI komutu anlayamadı, birazdan tekrar dene.";
        return;
      }

    const modeller = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3-flash-preview"];
    for (let i = 0; i < modeller.length; i++) {
      try {
        const yanit = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/" + modeller[i] + ":generateContent?key=" + apiAnahtari,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: istem }] }] })
          }
        );
        const veri = await yanit.json();
        if (veri.candidates && veri.candidates[0]) {
          const ham = veri.candidates[0].content.parts[0].text;
          const eslesme = ham.match(/\{[\s\S]*\}/);
          if (eslesme) {
            const sonuc = JSON.parse(eslesme[0]);
            aksiyonlariUygula(sonuc);
            input.value = "";
            return;
          }
        }
      } catch (e) {}
    }
    durum.textContent = "AI komutu anlayamadı, birazdan tekrar dene.";
  });
})();
// 43. CANLI BİYOLOJİK KAS ONARIM & İYİLEŞME HARİTASI ===
(function () {
  const hedefKapsayici = document.getElementById("spor") || document.querySelector("main");
  if (!hedefKapsayici || document.getElementById("kas-onarim-bolumu")) return;

  const KAS_GRUPLARI = [
    { id: "gogus", ad: "Göğüs", bazSaat: 48 },
    { id: "sirt", ad: "Sırt", bazSaat: 48 },
    { id: "bacak", ad: "Bacak", bazSaat: 72 },
    { id: "omuz", ad: "Omuz", bazSaat: 36 },
    { id: "kol", ad: "Kol (Biceps/Triceps)", bazSaat: 36 },
    { id: "karin", ad: "Karın / Core", bazSaat: 24 }
  ];

  let seciliKasId = "gogus";

  const bolum = document.createElement("div");
  bolum.id = "kas-onarim-bolumu";
  bolum.className = "kas-onarim-kutu";
  bolum.innerHTML =
    '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">' +
    '  <div>' +
    '    <h3 style="margin:0; font-size:1.08rem; color:#38bdf8;">🧬 Canlı Biyolojik Kas Onarım & İyileşme Haritası</h3>' +
    '    <p id="kas-carpan-bilgi" style="margin:4px 0 0; font-size:0.82rem; color:#94a3b8;"></p>' +
    '  </div>' +
    '  <button type="button" id="kas-ai-oneri-btn" class="kucuk-btn" style="background:linear-gradient(135deg,#0ea5e9,#6366f1); color:#fff; border:none;">Bugün Ne Çalışmalıyım? (AI)</button>' +
    '</div>' +
    '<div class="kas-onarim-grid">' +
    '  <div class="kas-svg-cerceve">' +
    '    <svg viewBox="0 0 180 280" width="165" height="250" aria-label="Kas İyileşme Haritası">' +
    '      <circle cx="90" cy="26" r="16" fill="#334155" />' +
    '      <rect x="82" y="42" width="16" height="10" rx="4" fill="#334155" />' +
    '      <ellipse class="kas-bolge" data-kas="omuz" cx="46" cy="64" rx="16" ry="11" />' +
    '      <ellipse class="kas-bolge" data-kas="omuz" cx="134" cy="64" rx="16" ry="11" />' +
    '      <path class="kas-bolge" data-kas="gogus" d="M56,56 L124,56 L120,88 L90,92 L60,88 Z" />' +
    '      <rect class="kas-bolge" data-kas="karin" x="66" y="94" width="48" height="46" rx="8" />' +
    '      <rect class="kas-bolge" data-kas="kol" x="26" cy="76" y="76" width="17" height="62" rx="8" />' +
    '      <rect class="kas-bolge" data-kas="kol" x="137" y="76" width="17" height="62" rx="8" />' +
    '      <rect class="kas-bolge" data-kas="sirt" x="58" y="144" width="64" height="14" rx="6" />' +
    '      <rect class="kas-bolge" data-kas="bacak" x="56" y="162" width="28" height="98" rx="12" />' +
    '      <rect class="kas-bolge" data-kas="bacak" x="96" y="162" width="28" height="98" rx="12" />' +
    '    </svg>' +
    '    <div style="font-size:0.75rem; color:#94a3b8; margin-top:4px;">Alt bant: Sırt/Bel • Üste tıkla</div>' +
    '  </div>' +
    '  <div>' +
    '    <div id="kas-kart-listesi" class="kas-liste"></div>' +
    '    <div class="kas-kontrol-satir">' +
    '      <span id="kas-secili-etiket" style="font-size:0.86rem; font-weight:600; color:#e2e8f0;">Seçili: Göğüs</span>' +
    '      <button type="button" class="kucuk-btn kas-kayit-btn" data-yogunluk="hafif" style="background:#0284c7; color:#fff; border:none;">Hafif Çalıştım</button>' +
    '      <button type="button" class="kucuk-btn kas-kayit-btn" data-yogunluk="orta" style="background:#d97706; color:#fff; border:none;">Orta (RIR 1-2)</button>' +
    '      <button type="button" class="kucuk-btn kas-kayit-btn" data-yogunluk="tukendim" style="background:#dc2626; color:#fff; border:none;">Tükendim (RIR 0)</button>' +
    '      <button type="button" id="kas-sifirla-btn" class="kucuk-btn ikincil">Tam İyileşmiş Say</button>' +
    '    </div>' +
    '    <div id="kas-ai-cikti" style="margin-top:10px; font-size:0.85rem; color:#cbd5e1; line-height:1.45;"></div>' +
    '  </div>' +
    '</div>';

  hedefKapsayici.appendChild(bolum);

  function kayitlariOku() {
    try {
      return JSON.parse(localStorage.getItem("kasOnarimKayitlari") || "{}");
    } catch (e) {
      return {};
    }
  }

  function hizCarpaniHesapla() {
    let carpan = 1.0;
    const notlar = [];
    try {
      const m = JSON.parse(localStorage.getItem("gunlukMakrolar") || "{}");
      const protein = Number(m.protein) || 0;
      if (protein >= 90) {
        carpan += 0.1;
        notlar.push("Protein yüksek (+%10 hız)");
      } else if (protein > 0 && protein < 45) {
        carpan -= 0.12;
        notlar.push("Protein düşük (-%12 hız)");
      }
    } catch (e) {}

    try {
      const gunlukler = JSON.parse(localStorage.getItem("sesliGunlukKayitlari") || "[]");
      if (gunlukler.length > 0) {
        const sonStres = Number(gunlukler[gunlukler.length - 1].stres) || 0;
        if (sonStres >= 7) {
          carpan -= 0.12;
          notlar.push("Yüksek stres (-%12 hız)");
        }
      }
    } catch (e) {}

    return { carpan: Math.max(0.7, carpan), notlar: notlar };
  }

    function yuzdeHesapla(kas, kayit, hizCarpani) {
    if (!kayit || !kayit.zaman) return { yuzde: 100, kalanSaat: 0 };
    let gerekliSaat = kas.bazSaat;
    let baslangicYuzde = 0;

    if (kayit.yogunluk === "tukendim") {
      gerekliSaat = kas.bazSaat * 1.25;
      baslangicYuzde = 0;
    } else if (kayit.yogunluk === "hafif") {
      gerekliSaat = kas.bazSaat * 0.8;
      baslangicYuzde = 55;
    } else {
      baslangicYuzde = 25;
    }

    gerekliSaat = gerekliSaat / hizCarpani;
    const gecenSaat = (Date.now() - kayit.zaman) / (1000 * 60 * 60);
    const ilerleme = Math.min(1, Math.max(0, gecenSaat / gerekliSaat));
    const oran = Math.round(baslangicYuzde + (100 - baslangicYuzde) * ilerleme);
    const kalan = Math.max(0, Math.ceil(gerekliSaat - gecenSaat));
    return { yuzde: oran, kalanSaat: kalan };
  }
  

  function renkGetir(yuzde) {
    if (yuzde < 50) return "#ef4444";
    if (yuzde < 85) return "#f59e0b";
    return "#22c55e";
  }

  function haritayiCiz() {
    const kayitlar = kayitlariOku();
    const { carpan, notlar } = hizCarpaniHesapla();
    const bilgiEl = document.getElementById("kas-carpan-bilgi");
    if (bilgiEl) {
      bilgiEl.textContent = "Biyolojik Onarım Hızı: " + carpan.toFixed(2) + "x" + (notlar.length ? " (" + notlar.join(", ") + ")" : " (Normal denge)");
    }

    const listeEl = document.getElementById("kas-kart-listesi");
    if (!listeEl) return;
    listeEl.innerHTML = "";

    KAS_GRUPLARI.forEach(function (kas) {
      const sonuc = yuzdeHesapla(kas, kayitlar[kas.id], carpan);
      const renk = renkGetir(sonuc.yuzde);
      const durumMetni = sonuc.yuzde >= 85 ? "Yüklemeye Hazır" : (sonuc.kalanSaat + " sa kaldı");

      document.querySelectorAll('.kas-bolge[data-kas="' + kas.id + '"]').forEach(function (el) {
        el.setAttribute("fill", renk);
        if (kas.id === seciliKasId) el.classList.add("secili");
        else el.classList.remove("secili");
      });

      const kart = document.createElement("div");
      kart.className = "kas-kart" + (kas.id === seciliKasId ? " secili" : "");
      kart.innerHTML =
        '<div style="display:flex; justify-content:space-between; font-size:0.85rem; font-weight:600; color:#f1f5f9;">' +
        '  <span>' + kas.ad + '</span>' +
        '  <span style="color:' + renk + ';">%' + sonuc.yuzde + '</span>' +
        '</div>' +
        '<div class="kas-bar-dis"><div class="kas-bar-ic" style="width:' + sonuc.yuzde + '%; background:' + renk + ';"></div></div>' +
        '<div style="font-size:0.75rem; color:#94a3b8;">' + durumMetni + '</div>';

      kart.addEventListener("click", function () {
        seciliKasId = kas.id;
        haritayiCiz();
      });
      listeEl.appendChild(kart);
    });

    const seciliKas = KAS_GRUPLARI.find(function (k) { return k.id === seciliKasId; });
    const etiket = document.getElementById("kas-secili-etiket");
    if (etiket && seciliKas) etiket.textContent = "Seçili: " + seciliKas.ad;
  }

  bolum.querySelectorAll(".kas-bolge").forEach(function (el) {
    el.addEventListener("click", function () {
      seciliKasId = el.getAttribute("data-kas");
      haritayiCiz();
    });
  });

  bolum.querySelectorAll(".kas-kayit-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const kayitlar = kayitlariOku();
      kayitlar[seciliKasId] = {
        zaman: Date.now(),
        yogunluk: btn.getAttribute("data-yogunluk")
      };
      localStorage.setItem("kasOnarimKayitlari", JSON.stringify(kayitlar));
      haritayiCiz();
    });
  });

  const sifirlaBtn = document.getElementById("kas-sifirla-btn");
  if (sifirlaBtn) {
    sifirlaBtn.addEventListener("click", function () {
      const kayitlar = kayitlariOku();
      delete kayitlar[seciliKasId];
      localStorage.setItem("kasOnarimKayitlari", JSON.stringify(kayitlar));
      haritayiCiz();
    });
  }

  const aiBtn = document.getElementById("kas-ai-oneri-btn");
  if (aiBtn) {
    aiBtn.addEventListener("click", async function () {
      const cikti = document.getElementById("kas-ai-cikti");
      const kayitlar = kayitlariOku();
      const { carpan } = hizCarpaniHesapla();
      const ozetListesi = KAS_GRUPLARI.map(function (kas) {
        const s = yuzdeHesapla(kas, kayitlar[kas.id], carpan);
        return kas.ad + ": %" + s.yuzde;
      }).join(", ");

      const apiAnahtari = localStorage.getItem("geminiApiAnahtari");
      if (!apiAnahtari) {
        cikti.textContent = "Mevcut durum (" + ozetListesi + "). Yüzdesi %85 üstü olan bölgeleri bugün önceliklendirebilirsin.";
        return;
      }

      cikti.textContent = "Biyolojik iyileşme verilerin analiz ediliyor...";
      const istem =
        "Sen bilimsel bir spor antrenörüsün. Sporcunun güncel kas iyileşme yüzdeleri: " + ozetListesi +
        ". Onarım hız çarpanı: " + carpan.toFixed(2) + "x. " +
        "Bugün hangi kas grubunu çalıştırması gerektiğini, hangisinden uzak durması gerektiğini 2-3 kısa, net Türkçe cümleyle söyle.";

      const modeller = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3-flash-preview"];
      for (let i = 0; i < modeller.length; i++) {
        try {
          const yanit = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/" + modeller[i] + ":generateContent",
            {
              method: "POST",
              headers: { "Content-Type": "application/json", "x-goog-api-key": apiAnahtari },
              body: JSON.stringify({ contents: [{ parts: [{ text: istem }] }] })
            }
          );
          const veri = await yanit.json();
          if (veri.candidates && veri.candidates[0]) {
            cikti.textContent = veri.candidates[0].content.parts[0].text;
            return;
          }
        } catch (e) {}
      }
      cikti.textContent = "Güncel durum: " + ozetListesi + ". %85 üstü kaslara odaklan.";
    });
  }

  haritayiCiz();
  setInterval(haritayiCiz, 60000);
})();
//  43. BACKEND SUNUCU SENKRONİZASYONU (GET / POST) ===
(function () {
  if (document.getElementById("sunucu-senkron-bar")) return;

  function tumLocalStorageTopla() {
    const paket = {};
    for (let i = 0; i < localStorage.length; i++) {
      const anahtar = localStorage.key(i);
      if (anahtar === "geminiApiAnahtari") continue;
      paket[anahtar] = localStorage.getItem(anahtar);
    }
    return paket;
  }

  async function sunucuyaKaydet(durumYazi) {
    const res = await fetch("/api/veriler", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tumLocalStorageTopla())
    });
    const sonuc = await res.json();
    if (sonuc.tamam && durumYazi) {
      durumYazi.textContent = "🟢 Sunucu ile senkron (" + new Date().toLocaleTimeString("tr-TR") + ")";
    }
  }

  fetch("/api/durum")
    .then(function (yanit) {
      if (!yanit.ok) throw new Error("Sunucu yok");
      return yanit.json();
    })
    .then(async function (bilgi) {
      const tarifBolumu = document.getElementById("tarifler");
      const hedef = tarifBolumu || document.getElementById("sekme-cubugu") || document.querySelector("main");
      if (!hedef) return;

      const bar = document.createElement("div");
      bar.id = "sunucu-senkron-bar";
      bar.style.cssText =
        "margin:10px 0; padding:10px 14px; border-radius:10px; background:rgba(15,23,42,0.85); border:1px solid rgba(56,189,248,0.3); display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; font-size:0.82rem;";

      bar.innerHTML =
        '<span id="sunucu-durum-yazi" style="color:#7dd3fc;">🟢 Sunucu Bağlı (' + (bilgi.sunucuSaati || "") + ')</span>' +
        '<div style="display:flex; gap:8px; flex-wrap:wrap;">' +
        '  <button type="button" id="sunucu-kaydet-btn" class="kucuk-btn" style="background:#0284c7; color:#fff; border:none;">Şimdi Yedekle</button>' +
        '  <button type="button" id="sunucu-cek-btn" class="kucuk-btn ikincil">Sunucudan Geri Yükle</button>' +
        '</div>';

      if (tarifBolumu) {
        tarifBolumu.insertBefore(bar, tarifBolumu.firstChild);
      } else if (hedef.parentNode) {
        hedef.parentNode.insertBefore(bar, hedef.nextSibling);
      }

      const durumYazi = document.getElementById("sunucu-durum-yazi");

      // Tarayıcı boşsa ama sunucuda kayıt varsa otomatik çek
      if (localStorage.length <= 2) {
        try {
          const r = await fetch("/api/veriler");
          const s = await r.json();
          const v = s.veriler || {};
          if (Object.keys(v).length > 0) {
            Object.keys(v).forEach(function (k) { localStorage.setItem(k, v[k]); });
            location.reload();
            return;
          }
        } catch (e) {}
      }

      document.getElementById("sunucu-kaydet-btn").addEventListener("click", function () {
        durumYazi.textContent = "Yedekleniyor...";
        sunucuyaKaydet(durumYazi);
      });

      document.getElementById("sunucu-cek-btn").addEventListener("click", async function () {
        durumYazi.textContent = "Sunucudan çekiliyor...";
        const res = await fetch("/api/veriler");
        const sonuc = await res.json();
        const veriler = sonuc.veriler || {};
        if (Object.keys(veriler).length === 0) {
          durumYazi.textContent = "Sunucuda henüz kayıtlı veri yok.";
          return;
        }
        Object.keys(veriler).forEach(function (k) {
          localStorage.setItem(k, veriler[k]);
        });
        location.reload();
      });

      // Her 30 saniyede bir arka planda otomatik yedekle
      setInterval(function () {
        sunucuyaKaydet(durumYazi);
      }, 30000);
    })
    .catch(function () {});
})();
// === 42. TÜM AI ÖZELLİKLERİNİ SUNUCU PROXY'SİNE (/api/ai) BAĞLA ===
(function () {
  let sunucuAiAktif = false;
  let sonHataZamani = 0;
  const orijinalFetch = window.fetch.bind(window);
  const orijinalGetItem = Storage.prototype.getItem;

  Storage.prototype.getItem = function (anahtar) {
    const deger = orijinalGetItem.call(this, anahtar);
    if (anahtar === "geminiApiAnahtari" && !deger && sunucuAiAktif) {
      return "SUNUCU_PROXY_AKTIF";
    }
    return deger;
  };

  window.fetch = async function (url, ayarlar) {
    if (
      sunucuAiAktif &&
      typeof url === "string" &&
      url.indexOf("generativelanguage.googleapis.com") !== -1
    ) {
      if (Date.now() - sonHataZamani < 3000) {
        return new Response(JSON.stringify({ error: { message: "Son AI istegi basarisiz oldu." } }), {
          status: 502,
          headers: { "Content-Type": "application/json" }
        });
      }
      try {
        const govde = ayarlar && ayarlar.body ? JSON.parse(ayarlar.body) : {};
        const sunucuYanit = await window.fetch("/api/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: govde.contents })
        });
        const veri = await sunucuYanit.json();
        if (sunucuYanit.ok && veri.cevap) {
          return new Response(
            JSON.stringify({
              candidates: [{ content: { parts: [{ text: veri.cevap }] } }]
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }
        sonHataZamani = Date.now();
        return new Response(JSON.stringify({ error: veri }), {
          status: 502,
          headers: { "Content-Type": "application/json" }
        });
      } catch (e) {
        sonHataZamani = Date.now();
      }
    }
    return orijinalFetch(url, ayarlar);
  };

  orijinalFetch("/api/durum")
    .then(function (r) {
      if (r.ok) sunucuAiAktif = true;
    })
    .catch(function () {});
})();
// === 43. PAKET MAĞAZASI, ALAKART SEPET VE MODÜL KİLİTLEME ===
(function () {
  var MODUL_ANAHTAR = "kullaniciModulleri";
  var VARSAYILAN_MODULLER = ["nabiz", "refleks", "nefes", "vucut_radari", "kas_haritasi", "simulasyon", "yorgunluk_sensoru", "ai_komut", "proaktif_koc", "sesli_gunluk", "arkadas_serisi"];

  var MODULLER = [
    { id: "nabiz", ad: "Kamera Nabız Ölçümü (PPG)", paket: "biyometri", fiyat: 29, aciklama: "15 sn otomatik kamera ölçümü ve nabız yorumu", idAdaylari: ["nabiz-bolumu"] },
    { id: "refleks", ad: "Refleks Hızı Testi", paket: "biyometri", fiyat: 19, aciklama: "Görsel tepki süresi ölçümü ve skor takibi", idAdaylari: ["refleks-bolumu", "refleks-alani"] },
    { id: "nefes", ad: "4-7-8 Nefes Koçu", paket: "biyometri", fiyat: 19, aciklama: "Rehberli stres azaltıcı nefes egzersizi", idAdaylari: ["nefes-bolumu", "nefes-egzersizi"] },
    { id: "vucut_radari", ad: "Vücut Erken Uyarı Radarı", paket: "biyometri", fiyat: 39, aciklama: "Biyometrik hazırbulunuşluk skoru ve 7 günlük tutarlılık şeridi", idAdaylari: ["vucut-radar-karti"] },
    { id: "kas_haritasi", ad: "Canlı Kas Onarım Haritası", paket: "sporcu", fiyat: 39, aciklama: "6 kas grubu SVG haritası + protein/stres hız hesabı", idAdaylari: ["kas-onarim-bolumu"] },
    { id: "simulasyon", ad: "12 Haftalık Kilo Simülatörü", paket: "sporcu", fiyat: 29, aciklama: "Kalori dengesine göre 12 haftalık hedef tahmini", idAdaylari: ["kilo-simulator-bolumu", "hedef-simulator"] },
    { id: "yorgunluk_sensoru", ad: "Yorgunluk & CNS Sensörü", paket: "sporcu", fiyat: 39, aciklama: "Uyku, kas ağrısı ve nabızdan merkezi sinir sistemi yük analizi", idAdaylari: ["yorgunluk-sensor-karti"] },
    { id: "ai_komut", ad: "Tek Cümle AI Komuta Merkezi", paket: "ai", fiyat: 49, aciklama: "Doğal cümleden otomatik su, kalori ve makro işleme", idAdaylari: ["ai-komut-merkezi", "ai-komuta-kutu"] },
    { id: "proaktif_koc", ad: "Aksiyon Alan Proaktif AI Koç", paket: "ai", fiyat: 35, aciklama: "Verilerini tarayıp tek tıkla aksiyon butonları üretir", idAdaylari: ["proaktif-koc-kutu"] },
    { id: "sesli_gunluk", ad: "Sesli Günlük & Stres Analizi", paket: "ai", fiyat: 29, aciklama: "Sesli notlarından AI duygu, stres ve uyku analizi", idAdaylari: ["sesli-gunluk-bolumu", "sesli-gunluk"] },
    { id: "arkadas_serisi", ad: "Arkadaş Serileri", paket: "hepsi", fiyat: 29, aciklama: "Arkadaşlarının günlük seri ve aktiflik durumunu takip et", idAdaylari: ["arkadas-serisi-karti"] }
  ];

  var PAKETLER = [
    {
      id: "biyometri",
      ad: "Vücut & Sensör Paketi",
      fiyat: 59,
      moduller: ["nabiz", "refleks", "nefes", "vucut_radari"],
      aciklama: "Kamera nabız, refleks testi, nefes koçu ve vücut erken uyarı radarı."
    },
    {
      id: "sporcu",
      ad: "Sporcu Bilimi Paketi",
      fiyat: 69,
      moduller: ["kas_haritasi", "simulasyon", "yorgunluk_sensoru"],
      aciklama: "Canlı kas onarım haritası, kilo simülatörü ve Yorgunluk & CNS Sensörü."
    },
    {
      id: "ai",
      ad: "AI Kişisel Koç Paketi",
      fiyat: 89,
      moduller: ["ai_komut", "proaktif_koc", "sesli_gunluk"],
      aciklama: "Sınırsız tek cümle AI komut, proaktif koç ve sesli günlük analizi."
    },
    {
      id: "hepsi",
      ad: "Tam Paket (Hepsi Açık)",
      fiyat: 169,
      moduller: VARSAYILAN_MODULLER.slice(),
      aciklama: "Sitedeki tüm 11 sensör, spor, yorgunluk ve yapay zeka modülleri."
    }
  ];

  var sepet = [];
  var aktifSekme = "paketler";

  function sahipOlunanlariGetir() {
    try {
      var kayit = localStorage.getItem(MODUL_ANAHTAR);
      if (!kayit) {
        localStorage.setItem(MODUL_ANAHTAR, "[]");
        return [];
      }
      var parsed = JSON.parse(kayit);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function sahipOlunanlariKaydet(liste) {
    localStorage.setItem(MODUL_ANAHTAR, JSON.stringify(liste));
    modulleriUygula();
    butonMetniniGuncelle();
    window.dispatchEvent(new Event("modullerGuncellendi"));
    try {
      var ak = JSON.parse(localStorage.getItem("aktifKullanici") || "null");
      if (ak && ak.id) {
        fetch("/api/kullanici-kaydet", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ kullaniciId: ak.id, moduller: liste })
        }).catch(function () {});
      }
    } catch (e) {}
  }

  function modulElemaniniBul(modul) {
    for (var i = 0; i < modul.idAdaylari.length; i++) {
      var el = document.getElementById(modul.idAdaylari[i]);
      if (el) return el;
    }
    return null;
  }

  function modulleriUygula() {
    var sahip = sahipOlunanlariGetir();
    for (var i = 0; i < MODULLER.length; i++) {
      var m = MODULLER[i];
      var el = modulElemaniniBul(m);
      if (!el) continue;

      var eskiPerde = el.querySelector(".modul-kilit-perde");
      if (eskiPerde) eskiPerde.remove();

      if (sahip.indexOf(m.id) !== -1) {
        el.classList.remove("modul-kilitli-kapsayici");
      } else {
        el.classList.add("modul-kilitli-kapsayici");
        var perde = document.createElement("div");
        perde.className = "modul-kilit-perde";
        perde.innerHTML =
          "<h4>🔒 " + m.ad + "</h4>" +
          "<p>" + m.aciklama + "</p>" +
          "<button type='button' class='modul-ac-btn' data-modul-ac='" + m.id + "'>Paketten Aç (" + m.fiyat + " TL)</button>";
        el.appendChild(perde);
      }
    }
  }

  function butonMetniniGuncelle() {
    var btn = document.getElementById("magaza-ac-btn");
    if (!btn) return;
    var sayi = sahipOlunanlariGetir().length;
    btn.textContent = "🛒 Paket Mağazası (" + sayi + "/" + MODULLER.length + ")";
  }

  function ustButonEkle() {
    if (document.getElementById("magaza-ac-btn")) return;
    var btn = document.createElement("button");
    btn.id = "magaza-ac-btn";
    btn.type = "button";
    btn.className = "magaza-tetik-btn";
    btn.onclick = function () { magazayiAc(); };

    var hedef = document.getElementById("paket-ust-serit") || document.querySelector(".durum-cubugu") || document.querySelector("header") || document.body;
    if (hedef === document.body) {
      btn.style.position = "fixed";
      btn.style.top = "12px";
      btn.style.right = "12px";
      btn.style.zIndex = "999";
    }
    hedef.appendChild(btn);
    butonMetniniGuncelle();
  }

  function modalOlustur() {
    if (document.getElementById("paket-magaza-modal")) return;
    var modal = document.createElement("div");
    modal.id = "paket-magaza-modal";
    modal.className = "magaza-modal-arka";
    modal.innerHTML =
      "<div class='magaza-modal-kutu'>" +
        "<div class='magaza-ust'>" +
          "<h2>🛒 Yaşam Panelim — Paket Mağazası</h2>" +
          "<button type='button' class='magaza-kapat' id='magaza-kapat-btn'>Kapat ✕</button>" +
        "</div>" +
        "<div class='kod-giris-kutu'>" +
          "<input type='text' id='aktivasyon-kod-input' placeholder='Aktivasyon / Kupon Kodu (örn. TAM-TEST-2026)'>" +
          "<button type='button' class='modul-ac-btn' id='aktivasyon-kod-btn'>Kodu Kullan</button>" +
          "<span id='aktivasyon-kod-durum' style='font-size:12px;color:#94a3b8;width:100%;'></span>" +
        "</div>" +
        "<div class='magaza-sekmeler'>" +
          "<button type='button' class='magaza-sekme-btn aktif' data-magaza-sekme='paketler'>Hazır Paketler</button>" +
          "<button type='button' class='magaza-sekme-btn' data-magaza-sekme='alakart'>Kendi Paketini Oluştur (Alakart)</button>" +
        "</div>" +
        "<div id='magaza-icerik'></div>" +
        "<div class='demo-cubuk'>" +
          "<span>Paket Kontrolü:</span>" +
          "<div style='display:flex;gap:8px;'>" +
            "<button type='button' class='demo-mini-btn' id='demo-ucretsiz-btn'>Ücretsiz Moda Dön</button>" +
          "</div>" +
        "</div>" +
      "</div>";
    document.body.appendChild(modal);

    document.getElementById("magaza-kapat-btn").onclick = function () {
      modal.classList.remove("acik");
    };
    modal.onclick = function (e) {
      if (e.target === modal) modal.classList.remove("acik");
    };

    var sekmeBtnler = modal.querySelectorAll("[data-magaza-sekme]");
    for (var i = 0; i < sekmeBtnler.length; i++) {
      sekmeBtnler[i].onclick = function () {
        aktifSekme = this.getAttribute("data-magaza-sekme");
        for (var j = 0; j < sekmeBtnler.length; j++) {
          sekmeBtnler[j].classList.remove("aktif");
        }
        this.classList.add("aktif");
        magazayiCiz();
      };
    }

    document.getElementById("demo-ucretsiz-btn").onclick = function () {
      sepet = [];
      sahipOlunanlariKaydet([]);
      magazayiCiz();
    };
    document.getElementById("aktivasyon-kod-btn").onclick = function () {
      var inp = document.getElementById("aktivasyon-kod-input");
      var drm = document.getElementById("aktivasyon-kod-durum");
      var kod = (inp.value || "").trim();
      if (!kod) { drm.style.color = "#f87171"; drm.textContent = "Lütfen bir kod gir."; return; }
      var kId = "";
      try { var ak = JSON.parse(localStorage.getItem("aktifKullanici") || "null"); if (ak && ak.id) kId = ak.id; } catch (e) {}
      drm.style.color = "#94a3b8";
      drm.textContent = "Kod doğrulanıyor...";
      fetch("/api/kod-kullan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kod: kod, kullaniciId: kId })
      })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          if (!res.ok || !res.d.basarili) {
            drm.style.color = "#f87171";
            drm.textContent = (res.d && res.d.hata) ? res.d.hata : "Kod geçersiz.";
            return;
          }
          var guncel = sahipOlunanlariGetir();
          var yeniler = res.d.acilanModuller || [];
          for (var i = 0; i < yeniler.length; i++) {
            if (guncel.indexOf(yeniler[i]) === -1) guncel.push(yeniler[i]);
          }
          sahipOlunanlariKaydet(guncel);
          inp.value = "";
          drm.style.color = "#34d399";
          drm.textContent = "✓ " + (res.d.mesaj || "Paket aktif edildi!");
          magazayiCiz();
        })
        .catch(function () {
          drm.style.color = "#f87171";
          drm.textContent = "Sunucuya bağlanılamadı.";
        });
    };
  }

  function magazayiAc(vurgulanacakModulId) {
    modalOlustur();
    if (vurgulanacakModulId) {
      aktifSekme = "alakart";
      if (sepet.indexOf(vurgulanacakModulId) === -1) sepet.push(vurgulanacakModulId);
      var sekmeBtnler = document.querySelectorAll("[data-magaza-sekme]");
      for (var i = 0; i < sekmeBtnler.length; i++) {
        sekmeBtnler[i].classList.toggle("aktif", sekmeBtnler[i].getAttribute("data-magaza-sekme") === "alakart");
      }
    }
    magazayiCiz();
    document.getElementById("paket-magaza-modal").classList.add("acik");
  }

  function magazayiCiz() {
    var icerik = document.getElementById("magaza-icerik");
    if (!icerik) return;
    var sahip = sahipOlunanlariGetir();
    var html = "";

    if (aktifSekme === "paketler") {
      html += "<div class='magaza-izgara'>";
      for (var i = 0; i < PAKETLER.length; i++) {
        var p = PAKETLER[i];
        var tamSahip = p.moduller.every(function (m) { return sahip.indexOf(m) !== -1; });
        html += "<div class='paket-kart" + (tamSahip ? " sahip" : "") + "'>";
        html += "<div><h3 style='margin:0 0 6px 0;font-size:16px;'>" + p.ad + "</h3>";
        html += "<div class='paket-fiyat'>" + p.fiyat + " TL <span style='font-size:12px;color:#94a3b8;font-weight:400;'>/ ay</span></div>";
        html += "<p style='font-size:13px;color:#94a3b8;margin:8px 0;'>" + p.aciklama + "</p>";
        html += "<ul class='paket-ozellik-liste'>";
        for (var k = 0; k < p.moduller.length; k++) {
          var modObj = MODULLER.filter(function (x) { return x.id === p.moduller[k]; })[0];
          if (modObj) html += "<li>" + modObj.ad + "</li>";
        }
        html += "</ul></div>";
        if (tamSahip) {
          html += "<button type='button' class='paket-sec-btn aktif-btn'>✓ Paket Aktif</button>";
        } else {
          html += "<button type='button' class='paket-sec-btn' data-paket-al='" + p.id + "'>Paketi Seç / Kod Gir</button>";
        }
        html += "</div>";
      }
      html += "</div>";
    } else {
      html += "<div class='magaza-izgara'>";
      for (var mIdx = 0; mIdx < MODULLER.length; mIdx++) {
        var m = MODULLER[mIdx];
        var acikMi = sahip.indexOf(m.id) !== -1;
        var sepetteMi = sepet.indexOf(m.id) !== -1;
        html += "<div class='paket-kart" + (acikMi ? " sahip" : "") + "'>";
        html += "<div><h3 style='margin:0 0 6px 0;font-size:15px;'>" + m.ad + "</h3>";
        html += "<div class='paket-fiyat'>" + m.fiyat + " TL</div>";
        html += "<p style='font-size:13px;color:#94a3b8;margin:8px 0 0 0;'>" + m.aciklama + "</p></div>";
        if (acikMi) {
          html += "<button type='button' class='paket-sec-btn aktif-btn'>✓ Aktif</button>";
        } else if (sepetteMi) {
          html += "<button type='button' class='paket-sec-btn' style='background:#ef4444;' data-sepet-degis='" + m.id + "'>Sepetten Çıkar</button>";
        } else {
          html += "<button type='button' class='paket-sec-btn' data-sepet-degis='" + m.id + "'>+ Sepete Ekle</button>";
        }
        html += "</div>";
      }
      html += "</div>";

      var hamToplam = 0;
      for (var s = 0; s < sepet.length; s++) {
        var sm = MODULLER.filter(function (x) { return x.id === sepet[s]; })[0];
        if (sm) hamToplam += sm.fiyat;
      }
      var indirimOran = sepet.length >= 4 ? 0.25 : (sepet.length >= 2 ? 0.15 : 0);
      var netToplam = Math.round(hamToplam * (1 - indirimOran));

      html += "<div class='sepet-ozet-cubuk'>";
      html += "<div><strong>Sepet: " + sepet.length + " modül</strong>";
      if (indirimOran > 0) {
        html += " <span style='color:#10b981;'>(%" + Math.round(indirimOran * 100) + " Alakart İndirimi!)</span>";
      } else {
        html += " <span style='color:#94a3b8;font-size:12px;'>(2+ modülde %15, 4+ modülde %25 indirim)</span>";
      }
      html += "<div style='font-size:18px;font-weight:700;color:#38bdf8;margin-top:4px;'>Toplam: " + netToplam + " TL</div></div>";
      if (sepet.length > 0) {
        html += "<button type='button' class='modul-ac-btn' id='sepet-onayla-btn'>Kod ile Aktifleştir</button>";
      }
      html += "</div>";
    }

    icerik.innerHTML = html;

    var paketBtnler = icerik.querySelectorAll("[data-paket-al]");
    for (var pb = 0; pb < paketBtnler.length; pb++) {
      paketBtnler[pb].onclick = function () {
        var pid = this.getAttribute("data-paket-al");
        var pkt = PAKETLER.filter(function (x) { return x.id === pid; })[0];
        if (!pkt) return;
        var drm = document.getElementById("aktivasyon-kod-durum");
        var inp = document.getElementById("aktivasyon-kod-input");
        if (drm) {
          drm.style.color = "#38bdf8";
          drm.textContent = pkt.ad + " (" + pkt.fiyat + " TL/ay) için aktivasyon kodunu yukarıya gir.";
        }
        if (inp) inp.focus();
      };
    }

    var sepetBtnler = icerik.querySelectorAll("[data-sepet-degis]");
    for (var sb = 0; sb < sepetBtnler.length; sb++) {
      sepetBtnler[sb].onclick = function () {
        var mid = this.getAttribute("data-sepet-degis");
        var idx = sepet.indexOf(mid);
        if (idx === -1) sepet.push(mid);
        else sepet.splice(idx, 1);
        magazayiCiz();
      };
    }

    var onaylaBtn = document.getElementById("sepet-onayla-btn");
    if (onaylaBtn) {
      onaylaBtn.onclick = function () {
        var drm = document.getElementById("aktivasyon-kod-durum");
        var inp = document.getElementById("aktivasyon-kod-input");
        if (drm) {
          drm.style.color = "#38bdf8";
          drm.textContent = "Seçilen modülleri açmak için aktivasyon kodunu yukarıya gir.";
        }
        if (inp) inp.focus();
      };
    }
  }

  document.addEventListener("click", function (e) {
    if (e.target && e.target.getAttribute("data-modul-ac")) {
      magazayiAc(e.target.getAttribute("data-modul-ac"));
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      ustButonEkle();
      modulleriUygula();
    });
  } else {
    ustButonEkle();
    modulleriUygula();
  }
})();        
// === 44. SADE/DETAYLI GÖRÜNÜM VE CİHAZ BAZLI AI KOTA KÖPRÜSÜ ===
(function () {
  var GORUNUM_ANAHTAR = "ekranGorunumModu";
  var CIHAZ_ANAHTAR = "yasamPanelimCihazId";
  var DETAYLI_IDLER = [
    "nabiz-bolumu",
    "refleks-bolumu",
    "refleks-alani",
    "nefes-bolumu",
    "nefes-egzersizi",
    "kas-onarim-bolumu",
    "kilo-simulator-bolumu",
    "hedef-simulator",
    "proaktif-koc-kutu",
    "sesli-gunluk-bolumu",
    "sesli-gunluk"
  ];

  function cihazIdGetir() {
    var id = localStorage.getItem(CIHAZ_ANAHTAR);
    if (!id) {
      id = "chz_" + Math.random().toString(36).substring(2, 10) + "_" + Date.now().toString(36);
      localStorage.setItem(CIHAZ_ANAHTAR, id);
    }
    return id;
  }

  function aiPaketiAktifMi() {
    try {
      var moduller = JSON.parse(localStorage.getItem("kullaniciModulleri") || "[]");
      return moduller.indexOf("ai_komut") !== -1 || moduller.indexOf("proaktif_koc") !== -1 || moduller.indexOf("sesli_gunluk") !== -1;
    } catch (e) {
      return false;
    }
  }

  function gorunumuUygula() {
    var mod = localStorage.getItem(GORUNUM_ANAHTAR) || "detayli";
    var sadeMi = mod === "sade";

    for (var i = 0; i < DETAYLI_IDLER.length; i++) {
      var el = document.getElementById(DETAYLI_IDLER[i]);
      if (el) {
        if (sadeMi) el.classList.add("sade-gizli");
        else el.classList.remove("sade-gizli");
      }
    }

    var btn = document.getElementById("gorunum-degis-btn");
    if (btn) {
      btn.textContent = sadeMi ? "👁️ Görünüm: Sade" : "👁️ Görünüm: Detaylı";
      btn.classList.toggle("sade-aktif", sadeMi);
    }
  }

  function kotaRozetiniGuncelle(kalanHak) {
    var rozet = document.getElementById("ai-kota-rozet");
    if (!rozet) return;
    if (aiPaketiAktifMi()) {
      rozet.textContent = "✨ AI: Sınırsız";
      rozet.classList.add("sinirsiz");
    } else {
      var gosterim = typeof kalanHak === "number" ? kalanHak : 3;
      rozet.textContent = "⚡ Ücretsiz AI: " + gosterim + "/3";
      rozet.classList.remove("sinirsiz");
    }
  }

  function kontrolleriEkle() {
    var hedef = document.getElementById("paket-ust-serit") || document.querySelector(".durum-cubugu") || document.querySelector("header") || document.body;

    if (!document.getElementById("gorunum-degis-btn")) {
      var gBtn = document.createElement("button");
      gBtn.id = "gorunum-degis-btn";
      gBtn.type = "button";
      gBtn.className = "gorunum-anahtar-btn";
      gBtn.onclick = function () {
        var mevcut = localStorage.getItem(GORUNUM_ANAHTAR) || "detayli";
        localStorage.setItem(GORUNUM_ANAHTAR, mevcut === "detayli" ? "sade" : "detayli");
        gorunumuUygula();
      };
      hedef.appendChild(gBtn);
    }

    if (!document.getElementById("ai-kota-rozet")) {
      var rozet = document.createElement("span");
      rozet.id = "ai-kota-rozet";
      rozet.className = "ai-kota-rozet";
      hedef.appendChild(rozet);
    }

    gorunumuUygula();
    kotaRozetiniGuncelle();
    window.addEventListener("modullerGuncellendi", function () { kotaRozetiniGuncelle(); });
    window.addEventListener("storage", function () { kotaRozetiniGuncelle(); });
  }

  // /api/ai isteklerine otomatik cihaz kimliği ve paket bilgisi ekle
  var orijinalFetch = window.fetch;
  window.fetch = function (url, ayarlar) {
    var urlStr = typeof url === "string" ? url : (url && url.url ? url.url : "");
    if (urlStr.indexOf("/api/ai") !== -1) {
      ayarlar = ayarlar || {};
      ayarlar.headers = ayarlar.headers || {};
      ayarlar.headers["x-cihaz-id"] = cihazIdGetir();
      ayarlar.headers["x-ai-paket-aktif"] = aiPaketiAktifMi() ? "evet" : "hayir";

      return orijinalFetch.call(window, url, ayarlar).then(function (yanit) {
        if (yanit.status === 429) {
          kotaRozetiniGuncelle(0);
          alert("Günlük 3 ücretsiz AI hakkın doldu. Sınırsız kullanım için AI Kişisel Koç Paketi'ni açabilirsin.");
          var magazaBtn = document.getElementById("magaza-ac-btn");
          if (magazaBtn) magazaBtn.click();
        } else {
          var kalan = yanit.headers.get("x-kalan-ai-hak");
          if (kalan !== null) kotaRozetiniGuncelle(parseInt(kalan, 10));
        }
        return yanit;
      });
    }
    return orijinalFetch.call(window, url, ayarlar);
  };

  window.addEventListener("storage", function () {
    kotaRozetiniGuncelle();
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", kontrolleriEkle);
  } else {
    kontrolleriEkle();
  }
})();
// === 45. İLK GİRİŞ HEDEF SİHİRBAZI ===
(function () {
  var HEDEF_ANAHTAR = "kullaniciHedefProfili";
  var secilenHedef = "kas_gelistirme";
  var secilenYasam = "ogrenci";

  var HEDEFLER = {
    kilo_verme: { ad: "Kilo Verme & Form", paket: "Sporcu Bilimi + AI Koç", gorunum: "detayli" },
    kas_gelistirme: { ad: "Kas Yapma & Performans", paket: "Sporcu Bilimi Paketi", gorunum: "detayli" },
    odak_stres: { ad: "Stres Azaltma & Odak", paket: "Vücut & Sensör Paketi", gorunum: "sade" }
  };

  var YASAMLAR = {
    ogrenci: "Üniversite / Yurt",
    masabasi: "Masa Başı / Çalışan",
    sporcu: "Düzenli Sporcu"
  };

  function profiliGetir() {
    try {
      var k = localStorage.getItem(HEDEF_ANAHTAR);
      return k ? JSON.parse(k) : null;
    } catch (e) {
      return null;
    }
  }

  function hedefButonGuncelle() {
    var btn = document.getElementById("hedef-sihirbaz-btn");
    if (!btn) return;
    var p = profiliGetir();
    if (p && HEDEFLER[p.hedef]) {
      btn.textContent = "🎯 Hedef: " + HEDEFLER[p.hedef].ad;
    } else {
      btn.textContent = "🎯 Hedefini Seç";
    }
  }

  function sihirbazModalOlustur() {
    if (document.getElementById("hedef-sihirbaz-modal")) return;
    var modal = document.createElement("div");
    modal.id = "hedef-sihirbaz-modal";
    modal.className = "magaza-modal-arka";
    modal.innerHTML =
      "<div class='magaza-modal-kutu' style='max-width:650px;'>" +
        "<div class='magaza-ust'>" +
          "<h2>🎯 Sana Uygun Paneli Hazırlayalım</h2>" +
          "<button type='button' class='magaza-kapat' id='sihirbaz-kapat-btn'>Kapat ✕</button>" +
        "</div>" +
        "<p style='font-size:13px;color:#94a3b8;margin-top:0;'>2 kısa soruyla arayüzü sadeleştirip sana en uygun özellikleri öne çıkaralım.</p>" +
        "<div><strong>1. Ana hedefin nedir?</strong></div>" +
        "<div class='sihirbaz-secenek-grup' id='sihirbaz-hedef-grup'>" +
          "<button type='button' class='sihirbaz-secenek' data-hedef='kilo_verme'><strong>🔥 Kilo Vermek</strong><span>Kalori dengesi ve 12 haftalık hedef takibi</span></button>" +
          "<button type='button' class='sihirbaz-secenek' data-hedef='kas_gelistirme'><strong>💪 Kas & Performans</strong><span>Kas onarım haritası ve protein odağı</span></button>" +
          "<button type='button' class='sihirbaz-secenek' data-hedef='odak_stres'><strong>🧘 Stres & Odak</strong><span>Nabız, nefes koçu ve sade günlük takip</span></button>" +
        "</div>" +
        "<div><strong>2. Günlük yaşam tarzın?</strong></div>" +
        "<div class='sihirbaz-secenek-grup' id='sihirbaz-yasam-grup'>" +
          "<button type='button' class='sihirbaz-secenek' data-yasam='ogrenci'><strong>🎓 Üniversite / Yurt</strong><span>Hızlı ve pratik günlük çözümler</span></button>" +
          "<button type='button' class='sihirbaz-secenek' data-yasam='masabasi'><strong>💻 Masa Başı</strong><span>Adım, su ve stres dengesi</span></button>" +
          "<button type='button' class='sihirbaz-secenek' data-yasam='sporcu'><strong>🏋️ Aktif Sporcu</strong><span>Detaylı biyolojik takip</span></button>" +
        "</div>" +
        "<div id='sihirbaz-oneri-alan' class='sihirbaz-sonuc-kutu'></div>" +
        "<div style='display:flex;gap:10px;justify-content:flex-end;margin-top:16px;flex-wrap:wrap;'>" +
          "<button type='button' class='demo-mini-btn' id='sihirbaz-ucretsiz-btn' style='padding:10px 14px;'>Sadece Kaydet & Uygula</button>" +
          "<button type='button' class='modul-ac-btn' id='sihirbaz-magaza-btn'>Kaydet & Önerilen Paketi Gör</button>" +
        "</div>" +
      "</div>";

    document.body.appendChild(modal);

    document.getElementById("sihirbaz-kapat-btn").onclick = function () {
      modal.classList.remove("acik");
    };

    var hBtnler = modal.querySelectorAll("[data-hedef]");
    for (var i = 0; i < hBtnler.length; i++) {
      hBtnler[i].onclick = function () {
        secilenHedef = this.getAttribute("data-hedef");
        sihirbazSecimGuncelle();
      };
    }

    var yBtnler = modal.querySelectorAll("[data-yasam]");
    for (var j = 0; j < yBtnler.length; j++) {
      yBtnler[j].onclick = function () {
        secilenYasam = this.getAttribute("data-yasam");
        sihirbazSecimGuncelle();
      };
    }

    document.getElementById("sihirbaz-ucretsiz-btn").onclick = function () {
      profiliKaydetVeUygula(false);
    };
    document.getElementById("sihirbaz-magaza-btn").onclick = function () {
      profiliKaydetVeUygula(true);
    };
  }

  function sihirbazSecimGuncelle() {
    var modal = document.getElementById("hedef-sihirbaz-modal");
    if (!modal) return;

    var hBtnler = modal.querySelectorAll("[data-hedef]");
    for (var i = 0; i < hBtnler.length; i++) {
      hBtnler[i].classList.toggle("secili", hBtnler[i].getAttribute("data-hedef") === secilenHedef);
    }

    var yBtnler = modal.querySelectorAll("[data-yasam]");
    for (var j = 0; j < yBtnler.length; j++) {
      yBtnler[j].classList.toggle("secili", yBtnler[j].getAttribute("data-yasam") === secilenYasam);
    }

    var hBilgi = HEDEFLER[secilenHedef];
    var oneriAlan = document.getElementById("sihirbaz-oneri-alan");
    if (oneriAlan && hBilgi) {
      var gorunumMetin = hBilgi.gorunum === "sade" ? "Sade Görünüm" : "Detaylı Görünüm";
      oneriAlan.innerHTML =
        "<strong>Sana Özel Öneri (" + YASAMLAR[secilenYasam] + "):</strong><br>" +
        "• Başlangıç Ekranı: <strong>" + gorunumMetin + "</strong><br>" +
        "• En Uygun Paket: <strong>" + hBilgi.paket + "</strong>";
    }
  }

  function profiliKaydetVeUygula(magazayiAc) {
    var hBilgi = HEDEFLER[secilenHedef] || HEDEFLER.kas_gelistirme;
    localStorage.setItem(HEDEF_ANAHTAR, JSON.stringify({ hedef: secilenHedef, yasam: secilenYasam }));
    localStorage.setItem("ekranGorunumModu", hBilgi.gorunum);

    var gorunumBtn = document.getElementById("gorunum-degis-btn");
    if (gorunumBtn) {
      var mevcut = gorunumBtn.textContent.indexOf("Sade") !== -1 ? "sade" : "detayli";
      if (mevcut !== hBilgi.gorunum) gorunumBtn.click();
    }

    hedefButonGuncelle();
    document.getElementById("hedef-sihirbaz-modal").classList.remove("acik");

    if (magazayiAc) {
      var mBtn = document.getElementById("magaza-ac-btn");
      if (mBtn) mBtn.click();
    }
  }

  function sihirbaziAc() {
    sihirbazModalOlustur();
    var p = profiliGetir();
    if (p) {
      secilenHedef = p.hedef || "kas_gelistirme";
      secilenYasam = p.yasam || "ogrenci";
    }
    sihirbazSecimGuncelle();
    document.getElementById("hedef-sihirbaz-modal").classList.add("acik");
  }

  function baslat() {
    var serit = document.getElementById("paket-ust-serit") || document.querySelector(".durum-cubugu") || document.body;
    if (!document.getElementById("hedef-sihirbaz-btn")) {
      var btn = document.createElement("button");
      btn.id = "hedef-sihirbaz-btn";
      btn.type = "button";
      btn.className = "hedef-tetik-btn";
      btn.onclick = sihirbaziAc;
      serit.appendChild(btn);
    }
    hedefButonGuncelle();

    if (!profiliGetir()) {
      setTimeout(sihirbaziAc, 500);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { setTimeout(baslat, 100); });
  } else {
    setTimeout(baslat, 100);
  }
})();
// === 47. ÇOKLU KULLANICI GİRİŞ / KAYIT VE HESAP SENKRONİZASYONU ===
(function () {
  var AKTIF_KUL_ANAHTAR = "aktifKullanici";
  var kayitModu = false;

  function aktifKullaniciGetir() {
    try {
      var k = localStorage.getItem(AKTIF_KUL_ANAHTAR);
      return k ? JSON.parse(k) : null;
    } catch (e) {
      return null;
    }
  }

  function hesapButonGuncelle() {
    var btn = document.getElementById("hesap-ac-btn");
    if (!btn) return;
    var k = aktifKullaniciGetir();
    btn.textContent = k ? ("👤 " + k.ad + " (Çıkış)") : "👤 Giriş / Kayıt";
  }

  function hesabaKaydet() {
    var k = aktifKullaniciGetir();
    if (!k || !k.id) return;
    var moduller = [];
    try { moduller = JSON.parse(localStorage.getItem("kullaniciModulleri") || "[]"); } catch (e) {}
    var veriler = {
      gunlukSu: localStorage.getItem("gunlukSu") || "0",
      gunlukMakrolar: localStorage.getItem("gunlukMakrolar") || "{}",
      kullaniciHedefProfili: localStorage.getItem("kullaniciHedefProfili") || "",
      tutarlilikVerisi: localStorage.getItem("tutarlilikVerisi") || "",
      yorgunlukSensorKayitlari: localStorage.getItem("yorgunlukSensorKayitlari") || ""
    };
    fetch("/api/kullanici-kaydet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kullaniciId: k.id, moduller: moduller, veriler: veriler })
    }).catch(function () {});
  }

  function hesapModalOlustur() {
    if (document.getElementById("hesap-modal-arka")) return;
    var modal = document.createElement("div");
    modal.id = "hesap-modal-arka";
    modal.className = "magaza-modal-arka";
    modal.innerHTML =
      "<div class='magaza-modal-kutu' style='max-width:420px;'>" +
        "<div class='magaza-ust'>" +
          "<h2 id='hesap-modal-baslik'>👤 Hesaba Giriş Yap</h2>" +
          "<button type='button' class='magaza-kapat' id='hesap-kapat-btn'>✕</button>" +
        "</div>" +
        "<div style='display:flex;flex-direction:column;gap:10px;'>" +
          "<input type='text' id='hesap-ad-input' class='mini-alan' placeholder='Adın (ör: Arda)' style='display:none;padding:10px;border-radius:8px;background:#1e293b;color:#fff;border:1px solid #475569;'>" +
          "<input type='email' id='hesap-eposta-input' placeholder='E-posta adresin' style='padding:10px;border-radius:8px;background:#1e293b;color:#fff;border:1px solid #475569;'>" +
          "<input type='password' id='hesap-sifre-input' placeholder='Şifren (en az 4 karakter)' style='padding:10px;border-radius:8px;background:#1e293b;color:#fff;border:1px solid #475569;'>" +
          "<div id='hesap-hata-yazi' style='color:#f87171;font-size:13px;min-height:18px;'></div>" +
          "<button type='button' class='modul-ac-btn' id='hesap-gonder-btn' style='padding:11px;'>Giriş Yap</button>" +
          "<button type='button' class='demo-mini-btn' id='hesap-mod-degis-btn' style='padding:9px;'>Hesabın yok mu? Kayıt Ol</button>" +
        "</div>" +
      "</div>";
    document.body.appendChild(modal);

    document.getElementById("hesap-kapat-btn").onclick = function () {
      modal.classList.remove("acik");
    };

    document.getElementById("hesap-mod-degis-btn").onclick = function () {
      kayitModu = !kayitModu;
      document.getElementById("hesap-modal-baslik").textContent = kayitModu ? "👤 Yeni Hesap Oluştur" : "👤 Hesaba Giriş Yap";
      document.getElementById("hesap-ad-input").style.display = kayitModu ? "block" : "none";
      document.getElementById("hesap-gonder-btn").textContent = kayitModu ? "Kayıt Ol" : "Giriş Yap";
      this.textContent = kayitModu ? "Zaten hesabın var mı? Giriş Yap" : "Hesabın yok mu? Kayıt Ol";
      document.getElementById("hesap-hata-yazi").textContent = "";
    };

    document.getElementById("hesap-gonder-btn").onclick = function () {
      var ad = document.getElementById("hesap-ad-input").value.trim();
      var eposta = document.getElementById("hesap-eposta-input").value.trim();
      var sifre = document.getElementById("hesap-sifre-input").value;
      var hataKutu = document.getElementById("hesap-hata-yazi");
      var url = kayitModu ? "/api/kayit" : "/api/giris";

      fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ad: ad, eposta: eposta, sifre: sifre })
      })
        .then(function (r) { return r.json(); })
        .then(function (veri) {
          if (!veri.basarili) {
            hataKutu.textContent = veri.hata || "İşlem başarısız.";
            return;
          }
          localStorage.setItem(AKTIF_KUL_ANAHTAR, JSON.stringify(veri.kullanici));
          localStorage.setItem("kullaniciModulleri", JSON.stringify(veri.moduller || []));
          if (veri.veriler && veri.veriler.gunlukSu) localStorage.setItem("gunlukSu", veri.veriler.gunlukSu);
          if (veri.veriler && veri.veriler.gunlukMakrolar) localStorage.setItem("gunlukMakrolar", veri.veriler.gunlukMakrolar);
          if (veri.veriler && veri.veriler.kullaniciHedefProfili) localStorage.setItem("kullaniciHedefProfili", veri.veriler.kullaniciHedefProfili);
          if (veri.veriler && veri.veriler.tutarlilikVerisi) localStorage.setItem("tutarlilikVerisi", veri.veriler.tutarlilikVerisi);
          if (veri.veriler && veri.veriler.yorgunlukSensorKayitlari) localStorage.setItem("yorgunlukSensorKayitlari", veri.veriler.yorgunlukSensorKayitlari);
          modal.classList.remove("acik");
          location.reload();
        })
        .catch(function () {
          hataKutu.textContent = "Sunucuya bağlanılamadı (localhost:3000 açık mı?).";
        });
    };
  }

  function baslat() {
    var serit = document.getElementById("paket-ust-serit") || document.querySelector(".durum-cubugu") || document.body;
    if (!document.getElementById("hesap-ac-btn")) {
      var btn = document.createElement("button");
      btn.id = "hesap-ac-btn";
      btn.type = "button";
      btn.className = "hedef-tetik-btn";
      btn.style.borderColor = "#8b5cf6";
      btn.style.color = "#c4b5fd";
      btn.onclick = function () {
        var k = aktifKullaniciGetir();
        if (k) {
          hesabaKaydet();
          localStorage.removeItem(AKTIF_KUL_ANAHTAR);
          location.reload();
        } else {
          hesapModalOlustur();
          document.getElementById("hesap-modal-arka").classList.add("acik");
        }
      };
      serit.appendChild(btn);
    }
    hesapButonGuncelle();
    setInterval(hesabaKaydet, 20000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { setTimeout(baslat, 120); });
  } else {
    setTimeout(baslat, 120);
  }
})();
// === 48. SOL ÜST BAŞ HARF AVATARI & PROFİL AYARLARI ===
(function () {
  function aktifKul() {
    try {
      var k = localStorage.getItem("aktifKullanici");
      return k ? JSON.parse(k) : null;
    } catch (e) {
      return null;
    }
  }

  function avatarGuncelle() {
    var btn = document.getElementById("profil-avatar-btn");
    if (!btn) return;
    var k = aktifKul();
    if (k && k.ad) {
      btn.textContent = k.ad.trim().charAt(0).toUpperCase();
      btn.title = k.ad + " — Hesap Ayarları";
    } else {
      btn.textContent = "👤";
      btn.title = "Giriş Yap / Hesap Oluştur";
    }
  }

  function profilModalOlustur() {
    if (document.getElementById("profil-modal-arka")) return;
    var modal = document.createElement("div");
    modal.id = "profil-modal-arka";
    modal.className = "magaza-modal-arka";
    modal.innerHTML =
      "<div class='magaza-modal-kutu' style='max-width:440px;'>" +
        "<div class='magaza-ust'>" +
          "<h2>⚙️ Hesap Bilgilerim</h2>" +
          "<button type='button' class='magaza-kapat' id='profil-kapat-btn'>✕</button>" +
        "</div>" +
        "<div id='profil-ozet-bilgi' style='background:#1e293b;padding:10px 12px;border-radius:10px;font-size:13px;color:#cbd5e1;margin-bottom:14px;'></div>" +
        "<div style='display:flex;flex-direction:column;gap:10px;'>" +
          "<div><label class='profil-form-etiket'>Ad Soyad</label><input type='text' id='prof-ad' class='mini-alan'></div>" +
          "<div><label class='profil-form-etiket'>E-posta Adresi</label><input type='email' id='prof-eposta' class='mini-alan'></div>" +
          "<div><label class='profil-form-etiket'>Telefon Numarası</label><input type='tel' id='prof-tel' class='mini-alan' placeholder='05XX XXX XX XX'></div>" +
          "<div><label class='profil-form-etiket'>Yeni Şifre (değiştirmek istemiyorsan boş bırak)</label><input type='password' id='prof-sifre' class='mini-alan' placeholder='En az 4 karakter'></div>" +
          "<div id='prof-durum-yazi' style='font-size:13px;min-height:18px;'></div>" +
          "<button type='button' class='modul-ac-btn' id='prof-kaydet-btn' style='padding:11px;'>💾 Değişiklikleri Kaydet</button>" +
          "<button type='button' class='demo-mini-btn' id='prof-cikis-btn' style='padding:10px;background:#7f1d1d;color:#fecaca;'>🚪 Hesaptan Çıkış Yap</button>" +
        "</div>" +
      "</div>";
    document.body.appendChild(modal);

    document.getElementById("profil-kapat-btn").onclick = function () {
      modal.classList.remove("acik");
    };
    modal.onclick = function (e) {
      if (e.target === modal) modal.classList.remove("acik");
    };

    document.getElementById("prof-kaydet-btn").onclick = function () {
      var k = aktifKul();
      if (!k || !k.id) return;
      var durum = document.getElementById("prof-durum-yazi");
      fetch("/api/profil-guncelle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kullaniciId: k.id,
          ad: document.getElementById("prof-ad").value,
          eposta: document.getElementById("prof-eposta").value,
          telefon: document.getElementById("prof-tel").value,
          yeniSifre: document.getElementById("prof-sifre").value
        })
      })
        .then(function (r) { return r.json(); })
        .then(function (veri) {
          if (!veri.basarili) {
            durum.style.color = "#f87171";
            durum.textContent = veri.hata || "Güncellenemedi.";
            return;
          }
          localStorage.setItem("aktifKullanici", JSON.stringify(veri.kullanici));
          avatarGuncelle();
          var hBtn = document.getElementById("hesap-ac-btn");
          if (hBtn) hBtn.textContent = "👤 " + veri.kullanici.ad + " (Çıkış)";
          document.getElementById("prof-sifre").value = "";
          durum.style.color = "#34d399";
          durum.textContent = "✓ Hesap bilgilerin güncellendi.";
        })
        .catch(function () {
          durum.style.color = "#f87171";
          durum.textContent = "Sunucuya bağlanılamadı.";
        });
    };

    document.getElementById("prof-cikis-btn").onclick = function () {
      localStorage.removeItem("aktifKullanici");
      location.reload();
    };
  }

  function profiliAc() {
    var k = aktifKul();
    if (!k) {
      var girisBtn = document.getElementById("hesap-ac-btn");
      if (girisBtn) girisBtn.click();
      return;
    }
    profilModalOlustur();
    var modSayi = 0;
    try { modSayi = JSON.parse(localStorage.getItem("kullaniciModulleri") || "[]").length; } catch (e) {}
    document.getElementById("profil-ozet-bilgi").innerHTML =
      "<strong>Aktif Paket/Modül:</strong> " + modSayi + " modül açık";
    document.getElementById("prof-ad").value = k.ad || "";
    document.getElementById("prof-eposta").value = k.eposta || "";
    document.getElementById("prof-tel").value = k.telefon || "";
    document.getElementById("prof-sifre").value = "";
    document.getElementById("prof-durum-yazi").textContent = "";

    fetch("/api/profil/" + k.id)
      .then(function (r) { return r.json(); })
      .then(function (v) {
        if (v && v.basarili && v.kullanici) {
          document.getElementById("prof-ad").value = v.kullanici.ad || "";
          document.getElementById("prof-eposta").value = v.kullanici.eposta || "";
          document.getElementById("prof-tel").value = v.kullanici.telefon || "";
        }
      })
      .catch(function () {});

    document.getElementById("profil-modal-arka").classList.add("acik");
  }

  function baslat() {
    var serit = document.getElementById("paket-ust-serit") || document.querySelector(".durum-cubugu") || document.body;
    if (!document.getElementById("profil-avatar-btn")) {
      var btn = document.createElement("button");
      btn.id = "profil-avatar-btn";
      btn.type = "button";
      btn.className = "profil-avatar-btn";
      btn.onclick = profiliAc;
      serit.insertBefore(btn, serit.firstChild);
    }
    avatarGuncelle();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { setTimeout(baslat, 160); });
  } else {
    setTimeout(baslat, 160);
  }
})();
// === 48B. SOL EN ÜST AVATAR & ZENGİN PROFİL PENCERESİ ===
(function () {
  var MODUL_ADLARI = {
    nabiz: "Nabız Ölçümü",
    refleks: "Refleks Testi",
    nefes: "4-7-8 Nefes",
    kas_haritasi: "Kas Haritası",
    simulasyon: "Kilo Simülatörü",
    yorgunluk_sensoru: "Yorgunluk & CNS Sensörü",
    ai_komut: "AI Komut",
    proaktif_koc: "Proaktif AI Koç",
    sesli_gunluk: "Sesli Günlük",
    vucut_radari: "Vücut Uyarı Radarı",
    arkadas_serisi: "Arkadaş Serileri"
  };

  function avatarSolUsteTasi() {
    var btn = document.getElementById("profil-avatar-btn");
    if (!btn) return;
    btn.classList.add("sol-ust-sabit");
    if (btn.parentNode !== document.body) {
      document.body.appendChild(btn);
    }
    btn.onclick = zenginProfiliAc;
  }

  function zenginProfiliAc() {
    var k = null;
    try { k = JSON.parse(localStorage.getItem("aktifKullanici") || "null"); } catch (e) {}
    if (!k) {
      var gBtn = document.getElementById("hesap-ac-btn");
      if (gBtn) gBtn.click();
      return;
    }

    var eski = document.getElementById("profil-modal-arka");
    if (eski) eski.remove();

    var moduller = [];
    try { moduller = JSON.parse(localStorage.getItem("kullaniciModulleri") || "[]"); } catch (e) {}
    var hedefBilgi = null;
    try { hedefBilgi = JSON.parse(localStorage.getItem("kullaniciHedefProfili") || "null"); } catch (e) {}
    var fizik = {};
    try { fizik = JSON.parse(localStorage.getItem("kullaniciFizikBilgi") || "{}"); } catch (e) {}

    var etiketHtml = "";
    if (moduller.length === 0) {
      etiketHtml = "<span style='font-size:12px;color:#94a3b8;'>Şu an yalnızca Ücretsiz Temel Paket aktif.</span>";
    } else {
      for (var i = 0; i < moduller.length; i++) {
        var mAd = MODUL_ADLARI[moduller[i]] || moduller[i];
        etiketHtml += "<span class='profil-modul-rozet'>✓ " + mAd + "</span>";
      }
    }

    var harf = (k.ad || "U").trim().charAt(0).toUpperCase();
    var modal = document.createElement("div");
    modal.id = "profil-modal-arka";
    modal.className = "magaza-modal-arka acik";
    modal.innerHTML =
      "<div class='magaza-modal-kutu' style='max-width:480px;'>" +
        "<div class='magaza-ust'>" +
          "<h2>⚙️ Hesap ve Profilim</h2>" +
          "<button type='button' class='magaza-kapat' id='zprof-kapat'>✕</button>" +
        "</div>" +
        "<div class='profil-ust-kart'>" +
          "<div class='profil-buyuk-avatar'>" + harf + "</div>" +
          "<div>" +
            "<div style='font-size:16px;font-weight:700;color:#fff;'>" + (k.ad || "") + "</div>" +
            "<div style='font-size:13px;color:#94a3b8;'>" + (k.eposta || "") + "</div>" +
            (hedefBilgi ? "<div style='font-size:12px;color:#38bdf8;margin-top:4px;'>🎯 Hedef kayıtlı (" + hedefBilgi.yasam + ")</div>" : "") +
          "</div>" +
        "</div>" +
        "<div style='background:#1e293b;border:1px solid #334155;border-radius:12px;padding:12px;margin-bottom:14px;'>" +
          "<div style='display:flex;justify-content:space-between;align-items:center;'>" +
            "<strong style='font-size:13px;'>Aktif Modüller (" + moduller.length + "/11)</strong>" +
            "<button type='button' class='demo-mini-btn' id='zprof-magaza-git'>Paketleri Yönet</button>" +
          "</div>" +
          "<div class='profil-etiket-liste'>" + etiketHtml + "</div>" +
        "</div>" +
        "<div style='display:flex;flex-direction:column;gap:10px;'>" +
          "<div class='profil-iki-sutun'>" +
            "<div><label class='profil-form-etiket'>Ad Soyad</label><input type='text' id='zprof-ad' class='profil-koyu-alan' value='" + (k.ad || "") + "'></div>" +
            "<div><label class='profil-form-etiket'>Telefon</label><input type='tel' id='zprof-tel' class='profil-koyu-alan' placeholder='05XX XXX XX XX' value='" + (k.telefon || "") + "'></div>" +
          "</div>" +
          "<div><label class='profil-form-etiket'>E-posta Adresi</label><input type='email' id='zprof-eposta' class='profil-koyu-alan' value='" + (k.eposta || "") + "'></div>" +
          "<div class='profil-iki-sutun'>" +
            "<div><label class='profil-form-etiket'>Boy (cm)</label><input type='number' id='zprof-boy' class='profil-koyu-alan' placeholder='178' value='" + (fizik.boy || "") + "'></div>" +
            "<div><label class='profil-form-etiket'>Kilo (kg)</label><input type='number' id='zprof-kilo' class='profil-koyu-alan' placeholder='74' value='" + (fizik.kilo || "") + "'></div>" +
          "</div>" +
          "<div><label class='profil-form-etiket'>Yeni Şifre (isteğe bağlı)</label><input type='password' id='zprof-sifre' class='profil-koyu-alan' placeholder='Değiştirmek istemiyorsan boş bırak'></div>" +
          "<div id='zprof-durum' style='font-size:13px;min-height:18px;'></div>" +
          "<button type='button' class='modul-ac-btn' id='zprof-kaydet' style='padding:11px;'>💾 Tüm Bilgileri Kaydet</button>" +
          "<button type='button' class='demo-mini-btn' id='zprof-cikis' style='padding:10px;background:#7f1d1d;color:#fecaca;'>🚪 Hesaptan Çıkış Yap</button>" +
        "</div>" +
      "</div>";

    document.body.appendChild(modal);

    document.getElementById("zprof-kapat").onclick = function () { modal.remove(); };
    modal.onclick = function (e) { if (e.target === modal) modal.remove(); };
    document.getElementById("zprof-magaza-git").onclick = function () {
      modal.remove();
      var m = document.getElementById("magaza-ac-btn");
      if (m) m.click();
    };
    document.getElementById("zprof-cikis").onclick = function () {
      localStorage.removeItem("aktifKullanici");
      location.reload();
    };

    fetch("/api/profil/" + k.id)
      .then(function (r) { return r.json(); })
      .then(function (v) {
        if (v && v.basarili && v.kullanici) {
          document.getElementById("zprof-ad").value = v.kullanici.ad || "";
          document.getElementById("zprof-eposta").value = v.kullanici.eposta || "";
          document.getElementById("zprof-tel").value = v.kullanici.telefon || "";
        }
      })
      .catch(function () {});

    document.getElementById("zprof-kaydet").onclick = function () {
      var durum = document.getElementById("zprof-durum");
      localStorage.setItem("kullaniciFizikBilgi", JSON.stringify({
        boy: document.getElementById("zprof-boy").value.trim(),
        kilo: document.getElementById("zprof-kilo").value.trim()
      }));

      fetch("/api/profil-guncelle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kullaniciId: k.id,
          ad: document.getElementById("zprof-ad").value,
          eposta: document.getElementById("zprof-eposta").value,
          telefon: document.getElementById("zprof-tel").value,
          yeniSifre: document.getElementById("zprof-sifre").value
        })
      })
        .then(function (r) { return r.json(); })
        .then(function (veri) {
          if (!veri.basarili) {
            durum.style.color = "#f87171";
            durum.textContent = veri.hata || "Güncellenemedi.";
            return;
          }
          localStorage.setItem("aktifKullanici", JSON.stringify(veri.kullanici));
          var av = document.getElementById("profil-avatar-btn");
          if (av && veri.kullanici.ad) av.textContent = veri.kullanici.ad.trim().charAt(0).toUpperCase();
          var hBtn = document.getElementById("hesap-ac-btn");
          if (hBtn) hBtn.textContent = "👤 " + veri.kullanici.ad + " (Çıkış)";
          document.getElementById("zprof-sifre").value = "";
          durum.style.color = "#34d399";
          durum.textContent = "✓ Profil ve fiziksel bilgilerin kaydedildi.";
        })
        .catch(function () {
          durum.style.color = "#f87171";
          durum.textContent = "Sunucuya bağlanılamadı.";
        });
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { setTimeout(avatarSolUsteTasi, 250); });
  } else {
    setTimeout(avatarSolUsteTasi, 250);
  }
})();
// === 49. MOBİL ALT MENÜ & PWA TELEFONA KURULUM ALTYAPISI ===
(function () {
  var kurulumOlayi = null;

  function sekmeButonunaTikla(arananMetin) {
    var butonlar = document.querySelectorAll("button");
    for (var i = 0; i < butonlar.length; i++) {
      var metin = (butonlar[i].textContent || "").trim();
      if (metin.indexOf(arananMetin) !== -1 && !butonlar[i].classList.contains("mobil-alt-btn")) {
        butonlar[i].click();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
    }
  }

  function mobilAltMenuKur() {
    if (document.getElementById("mobil-alt-menu")) return;
    var menu = document.createElement("nav");
    menu.id = "mobil-alt-menu";
    menu.className = "mobil-alt-menu";
    menu.innerHTML =
      "<button type='button' class='mobil-alt-btn aktif' data-mobil-git='Bugün'><span class='ikon'>🏠</span><span>Bugün</span></button>" +
      "<button type='button' class='mobil-alt-btn' data-mobil-git='Antrenman'><span class='ikon'>💪</span><span>Spor</span></button>" +
      "<button type='button' class='mobil-alt-btn' data-mobil-git='Sensör'><span class='ikon'>🧪</span><span>Sensör/AI</span></button>" +
      "<button type='button' class='mobil-alt-btn' data-mobil-git='MAGAZA'><span class='ikon'>🛒</span><span>Mağaza</span></button>" +
      "<button type='button' class='mobil-alt-btn' data-mobil-git='PROFIL'><span class='ikon'>👤</span><span>Profil</span></button>";
    document.body.appendChild(menu);

    var tuslar = menu.querySelectorAll(".mobil-alt-btn");
    for (var i = 0; i < tuslar.length; i++) {
      tuslar[i].onclick = function () {
        for (var j = 0; j < tuslar.length; j++) tuslar[j].classList.remove("aktif");
        this.classList.add("aktif");

        var hedef = this.getAttribute("data-mobil-git");
        if (hedef === "MAGAZA") {
          var m = document.getElementById("magaza-ac-btn");
          if (m) m.click();
        } else if (hedef === "PROFIL") {
          var p = document.getElementById("profil-avatar-btn");
          if (p) p.click();
        } else {
          sekmeButonunaTikla(hedef);
        }
      };
    }
  }

  function pwaBannerKur() {
    if (document.getElementById("pwa-kur-banner")) return;
    var banner = document.createElement("div");
    banner.id = "pwa-kur-banner";
    banner.className = "pwa-kur-banner";
    banner.innerHTML =
      "<div style='font-size:13px;'><strong>📲 Yaşam Panelim</strong><br><span style='color:#94a3b8;font-size:12px;'>Telefonuna uygulama olarak kur.</span></div>" +
      "<div style='display:flex;gap:6px;flex-shrink:0;'>" +
        "<button type='button' class='modul-ac-btn' id='pwa-yukle-btn'>Yükle</button>" +
        "<button type='button' class='magaza-kapat' id='pwa-kapat-btn'>✕</button>" +
      "</div>";
    document.body.appendChild(banner);

    document.getElementById("pwa-kapat-btn").onclick = function () {
      banner.classList.remove("goster");
    };

    document.getElementById("pwa-yukle-btn").onclick = function () {
      if (kurulumOlayi) {
        kurulumOlayi.prompt();
        kurulumOlayi.userChoice.then(function () {
          kurulumOlayi = null;
          banner.classList.remove("goster");
        });
      } else {
        alert("iPhone (Safari) kullanıyorsan alttaki Paylaş simgesine basıp 'Ana Ekrana Ekle'yi seçebilirsin.");
      }
    };

    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault();
      kurulumOlayi = e;
      banner.classList.add("goster");
    });

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("service-worker.js").catch(function () {});
    }
  }

  function baslat() {
    mobilAltMenuKur();
    pwaBannerKur();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", baslat);
  } else {
    baslat();
  }
})();
// === 50. MOBİL AÇILIŞTA 'BUGÜN' SEKMESİ & GÜNLER AKORDİYON ===
(function () {
  var GUNLER = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];

  function mobilDuzenle() {
    if (window.innerWidth > 768) return;

    // 1. Üstteki ikinci sekme satırını gizle (altta mobil menü var)
    var butonlar = document.querySelectorAll("button");
    var bugunBtn = null;
    for (var i = 0; i < butonlar.length; i++) {
      var metin = (butonlar[i].textContent || "").trim();
      if (metin === "Bugün" && !butonlar[i].classList.contains("mobil-alt-btn")) {
        bugunBtn = butonlar[i];
      }
      if (metin === "Antrenman & Analiz" && butonlar[i].parentElement) {
        butonlar[i].parentElement.classList.add("mobil-gizli-ust-sekme");
      }
    }

    // 2. Mobilde açılışta otomatik 'Bugün' sekmesine geç
    if (bugunBtn) {
      bugunBtn.click();
    }

    // 3. Haftalık programda sadece bugünün gününü açık bırak, diğerlerini katla
    var bugunAdi = GUNLER[new Date().getDay()];
    var tumBasliklar = document.querySelectorAll("h3, h4, strong");
    for (var j = 0; j < tumBasliklar.length; j++) {
      var bMetin = (tumBasliklar[j].textContent || "").trim();
      if (GUNLER.indexOf(bMetin) !== -1) {
        var kart = tumBasliklar[j].parentElement;
        if (!kart) continue;
        // Eğer başlık bir alt satır içindeyse bir üst kartı al
        if (kart.children.length <= 2 && kart.parentElement && kart.parentElement.children.length > 2) {
          kart = kart.parentElement;
        }
        var baslikSatiri = kart.firstElementChild;
        if (!baslikSatiri) continue;
        baslikSatiri.classList.add("gun-akordiyon-baslik");

        if (bMetin !== bugunAdi) {
          kart.classList.add("gun-kapali");
        }

        baslikSatiri.onclick = (function (hedefKart) {
          return function () {
            hedefKart.classList.toggle("gun-kapali");
          };
        })(kart);
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { setTimeout(mobilDuzenle, 300); });
  } else {
    setTimeout(mobilDuzenle, 300);
  }
})();
// === 51. TUTARLILIK ENDEKSİ & VÜCUT ERKEN UYARI RADARI (GELİŞMİŞ) ===
(function () {
  var VERI_ANAHTAR = "tutarlilikVerisi";
  var MODUL_ID = "vucut_radari";
  var KISA_GUNLER = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

  function veriGetir() {
    try {
      var k = JSON.parse(localStorage.getItem(VERI_ANAHTAR) || "null");
      if (k && typeof k.seri === "number") {
        if (!Array.isArray(k.aktifTarihler)) k.aktifTarihler = [];
        return k;
      }
    } catch (e) {}
    return { seri: 1, aktifTarihler: [new Date().toISOString().slice(0, 10)], sonAktifGun: "" };
  }

  function veriKaydet(v) {
    localStorage.setItem(VERI_ANAHTAR, JSON.stringify(v));
  }

  function analizEt() {
    var puan = 85;
    var suDeger = parseFloat(localStorage.getItem("gunlukSu") || "0") || 0;
    var makrolar = {};
    try { makrolar = JSON.parse(localStorage.getItem("gunlukMakrolar") || "{}"); } catch (e) {}
    var protein = parseFloat(makrolar.protein || makrolar.p || "0") || 0;

    if (suDeger < 1) puan -= 10;
    else if (suDeger >= 2) puan += 4;
    if (protein < 50) puan -= 6;

    var nabizlar = [];
    try { nabizlar = JSON.parse(localStorage.getItem("nabizKayitlari") || "[]"); } catch (e) {}
    var nabizMetin = "Ölçüm Yok";
    var nabizAlt = "Kamera ile ölç";

    if (nabizlar.length >= 1) {
      var son = nabizlar[nabizlar.length - 1].bpm || nabizlar[nabizlar.length - 1];
      if (typeof son === "number") {
        nabizMetin = son + " BPM";
        if (nabizlar.length >= 2) {
          var top = 0, say = 0;
          for (var i = Math.max(0, nabizlar.length - 7); i < nabizlar.length - 1; i++) {
            var val = nabizlar[i].bpm || nabizlar[i];
            if (typeof val === "number") { top += val; say++; }
          }
          var ort = say > 0 ? Math.round(top / say) : son;
          var fark = son - ort;
          nabizAlt = "7G Ort: " + ort + " (" + (fark >= 0 ? "+" : "") + fark + ")";
          if (fark >= 8) puan -= 22;
          else if (fark >= 5) puan -= 10;
        } else {
          nabizAlt = "İlk referans kaydı";
        }
      }
    }

    var kasKayit = {};
    try { kasKayit = JSON.parse(localStorage.getItem("kasOnarimKayitlari") || "{}"); } catch (e) {}
    var yorgunKasSayisi = 0;
    var simdi = Date.now();
    for (var k in kasKayit) {
      if (kasKayit.hasOwnProperty(k) && kasKayit[k] && kasKayit[k].zaman) {
        var gecenSaat = (simdi - kasKayit[k].zaman) / 3600000;
        if (gecenSaat < 24) yorgunKasSayisi++;
      }
    }
    if (yorgunKasSayisi >= 3) puan -= 12;

    if (puan > 100) puan = 100;
    if (puan < 20) puan = 20;

    var renk = puan >= 75 ? "#10b981" : (puan >= 50 ? "#f59e0b" : "#ef4444");
    var tavsiye = puan >= 75
      ? "Zirve hazırbulunuşluk: Ana hareketlerde ağırlık veya tempo artışı için uygun."
      : (puan >= 50
        ? "Dengeli yük: Mevcut programını koru, set aralarını en az 90 sn tut."
        : "Toparlanma uyarısı: Ağır yükü ertele, esneme ve hidrasyona odaklan.");

    return {
      puan: puan,
      renk: renk,
      tavsiye: tavsiye,
      nabizMetin: nabizMetin,
      nabizAlt: nabizAlt,
      hidrasyonMetin: suDeger.toFixed(2) + " L",
      hidrasyonAlt: "Protein: " + Math.round(protein) + " g",
      kasMetin: yorgunKasSayisi + " Aktif Yük",
      kasAlt: yorgunKasSayisi > 0 ? "Son 24s antrenmanlı" : "Kaslar dinlenmiş"
    };
  }

  function modulAcikMi() {
    try {
      var m = JSON.parse(localStorage.getItem("kullaniciModulleri") || "[]");
      return m.indexOf(MODUL_ID) !== -1;
    } catch (e) {
      return false;
    }
  }

  function radarKilitKontrol() {
    var kart = document.getElementById("vucut-radar-karti");
    if (!kart) return;
    var eski = kart.querySelector(".modul-kilit-perde");
    if (eski) eski.remove();

    if (modulAcikMi()) {
      kart.classList.remove("modul-kilitli-kapsayici");
    } else {
      kart.classList.add("modul-kilitli-kapsayici");
      var perde = document.createElement("div");
      perde.className = "modul-kilit-perde";
      perde.innerHTML =
        "<h4>🔒 Vücut Erken Uyarı Radarı & Tutarlılık</h4>" +
        "<p>Nabız sapması, hidrasyon/kas yükü analizi ve 7 günlük tutarlılık şeridi.</p>" +
        "<button type='button' class='modul-ac-btn' id='radar-paket-ac-btn'>Vücut & Sensör Paketi (59 TL/ay)</button>";
      kart.appendChild(perde);
      document.getElementById("radar-paket-ac-btn").onclick = function () {
        var mBtn = document.getElementById("magaza-ac-btn");
        if (mBtn) mBtn.click();
      };
    }
  }

  function haftaSeridiCiz(v) {
    var alan = document.getElementById("radar-hafta-serit");
    if (!alan) return;
    var bugun = new Date();
    var gunIndeks = (bugun.getDay() + 6) % 7; // Pzt=0 ... Paz=6
    var pzt = new Date(bugun);
    pzt.setDate(bugun.getDate() - gunIndeks);

    var bugunStr = bugun.toISOString().slice(0, 10);
    var html = "";
    for (var i = 0; i < 7; i++) {
      var d = new Date(pzt);
      d.setDate(pzt.getDate() + i);
      var dStr = d.toISOString().slice(0, 10);
      var tamam = v.aktifTarihler.indexOf(dStr) !== -1;
      var bugunMu = dStr === bugunStr;
      var sinif = "radar-gun-kutu" + (tamam ? " tamam" : "") + (bugunMu ? " bugun" : "");
      html += "<div class='" + sinif + "'><div>" + KISA_GUNLER[i] + "</div><div style='margin-top:2px;'>" + (tamam ? "✓" : "•") + "</div></div>";
    }
    alan.innerHTML = html;
  }

  function radarCiz() {
    var kart = document.getElementById("vucut-radar-karti");
    if (!kart) return;
    var v = veriGetir();
    var a = analizEt();

    document.getElementById("radar-skor-yazi").textContent = a.puan + " / 100";
    document.getElementById("radar-skor-yazi").style.color = a.renk;
    document.getElementById("radar-durum-yazi").textContent = a.tavsiye;
    document.getElementById("radar-seri-yazi").textContent = v.seri + " Gün Seri";
    document.getElementById("radar-bar-dolgu").style.width = a.puan + "%";
    document.getElementById("radar-bar-dolgu").style.background = a.renk;

    document.getElementById("sig-nabiz").textContent = a.nabizMetin;
    document.getElementById("sig-nabiz-alt").textContent = a.nabizAlt;
    document.getElementById("sig-hidra").textContent = a.hidrasyonMetin;
    document.getElementById("sig-hidra-alt").textContent = a.hidrasyonAlt;
    document.getElementById("sig-kas").textContent = a.kasMetin;
    document.getElementById("sig-kas-alt").textContent = a.kasAlt;

    haftaSeridiCiz(v);
    radarKilitKontrol();
  }

  function radarKur() {
    if (document.getElementById("vucut-radar-karti")) return;
    var hedef = document.querySelector(".durum-cubugu") || document.body;

    var kart = document.createElement("div");
    kart.id = "vucut-radar-karti";
    kart.className = "ikiz-kart";
    kart.innerHTML =
      "<div class='ikiz-ust'>" +
        "<div>" +
          "<div style='font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.6px;'>Biyometrik Hazırbulunuşluk & Erken Uyarı</div>" +
          "<div style='font-size:24px;font-weight:700;margin-top:2px;' id='radar-skor-yazi'>85 / 100</div>" +
        "</div>" +
        "<div style='text-align:right;'>" +
          "<div style='font-size:11px;color:#94a3b8;text-transform:uppercase;'>Aktif Seri</div>" +
          "<div style='font-size:18px;font-weight:700;color:#38bdf8;' id='radar-seri-yazi'>1 Gün Seri</div>" +
        "</div>" +
      "</div>" +
      "<div class='ikiz-xp-cubuk'><div class='ikiz-xp-dolgu' id='radar-bar-dolgu' style='width:85%;'></div></div>" +
      "<div style='font-size:13px;color:#cbd5e1;margin-bottom:10px;' id='radar-durum-yazi'>Hesaplanıyor...</div>" +
      "<div class='radar-sinyal-izgara'>" +
        "<div class='radar-sinyal-kutu'><div class='radar-sinyal-etiket'>Nabız Sapması</div><div class='radar-sinyal-deger' id='sig-nabiz'>-</div><div class='radar-sinyal-alt' id='sig-nabiz-alt'>-</div></div>" +
        "<div class='radar-sinyal-kutu'><div class='radar-sinyal-etiket'>Hidrasyon & Besin</div><div class='radar-sinyal-deger' id='sig-hidra'>-</div><div class='radar-sinyal-alt' id='sig-hidra-alt'>-</div></div>" +
        "<div class='radar-sinyal-kutu'><div class='radar-sinyal-etiket'>Kas Yükü (24s)</div><div class='radar-sinyal-deger' id='sig-kas'>-</div><div class='radar-sinyal-alt' id='sig-kas-alt'>-</div></div>" +
      "</div>" +
      "<div class='radar-hafta-serit' id='radar-hafta-serit'></div>" +
      "<div class='ikiz-aksiyonlar'>" +
        "<button type='button' class='kalkan-btn' id='minimal-gun-btn'>Düşük Enerji: Minimal Gün (5 dk)</button>" +
        "<button type='button' class='modul-ac-btn' id='radar-gun-onayla'>Bugünü Tamamla</button>" +
      "</div>" +
      "<div class='mikro-gorev-kutu' id='minimal-gun-kutu' style='border-color:#38bdf8;background:rgba(56,189,248,0.08);'>" +
        "<strong style='font-size:13px;color:#38bdf8;'>Minimal Gün Planı (Seriyi Korumak İçin):</strong>" +
        "<div style='margin:8px 0;font-size:13px;display:flex;flex-direction:column;gap:6px;'>" +
          "<label><input type='checkbox' id='min-1'> 3 dakika mobilite / esneme</label>" +
          "<label><input type='checkbox' id='min-2'> 500 ml su takviyesi</label>" +
        "</div>" +
        "<button type='button' class='modul-ac-btn' id='min-tamamla-btn'>Minimal Planı Kaydet</button>" +
      "</div>";

    if (hedef.parentNode && hedef !== document.body) {
      hedef.parentNode.insertBefore(kart, hedef.nextSibling);
    } else {
      document.body.appendChild(kart);
    }

    function bugunuIsle() {
      var v = veriGetir();
      var bugun = new Date().toISOString().slice(0, 10);
      if (v.aktifTarihler.indexOf(bugun) === -1) {
        v.aktifTarihler.push(bugun);
      }
      if (v.sonAktifGun !== bugun) {
        v.seri += 1;
        v.sonAktifGun = bugun;
      }
      veriKaydet(v);
      radarCiz();
    }

    document.getElementById("minimal-gun-btn").onclick = function () {
      document.getElementById("minimal-gun-kutu").classList.toggle("acik");
    };

    document.getElementById("min-tamamla-btn").onclick = function () {
      if (!document.getElementById("min-1").checked || !document.getElementById("min-2").checked) {
        alert("İki maddeyi de tamamlayıp işaretle.");
        return;
      }
      bugunuIsle();
      document.getElementById("minimal-gun-kutu").classList.remove("acik");
    };

    document.getElementById("radar-gun-onayla").onclick = function () {
      var v = veriGetir();
      var bugun = new Date().toISOString().slice(0, 10);
      if (v.sonAktifGun === bugun) {
        alert("Bugünkü tutarlılık kaydın zaten işlendi.");
        return;
      }
      bugunuIsle();
    };

        document.addEventListener("click", function () {
      setTimeout(radarCiz, 250);
    });
    setInterval(radarCiz, 3000);


    radarCiz();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { setTimeout(radarKur, 200); });
  } else {
    setTimeout(radarKur, 200);
  }
})();
// === 52. ARKADAŞ SERİSİ TAKİBİ ===
(function () {
  var MODUL_ID = "arkadas_serisi";

  function aktifKul() {
    try { return JSON.parse(localStorage.getItem("aktifKullanici") || "null"); } catch (e) { return null; }
  }

  function modulAcikMi() {
    try {
      var m = JSON.parse(localStorage.getItem("kullaniciModulleri") || "[]");
      return m.indexOf(MODUL_ID) !== -1;
    } catch (e) {
      return false;
    }
  }

  function serimiSunucuyaYolla() {
    var k = aktifKul();
    if (!k || !k.id) return;
    var t = {};
    try { t = JSON.parse(localStorage.getItem("tutarlilikVerisi") || "{}"); } catch (e) {}
    fetch("/api/seri-guncelle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kullaniciId: k.id,
        seri: typeof t.seri === "number" ? t.seri : 1,
        sonAktifGun: t.sonAktifGun || ""
      })
    }).catch(function () {});
  }

  function arkadaslariYukle() {
    var listeAlan = document.getElementById("arkadas-liste-alan");
    if (!listeAlan) return;
    var k = aktifKul();
    if (!k || !k.id) {
      listeAlan.innerHTML = "<div style='font-size:13px;color:#94a3b8;margin-top:8px;'>Arkadaşlarını görmek ve eklemek için hesabına giriş yapmalısın.</div>";
      return;
    }

    serimiSunucuyaYolla();
    fetch("/api/arkadaslar/" + k.id)
      .then(function (r) { return r.json(); })
      .then(function (v) {
        var arr = (v && v.arkadaslar) ? v.arkadaslar : [];
        if (arr.length === 0) {
          listeAlan.innerHTML = "<div style='font-size:13px;color:#94a3b8;margin-top:8px;'>Henüz ekli arkadaş yok. E-posta ile ekleyebilirsin.</div>";
          return;
        }
        var bugun = new Date().toISOString().slice(0, 10);
        var html = "";
        for (var i = 0; i < arr.length; i++) {
          var a = arr[i];
          var bugunAktif = a.sonAktifGun === bugun;
          html +=
            "<div class='arkadas-satir'>" +
              "<div>" +
                "<strong style='font-size:14px;color:#f8fafc;'>" + a.ad + "</strong>" +
                "<div style='font-size:11px;color:" + (bugunAktif ? "#34d399" : "#94a3b8") + ";'>" +
                  (bugunAktif ? "✓ Bugün aktif" : "Bugün henüz kayıt yok") +
                "</div>" +
              "</div>" +
              "<div style='font-weight:700;color:#38bdf8;font-size:14px;'>" + a.seri + " Gün Seri</div>" +
            "</div>";
        }
        listeAlan.innerHTML = html;
      })
      .catch(function () {});
  }

  function kilitKontrol() {
    var kart = document.getElementById("arkadas-serisi-karti");
    if (!kart) return;
    var eski = kart.querySelector(".modul-kilit-perde");
    if (eski) eski.remove();

    if (modulAcikMi()) {
      kart.classList.remove("modul-kilitli-kapsayici");
    } else {
      kart.classList.add("modul-kilitli-kapsayici");
      var perde = document.createElement("div");
      perde.className = "modul-kilit-perde";
      perde.innerHTML =
        "<h4>🔒 Arkadaş Serisi Takibi</h4>" +
        "<p>Arkadaşlarını ekle, günlük serilerini ve aktiflik durumlarını takip et.</p>" +
        "<button type='button' class='modul-ac-btn' id='arkadas-paket-ac-btn'>Tam Paket / Arkadaş Serileri</button>";
      kart.appendChild(perde);
      document.getElementById("arkadas-paket-ac-btn").onclick = function () {
        var mBtn = document.getElementById("magaza-ac-btn");
        if (mBtn) mBtn.click();
      };
    }
  }

  function kur() {
    if (document.getElementById("arkadas-serisi-karti")) return;
    var referans = document.getElementById("vucut-radar-karti") || document.querySelector(".durum-cubugu") || document.body;

    var kart = document.createElement("div");
    kart.id = "arkadas-serisi-karti";
    kart.className = "ikiz-kart";
    kart.innerHTML =
      "<div style='display:flex;justify-content:space-between;align-items:center;'>" +
        "<div>" +
          "<div style='font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.6px;'>Sosyal Sorumluluk</div>" +
          "<div style='font-size:17px;font-weight:700;margin-top:2px;'>Arkadaş Serileri</div>" +
        "</div>" +
        "<button type='button' class='demo-mini-btn' id='arkadas-yenile-btn'>Yenile</button>" +
      "</div>" +
      "<div class='arkadas-ekle-form'>" +
        "<input type='email' id='arkadas-eposta-input' class='profil-koyu-alan' placeholder='Arkadaşının kayıtlı e-postası'>" +
        "<button type='button' class='modul-ac-btn' id='arkadas-ekle-btn' style='white-space:nowrap;'>Ekle</button>" +
      "</div>" +
      "<div id='arkadas-durum-yazi' style='font-size:12px;margin-top:6px;color:#94a3b8;'></div>" +
      "<div id='arkadas-liste-alan'></div>";

    if (referans.parentNode && referans !== document.body) {
      referans.parentNode.insertBefore(kart, referans.nextSibling);
    } else {
      document.body.appendChild(kart);
    }

    document.getElementById("arkadas-yenile-btn").onclick = arkadaslariYukle;
    document.getElementById("arkadas-ekle-btn").onclick = function () {
      var k = aktifKul();
      var durum = document.getElementById("arkadas-durum-yazi");
      if (!k || !k.id) {
        durum.style.color = "#f87171";
        durum.textContent = "Önce hesabına giriş yapmalısın.";
        return;
      }
      var eposta = document.getElementById("arkadas-eposta-input").value.trim();
      fetch("/api/arkadas-ekle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kullaniciId: k.id, arkadasEposta: eposta })
      })
        .then(function (r) { return r.json(); })
        .then(function (v) {
          if (!v.basarili) {
            durum.style.color = "#f87171";
            durum.textContent = v.hata || "Eklenemedi.";
            return;
          }
          durum.style.color = "#34d399";
          durum.textContent = "✓ " + v.ad + " arkadaş listene eklendi.";
          document.getElementById("arkadas-eposta-input").value = "";
          arkadaslariYukle();
        })
        .catch(function () {
          durum.style.color = "#f87171";
          durum.textContent = "Sunucuya bağlanılamadı.";
        });
    };

    kilitKontrol();
    window.addEventListener("modullerGuncellendi", kilitKontrol);
    window.addEventListener("storage", kilitKontrol);
    arkadaslariYukle();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { setTimeout(kur, 260); });
  } else {
    setTimeout(kur, 260);
  }
})();


// === 53. YORGUNLUK & CNS TOPARLANMA SENSÖRÜ ===
(function () {
  var MODUL_ID = "yorgunluk_sensoru";
  var KAYIT_ANAHTAR = "yorgunlukSensorKayitlari";

  function modulAcikMi() {
    try {
      var m = JSON.parse(localStorage.getItem("kullaniciModulleri") || "[]");
      return m.indexOf(MODUL_ID) !== -1;
    } catch (e) {
      return false;
    }
  }

  function kilitKontrol() {
    var kart = document.getElementById("yorgunluk-sensor-karti");
    if (!kart) return;
    var eski = kart.querySelector(".modul-kilit-perde");
    if (eski) eski.remove();
    if (modulAcikMi()) {
      kart.classList.remove("modul-kilitli-kapsayici");
    } else {
      kart.classList.add("modul-kilitli-kapsayici");
      var perde = document.createElement("div");
      perde.className = "modul-kilit-perde";
      perde.innerHTML =
        "<h4>🔒 Yorgunluk & CNS Sensörü</h4>" +
        "<p>Uyku, kas ağrısı, nabız ve sinir sistemi yükünü hesaplayıp bugünkü antrenman dozunu belirler.</p>" +
        "<button type='button' class='modul-ac-btn' id='yorgunluk-paket-ac-btn'>Sporcu Bilimi Paketi (69 TL/ay)</button>";
      kart.appendChild(perde);
      document.getElementById("yorgunluk-paket-ac-btn").onclick = function () {
        var mBtn = document.getElementById("magaza-ac-btn");
        if (mBtn) mBtn.click();
      };
    }
  }

  function hesaplaVeCiz() {
    var uyku = parseFloat((document.getElementById("yorg-uyku") || {}).value || "7") || 7;
    var agri = parseInt((document.getElementById("yorg-agri") || {}).value || "2", 10) || 2;
    var zihin = parseInt((document.getElementById("yorg-zihin") || {}).value || "2", 10) || 2;

    var yorgunluk = 15;
    if (uyku < 6) yorgunluk += 30;
    else if (uyku < 7) yorgunluk += 15;
    else if (uyku >= 8) yorgunluk -= 8;

    yorgunluk += (agri - 1) * 9;
    yorgunluk += (zihin - 1) * 8;

    var kasKayit = {};
    try { kasKayit = JSON.parse(localStorage.getItem("kasOnarimKayitlari") || "{}"); } catch (e) {}
    var aktifKas = 0, simdi = Date.now();
    for (var k in kasKayit) {
      if (kasKayit.hasOwnProperty(k) && kasKayit[k] && kasKayit[k].zaman) {
        if ((simdi - kasKayit[k].zaman) / 3600000 < 24) aktifKas++;
      }
    }
    yorgunluk += aktifKas * 6;

    if (yorgunluk < 5) yorgunluk = 5;
    if (yorgunluk > 98) yorgunluk = 98;

    var cnsSkor = 100 - yorgunluk;
    var renk = yorgunluk >= 65 ? "#ef4444" : (yorgunluk >= 40 ? "#f59e0b" : "#10b981");
    var karar = yorgunluk >= 65
      ? "Yüksek Yorgunluk (%" + yorgunluk + "): Bugün ağır setleri iptal et, 20 dk mobilite ve erken uyku yap."
      : (yorgunluk >= 40
        ? "Orta Yük (%" + yorgunluk + "): Antrenman hacmini %75'te tut, tükenişe (RIR 0) gitme."
        : "Düşük Yorgunluk (%" + yorgunluk + "): CNS taze, %100 performans ve ağırlık artışı için uygun.");

    var skorEl = document.getElementById("yorg-skor-yazi");
    var barEl = document.getElementById("yorg-bar-dolgu");
    var kararEl = document.getElementById("yorg-karar-yazi");
    if (skorEl) { skorEl.textContent = "CNS Hazırlık: " + cnsSkor + " / 100"; skorEl.style.color = renk; }
    if (barEl) { barEl.style.width = cnsSkor + "%"; barEl.style.background = renk; }
    if (kararEl) kararEl.textContent = karar;
  }

  function kur() {
    if (document.getElementById("yorgunluk-sensor-karti")) return;
    var ref = document.getElementById("vucut-radar-karti") || document.getElementById("spor") || document.querySelector("main");
    if (!ref || !ref.parentNode) return;

    var kart = document.createElement("section");
    kart.id = "yorgunluk-sensor-karti";
    kart.className = "kart radar-kart";
    kart.innerHTML =
      "<div class='radar-ust'>" +
        "<div>" +
          "<div style='font-size:12px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.5px;'>MERKEZİ SİNİR SİSTEMİ & YORGUNLUK SENSÖRÜ</div>" +
          "<div class='radar-skor-buyuk' id='yorg-skor-yazi'>CNS Hazırlık: 80 / 100</div>" +
        "</div>" +
      "</div>" +
      "<div class='radar-bar-arka'><div class='radar-bar-dolgu' id='yorg-bar-dolgu' style='width:80%;background:#10b981;'></div></div>" +
      "<div class='yorgunluk-grid'>" +
        "<div class='yorgunluk-alan'><label>Uyku Süresi (saat)</label><input type='number' id='yorg-uyku' min='2' max='14' step='0.5' value='7.5'></div>" +
        "<div class='yorgunluk-alan'><label>Kas Ağrısı (1 Hafif - 5 Ağır)</label><select id='yorg-agri'><option value='1'>1 - Yok</option><option value='2' selected>2 - Hafif</option><option value='3'>3 - Orta</option><option value='4'>4 - Belirgin</option><option value='5'>5 - Çok Ağır</option></select></div>" +
        "<div class='yorgunluk-alan'><label>Zihinsel Yorgunluk (1-5)</label><select id='yorg-zihin'><option value='1'>1 - Çok Dinç</option><option value='2' selected>2 - Normal</option><option value='3'>3 - Orta</option><option value='4'>4 - Yorgun</option><option value='5'>5 - Tükenmiş</option></select></div>" +
      "</div>" +
      "<div id='yorg-karar-yazi' style='font-size:13px;color:#cbd5e1;margin-top:6px;'></div>";

    ref.parentNode.insertBefore(kart, ref.nextSibling);

    try {
      var son = JSON.parse(localStorage.getItem(KAYIT_ANAHTAR) || "null");
      if (son) {
        if (son.uyku) document.getElementById("yorg-uyku").value = son.uyku;
        if (son.agri) document.getElementById("yorg-agri").value = son.agri;
        if (son.zihin) document.getElementById("yorg-zihin").value = son.zihin;
      }
    } catch (e) {}

    ["yorg-uyku", "yorg-agri", "yorg-zihin"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("change", function () {
        localStorage.setItem(KAYIT_ANAHTAR, JSON.stringify({
          uyku: document.getElementById("yorg-uyku").value,
          agri: document.getElementById("yorg-agri").value,
          zihin: document.getElementById("yorg-zihin").value
        }));
        hesaplaVeCiz();
      });
    });

    kilitKontrol();
    hesaplaVeCiz();
    window.addEventListener("storage", kilitKontrol);
    window.addEventListener("modullerGuncellendi", kilitKontrol);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { setTimeout(kur, 240); });
  } else {
    setTimeout(kur, 240);
  }
})();


// === 54. ÜST ARAÇ ŞERİDİ DÜZENİ ===
(function () {
  function seritiKur() {
    var durum = document.querySelector(".durum-cubugu");
    if (!durum || !durum.parentNode) return;
    var serit = document.getElementById("paket-ust-serit");
    if (!serit) {
      serit = document.createElement("div");
      serit.id = "paket-ust-serit";
      serit.className = "paket-ust-serit";
      durum.parentNode.insertBefore(serit, durum);
    }
    var aracIdler = ["magaza-ac-btn", "hedef-sihirbaz-btn", "gorunum-degis-btn", "ai-kota-rozet", "hesap-ac-btn"];
    for (var i = 0; i < aracIdler.length; i++) {
      var el = document.getElementById(aracIdler[i]);
      if (el && el.parentNode !== serit) serit.appendChild(el);
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      seritiKur();
      setTimeout(seritiKur, 150);
      setTimeout(seritiKur, 450);
    });
  } else {
    seritiKur();
    setTimeout(seritiKur, 150);
    setTimeout(seritiKur, 450);
  }
  setTimeout(seritiKur, 900);
})();
