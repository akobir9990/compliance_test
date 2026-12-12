"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { pickQuestions, shuffle } from "@/lib/pick";
import { GENERAL, type Limits, type Question } from "@/lib/types";

type Asked = Question & { options: string[] };
type Session = { questions: Asked[]; answers: Record<string, string>; current: number; deadline: number | null };
type Props = { id: string; title: string; details?: string | null; limits: Limits; questions: Question[] };

export function TestRunner({ id, title, details, limits, questions }: Props) {
  const key = `sessiya:${id}`;
  const { count, minutes } = limits;
  const general = id === GENERAL;
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [finished, setFinished] = useState(false);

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
      if (session && !finished) sessionStorage.setItem(key, JSON.stringify(session));
      else sessionStorage.removeItem(key);
    } catch {}
  }, [key, ready, session, finished]);

  function start() {
    setFinished(false);
    setSession({
      questions: pickQuestions(questions, count).map((q) => ({ ...q, options: shuffle([q.answer, ...q.wrong]) })),
      answers: {},
      current: 0,
      deadline: minutes ? Date.now() + minutes * 60_000 : null,
    });
    window.scrollTo(0, 0);
  }

  const finish = useCallback(() => {
    setFinished(true);
    window.scrollTo(0, 0);
  }, []);

  if (!ready) return <h1>{title}</h1>;
  if (session && finished) return <Result title={title} general={general} session={session} onRestart={start} />;
  if (session)
    return <Running title={title} general={general} session={session} setSession={setSession} onFinish={finish} />;

  return (
    <>
      <Link href="/" className="back">Testlar roʻyxati</Link>
      <h1>{title}</h1>
      {details && <p className="muted subtitle">{details}</p>}
      <dl className="facts">
        <div><dt>Savollar</dt><dd>{Math.min(count, questions.length)} ta</dd></div>
        {minutes && <div><dt>Vaqt</dt><dd>{minutes} daqiqa</dd></div>}
      </dl>
      <p className="muted">
        Toʻgʻri javoblar test yakunlangach koʻrsatiladi.
        {minutes ? " Vaqt tugasa, test oʻzi yakunlanadi." : ""}
      </p>
      <button onClick={start}>Testni boshlash</button>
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

function Running({ title, general, session, setSession, onFinish }: {
  title: string;
  general: boolean;
  session: Session;
  setSession: (s: Session) => void;
  onFinish: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const { questions, answers, current, deadline } = session;
  const question = questions[current];
  const missing = questions.filter((q) => answers[q.id] === undefined).length;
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
      <fieldset className="question" key={question.id}>
        <legend>
          <span className="muted">{current + 1}-savol, jami {questions.length} ta</span>
          {general && <span className="muted question-doc">{question.document}</span>}
          <span className="question-text">{question.text}</span>
        </legend>
        {question.options.map((o) => (
          <label key={o} className="option">
            <input
              type="radio"
              name={question.id}
              checked={answers[question.id] === o}
              onChange={() => {
                setConfirming(false);
                setSession({ ...session, answers: { ...answers, [question.id]: o } });
              }}
            />
            <span>{o}</span>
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
      {confirming && <p role="alert">{missing} ta savolga javob berilmagan. Baribir yakunlaysizmi?</p>}
      <div className="row">
        <button onClick={() => (missing && !confirming ? setConfirming(true) : onFinish())}>
          {confirming ? "Ha, yakunlash" : "Testni yakunlash"}
        </button>
        {confirming && <button className="secondary" onClick={() => setConfirming(false)}>Davom etish</button>}
      </div>
    </>
  );
}

function Answer({ number, question, chosen, general }: {
  number: number;
  question: Asked;
  chosen: string | undefined;
  general: boolean;
}) {
  const status = chosen === undefined ? "javob berilmagan" : chosen === question.answer ? "toʻgʻri" : "xato";
  return (
    <li className="answer">
      <p className="answer-head">
        {number}-savol: <span className={status === "toʻgʻri" ? "ok" : "error"}>{status}</span>
      </p>
      {general && <p className="muted">{question.document}</p>}
      <p className="question-text">{question.text}</p>
      <ul>
        {question.options.map((o) => {
          const right = o === question.answer;
          const wrong = o === chosen && !right;
          return (
            <li key={o} className={right ? "right" : wrong ? "wrong" : undefined}>
              {o}
              {right && <strong> (toʻgʻri javob)</strong>}
              {wrong && <strong> (sizning javobingiz)</strong>}
            </li>
          );
        })}
      </ul>
      {question.note && <p className="muted">{question.note}</p>}
    </li>
  );
}

function Result({ title, general, session, onRestart }: {
  title: string;
  general: boolean;
  session: Session;
  onRestart: () => void;
}) {
  const { questions, answers } = session;
  const right = questions.filter((q) => answers[q.id] === q.answer).length;
  return (
    <>
      <p className="muted">{title}</p>
      <h1>{questions.length} tadan {right} ta toʻgʻri</h1>
      <p className="score">{Math.round((right / questions.length) * 100)}%</p>
      <div className="row">
        <button onClick={onRestart}>Qayta ishlash</button>
        <Link className="button secondary" href="/">Testlar roʻyxati</Link>
      </div>
      <ol className="answers">
        {questions.map((q, n) => (
          <Answer key={q.id} number={n + 1} question={q} chosen={answers[q.id]} general={general} />
        ))}
      </ol>
    </>
  );
}
