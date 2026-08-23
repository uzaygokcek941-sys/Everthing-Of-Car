// Etkileşim motorunun tek çalışabilir kontrolü. Gerçek prosedür JSON'unu okur;
// hiçbir adım burada kodlanmaz, hepsi dosyadan gelir.
// Çalıştır: node --test scripts/test-interactions.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import {
  evaluate,
  dragTarget,
  grade,
  motionFor,
  olcumAlani,
  olcumYuvarla,
  BAGLANMAYAN_UYARILAR,
  UYARI_ADLARI,
  NM_PER_TURN,
} from "../web/lib/interactions.ts";

const proc = JSON.parse(readFileSync("web/public/procedures/motor-buji-degisimi.json", "utf8"));
const step = (id) => proc.steps.find((s) => s.id === id);
const drag = (amount) => ({ kind: "drag", amount });

test("pull: mesafe dolmadan tamamlanmaz", () => {
  const s = step(1);
  assert.equal(dragTarget(s.interaction), 0.4);
  assert.equal(evaluate(s, drag(0.2)).ok, false);
  assert.equal(evaluate(s, drag(0.5)).ok, true);
});

test("unscrew: 4 cıvata × 6 tur = 24 tur", () => {
  assert.equal(dragTarget(step(2).interaction), 24);
});

test("yanlış alet adımı bitirmez, JSON'daki uyarıyı verir", () => {
  const s = step(5);
  const r = evaluate(s, drag(-8), "tool.circir");
  assert.equal(r.ok, false);
  assert.match(r.feedback, /porselen/);
  // Bu adım pahalı işaretli: porselen kırılmaz, usta durdurur. Ama kayda
  // geçer — durdurulmak, o adımı yapamamaktır.
  assert.equal(r.dur, true);
  assert.equal(r.mistake, true);
});

test("rotate: doğru aletle ters yön hatadır, doğru yön 8 turda biter", () => {
  const s = step(5);
  assert.match(evaluate(s, drag(8), "tool.lokma-16").feedback, /Ters yöne/);
  assert.equal(evaluate(s, drag(-3), "tool.lokma-16").ok, false);
  assert.equal(evaluate(s, drag(-8), "tool.lokma-16").ok, true);
});

test("teşhis: yalnız doğru şık geçer, yanlış şık kendi açıklamasını verir", () => {
  const s = step(6);
  assert.equal(evaluate(s, { kind: "choice", index: 0 }).ok, true);
  const r = evaluate(s, { kind: "choice", index: 2 });
  assert.equal(r.ok, false);
  assert.match(r.feedback, /Bujiyi değiştirmek sorunu çözmez/);
});

test("measure: kabul aralığı dışı hatadır", () => {
  const s = step(7);
  assert.equal(evaluate(s, { kind: "value", value: 1.0 }).ok, true);
  assert.equal(evaluate(s, { kind: "value", value: 1.5 }).ok, false);
});

test("tork: az sıkma bitmemiştir, tolerans içi geçer, aşırı sıkma hatadır", () => {
  const s = step(8);
  const { targetTorqueNm: t, toleranceNm: tol } = s.interaction;
  const turnsFor = (nm) => nm / NM_PER_TURN;
  assert.equal(evaluate(s, drag(turnsFor(t - tol - 1)), "tool.tork-anahtari").ok, false);
  assert.equal(evaluate(s, drag(turnsFor(t)), "tool.tork-anahtari").ok, true);
  const over = evaluate(s, drag(turnsFor(t + tol + 1)), "tool.tork-anahtari");
  assert.equal(over.ok, false);
  assert.match(over.feedback, /helicoil/);
  assert.equal(over.dur, true, "aşırı sıkma pahalıdır: usta klik sesinde durdurur");
});

