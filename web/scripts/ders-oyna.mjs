// Bir dersi gerçek tarayıcıda baştan sona oynar ve her fazın çalıştığını
// doğrular. Ekran görüntüsü değil, kanıt üretir: bir adım tamamlanmıyorsa,
// bir ipucu usta turunda sızıyorsa ya da ölçüm onaysız geçiyorsa hata verir.
//
//   cd web && node scripts/ders-oyna.mjs motor-performans-kaybi
//   CHROME_YOLU=/yol/chrome node scripts/ders-oyna.mjs temel-kilavuz-okuma
//
// Dev sunucu 3000 portunda açık olmalı.
import { readFileSync, readdirSync } from "node:fs";
import { chromium } from "playwright";
import { NM_PER_TURN, olcumAlani, olcumYuvarla } from "../lib/interactions.ts";

const ad = process.argv[2];
if (!ad) throw new Error("kullanım: node scripts/ders-oyna.mjs <ders-dosya-adi>");
const ders = JSON.parse(readFileSync(`public/procedures/${ad}.json`, "utf8"));

// Ekrandaki düğme metni müfredattaki addır; dersin kendi başlığı daha uzun
// olabiliyor (müfredat "Güç kaybı ve sarsıntı teşhisi", ders "Güç Kaybı ve
// Sarsıntı: Belirtiyi Sebebe Bağlamak" diyor).
const mufredat = JSON.parse(readFileSync(`public/curriculum/${ders.area}.json`, "utf8"));
const listeAdi = mufredat.stages
  .flatMap((st) => st.procedures)
  .find((pr) => pr.id === ders.id)?.title;
if (!listeAdi) throw new Error(`${ders.id} müfredatta yok`);

// Aşama kilidi: aynı alanın bütün dersleri geçilmiş sayılsın ki ders açılsın.
const alanDersleri = readdirSync("public/procedures")
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync(`public/procedures/${f}`, "utf8")))
  .filter((d) => d.area === ders.area)
  .map((d) => d.id);

// Depoya kurulu Playwright ile ortamdaki hazır tarayıcı sürümü tutmayabilir.
const browser = await chromium.launch(process.env.CHROME_YOLU ? { executablePath: process.env.CHROME_YOLU } : {});
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

