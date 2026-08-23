// Etkileşim dilbilgisi. Adımlar burada değil, JSON'da. Bu dosya sadece
// "verilen adıma verilen girdi doğru mu?" sorusunu cevaplar.

export type Choice = { label: string; verdict: string; correct?: boolean; explain: string };

export type Interaction =
  | { type: "pull"; target: string; axis: string; distance: number }
  | { type: "unscrew"; target: string; count: number; turns: number; tool?: string }
  | { type: "press-and-pull"; target: string }
  | { type: "rotate"; target: string; direction: "cw" | "ccw"; turns: number; tool?: string; requiresGesture?: boolean }
  | { type: "measure"; target: string; unit: string; acceptRange: [number, number]; sourceRequired?: boolean }
  | {
      type: "rotate-to-torque";
      target: string;
      direction: "cw" | "ccw";
      targetTorqueNm: number;
      toleranceNm: number;
      tool?: string;
      requiresGesture?: boolean;
      sourceRequired?: boolean;
    }
  | {
      // Açı torku: tork kademesinden sonra belirtilen açı kadar çevrilir. Torkun
      // aksine üst sınırı vardır — fazla çevirmek cıvatayı akma sınırının ötesine
      // götürür ve kopmaya sürükler.
      type: "rotate-to-angle";
      target: string;
      direction: "cw" | "ccw";
      degrees: number;
      toleranceDeg: number;
      tool?: string;
      requiresGesture?: boolean;
      sourceRequired?: boolean;
    }
  | { type: "inspect-and-choose"; target: string; question: string; options: Choice[] };

/**
 * Adımın beklenen hatası. `if` bir OLAY adıdır: uyarı yalnız o olay
 * gerçekleştiğinde gösterilir. Eskiden gösterilmiyordu — `if` hiç okunmuyordu
 * ve yanlış alet seçen çırağa "ters yöne çeviriyorsun" yazıyordu.
 *
 * `agirlik` ustanın nasıl davranacağını söyler:
 *   ucuz   — hatayı yaptır, sonucu göster. Ters yön böyledir: hiçbir şey
 *            kırılmaz, çırak eliyle anlar.
 *   pahali — yaptırma. Yanlış lokma da aşırı tork da ustanın GÖREBİLDİĞİ
 *            hatalardır; usta elini bileğine koyar ve parça kırılmaz.
 * İkisi de kayda geçer. Durdurulmak bedava değildir.
 */
export type CommonMistake = { if: string; feedback: string; agirlik?: "ucuz" | "pahali" };

/** Motorun yapısal olarak yakalayabildiği olaylar ve karşıladıkları `if` adları. */
export const UYARI_ADLARI = {
  "yanlis-alet": ["yanlis-alet", "yanlis-lokma", "kucuk-lokma"],
  "ters-yon": ["ters-yon"],
  "asiri-tork": ["asiri-tork", "asiri-sikma"],
  "asiri-aci": ["asiri-aci", "asiri-sikma"],
  olcum: ["yanlis-olcum"],
} as const;

/**
 * Yazılmış ama yapısal karşılığı olmayan adlar. Düşen cıvatayı da yanlış sıkma
 * sırasını da motor göremez. Sessizce yutulmuyorlar: burada duruyorlar ki
 * "bağlanmadı" bilgisi kaybolmasın ve yazım hatası kapıya takılsın.
 */
export const BAGLANMAYAN_UYARILAR = ["civata-kaybi", "sirali-sikma"];

type Olay = keyof typeof UYARI_ADLARI;

export type Step = {
  id: number;
  instruction: string;
  interaction: Interaction;
  camera?: string;
  hint?: string;
  teachingNote?: string;
  commonMistake?: CommonMistake;
};

export type Procedure = {
  id: string;
  title: string;
  vehicleClass: string;
  estimatedMinutes: number;
  /** Anlatım fazının açılışında gösterilir: bu ders neyi öğretiyor. */
  learningGoals?: string[];
  safety: { rule: string; why: string; blocksStart: boolean }[];
  tools: { id: string; label: string; required: boolean }[];
  steps: Step[];
  assessment: Assessment;
};

export type Question = { q: string; a: string; options: { verdict: string; label: string; explain: string }[] };
export type Assessment = { passRequires: string[]; questions: Question[] };

/** Bir adımın koşusu: tamamlandı ve kaç kez hata yapıldı. */
export type RunEntry = { stepId: number; type: Interaction["type"]; mistakes: number };

