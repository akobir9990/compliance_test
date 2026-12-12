"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { GENERAL, type ReviewItem, type StartedTest, type TestQuestion } from "@/lib/types";

type Session = StartedTest & { answers: Record<string, number>; current: number; deadline: number | null };
type Props = { id: string; title: string; count: number; minutes: number | null };

async function post<T>(url: string, body: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Internet aloqasi yoʻq. Qayta urinib koʻring.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error ?? "Serverda xatolik. Qayta urinib koʻring.");
  return data;
}

export function TestRunner({ id, title, count, minutes }: Props) {
  const key = `test:${id}`;
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [review, setReview] = useState<ReviewItem[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Sahifa yangilansa, test davom etadi.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(key);
      if (saved) setSession(JSON.parse(saved));
    } catch {}
    setReady(true);
  }, [key]);

  useEffect(() => {
    if (!ready) return;
    try {
      if (session && !review) sessionStorage.setItem(key, JSON.stringify(session));
      else sessionStorage.removeItem(key);
    } catch {}
  }, [key, ready, session, review]);

  async function start() {
    setBusy(true);
    setError("");
    try {
      const test = await post<StartedTest>("/api/start", { id });
      setReview(null);
      setSession({
        ...test,
        answers: {},
        current: 0,
        deadline: test.minutes ? Date.now() + test.minutes * 60_000 : null,
      });
      window.scrollTo(0, 0);
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  }

  const attemptId = session?.attemptId;
  const finish = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      setReview((await post<{ review: ReviewItem[] }>("/api/finish", { attemptId })).review);
      window.scrollTo(0, 0);
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  }, [attemptId]);

  if (!ready) return <h1>{title}</h1>;
  if (session && review)
    return <Result title={title} general={id === GENERAL} session={session} review={review} onRestart={start} busy={busy} error={error} />;
  if (session)
    return <Running title={title} session={session} setSession={setSession} onFinish={finish} busy={busy} error={error} />;

  return (
    <>
      <Link href="/" className="back">Testlar roʻyxati</Link>
      <h1>{title}</h1>
      <dl className="facts">
        <div><dt>Savollar</dt><dd>{count} ta</dd></div>
        <div><dt>Vaqt</dt><dd>{minutes ? `${minutes} daqiqa` : "cheklanmagan"}</dd></div>
      </dl>
      <p className="muted">
        Toʻgʻri javoblar test yakunlangach koʻrsatiladi.
        {minutes ? " Vaqt tugasa, test oʻzi yakunlanadi." : ""}
      </p>
      {error && <p className="error" role="alert">{error}</p>}
      <button onClick={start} disabled={busy}>{busy ? "Yuklanmoqda..." : "Testni boshlash"}</button>
    </>
  );
}