// Hareket: her etkileşim tipi parçayı farklı oynatır. Çevirenler kendi ekseninde
// döner, çekenler öteler. Karışırsa cıvata uçar ya da kaput döner.
test("hareket: çeviren tipler döner, çeken tipler dönmez", () => {
  const civata = step(5).interaction; // rotate
  const kaput = step(1).interaction; // pull
  assert.equal(motionFor(civata, -8).turns, -8);
  assert.equal(motionFor(kaput, 0.4).turns, 0);
  assert.ok(motionFor(civata, -8).slide > 0, "sökülen cıvata kendi ekseninde geri çıkar");
});

test("hareket: çekme yolu JSON'daki keyfi mesafeye değil, ilerleme oranına bağlı", () => {
  const kaput = step(1).interaction; // distance 0.4
  const filtre = JSON.parse(readFileSync("web/public/procedures/motor-hava-filtresi.json", "utf8"))
    .steps.find((s) => s.interaction.type === "pull").interaction; // distance 1
  // İki adımın distance değeri farklı ama tam çekildiğinde ikisi de aynı yolu gider.
  assert.equal(motionFor(kaput, dragTarget(kaput)).slide, motionFor(filtre, dragTarget(filtre)).slide);
  assert.equal(motionFor(kaput, 0).slide, 0);
});

test("hareket: eksen JSON'dan gelir, tanımsız eksen y'ye düşer", () => {
  assert.equal(motionFor(step(1).interaction, 0.4).axis, "y");
  const uydurma = { ...step(1).interaction, axis: "q" };
  assert.equal(motionFor(uydurma, 0.4).axis, "y");
  assert.equal(motionFor({ type: "press-and-pull", target: "part.x" }, 1).axis, "y");
});

test("hareket: teşhis adımı parçayı oynatmaz", () => {
  assert.equal(motionFor(step(6).interaction, 3), null);
  assert.equal(motionFor(undefined, 3), null);
});

// Açı torku: torkun aksine ÜST sınırı vardır. rotate ile yazılamamasının sebebi budur.
const kapak = JSON.parse(readFileSync("web/public/procedures/motor-silindir-kapagi.json", "utf8"));
const aciAdim = kapak.steps.find((s) => s.interaction.type === "rotate-to-angle");
const derece = (d) => drag(d / 360);

test("açı torku: hedefin altı bitmez, tolerans içi biter", () => {
  const { degrees, toleranceDeg, tool } = aciAdim.interaction;
  assert.equal(evaluate(aciAdim, derece(degrees - toleranceDeg - 5), tool).ok, false);
  assert.equal(evaluate(aciAdim, derece(degrees), tool).ok, true);
  assert.equal(evaluate(aciAdim, derece(degrees - toleranceDeg), tool).ok, true);
});

test("açı torku: fazla çevirmek hatadır — rotate'in yapamadığı ayrım", () => {
  const { degrees, toleranceDeg, tool } = aciAdim.interaction;
  const r = evaluate(aciAdim, derece(degrees + toleranceDeg + 20), tool);
  assert.equal(r.ok, false);
  assert.match(r.feedback, /kopma/);
  assert.equal(r.dur, true, "açıda fazla çevirmek pahalıdır: kapak cıvatası kopar");
});

test("açı torku: ters yön hatadır, yanlış alet adımı bitirmez", () => {
  const { degrees, tool } = aciAdim.interaction;
  assert.match(evaluate(aciAdim, derece(-degrees), tool).feedback, /Ters yöne/);
  assert.equal(evaluate(aciAdim, derece(degrees), "tool.tork-anahtari").ok, false);
});

test("açıda hata yapan geçemez", () => {
  const run = kapak.steps.map((s) => ({ stepId: s.id, type: s.interaction.type, mistakes: 0 }));
  const cevaplar = kapak.assessment.questions.map((q) => q.a);
  assert.equal(grade(kapak, run, cevaplar).flags.aciToleransIcinde, true);
  const hatali = run.map((e) => (e.type === "rotate-to-angle" ? { ...e, mistakes: 1 } : e));
  assert.equal(grade(kapak, hatali, cevaplar).flags.aciToleransIcinde, false);
});