export type Input =
  | { kind: "drag"; amount: number } // işaretli: + saat yönü, - ters
  | { kind: "value"; value: number }
  | { kind: "choice"; index: number };

/**
 * `dur`: hata YAPILMADI, usta durdurdu — parça kırılmadı. Ama kayda geçer:
 * MYK performans sınavında da sınav görevlisinin seni durdurması, o kritik
 * adımı yapamadığın anlamına gelir. Ucuz hatayla farkı sonuçta değil
 * sonrasında: ucuz hatada elinde kırık bir parça kalır, burada kalmaz.
 */
export type Result = { ok: boolean; mistake: boolean; dur?: boolean; feedback?: string };

// ponytail: tork = tur × sabit. Gerçek eğri diş hatvesine ve sürtünmeye bağlı;
// model gelince adım başına eğri tanımlanır. Şimdilik tek sabit yeter.
export const NM_PER_TURN = 12;

/** Sürükleyerek tamamlanan tipler için gereken miktar. Diğerlerinde null. */
export function dragTarget(i: Interaction): number | null {
  switch (i.type) {
    case "pull":
      return i.distance;
    case "press-and-pull":
      return 1;
    case "unscrew":
      return i.turns * i.count;
    case "rotate":
      return i.turns;
    default:
      return null;
  }
}

// ——— ölçüm kaydırıcısı ——————————————————————————————————————————
// Kaydırıcının alanı bir zamanlar [lo-0.4, hi+0.4] idi: kabul aralığı her
// ölçümde tam ortaya düşüyordu. 150 ölçüm adımının 150'si, kaydırıcı ortada
// bırakılarak geçilebiliyordu — yani hiç hesap yapmadan. Alan artık sıfırdan
// başlar ve tavanı derse göre değişir; ortasının kabul aralığının DIŞINDA
// kalması zorunludur, testte denetlenir.

/**
 * FNV-1a. Aynı tohum aynı sayıyı verir: ekran yenilenince ne şık sırası ne de
 * kaydırıcı alanı oynar. İşaret olduğu gibi bırakılıyor — `karistir` bu sayıyı
 * yıllardır işaretiyle kullanıyor, mutlak değere çevirmek 164 dersin şık
 * sırasını sebepsiz değiştirirdi.
 */
function tohumdan(tohum: string): number {
  let h = 2166136261;
  for (const c of tohum) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h;
}

export type OlcumAlani = { min: number; max: number; adim: number; basamak: number; baslangic: number };

export function olcumAlani(kabul: [number, number], tohum: string): OlcumAlani {
  const [lo, hi] = kabul;
  if (!(hi > 0) || lo > hi) return { min: 0, max: 1, adim: 0.1, basamak: 1, baslangic: 0 };

  const buyukluk = Math.pow(10, Math.floor(Math.log10(hi)));
  const h = Math.abs(tohumdan(tohum));

  // Tavan ile adım birlikte seçilir: ikisi ayrı seçilince ızgaraya oturan orta
  // nokta kabul aralığının içine düşebiliyordu (0,30 tam ortada ve tam geçerli).
  // Aday tavan iki koşulu birden karşılamalı: ızgaraya oturmuş ortası aralığın
  // DIŞINDA kalmalı ve kabul aralığı kaydırıcının dörtte birini geçmemeli.
  // Kaydırıcıyı ortada bırakmak da rastgele bir yere bırakmak da geçmemeli.
  for (let deneme = 0; deneme < 16; deneme++) {
    const max = duzelt(Math.ceil((hi * (1.6 + ((h + deneme * 5) % 16) / 10)) / buyukluk) * buyukluk);
    const alan = kur(max, lo, hi);
    if (alan && ortasiDisarida(alan, lo, hi) && (hi - lo) / max <= 0.25) return alan;
  }
  // 4×hi'nin ortası 2×hi'dir; her zaman aralığın üstünde kalır.
  return (
    kur(duzelt(Math.ceil((hi * 4) / buyukluk) * buyukluk), lo, hi) ?? {
      min: 0,
      max: hi * 4,
      adim: (hi - lo) / 4 || hi / 100,
      basamak: 3,
      baslangic: 0,
    }
  );
}

/** Kayan nokta artığını siler: 3 × 0,2 burada 0,6 olur, 0,6000000000000001 değil. */
const duzelt = (x: number): number => Number(x.toPrecision(12));

/**
 * Verilen tavana, kabul aralığına tam oturan en kaba adımı bulur. Oturmayan
 * adım doğru okumayı ızgaranın arasına düşürür ve adımı oynanamaz hâle getirir.
 */
