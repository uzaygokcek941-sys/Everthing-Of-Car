// İş emri biçimindeki dersi gerçek tarayıcıda baştan sona oynar ve her fazın
// gerçekten çalıştığını doğrular. Kanıt üretir: shots/is-emri-*.png
// Çalıştır: cd web && node scripts/is-emri-kontrol.mjs   (dev sunucu 3000'de)
import { readFileSync, readdirSync } from "node:fs";
import { chromium } from "playwright";
import { olcumAlani, olcumYuvarla } from "../lib/interactions.ts";

const DERS = "motor-performans-kaybi";
const ders = JSON.parse(readFileSync(`public/procedures/${DERS}.json`, "utf8"));
const motorDersleri = readdirSync("public/procedures")
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync(`public/procedures/${f}`, "utf8")))
  .filter((d) => d.area === "motor-mekanik")
  .map((d) => d.id);

// Depoya kurulu Playwright ile ortamdaki hazır tarayıcı sürümü tutmayabilir;
// CHROME_YOLU verilirse o çalıştırılır.
const browser = await chromium.launch(process.env.CHROME_YOLU ? { executablePath: process.env.CHROME_YOLU } : {});
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const hatalar = [];
// three.js'in kendi kullanımdan kaldırma uyarıları bu değişiklikten önce de
// vardı; kapı yalnız gerçek hatalara kapansın.
// Ders videoları repoda değil (üretim çıktısı); oynatıcı 404'te kendini
// gizliyor, bu yüzden o istek de gürültü sayılıyor.
const gurultu = /THREE\.|Download the React DevTools/;
const videoYok = (m) => /\/videos\//.test(m.location()?.url ?? "");
page.on("console", (m) => m.type() === "error" && !gurultu.test(m.text()) && !videoYok(m) && hatalar.push(m.text().slice(0, 200)));
page.on("pageerror", (e) => hatalar.push(`PAGEERROR ${String(e).slice(0, 160)}`));

// Aşama kilidi: önceki aşamalar bitmiş sayılsın ki 9. aşama açılsın.
await page.addInitScript((idler) => {
  const kayit = {};
  for (const id of idler) kayit[id] = { score: 100, at: new Date().toISOString() };
  localStorage.setItem("efmc.done", JSON.stringify(kayit));
}, motorDersleri);

const cek = async (ad) => {
  await page.waitForTimeout(600);
  await page.screenshot({ path: `../shots/is-emri-${ad}.png` });
};
const gorulmeli = async (metin, nerede) => {
  if (!(await page.getByText(metin, { exact: false }).first().isVisible())) {
    throw new Error(`${nerede}: "${metin}" ekranda yok`);
  }
};

/** Bir turu baştan sona oynar. ipucsuz: ipuçları gizli olmalı. */
async function turuOyna(ipucsuz) {
  for (const [n, adim] of ders.steps.entries()) {
    const i = adim.interaction;
    await page.waitForTimeout(300);

    if (i.type === "inspect-and-choose") {
      const dogru = i.options.find((o) => o.correct);
      await page.getByRole("button", { name: dogru.label.slice(0, 60) }).first().click();
    } else if (i.type === "measure") {
      const alan = olcumAlani(i.acceptRange, `${ders.id}:${adim.id}:${ipucsuz ? 2 : 1}`);
      const hedef = olcumYuvarla(Math.round(i.acceptRange[0] / alan.adim) * alan.adim, alan);
      const kaydirici = page.locator('input[type="range"]');
      // Onaydan önce adım tamamlanmamalı: "Ölçtüm" düğmesi kaçağın kapısıdır.
      await kaydirici.fill(String(hedef));
      await page.waitForTimeout(250);
      if (await page.getByRole("button", { name: "Sonraki adım" }).isVisible()) {
        throw new Error(`adım ${adim.id}: ölçüm onaylanmadan adım tamamlandı`);
      }
      await page.getByRole("button", { name: "Ölçtüm" }).click();
    } else {
      throw new Error(`adım ${adim.id}: bu kontrol betiği ${i.type} tipini sürmüyor`);
    }

    if (ipucsuz && adim.hint) {
      if (await page.getByText(adim.hint.slice(0, 40), { exact: false }).count()) {
        throw new Error(`adım ${adim.id}: usta turunda ipucu hâlâ görünüyor`);
      }
    }

    await page.waitForTimeout(300);
    const son = n + 1 === ders.steps.length;
    const ad = son ? (ipucsuz ? "Müşteriye anlat" : "Şimdi tek başına yap") : "Sonraki adım";
    await page.getByRole("button", { name: ad }).click();
  }
}

await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });

// 1. İş emri
await page.getByRole("button", { name: "Güç kaybı ve sarsıntı teşhisi" }).click();
await page.waitForTimeout(1200);
await gorulmeli("İş emri", "iş emri fazı");
await gorulmeli(ders.job.complaint, "iş emri fazı");
await gorulmeli("Usta bu işi", "iş emri fazı");
await cek("01-is-emri");
await page.getByRole("button", { name: "İşi al" }).click();

// 2. Anlatım -> güvenlik
await page.waitForTimeout(1200);
await gorulmeli("Anlatım", "anlatım fazı");
await page.getByRole("button", { name: /Anlatımı atla/ }).click();
for (const kutu of await page.locator('input[type="checkbox"]').all()) await kutu.check();
await page.getByRole("button", { name: "Başla" }).click();

// 3. Usta yanında
await page.waitForTimeout(1200);
await cek("02-usta-yaninda");
await turuOyna(false);

// 4. Tek başına
await page.waitForTimeout(1200);
await gorulmeli("Tek başına", "usta turu");
await cek("03-tek-basina");
await turuOyna(true);

// 5. Müşteriye anlat
await page.waitForTimeout(1200);
await gorulmeli("Müşteri bekliyor", "müşteri fazı");
await cek("04-musteri");
const dogruRapor = ders.customerReport.options.find((o) => o.correct);
await page.getByRole("button", { name: dogruRapor.label.slice(0, 60) }).first().click();
await page.waitForTimeout(400);
await page.getByRole("button", { name: "Bitiş testine geç" }).click();

// 6. Bitiş testi
await page.waitForTimeout(800);
for (const [n, soru] of ders.assessment.questions.entries()) {
  const dogru = soru.options.find((o) => o.verdict === soru.a);
  await page.getByRole("button", { name: dogru.label.slice(0, 60) }).first().click();
  await page.waitForTimeout(200);
  if (n === ders.assessment.questions.length - 1) await page.getByRole("button", { name: "Bitir" }).click();
}

// 7. Sonuç
await page.waitForTimeout(1000);
await gorulmeli("puan", "sonuç");
await gorulmeli("Tek başına süren", "sonuç");
const puan = await page.locator("p.text-3xl").first().innerText();
await cek("05-sonuc");

console.log(`PUAN: ${puan}`);
console.log("HATALAR:", hatalar.length ? hatalar : "yok");
await browser.close();
if (hatalar.length) process.exit(1);