test("JSON değişince kod değişmeden davranış değişir", () => {
  const s = structuredClone(step(5));
  s.interaction.turns = 2;
  assert.equal(evaluate(s, drag(-2), "tool.lokma-16").ok, true);
  assert.equal(evaluate(step(5), drag(-2), "tool.lokma-16").ok, false);
});

const cleanRun = proc.steps.map((s) => ({ stepId: s.id, type: s.interaction.type, mistakes: 0 }));
const rightAnswers = proc.assessment.questions.map((q) => q.a);

test("puanlama: hatasız koşu + tam test = 100 ve geçer", () => {
  const r = grade(proc, cleanRun, rightAnswers);
  assert.equal(r.score, 100);
  assert.equal(r.passed, true);
});

test("teşhiste hata yapan geçemez", () => {
  const log = cleanRun.map((e) => (e.type === "inspect-and-choose" ? { ...e, mistakes: 1 } : e));
  const r = grade(proc, log, rightAnswers);
  assert.equal(r.flags.teshisDogru, false);
  assert.equal(r.passed, false);
});

test("aşırı sıkan geçemez", () => {
  const log = cleanRun.map((e) => (e.type === "rotate-to-torque" ? { ...e, mistakes: 1 } : e));
  assert.equal(grade(proc, log, rightAnswers).flags.torkToleransIcinde, false);
});

test("yarım bırakılan prosedür tüm adımları tamamlamış sayılmaz", () => {
  assert.equal(grade(proc, cleanRun.slice(0, 4), rightAnswers).flags.tumAdimlarTamam, false);
});

test("tanımsız passRequires sessizce geçmez", () => {
  const p = structuredClone(proc);
  p.assessment.passRequires = ["uydurmaKural"];
  assert.equal(grade(p, cleanRun, rightAnswers).flags.uydurmaKural, false);
});

// Bu iki kontrol tek dosyayı değil, yazılmış bütün prosedürleri tarar:
// yeni ders eklendiğinde kimse testi güncellemeyi hatırlamak zorunda kalmasın.
const all = readdirSync("web/public/procedures")
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync(`web/public/procedures/${f}`, "utf8")));

test("her testin doğru cevabı şıklar arasında var", () => {
  for (const p of all)
    for (const q of p.assessment.questions) {
      assert.ok(
        q.options.some((o) => o.verdict === q.a),
        `${p.id}: "${q.q}" için doğru şık tanımlı değil`,
      );
    }
});

// Tohum, Procedure.tsx'in Control'a verdiğiyle AYNI olmalı: `id:adım:tur`.
// Önce `id:adım` yazılmıştı — yani test, ekranda hiç çizilmeyen bir kaydırıcıyı
// denetliyordu. İki tur iki farklı alan üretir; ikisi de tutmak zorunda.
const olcumler = () =>
  all.flatMap((p) =>
    p.steps
      .filter((s) => s.interaction.type === "measure")
      .flatMap((s) =>
        [1, 2].map((tur) => ({ p, s, tur, alan: olcumAlani(s.interaction.acceptRange, `${p.id}:${s.id}:${tur}`) })),
      ),
  );

test("her ölçüm kaydırıcının ızgarasında tutturulabilir", () => {
  // Izgaraya oturmayan adım, doğru okumayı iki kademe arasına düşürür ve
  // adım oynanamaz hâle gelir.
  for (const { p, s, tur, alan } of olcumler()) {
    const [lo] = s.interaction.acceptRange;
    const deger = olcumYuvarla(Math.round(lo / alan.adim) * alan.adim, alan);
    assert.ok(
      evaluate(s, { kind: "value", value: deger }).ok,
      `${p.id} adım ${s.id} tur ${tur}: ızgarada tutturulamıyor (adım ${alan.adim})`,
    );
  }
});

