"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  dragTarget,
  evaluate,
  grade,
  karistir,
  NM_PER_TURN,
  olcumAlani,
  olcumYuvarla,
  type Choice,
  type Input,
  type Interaction,
  type Procedure,
  type RunEntry,
  type Step,
} from "@/lib/interactions";
import Scene from "./Scene";
import { bulutaYaz, bulutuGetir, yerelYaz } from "@/lib/ilerleme";

const ZERO: Input = { kind: "drag", amount: 0 };

/**
 * Ders artık bir iş emridir: atölyeye bir araç girer. Üç alan da isteğe
 * bağlıdır — taşımayan 163 ders eskisi gibi çalışır, fazlar sessizce atlanır.
 */
type IsEmri = { vehicle?: string; complaint: string; history?: string; ustaNotu?: string };
/** `soran`: tezgâh egzersizinde soruyu soran müşteri değil ustadır. */
type MusteriRaporu = { question: string; options: Choice[]; soran?: string };
type Ders = Procedure & {
  job?: IsEmri;
  /** Adımlar ikinci kez, ipuçsuz ve süre tutularak tekrarlanır. */
  ustaTekrari?: boolean;
  customerReport?: MusteriRaporu;
};

/** Parmakla çevirme. Tur sayısı işaretlidir: + saat yönü, - ters. */
function Rotary({ turns, onTurn }: { turns: number; onTurn: (t: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef<number | null>(null);

  const angleAt = (x: number, y: number) => {
    const r = ref.current!.getBoundingClientRect();
    return Math.atan2(y - r.top - r.height / 2, x - r.left - r.width / 2);
  };

  return (
    <div
      ref={ref}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        last.current = angleAt(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (last.current === null) return;
        const a = angleAt(e.clientX, e.clientY);
        let d = a - last.current;
        if (d > Math.PI) d -= 2 * Math.PI;
        if (d < -Math.PI) d += 2 * Math.PI;
        last.current = a;
        onTurn(turns + d / (2 * Math.PI));
      }}
      onPointerUp={() => (last.current = null)}
      onPointerCancel={() => (last.current = null)}
      className="relative mx-auto h-36 w-36 cursor-grab touch-none rounded-full border-4 border-zinc-600 bg-zinc-800 active:cursor-grabbing"
      style={{ transform: `rotate(${turns * 360}deg)` }}
    >
      <div className="absolute left-1/2 top-1.5 h-6 w-1.5 -translate-x-1/2 rounded-full bg-amber-400" />
    </div>
  );
}

/** Doğrusal çekme. Parmak yukarı gittikçe parça yerinden çıkar. */
function Linear({ value, need, onDrag }: { value: number; need: number; onDrag: (v: number) => void }) {
  const start = useRef<{ y: number; v: number } | null>(null);
  const oran = Math.min(1, value / need);

  return (
    <div
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        start.current = { y: e.clientY, v: value };
      }}
      onPointerMove={(e) => {
        if (!start.current) return;
        // 160 px'lik çekiş adımın gerektirdiği mesafeyi tamamlar.
        const d = ((start.current.y - e.clientY) / 160) * need;
        onDrag(Math.max(0, Math.min(need * 1.15, start.current.v + d)));
      }}
      onPointerUp={() => (start.current = null)}
      onPointerCancel={() => (start.current = null)}
      className="relative mx-auto h-36 w-24 cursor-grab touch-none rounded-lg border-2 border-zinc-700 bg-zinc-800 active:cursor-grabbing"
    >
      <div
        className="absolute inset-x-2 h-8 rounded bg-amber-400/90 transition-none"
        style={{ bottom: `calc(${oran * 72}% + 0.5rem)` }}
      />
      <span className="pointer-events-none absolute inset-x-0 bottom-1 text-center text-[11px] text-zinc-500">
        yukarı çek
      </span>
    </div>
  );
}

/**
 * Ölçüm. Kaydırıcı yalnız okumayı kurar; adıma geçen şey "Ölçtüm" düğmesidir.
 * Onaysız değerlendirme yapılmıyor, çünkü kaydırıcı her değerin üstünden
 * geçiyor: doğru değerin üstünden geçmek adımı kendiliğinden bitiriyor,
 * yanlış değerlerin üstünden geçmek de hata sayılıyordu. Usta da "kaç
 * okudun?" diye sorar, elini kadranda gezdirmez.
 */
