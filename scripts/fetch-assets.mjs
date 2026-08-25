// Poly Haven'dan CC0 foto-taranmış varlıkları indirir.
//
// Neden Poly Haven: tamamı CC0 (kamu malı) — ticari kullanım, değiştirme ve
// yeniden dağıtım serbest, atıf hukuken zorunlu değil. Yine de LICENSES.md'ye
// yazar adı yazılır; sanatçının hakkını teslim etmek bizim kuralımız.
//
// KULLANILMAYAN kaynaklar ve sebebi:
//   GrabCAD   — lisansı ticari kullanıma kapalı, projede yasak
//   Sketchfab — CC-BY varlıklar için giriş/OAuth gerekiyor, otomatikleştirilemez
//   Marka geometrisi (gerçek araç modelleri) — marka lisansı gerekir
//
// Çalıştırma:  NODE_OPTIONS=--use-system-ca node scripts/fetch-assets.mjs
// (Bu makinede TLS araya girme var; Node kendi CA deposuyla zinciri doğrulayamıyor.)
//
//   --ara <kelime>   Poly Haven'da model arar ve slug listesi basar. Yeni varlık
//                    eklemeden önce burası: slug tahmin edilmez, aranır.
//   --dogrula        Hiçbir şey indirmez; listedeki her slug gerçekten var mı bakar.
//
// Slug yanlışsa eskiden indirme yarıda kalıyor ve yarım bir vendor klasörü
// bırakıyordu. Artık indirmeden önce hepsi doğrulanıyor: yanlış slug baştan
// ve yüksek sesle patlar.

import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const API = "https://api.polyhaven.com";
const HEDEF = "web/public/models/vendor";
const COZUNURLUK = "1k"; // 2k dosya boyutunu dört katına çıkarır; tarayıcıda gereksiz

/** Neyi neden indirdiğimiz. Ders içeriğiyle eşleşmeyen varlık listeye girmez. */
const VARLIKLAR = [
  ["adjustable_wrench", "Kurbağacık — tezgâh alet seti"],
  ["combination_wrench", "Açık ağız/yıldız anahtar — tezgâh alet seti"],
  ["ratchet_wrench", "Cırcır kolu — sökme takma derslerinin ana aleti"],
  ["screwdriver", "Tornavida — soket ve sigorta işleri"],
  ["metal_toolbox", "Alet çantası — atölye düzeni dersi"],
  ["tool_cart", "Alet arabası — atölye düzeni dersi"],
  ["covered_car", "Örtülü araç — marka içermez, atölyedeki araç yerine"],
  ["lightbulb_01", "Ampul — far değişimi ve aydınlatma arızası dersleri"],
  ["modular_electric_cables", "Kablo demeti — elektrik alanının her dersinde geçiyor"],
];

const ARG = process.argv.slice(2);
const bayrak = (ad) => ARG.includes(ad);
const deger = (ad) => ARG[ARG.indexOf(ad) + 1];

/**
 * Ağ hatası ile "böyle bir varlık yok" ayrı şeylerdir ve karıştırılırsa
 * doğrulama yalan söyler: erişimi kapalı bir makinede bütün sluglar
 * "yok" görünür. Fırlatılan hatanın `tur` alanı bu ayrımı taşır.
 */
async function json(url) {
  let res;
  try {
    res = await fetch(url);
  } catch (e) {
    throw Object.assign(new Error(`ağa ulaşılamadı: ${url} (${e.message})`), { tur: "ag" });
  }
  if (res.status === 404) throw Object.assign(new Error(`bulunamadı: ${url}`), { tur: "yok" });
  if (!res.ok) throw Object.assign(new Error(`${res.status} ${url}`), { tur: "ag" });
  return res.json();
}

async function indir(url, hedef) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  await mkdir(dirname(hedef), { recursive: true });
  await writeFile(hedef, Buffer.from(await res.arrayBuffer()));
}

/** Arama: kelime slug, ad, kategori ya da etikette geçiyorsa listelenir. */
async function ara(kelime) {
  const k = kelime.toLocaleLowerCase("tr");
  const hepsi = await json(`${API}/assets?type=models`);
  const bulunan = Object.entries(hepsi).filter(([slug, v]) =>
    [slug, v.name ?? "", ...(v.categories ?? []), ...(v.tags ?? [])]
      .join(" ")
      .toLocaleLowerCase("tr")
      .includes(k),
  );
  console.log(`"${kelime}" için ${bulunan.length} model (toplam ${Object.keys(hepsi).length}):\n`);
  for (const [slug, v] of bulunan) {
    const yazar = Object.keys(v.authors ?? {}).join(", ") || "Poly Haven";
    console.log(`  ${slug.padEnd(30)} ${(v.name ?? "").padEnd(28)} ${yazar}`);
    console.log(`  ${"".padEnd(30)} ${(v.categories ?? []).join(", ")}`);
  }
  console.log("\nEklemek için: VARLIKLAR dizisine [slug, \"neden burada\"] satırı yaz.");
}