// Ders videoları repoda değil (üretim çıktısı) ve three.js'in kendi uyarıları
// bu betikten önce de vardı; kapı yalnız gerçek hatalara kapansın.
const hatalar = [];
const gurultu = /THREE\.|Download the React DevTools/;
page.on("console", (m) => {
  if (m.type() !== "error") return;
  if (gurultu.test(m.text()) || /\/videos\//.test(m.location()?.url ?? "")) return;
  hatalar.push(m.text().slice(0, 200));
});
page.on("pageerror", (e) => hatalar.push(`PAGEERROR ${String(e).slice(0, 200)}`));

await page.addInitScript((idler) => {
  const kayit = {};
  for (const id of idler) kayit[id] = { score: 100, at: new Date().toISOString() };
  localStorage.setItem("efmc.done", JSON.stringify(kayit));
}, alanDersleri);

const bekle = (ms = 300) => page.waitForTimeout(ms);
const gorulmeli = async (metin, nerede) => {
  if (!(await page.getByText(metin, { exact: false }).first().isVisible())) {
    throw new Error(`${nerede}: "${metin}" ekranda yok`);
  }
};
const cek = async (etiket) => page.screenshot({ path: `../shots/ders-${ad}-${etiket}.png` });

/** Bir turu baştan sona oynar. ipucsuz: usta turu, ipuçları gizli olmalı. */
async function turuOyna(tur) {
  const ipucsuz = tur === 2;
  for (const [n, adim] of ders.steps.entries()) {
    const i = adim.interaction;
    await bekle();

    // Alet düğmesi bir anahtardır: elde olan alete tekrar basmak onu bırakır.
    if (i.tool) {
      const alet = ders.tools.find((t) => t.id === i.tool);
      const dugme = page.getByRole("button", { name: alet.label, exact: true });
      if (!((await dugme.getAttribute("class")) ?? "").includes("amber")) await dugme.click();
      await bekle(150);
    }

    if (i.type === "inspect-and-choose") {
      await page.getByRole("button", { name: i.options.find((o) => o.correct).label, exact: true }).click();
    } else if (i.type === "measure") {
      const alan = olcumAlani(i.acceptRange, `${ders.id}:${adim.id}:${tur}`);
      const hedef = olcumYuvarla(Math.round(i.acceptRange[0] / alan.adim) * alan.adim, alan);
      await page.locator('input[type="range"]').fill(String(hedef));
      await bekle(250);
      // Onay kapısı: kaydırıcı doğru değere gelince adım kendiliğinden bitmemeli.
      if (await page.getByRole("button", { name: "Sonraki adım" }).isVisible()) {
        throw new Error(`adım ${adim.id}: ölçüm onaylanmadan adım tamamlandı`);
      }
      await page.getByRole("button", { name: "Ölçtüm" }).click();
    } else if (i.type === "rotate" || i.type === "unscrew") {
      await parmaklaCevir(i);
    } else if (i.type === "rotate-to-torque" || i.type === "rotate-to-angle") {
      await parmaklaSik(i, adim.id);
    } else if (i.type === "pull" || i.type === "press-and-pull") {
      await parmaklaCek();
    } else {
      throw new Error(`adım ${adim.id}: bu betik ${i.type} tipini sürmüyor`);
    }

    if (ipucsuz && adim.hint && (await page.getByText(adim.hint.slice(0, 40), { exact: false }).count())) {
      throw new Error(`adım ${adim.id}: usta turunda ipucu görünüyor`);
    }

    await bekle();
    const son = n + 1 === ders.steps.length;
    await page.getByRole("button", { name: son ? sonrakiFaz(tur) : "Sonraki adım" }).click();
  }
}

const sonrakiFaz = (tur) => {
  if (ders.ustaTekrari && tur === 1) return "Şimdi tek başına yap";
  if (!ders.customerReport) return "Bitiş testine geç";
  return ders.customerReport.soran ? "Hesabını ver" : "Müşteriye anlat";
};

/** Doğrusal çekme: 160 px'lik çekiş adımın gerektirdiği mesafeyi tamamlar. */
async function parmaklaCek() {
  const kutu = await page.locator("div.rounded-lg.cursor-grab").boundingBox();
  const mx = kutu.x + kutu.width / 2;
  const my = kutu.y + kutu.height / 2;
  await page.mouse.move(mx, my);
  await page.mouse.down();
  for (let n = 1; n <= 10; n++) await page.mouse.move(mx, my - n * 20);
  await page.mouse.up();
}

/**
 * Rotary parmakla çevrilir; gereken turdan biraz fazlası döndürülür.
 * Tur başına 6 hareket: Rotary 180°'yi aşan farkı geri sarma sayar, 60°'lik
 * adım o sınırın epey altında kalır ve 10 cıvatalık sökmeyi dakikalara değil
 * saniyelere indirir.
 */
const HAREKET_BASINA = 6;
async function parmaklaCevir(i) {
  const kutu = await page.locator("div.rounded-full.border-4").boundingBox();
  const mx = kutu.x + kutu.width / 2;
  const my = kutu.y + kutu.height / 2;
  const r = kutu.width / 2 - 8;
  const yon = i.direction === "ccw" ? -1 : 1;
  const gereken = i.type === "unscrew" ? i.turns * i.count : i.turns;
  await page.mouse.move(mx, my - r);
  await page.mouse.down();
  for (let s = 1; s <= Math.ceil(gereken * HAREKET_BASINA) + 2; s++) {
    const t = yon * s * ((Math.PI * 2) / HAREKET_BASINA);
    await page.mouse.move(mx + r * Math.sin(t), my - r * Math.cos(t));
  }
  await page.mouse.up();
}

/**
 * Tork ve açı kademesi: hedefe girer girmez parmak kalkar. Diğer çevirmelerin
 * aksine burada fazlası hata — cıvatayı akma sınırının ötesine götürür — o yüzden
 * pay bırakılmaz, sayaç hedef penceresine girince durulur.
 */
async function parmaklaSik(i, adimId) {
  const tork = i.type === "rotate-to-torque";
  const hedef = tork ? i.targetTorqueNm : i.degrees;
  const tolerans = tork ? i.toleranceNm : i.toleranceDeg;
  const turBasi = tork ? NM_PER_TURN : 360; // bir tam turun sayaç karşılığı
  const adim = Math.min(1 / 24, (tolerans * 0.5) / turBasi); // tolerans penceresine sığsın

  const kutu = await page.locator("div.rounded-full.border-4").boundingBox();
  const mx = kutu.x + kutu.width / 2;
  const my = kutu.y + kutu.height / 2;
  const r = kutu.width / 2 - 8;
  const yon = i.direction === "ccw" ? -1 : 1;

  await page.mouse.move(mx, my - r);
  await page.mouse.down();
  for (let s = 1; s * adim * turBasi < hedef - tolerans / 2; s++) {
    const t = yon * s * adim * Math.PI * 2;
    await page.mouse.move(mx + r * Math.sin(t), my - r * Math.cos(t));
  }
  await page.mouse.up();

  // Sayaç ekrandan okunur: hesap tutmadıysa adım sessizce geçmesin.
  const okuma = Number((await page.locator("p.font-mono.text-2xl").first().innerText()).match(/-?[\d.]+/)[0]);
  if (Math.abs(okuma - hedef) > tolerans) {
    throw new Error(`adım ${adimId}: sayaç ${okuma}, hedef ${hedef} ±${tolerans}`);
  }
}

await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
await page.getByRole("button", { name: listeAdi, exact: false }).first().click();
await bekle(1200);

if (ders.job) {
  await gorulmeli("İş emri", "iş emri fazı");
  await gorulmeli(ders.job.complaint, "iş emri fazı");
  await cek("01-is-emri");
  await page.getByRole("button", { name: "İşi al" }).click();
  await bekle(900);
}

await gorulmeli("Anlatım", "anlatım fazı");
await page.getByRole("button", { name: /Anlatımı atla/ }).click();
for (const kutu of await page.locator('input[type="checkbox"]').all()) await kutu.check();
await page.getByRole("button", { name: "Başla" }).click();

await bekle(1200);
await cek("02-usta-yaninda");
await turuOyna(1);

if (ders.ustaTekrari) {
  await bekle(1200);
  await gorulmeli("Tek başına", "usta turu");
  await cek("03-tek-basina");
  await turuOyna(2);
}

if (ders.customerReport) {
  await bekle(1000);
  await gorulmeli(ders.customerReport.soran ?? "Müşteri bekliyor", "hesap verme fazı");
  await cek("04-hesap");
  await page.getByRole("button", { name: ders.customerReport.options.find((o) => o.correct).label, exact: true }).click();
  await bekle(400);
  await page.getByRole("button", { name: "Bitiş testine geç" }).click();
}

await bekle(800);
for (const [n, soru] of ders.assessment.questions.entries()) {
  await page.getByRole("button", { name: soru.options.find((o) => o.verdict === soru.a).label, exact: true }).click();
  await bekle(200);
  if (n === ders.assessment.questions.length - 1) await page.getByRole("button", { name: "Bitir" }).click();
}

await bekle(1000);
await gorulmeli("puan", "sonuç");
const puan = await page.locator("p.text-3xl").first().innerText();
await cek("05-sonuc");
console.log(`${ders.id}  ${puan}  hata: ${hatalar.length ? hatalar.join(" | ") : "yok"}`);
await browser.close();
if (hatalar.length || !puan.startsWith("100")) process.exit(1);