function Olcum({
  adim,
  input,
  setInput,
  tohum,
}: {
  adim: Extract<Interaction, { type: "measure" }>;
  input: Input;
  setInput: (i: Input) => void;
  tohum: string;
}) {
  const alan = useMemo(() => olcumAlani(adim.acceptRange, tohum), [adim.acceptRange, tohum]);
  const [okuma, setOkuma] = useState(alan.baslangic);
  const girildi = input.kind === "value";

  return (
    <div>
      <p className="mb-2 text-center font-mono text-2xl text-zinc-100">
        {okuma.toFixed(alan.basamak)} {adim.unit}
      </p>
      <input
        type="range"
        min={alan.min}
        max={alan.max}
        step={alan.adim}
        value={okuma}
        onChange={(e) => {
          setOkuma(olcumYuvarla(Number(e.target.value), alan));
          // Kaydırıcı oynayınca önceki okuma düşer: kırmızı kutu asılı kalmaz.
          if (girildi) setInput(ZERO);
        }}
        className="w-full accent-amber-400"
      />
      <div className="mt-1 flex justify-between font-mono text-[11px] text-zinc-600">
        <span>{alan.min.toFixed(alan.basamak)}</span>
        <span>{alan.max.toFixed(alan.basamak)}</span>
      </div>
      <button
        onClick={() => setInput({ kind: "value", value: okuma })}
        disabled={girildi}
        className="mt-3 w-full rounded border border-zinc-600 py-2 text-sm text-zinc-200 disabled:border-zinc-800 disabled:text-zinc-600"
      >
        {girildi ? "Ölçüm girildi" : "Ölçtüm"}
      </button>
    </div>
  );
}