test("kaydırıcıyı ortada bırakmak hiçbir ölçümü geçmez", () => {
  // Yayın kapısı. Kaydırıcı eskiden [lo-0.4, hi+0.4] idi: kabul aralığı her
  // ölçümde tam ortaya düşüyordu ve 150 ölçüm adımının 150'si hiç hesap
  // yapılmadan geçiliyordu. Bu test o kaçağın geri gelmesini engeller.
  for (const { p, s, tur, alan } of olcumler()) {
    const orta = olcumYuvarla((alan.min + alan.max) / 2, alan);
    assert.equal(
      evaluate(s, { kind: "value", value: orta }).ok,
      false,
      `${p.id} adım ${s.id} tur ${tur}: kaydırıcının ortası (${orta}) kabul ediliyor`,
    );
  }
});

test("ölçüm kaydırıcısı kullanılabilir kalıyor", () => {
  for (const { p, s, tur, alan } of olcumler()) {
    const kademe = alan.max / alan.adim;
    assert.ok(kademe >= 20 && kademe <= 500, `${p.id} adım ${s.id} tur ${tur}: ${kademe} kademe`);
    const [lo, hi] = s.interaction.acceptRange;
    assert.ok((hi - lo) / alan.max <= 0.25, `${p.id} adım ${s.id}: kabul aralığı kaydırıcının dörtte birinden geniş`);
  }
});

test("yanlış ölçümün geri bildirimi kabul aralığını söylemez", () => {
  // Eskiden söylüyordu: "kabul aralığı 4.8-5.2 bar". Öğrenci kaydırıcıya
  // dokunur dokunmaz cevabı okuyordu.
  for (const { p, s } of olcumler()) {
    const [lo, hi] = s.interaction.acceptRange;
    // Öğrencinin kendi okuması geri bildirimde tekrar edilir; sızıntı arayan
    // testi yanıltmasın diye o sayı metinden çıkarılıyor. Aranan şey SINIR.
    const okuma = -1; // bütün kabul aralıkları pozitif
    const geri = (evaluate(s, { kind: "value", value: okuma }).feedback ?? "").replaceAll(String(okuma), "");
    for (const sayi of [lo, hi]) {
      assert.ok(
        !geri.includes(String(sayi)),
        `${p.id} adım ${s.id}: geri bildirim sınır değeri (${sayi}) sızdırıyor — "${geri}"`,
      );
    }
  }
});

test("ölçümde hata yapan geçemez", () => {
  const sahte = {
    steps: [{ id: 1 }],
    assessment: { passRequires: ["olcumDogru"], questions: [] },
  };
  const temiz = [{ stepId: 1, type: "measure", mistakes: 0 }];
  const hatali = [{ stepId: 1, type: "measure", mistakes: 1 }];
  assert.equal(grade(sahte, temiz, []).flags.olcumDogru, true);
  assert.equal(grade(sahte, hatali, []).flags.olcumDogru, false);
});

test("her teşhis adımında tam bir doğru şık var", () => {
  for (const p of all)
    for (const s of p.steps) {
      if (s.interaction.type !== "inspect-and-choose") continue;
      const n = s.interaction.options.filter((o) => o.correct).length;
      assert.equal(n, 1, `${p.id} adım ${s.id}: ${n} doğru şık var, 1 olmalı`);
    }
});

// ——— beklenen hata: ucuz mu pahalı mı ——————————————————————————————

const dersi = (ad) => JSON.parse(readFileSync(`web/public/procedures/${ad}.json`, "utf8"));
const adimi = (ad, id) => dersi(ad).steps.find((s) => s.id === id);