function Timer({ deadline, onEnd }: { deadline: number; onEnd: () => void }) {
  const [left, setLeft] = useState(() => Math.max(0, deadline - Date.now()));
  const ended = useRef(false);
  useEffect(() => {
    const tick = () => {
      const rest = Math.max(0, deadline - Date.now());
      setLeft(rest);
      if (rest === 0 && !ended.current) {
        ended.current = true;
        onEnd();
      }
    };
    tick();
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [deadline, onEnd]);
  const seconds = Math.ceil(left / 1000);
  return (
    <span className={seconds <= 60 ? "timer low" : "timer"} role="timer" aria-label="Qolgan vaqt">
      {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
    </span>
  );
}

function Running({ title, session, setSession, onFinish, busy, error }: {
  title: string;
  session: Session;
  setSession: (s: Session) => void;
  onFinish: () => void;
  busy: boolean;
  error: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const { questions, answers, current, deadline } = session;
  const question = questions[current];
  const missing = questions.filter((q) => answers[q.id] === undefined).length;
  const expired = deadline !== null && Date.now() >= deadline;
  const go = (n: number) => {
    setConfirming(false);
    setSession({ ...session, current: n });
  };

  return (
    <>
      <div className="bar">
        <span className="bar-title">{title}</span>
        {deadline && <Timer deadline={deadline} onEnd={onFinish} />}
      </div>
      <fieldset className="question" disabled={busy || expired} key={question.id}>
        <legend>
          <span className="muted">{current + 1}-savol, jami {questions.length} ta</span>
          {question.document && <span className="muted question-doc">{question.document}</span>}
          <span className="question-text">{question.text}</span>
        </legend>
        {question.options.map((o) => (
          <label key={o.i} className="option">
            <input
              type="radio"
              name={question.id}
              checked={answers[question.id] === o.i}
              onChange={() => {
                setConfirming(false);
                setSession({ ...session, answers: { ...answers, [question.id]: o.i } });
              }}
            />
            <span>{o.text}</span>
          </label>
        ))}
      </fieldset>
      <div className="row">
        <button className="secondary" onClick={() => go(current - 1)} disabled={current === 0}>Oldingi</button>
        <button className="secondary" onClick={() => go(current + 1)} disabled={current === questions.length - 1}>Keyingi</button>
      </div>
      <nav className="numbers" aria-label="Savollar">
        {questions.map((q, n) => (
          <button
            key={q.id}
            className={answers[q.id] === undefined ? "number" : "number done"}
            aria-current={n === current ? "step" : undefined}
            aria-label={`${n + 1}-savol, ${answers[q.id] === undefined ? "javob berilmagan" : "javob berilgan"}`}
            onClick={() => go(n)}
          >
            {n + 1}
          </button>
        ))}
      </nav>
      {error && <p className="error" role="alert">{error}</p>}
      {confirming && <p role="alert">{missing} ta savolga javob berilmagan. Baribir yakunlaysizmi?</p>}
      <div className="row">
        <button disabled={busy} onClick={() => (missing && !confirming && !expired ? setConfirming(true) : onFinish())}>
          {busy ? "Tekshirilmoqda..." : confirming ? "Ha, yakunlash" : "Testni yakunlash"}
        </button>
        {confirming && <button className="secondary" onClick={() => setConfirming(false)}>Davom etish</button>}
      </div>
    </>
  );
}

function Answer({ question, item, chosen, general }: {
  question: TestQuestion;
  item: ReviewItem;
  chosen: number | undefined;
  general: boolean;
}) {
  return (
    <li className="answer">
      {general && <p className="muted">{item.document}</p>}
      <p className="question-text">{question.text}</p>
      <ul>
        {question.options.map((o) => {
          const right = o.i === item.correct;
          const wrong = o.i === chosen && !right;
          return (
            <li key={o.i} className={right ? "right" : wrong ? "wrong" : undefined}>
              {o.text}
              {right && <strong> (toʻgʻri javob)</strong>}
              {wrong && <strong> (sizning javobingiz)</strong>}
            </li>
          );
        })}
      </ul>
      {chosen === undefined && <p className="muted">Javob berilmagan.</p>}
      {item.explanation && <p className="muted">{item.explanation}</p>}
    </li>
  );
}

function Result({ title, general, session, review, onRestart, busy, error }: {
  title: string;
  general: boolean;
  session: Session;
  review: ReviewItem[];
  onRestart: () => void;
  busy: boolean;
  error: string;
}) {
  const byId = new Map(review.map((r) => [r.id, r]));
  const items = session.questions.flatMap((question) => {
    const item = byId.get(question.id);
    return item ? [{ question, item, chosen: session.answers[question.id], general }] : [];
  });
  const right = items.filter((x) => x.chosen === x.item.correct);
  const wrong = items.filter((x) => x.chosen !== x.item.correct);
  return (
    <>
      <p className="muted">{title}</p>
      <h1>{items.length} tadan {right.length} ta toʻgʻri</h1>
      <p className="score">{items.length ? Math.round((right.length / items.length) * 100) : 0}%</p>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="row">
        <button onClick={onRestart} disabled={busy}>Qayta ishlash</button>
        <Link className="button secondary" href="/">Testlar roʻyxati</Link>
      </div>
      {wrong.length > 0 && (
        <section>
          <h2>Xatolar va javobsiz savollar: {wrong.length} ta</h2>
          <ol className="answers">{wrong.map((x) => <Answer key={x.question.id} {...x} />)}</ol>
        </section>
      )}
      {right.length > 0 && (
        <details>
          <summary>Toʻgʻri javob berilganlar: {right.length} ta</summary>
          <ol className="answers">{right.map((x) => <Answer key={x.question.id} {...x} />)}</ol>
        </details>
      )}
    </>
  );
}