/** Doğrulama: listedeki her slug gerçekten var mı ve gltf'i var mı. */
async function dogrula() {
  let eksik = 0;
  for (const [id, gerekce] of VARLIKLAR) {
    try {
      const dosyalar = await json(`${API}/files/${id}`);
      const var_ = Boolean(dosyalar.gltf?.[COZUNURLUK]?.gltf);
      console.log(`  ${var_ ? "OK      " : "GLTF YOK"} ${id.padEnd(28)} ${gerekce}`);
      if (!var_) eksik++;
    } catch (e) {
      if (e.tur === "ag") {
        console.log(`\nAğ kapalı: ${e.message}`);
        console.log("Sluglar hakkında hiçbir şey söylenemez. İnternete açık bir makinede tekrar çalıştır.");
        process.exit(2);
      }
      console.log(`  YOK     ${id.padEnd(28)} ${gerekce}`);
      eksik++;
    }
  }
  if (eksik) {
    console.log(`\n${eksik} slug Poly Haven'da bulunamadı. İndirme yapılmadı.`);
    process.exit(1);
  }
  console.log(`\n${VARLIKLAR.length} slug doğrulandı.`);
}

if (bayrak("--ara")) {
  const kelime = deger("--ara");
  if (!kelime) throw new Error("kullanım: node scripts/fetch-assets.mjs --ara <kelime>");
  await ara(kelime);
  process.exit(0);
}

if (bayrak("--dogrula")) {
  await dogrula();
  process.exit(0);
}

// İndirmeden önce hepsi doğrulanır: yarım kalan bir vendor klasörü, hiç
// indirilmemiş olmasından kötüdür.
await dogrula();

const satirlar = [
  "# Üçüncü Taraf Varlıklar",
  "",
  "Kaynak: Poly Haven — tamamı **CC0**.",
  "Atıf hukuken zorunlu değildir; sanatçının hakkını teslim etmek için yazılmıştır.",
  "",
  "| Varlık | Sanatçı | Lisans | Neden burada |",
  "|---|---|---|---|",
];

let toplam = 0;
for (const [id, gerekce] of VARLIKLAR) {
  const [dosyalar, bilgi] = await Promise.all([json(`${API}/files/${id}`), json(`${API}/info/${id}`)]);
  const gltf = dosyalar.gltf?.[COZUNURLUK]?.gltf;
  if (!gltf) throw new Error(`${id}: ${COZUNURLUK} gltf yok`);

  // include: { "textures/x.jpg": {url,...} } — göreli yollar gltf'in yanına açılır.
  const parcalar = [[`${id}.gltf`, gltf.url], ...Object.entries(gltf.include ?? {}).map(([p, v]) => [p, v.url])];
  for (const [rel, url] of parcalar) await indir(url, join(HEDEF, id, rel));

  const boyut = (gltf.size + Object.values(gltf.include ?? {}).reduce((t, v) => t + v.size, 0)) / 1024;
  toplam += boyut;
  const yazar = Object.keys(bilgi.authors ?? {}).join(", ") || "Poly Haven";
  satirlar.push(`| ${bilgi.name ?? id} | ${yazar} | CC0 | ${gerekce} |`);
  console.log(`  ${id.padEnd(26)} ${Math.round(boyut).toString().padStart(5)} KB  ${yazar}`);
}

satirlar.push(
  "",
  `Toplam: ${Math.round(toplam)} KB, ${VARLIKLAR.length} varlık, ${COZUNURLUK} doku.`,
  "",
  "Motor parçaları bu listede YOKTUR: CC0 lisanslı gerçekçi bir motor modeli bulunmuyor ve",
  "GrabCAD gibi CAD kaynakları ticari kullanıma kapalı. Motor geometrisi kod ile üretilmeye devam ediyor.",
  "",
);
await writeFile(join(HEDEF, "LICENSES.md"), satirlar.join("\n"));

console.log(`\n${VARLIKLAR.length} varlık indirildi, toplam ~${Math.round(toplam / 1024)} MB → ${HEDEF}`);