function kur(max: number, lo: number, hi: number): OlcumAlani | null {
  for (let us = 2; us >= -6; us--) {
    for (const m of [5, 2, 1]) {
      const adim = duzelt(m * Math.pow(10, us));
      if (max / adim < 20) continue; // 20 kademeden kısa kaydırıcı kullanılmaz
      if (max / adim > 500) return null; // buradan sonrası daha da ince
      const basamak = Math.max(0, Math.min(6, -Math.floor(Math.log10(adim))));
      const alan = { min: 0, max, adim, basamak, baslangic: 0 };
      const deger = olcumYuvarla(Math.round(lo / adim) * adim, alan);
      if (deger >= lo && deger <= hi) return alan;
    }
  }
  return null;
}

const ortasiDisarida = (alan: OlcumAlani, lo: number, hi: number): boolean => {
  const orta = olcumYuvarla((alan.min + alan.max) / 2, alan);
  return orta < lo || orta > hi;
};

/** Kaydırıcıdan gelen ham değeri ızgaraya oturtur; kayan nokta artığını siler. */
export const olcumYuvarla = (deger: number, alan: OlcumAlani): number =>
  Number((Math.round(deger / alan.adim) * alan.adim).toFixed(alan.basamak));

// ——— hareket ————————————————————————————————————————————————
// Adımın tipi, parçanın ekranda nasıl hareket edeceğini belirler. Burası
// yalnız "ne kadar döner, ne kadar öteler" der; three.js tarafı bunu uygular.

// ponytail: tek hatve ve abartılı. Gerçek M8 turda 1,25 mm ilerler, o kadarı
// ekranda görünmez. Hatve prosedür verisine girerse buradan okunur.
export const PITCH_M = 0.006;

// JSON'daki `distance` metre değil, keyfi bir birim. Ekrandaki yol buradan gelir.
export const CEKME_M = 0.25;
export const TIRNAK_M = 0.06;

export type Motion = { turns: number; slide: number; axis: "x" | "y" | "z" };

const SPIN: Interaction["type"][] = ["rotate", "unscrew", "rotate-to-torque", "rotate-to-angle"];

export function motionFor(i: Interaction | undefined, amount: number): Motion | null {
  if (!i) return null;

  if (i.type === "pull" || i.type === "press-and-pull") {
    const need = dragTarget(i) ?? 1;
    const ratio = Math.max(0, Math.min(1.15, amount / need));
    const axis = i.type === "pull" && (i.axis === "x" || i.axis === "z") ? i.axis : "y";
    return { turns: 0, slide: ratio * (i.type === "pull" ? CEKME_M : TIRNAK_M), axis };
  }

  if (SPIN.includes(i.type)) {
    return { turns: amount, slide: Math.abs(amount) * PITCH_M, axis: "y" };
  }

  return null;
}

const NOT_YET: Result = { ok: false, mistake: false };

/**
 * Beklenen hata gerçekleşti. Adımın kendi metni yalnız `if` adı olayla
 * eşleşiyorsa kullanılır; eşleşmiyorsa motorun genel metni gösterilir.
 * Yanlış olaya yazılmış bir uyarı, hiç uyarmamaktan kötüdür.
 */
function uyari(step: Step, olay: Olay, varsayilan: string): Result {
  const beklenen = step.commonMistake;
  const eslesti = Boolean(beklenen && (UYARI_ADLARI[olay] as readonly string[]).includes(beklenen.if));
  const feedback = eslesti ? beklenen!.feedback : varsayilan;
  if (eslesti && beklenen!.agirlik === "pahali") return { ok: false, mistake: true, dur: true, feedback };
  return { ok: false, mistake: true, feedback };
}