test("pahalı hata yaptırılmaz: usta durdurur ama kayda geçer", () => {
  // Buji lokması yerine normal lokma: porselen kırılır. Usta bunu görür.
  const s = adimi("motor-buji-degisimi", 5);
  assert.equal(s.commonMistake.agirlik, "pahali");
  const r = evaluate(s, drag(-1), "tool.circir");
  assert.equal(r.ok, false);
  assert.equal(r.dur, true, "porselen kırılmaz: usta lokmayı elinde görür ve durdurur");
  assert.equal(r.mistake, true, "durdurulmak da kayda geçer — bkz. docs/MUFREDAT.md, MYK B1");
  assert.match(r.feedback, /porselen/i, "adımın kendi metni gösterilmeli");
});

test("aşırı tork da durdurulur", () => {
  const s = adimi("temel-tork-anahtari", 4);
  const asiri = (s.interaction.targetTorqueNm + s.interaction.toleranceNm) / NM_PER_TURN + 1;
  const r = evaluate(s, drag(asiri), s.interaction.tool);
  assert.equal(r.dur, true);
  assert.equal(r.mistake, true, "puanlama yumuşatılmaz: bkz. docs/MUFREDAT.md, MYK B1");
});

test("ucuz hata yaptırılır ve kayda geçer", () => {
  // Ters yön: hiçbir şey kırılmaz, çırak eliyle anlar. Usta karışmaz.
  const s = adimi("motor-sogutma-bakim", 2);
  assert.equal(s.commonMistake.if, "ters-yon");
  assert.equal(s.commonMistake.agirlik, undefined);
  const r = evaluate(s, drag(s.interaction.direction === "ccw" ? 1 : -1));
  assert.equal(r.mistake, true);
  assert.equal(r.dur, undefined);
  assert.equal(r.feedback, s.commonMistake.feedback, "ters yön metni artık ölü değil");
});

test("uyarı adı olayla eşleşmiyorsa adımın metni gösterilmez", () => {
  // Bu adımda beklenen hata ters yön. Çırak yanlış ALET seçtiğinde ona
  // "ters yöne çeviriyorsun" demek, hiç dememekten kötüdür.
  const s = adimi("lastik-somun-torku", 2);
  assert.equal(s.commonMistake.if, "ters-yon");
  const r = evaluate(s, drag(0), "tool.tornavida-duz");
  assert.equal(r.mistake, true);
  assert.notEqual(r.feedback, s.commonMistake.feedback);
  assert.match(r.feedback, /doğru aleti seç/);
});

test("her commonMistake.if ya bir olaya bağlı ya da bilerek bağlanmamış", () => {
  // Üçüncü ihtimal yazım hatasıdır ve sessizce ölür.
  const bilinen = new Set([...Object.values(UYARI_ADLARI).flat(), ...BAGLANMAYAN_UYARILAR]);
  for (const p of all)
    for (const s of p.steps) {
      const ad = s.commonMistake?.if;
      if (!ad) continue;
      assert.ok(bilinen.has(ad), `${p.id} adım ${s.id}: "${ad}" motorun tanımadığı bir uyarı adı`);
    }
});

test("\"ustayı çağırırım\" şıkkı doldurma değil: her biri sınırı öğretir", () => {
  // Bu şık her teşhis dersinde geçerli bir hamledir. Ama gerekçesiz konursa
  // bariz bir çeldiriciye döner ve öğretmez; kapı onu engelliyor.
  let sayi = 0;
  for (const p of all)
    for (const s of p.steps) {
      if (s.interaction.type !== "inspect-and-choose") continue;
      for (const o of s.interaction.options) {
        if (o.verdict !== "usta-cagir") continue;
        sayi++;
        assert.ok(
          (o.explain ?? "").length >= 160,
          `${p.id} adım ${s.id}: "ustayı çağırırım" şıkkı derse özgü bir gerekçe taşımalı`,
        );
        assert.match(
          o.explain,
          /sınır|kapsam/i,
          `${p.id} adım ${s.id}: gerekçe, çağırmanın DOĞRU olduğu yerin neresi olduğunu söylemeli`,
        );
      }
    }
  assert.ok(sayi >= 12, `şık yalnız ${sayi} yerde var`);
});