function Control({
  step,
  input,
  setInput,
  tohum,
}: {
  step: Step;
  input: Input;
  setInput: (i: Input) => void;
  tohum: string;
}) {
  const i = step.interaction;
  const turns = input.kind === "drag" ? input.amount : 0;

  if (i.type === "inspect-and-choose") {
    return (
      <div className="space-y-2">
        <p className="text-sm text-zinc-300">{i.question}</p>
        {karistir(
          i.options.map((o, n) => ({ o, n })),
          tohum,
        ).map(({ o, n }) => (
          <button
            key={o.verdict}
            onClick={() => setInput({ kind: "choice", index: n })}
            className={`block w-full rounded border px-3 py-2 text-left text-sm ${
              input.kind === "choice" && input.index === n
                ? "border-amber-400 bg-zinc-800 text-zinc-100"
                : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    );
  }

  if (i.type === "measure") return <Olcum key={tohum} adim={i} input={input} setInput={setInput} tohum={tohum} />;

  if (i.type === "rotate-to-torque") {
    return (
      <div>
        <p className="mb-2 text-center font-mono text-2xl text-zinc-100">
          {Math.max(0, turns * NM_PER_TURN).toFixed(0)} / {i.targetTorqueNm} Nm
        </p>
        <Rotary turns={turns} onTurn={(t) => setInput({ kind: "drag", amount: t })} />
      </div>
    );
  }

  if (i.type === "rotate-to-angle") {
    const deg = Math.abs(turns) * 360;
    const over = deg > i.degrees + i.toleranceDeg;
    return (
      <div>
        <p className={`mb-2 text-center font-mono text-2xl ${over ? "text-red-300" : "text-zinc-100"}`}>
          {deg.toFixed(0)}° / {i.degrees}°
        </p>
        <Rotary turns={turns} onTurn={(t) => setInput({ kind: "drag", amount: t })} />
      </div>
    );
  }

  if (i.type === "rotate" || i.type === "unscrew") {
    const need = dragTarget(i)!;
    return (
      <div>
        <p className="mb-2 text-center font-mono text-2xl text-zinc-100">
          {Math.abs(turns).toFixed(1)} / {need} tur
        </p>
        <Rotary turns={turns} onTurn={(t) => setInput({ kind: "drag", amount: t })} />
      </div>
    );
  }

  // pull / press-and-pull — parmakla çekilir, parça sahnede birlikte hareket eder.
  const need = dragTarget(i)!;
  return (
    <div>
      <p className="mb-2 text-center text-sm text-zinc-300">
        {i.type === "press-and-pull" ? "Tırnağa bas, sonra yukarı çek" : "Yukarı çek"}
        <span className="ml-2 font-mono text-zinc-500">
          {Math.round((Math.min(need, turns) / need) * 100)}%
        </span>
      </p>
      <Linear value={turns} need={need} onDrag={(v) => setInput({ kind: "drag", amount: v })} />
    </div>
  );
}

/** Rehber. Cevap sunucudan gelir ve yalnız prosedür verisine dayanır. */
function Guide({ procedureId, stepId }: { procedureId: string; stepId: number }) {
  const [q, setQ] = useState("");
  const [answer, setAnswer] = useState<string>();
  const [busy, setBusy] = useState(false);

  const ask = async () => {
    if (!q.trim()) return;
    setBusy(true);
    setAnswer(undefined);
    try {
      const r = await fetch("/api/rehber", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, stepId, procedureId }),
      });
      const data = await r.json();
      setAnswer(data.answer ?? data.error);
    } catch (e) {
      setAnswer(`İstek başarısız: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="border-t border-zinc-800 pt-3">
      <div className="flex gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && ask()}
          placeholder="Ustaya sor…"
          className="min-w-0 flex-1 rounded border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-sm text-zinc-100 placeholder:text-zinc-600"
        />
        <button
          onClick={ask}
          disabled={busy}
          className="rounded bg-zinc-700 px-3 text-sm text-zinc-100 disabled:text-zinc-500"
        >
          {busy ? "…" : "Sor"}
        </button>
      </div>
      {answer && <p className="mt-2 whitespace-pre-wrap text-sm text-zinc-300">{answer}</p>}
    </div>
  );
}

type Phase = "isEmri" | "ders" | "safety" | "steps" | "musteri" | "quiz" | "done";

export default function ProcedureRunner({ src, onFinish }: { src: string; onFinish: () => void }) {
  const [proc, setProc] = useState<Ders | null>(null);
  const [phase, setPhase] = useState<Phase>("ders");
  // Adımlar iki tur koşulabilir: 1 usta yanında (ipuçlu), 2 tek başına.
  const [tur, setTur] = useState(1);
  const [musteri, setMusteri] = useState<number>();
  const [basladi, setBasladi] = useState<number>();
  const [sure, setSure] = useState<number>();
  const [checked, setChecked] = useState<number[]>([]);
  const [ders, setDers] = useState(0);
  const [video, setVideo] = useState(true);
  const [index, setIndex] = useState(0);
  const [tool, setTool] = useState<string>();
  const [input, setInput] = useState<Input>(ZERO);
  const [dirty, setDirty] = useState(false);
  const [log, setLog] = useState<RunEntry[]>([]);
  const [answers, setAnswers] = useState<(string | undefined)[]>([]);
  const [done, setDone] = useState<Record<string, { score: number; at: string }>>({});

  useEffect(() => {
    fetch(src)
      .then((r) => r.json())
      .then((ders: Ders) => {
        setProc(ders);
        if (ders.job) setPhase("isEmri");
      });
    // Yerel kayıt hemen gelir; bulut varsa üstüne senkron olur.
    bulutuGetir().then(setDone);
  }, [src]);

  if (!proc) return <p className="p-4 text-sm text-zinc-500">Yükleniyor…</p>;

  const apply = (i: Input) => {
    setInput(i);
    if (phase !== "steps") return;
    if (evaluate(proc.steps[index], i, tool).mistake) setDirty(true);
  };

  // Anlatım: soru sormadan önce dersi gösterir. Malzeme yeni değil — doğru şıkkın
  // açıklaması ve teachingNote zaten yazılıydı, ama yalnız doğru cevaptan SONRA
  // görünüyordu. Bilmeyen biri o yüzden kilitleniyordu; sıra burada düzeltiliyor.
  // Araç geldi. Ders başlığıyla değil, müşterinin cümlesiyle açılır.
  if (phase === "isEmri" && proc.job) {
    const is = proc.job;
    return (
      <div className="flex min-h-dvh flex-col md:h-dvh md:flex-row">
        <div className="h-[45dvh] shrink-0 md:h-full md:flex-1">
          <Scene bench={proc.vehicleClass === "atolye-egzersizi"} interaction={proc.steps[0]?.interaction} amount={0} />
        </div>

        <div className="min-h-0 space-y-4 overflow-y-auto p-4 md:w-96 md:shrink-0">
          <button onClick={onFinish} className="text-xs text-zinc-500 hover:text-zinc-300">
            ← aşamalar
          </button>

          <p className="text-xs uppercase tracking-widest text-amber-500/80">İş emri</p>
          <h2 className="text-base font-medium text-zinc-100">{proc.title}</h2>

          {is.vehicle && <p className="text-sm text-zinc-400">{is.vehicle}</p>}

          <blockquote className="border-l-2 border-amber-500/60 pl-3 text-[15px] leading-relaxed text-zinc-100">
            “{is.complaint}”
          </blockquote>

          {is.history && (
            <p className="text-sm leading-relaxed text-zinc-400">
              <span className="text-zinc-500">Geçmiş: </span>
              {is.history}
            </p>
          )}
          {is.ustaNotu && (
            <p className="rounded border border-zinc-800 bg-zinc-900/60 p-3 text-sm leading-relaxed text-zinc-300">
              <span className="text-zinc-500">Usta: </span>
              {is.ustaNotu}
            </p>
          )}

          <p className="text-xs text-zinc-500">
            Usta bu işi {proc.estimatedMinutes} dakikada bitiriyor.
          </p>

          <button
            onClick={() => setPhase("ders")}
            className="w-full rounded bg-amber-500 py-2 text-sm font-medium text-zinc-900"
          >
            İşi al
          </button>
        </div>
      </div>
    );
  }

  if (phase === "ders") {
    const step = proc.steps[ders];
    const i = step.interaction;
    const dogru = i.type === "inspect-and-choose" ? i.options.find((o) => o.correct) : undefined;
    const son = ders + 1 >= proc.steps.length;

    return (
      <div className="flex min-h-dvh flex-col md:h-dvh md:flex-row">
        <div className="h-[45dvh] shrink-0 md:h-full md:flex-1">
          <Scene bench={proc.vehicleClass === "atolye-egzersizi"} interaction={i} amount={0} />
        </div>

        <div className="min-h-0 space-y-4 overflow-y-auto p-4 md:w-96 md:shrink-0">
          <button onClick={onFinish} className="text-xs text-zinc-500 hover:text-zinc-300">
            ← aşamalar
          </button>

          {ders === 0 && (
            <div className="space-y-2">
              <h2 className="text-base font-medium text-zinc-100">{proc.title}</h2>
              {/* Video Remotion ile dersin kendi JSON'undan derleniyor; henüz her ders
                  için render alınmadı, dosya yoksa oynatıcı sessizce gizlenir. */}
              {video && (
                <video
                  src={`${process.env.NEXT_PUBLIC_VIDEO_BASE ?? ""}/videos/${proc.id.replace(/\./g, "-")}.mp4`}
                  controls
                  onError={() => setVideo(false)}
                  className="w-full rounded border border-zinc-800"
                />
              )}
              {proc.learningGoals && proc.learningGoals.length > 0 && (
                <>
                  <p className="text-xs uppercase tracking-widest text-zinc-500">Bu ders ne öğretiyor</p>
                  <ul className="list-disc space-y-1 pl-4 text-sm text-zinc-300">
                    {proc.learningGoals.map((g) => (
                      <li key={g}>{g}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}

          <div className="space-y-2 border-t border-zinc-800 pt-3">
            <p className="text-xs uppercase tracking-widest text-amber-500/80">
              Anlatım {ders + 1} / {proc.steps.length}
            </p>
            <p className="text-sm text-zinc-100">{step.instruction}</p>

            {dogru && (
              <div className="rounded border border-emerald-800 bg-emerald-950/40 p-3">
                <p className="text-sm text-emerald-200">{dogru.label}</p>
                <p className="mt-2 text-sm leading-relaxed text-zinc-300">{dogru.explain}</p>
              </div>
            )}

            {!dogru && step.hint && <p className="text-sm text-zinc-400">{step.hint}</p>}
            {step.teachingNote && <p className="text-xs italic leading-relaxed text-zinc-500">{step.teachingNote}</p>}
          </div>

          <div className="flex gap-2">
            {ders > 0 && (
              <button
                onClick={() => setDers(ders - 1)}
                className="rounded border border-zinc-700 px-3 py-2 text-sm text-zinc-300"
              >
                Geri
              </button>
            )}
            <button
              onClick={() => (son ? setPhase("safety") : setDers(ders + 1))}
              className="flex-1 rounded bg-amber-500 py-2 text-sm font-medium text-zinc-900"
            >
              {son ? "Anlatım bitti — uygulamaya geç" : "Devam"}
            </button>
          </div>

          <button
            onClick={() => setPhase("safety")}
            className="w-full text-xs text-zinc-500 hover:text-zinc-300"
          >
            Anlatımı atla, doğrudan uygula
          </button>

          <Guide procedureId={proc.id} stepId={step.id} />
        </div>
      </div>
    );
  }

  if (phase === "safety") {
    const blocking = proc.safety.filter((s) => s.blocksStart);
    return (
      <div className="space-y-3 p-4">
        <button onClick={onFinish} className="text-xs text-zinc-500 hover:text-zinc-300">
          ← aşamalar
        </button>
        <h2 className="text-sm font-medium text-zinc-100">{proc.title} — güvenlik</h2>
        {done[proc.id] && (
          <p className="text-xs text-zinc-500">
            Önceki deneme: {done[proc.id].score} puan (
            {new Date(done[proc.id].at).toLocaleDateString("tr-TR")})
          </p>
        )}
        {blocking.map((s, n) => (
          <label key={s.rule} className="flex gap-3 text-sm text-zinc-300">
            <input
              type="checkbox"
              checked={checked.includes(n)}
              onChange={() => setChecked((c) => (c.includes(n) ? c.filter((x) => x !== n) : [...c, n]))}
              className="mt-1 accent-amber-400"
            />
            <span>
              {s.rule}
              <span className="block text-xs text-zinc-500">{s.why}</span>
            </span>
          </label>
        ))}
        <button
          disabled={checked.length < blocking.length}
          onClick={() => {
            setBasladi(Date.now());
            setPhase("steps");
          }}
          className="w-full rounded bg-amber-500 py-2 text-sm font-medium text-zinc-900 disabled:bg-zinc-700 disabled:text-zinc-500"
        >
          Başla
        </button>
      </div>
    );
  }

  // Müşteriye anlatma. Ustanın "söyle bakalım, ne bulduk" dediği an; not
  // verilmez, düzeltilir. Öğrenilen şeyi kendi cümlesiyle kurmak, öğrenmenin
  // kendisidir — bilişsel çıraklıkta buna articulation deniyor.
  if (phase === "musteri" && proc.customerReport) {
    const rapor = proc.customerReport;
    const secilen = musteri === undefined ? undefined : rapor.options[musteri];
    return (
      <div className="mx-auto max-w-2xl space-y-4 p-4">
        <p className="text-xs uppercase tracking-widest text-amber-500/80">{rapor.soran ?? "Müşteri bekliyor"}</p>
        <p className="text-sm text-zinc-300">{rapor.question}</p>

        {karistir(
          rapor.options.map((o, n) => ({ o, n })),
          `${proc.id}:musteri`,
        ).map(({ o, n }) => (
          <button
            key={o.verdict}
            onClick={() => setMusteri(n)}
            disabled={secilen !== undefined}
            className={`block w-full rounded border px-3 py-2 text-left text-sm ${
              musteri === n
                ? "border-amber-400 bg-zinc-800 text-zinc-100"
                : "border-zinc-700 text-zinc-300 hover:border-zinc-500 disabled:hover:border-zinc-700"
            }`}
          >
            {o.label}
          </button>
        ))}

        {secilen && (
          <div
            className={`rounded border p-3 text-sm leading-relaxed ${
              secilen.correct ? "border-emerald-800 bg-emerald-950/40 text-emerald-200" : "border-red-800 bg-red-950/40 text-red-200"
            }`}
          >
            {secilen.explain}
          </div>
        )}

        {secilen && (
          <button
            onClick={() => setPhase("quiz")}
            className="w-full rounded bg-amber-500 py-2 text-sm font-medium text-zinc-900"
          >
            Bitiş testine geç
          </button>
        )}
      </div>
    );
  }

  if (phase === "quiz") {
    const allAnswered = answers.filter(Boolean).length === proc.assessment.questions.length;
    return (
      <div className="space-y-4 p-4">
        <h2 className="text-sm font-medium text-zinc-100">Bitiş testi</h2>
        {proc.assessment.questions.map((question, n) => (
          <div key={question.q} className="space-y-2">
            <p className="text-sm text-zinc-300">{question.q}</p>
            {karistir(question.options, `${proc.id}:soru${n}`).map((o) => (
              <button
                key={o.verdict}
                onClick={() => setAnswers((a) => Object.assign([...a], { [n]: o.verdict }))}
                className={`block w-full rounded border px-3 py-2 text-left text-sm ${
                  answers[n] === o.verdict
                    ? "border-amber-400 bg-zinc-800 text-zinc-100"
                    : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        ))}
        <button
          disabled={!allAnswered}
          onClick={() => {
            const r = grade(proc, log, answers);
            // En iyi puan kalır. Bulut tarafı zaten böyle birleştiriyordu; yerelde
            // son deneme üstüne yazıyordu, yani geçilmiş bir dersi tekrar deneyip
            // düşük almak aşama kilidini geri kapatıyordu.
            const onceki = done[proc.id];
            const merged = {
              ...done,
              [proc.id]:
                onceki && onceki.score >= r.score ? onceki : { score: r.score, at: new Date().toISOString() },
            };
            yerelYaz(merged);
            setDone(merged);
            void bulutaYaz(proc.id, r.score, r.passed);
            setPhase("done");
          }}
          className="w-full rounded bg-amber-500 py-2 text-sm font-medium text-zinc-900 disabled:bg-zinc-700 disabled:text-zinc-500"
        >
          Bitir
        </button>
      </div>
    );
  }

  if (phase === "done") {
    const r = grade(proc, log, answers);
    return (
      <div className="space-y-4 p-4">
        <p className="text-3xl font-medium text-zinc-100">{r.score} puan</p>
        <p className="text-sm text-zinc-400">
          {r.passed ? "Geçtin. Bu işi ustalıkla bitirdin." : "Geçemedin. Aşağıdaki maddeleri tekrar et."}
        </p>

        {/* Süre ceza değil ayna: ustanınkiyle yan yana durur, puana girmez. */}
        {sure !== undefined && (
          <p className="text-sm text-zinc-500">
            Tek başına süren: {Math.max(1, Math.round(sure / 60000))} dk · usta {proc.estimatedMinutes} dk
          </p>
        )}

        <ul className="space-y-1 text-sm">
          {Object.entries(r.flags).map(([flag, ok]) => (
            <li key={flag} className={ok ? "text-emerald-300" : "text-red-300"}>
              {ok ? "✓" : "✗"} {flag}
            </li>
          ))}
          <li className={r.correct === r.questionCount ? "text-emerald-300" : "text-red-300"}>
            {r.correct === r.questionCount ? "✓" : "✗"} test {r.correct}/{r.questionCount}
          </li>
        </ul>

        {proc.assessment.questions.map((question, n) => {
          if (answers[n] === question.a) return null;
          const chosen = question.options.find((o) => o.verdict === answers[n]);
          const right = question.options.find((o) => o.verdict === question.a);
          return (
            <div key={question.q} className="rounded border border-zinc-700 p-3 text-sm">
              <p className="text-zinc-300">{question.q}</p>
              {chosen && <p className="mt-1 text-red-300">{chosen.explain}</p>}
              {right && <p className="mt-1 text-emerald-300">{right.explain}</p>}
            </div>
          );
        })}

        <button onClick={onFinish} className="w-full rounded bg-amber-500 py-2 text-sm font-medium text-zinc-900">
          Aşamalara dön
        </button>
      </div>
    );
  }

  const step = proc.steps[index];
  const result = evaluate(step, input, tool);
  // İkinci tur: ipucu ve öğretim notu kapalı. Destek kalıcı olursa öğrenci ona
  // yaslanır; bilenler için ayrıntılı rehberlik yavaşlatıcıdır (uzmanlık
  // tersine dönmesi). Hata geri bildirimi kapanmaz — usta da yanlışı söyler.
  const ipucsuz = tur === 2;
  const next = () => {
    const son = index + 1 >= proc.steps.length;
    const kayit = { stepId: step.id, type: step.interaction.type, mistakes: dirty ? 1 : 0 };
    setDirty(false);
    setInput(ZERO);

    if (!son) {
      setLog((l) => [...l, kayit]);
      setIndex(index + 1);
      return;
    }
    // Usta yanında bitti; şimdi tek başına. Puanlanan koşu bu ikincisidir.
    if (proc.ustaTekrari && tur === 1) {
      setLog([]);
      setTur(2);
      setIndex(0);
      setBasladi(Date.now());
      return;
    }
    setLog((l) => [...l, kayit]);
    setSure(basladi ? Date.now() - basladi : undefined);
    setPhase(proc.customerReport ? "musteri" : "quiz");
  };

  return (
    <div className="flex min-h-dvh flex-col md:h-dvh md:flex-row">
      <div className="h-[45dvh] shrink-0 md:h-full md:flex-1">
        <Scene
          bench={proc.vehicleClass === "atolye-egzersizi"}
          interaction={step.interaction}
          amount={input.kind === "drag" ? input.amount : 0}
        />
      </div>

      <div className="min-h-0 space-y-4 overflow-y-auto p-4 md:w-96 md:shrink-0">
      {ipucsuz && (
        <p className="rounded border border-amber-500/40 bg-amber-500/5 px-3 py-2 text-xs text-amber-300/90">
          Tek başına. Usta bakıyor, ipucu yok — puanlanan koşu bu.
        </p>
      )}

      <div>
        <p className="text-xs uppercase tracking-widest text-zinc-500">
          Adım {step.id} / {proc.steps.length}
        </p>
        <p className="text-sm text-zinc-100">{step.instruction}</p>
        {!ipucsuz && step.hint && <p className="mt-1 text-xs text-zinc-500">{step.hint}</p>}
      </div>

      <div className="flex flex-wrap gap-2">
        {proc.tools.map((t) => (
          <button
            key={t.id}
            onClick={() => setTool(tool === t.id ? undefined : t.id)}
            className={`rounded border px-2 py-1 text-xs ${
              tool === t.id ? "border-amber-400 text-amber-300" : "border-zinc-700 text-zinc-400"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tohuma tur ekleniyor: ikinci turda şıklar aynı sırayla gelmesin,
          çırak yeri değil cevabı hatırlasın. */}
      <Control step={step} input={input} setInput={apply} tohum={`${proc.id}:${step.id}:${tur}`} />

      {result.dur && result.feedback && (
        <div className="rounded border border-amber-600/70 bg-amber-950/40 p-3 text-sm leading-relaxed text-amber-100">
          <span className="font-medium text-amber-300">Usta durdurdu. </span>
          {result.feedback}
          {input.kind === "drag" && input.amount !== 0 && (
            <button onClick={() => setInput(ZERO)} className="mt-2 block text-xs underline">
              Geri al
            </button>
          )}
        </div>
      )}

      {result.mistake && !result.dur && result.feedback && (
        <div className="rounded border border-red-800 bg-red-950/50 p-3 text-sm text-red-200">
          {result.feedback}
          <button onClick={() => setInput(ZERO)} className="mt-2 block text-xs underline">
            Baştan al
          </button>
        </div>
      )}

      {result.ok && (
        <div className="space-y-2">
          {result.feedback && (
            <p className="rounded border border-emerald-800 bg-emerald-950/50 p-3 text-sm text-emerald-200">
              {result.feedback}
            </p>
          )}
          {!ipucsuz && step.teachingNote && <p className="text-xs italic text-zinc-500">{step.teachingNote}</p>}
          <button onClick={next} className="w-full rounded bg-amber-500 py-2 text-sm font-medium text-zinc-900">
            {index + 1 < proc.steps.length
              ? "Sonraki adım"
              : proc.ustaTekrari && tur === 1
                ? "Şimdi tek başına yap"
                : proc.customerReport
                  ? proc.customerReport.soran
                    ? "Hesabını ver"
                    : "Müşteriye anlat"
                  : "Bitiş testine geç"}
          </button>
        </div>
      )}

        <Guide procedureId={proc.id} stepId={step.id} />
      </div>
    </div>
  );
}