export function evaluate(step: Step, input: Input, toolInHand?: string): Result {
  const i = step.interaction;

  // Yanlış alet yapısal kuraldır: adım bir alet istiyorsa elindeki o olmalı.
  if ("tool" in i && i.tool && toolInHand !== i.tool) {
    return uyari(step, "yanlis-alet", "Bu adım için doğru aleti seç.");
  }

  if (i.type === "inspect-and-choose") {
    if (input.kind !== "choice") return NOT_YET;
    const opt = i.options[input.index];
    if (!opt) return NOT_YET;
    return { ok: Boolean(opt.correct), mistake: !opt.correct, feedback: opt.explain };
  }

  if (i.type === "measure") {
    if (input.kind !== "value") return NOT_YET;
    const [lo, hi] = i.acceptRange;
    if (input.value >= lo && input.value <= hi) return { ok: true, mistake: false };
    // Kabul aralığı YAZILMAZ. Eskiden yazıyordu ve öğrenci kaydırıcıya
    // dokunur dokunmaz doğru cevabı okuyordu. Usta da kaç olması gerektiğini
    // söylemez; "yanlış ölçtün, tekrar ölç" der.
    return uyari(step, "olcum", `Okuduğun ${input.value} ${i.unit} kabul edilmiyor. İki okumayı ve aradaki farkı yeniden hesapla.`);
  }

  if (i.type === "rotate-to-torque") {
    if (input.kind !== "drag") return NOT_YET;
    const nm = Math.max(0, input.amount) * NM_PER_TURN;
    if (nm > i.targetTorqueNm + i.toleranceNm) {
      return uyari(step, "asiri-tork", "Hedefin üstüne çıktın. Fazla tork cıvatayı akma sınırının ötesine götürür.");
    }
    return { ok: nm >= i.targetTorqueNm - i.toleranceNm, mistake: false };
  }

  if (i.type === "rotate-to-angle") {
    if (input.kind !== "drag") return NOT_YET;
    const deg = input.amount * 360;
    const wanted = i.direction === "cw" ? 1 : -1;
    if (deg !== 0 && Math.sign(deg) !== wanted) {
      return uyari(step, "ters-yon", "Ters yöne çeviriyorsun. Açı torku sıkma yönünde uygulanır.");
    }
    const done = Math.abs(deg);
    if (done > i.degrees + i.toleranceDeg) {
      return uyari(step, "asiri-aci", `${Math.round(done)}° çevirdin, hedef ${i.degrees}°. Fazla açı cıvatayı kopma sınırına taşır.`);
    }
    return { ok: done >= i.degrees - i.toleranceDeg, mistake: false };
  }

  if (input.kind !== "drag") return NOT_YET;

  if (i.type === "rotate" && input.amount !== 0) {
    const wanted = i.direction === "cw" ? 1 : -1;
    if (Math.sign(input.amount) !== wanted) {
      return uyari(
        step,
        "ters-yon",
        i.direction === "ccw"
          ? "Ters yöne çeviriyorsun. Sökmek için saat yönünün tersi."
          : "Ters yöne çeviriyorsun. Sıkmak için saat yönü.",
      );
    }
  }

  const need = dragTarget(i);
  if (need === null) return NOT_YET;
  return { ok: Math.abs(input.amount) >= need, mistake: false };
}

const allClean = (log: RunEntry[], type: Interaction["type"]) => {
  const runs = log.filter((e) => e.type === type);
  return runs.length > 0 && runs.every((e) => e.mistakes === 0);
};

// passRequires adları yapısal olarak karşılanır. Tanımsız bir ad sessizce
// geçmez, karşılanmamış sayılır.
const PASS_RULES: Record<string, (log: RunEntry[], proc: Procedure) => boolean> = {
  tumAdimlarTamam: (log, proc) => log.length === proc.steps.length,
  teshisDogru: (log) => allClean(log, "inspect-and-choose"),
  olcumDogru: (log) => allClean(log, "measure"),
  torkToleransIcinde: (log) => allClean(log, "rotate-to-torque"),
  aciToleransIcinde: (log) => allClean(log, "rotate-to-angle"),
};

export function grade(proc: Procedure, log: RunEntry[], answers: (string | undefined)[]) {
  const flags: Record<string, boolean> = {};
  for (const f of proc.assessment.passRequires) flags[f] = PASS_RULES[f]?.(log, proc) ?? false;

  const correct = proc.assessment.questions.filter((q, n) => answers[n] === q.a).length;
  const earned = correct + Object.values(flags).filter(Boolean).length;
  const total = proc.assessment.questions.length + proc.assessment.passRequires.length;

  return {
    flags,
    correct,
    questionCount: proc.assessment.questions.length,
    score: Math.round((earned / total) * 100),
    passed: earned === total,
  };
}

/**
 * Siklari karistirir. Tohum ayni oldugu surece sira da aynidir: ogrenci
 * ekrani yenileyince siralar oynamaz, ama dogru sik her zaman basta olmaz.
 * Bu gerekliydi cunku prosedur dosyalarinda dogru sik daima ilk yazilmis.
 */
export function karistir<T>(liste: T[], tohum: string): T[] {
  let h = tohumdan(tohum);
  const kopya = [...liste];
  for (let i = kopya.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    const j = Math.abs(h) % (i + 1);
    [kopya[i], kopya[j]] = [kopya[j], kopya[i]];
  }
  return kopya;
}
