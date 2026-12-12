"use client";
import { useState } from "react";

export function LimitFields({ count, minutes }: { count: number; minutes: number | null }) {
  const [timed, setTimed] = useState(minutes !== null);
  return (
    <>
      <label className="field">
        Savollar soni
        <input type="number" name="count" min={1} max={200} required defaultValue={count} />
      </label>
      <label className="check">
        <input type="checkbox" name="timed" checked={timed} onChange={(e) => setTimed(e.target.checked)} />
        Vaqt cheklansin
      </label>
      <label className="field">
        Vaqt (daqiqa)
        <input type="number" name="minutes" min={1} max={600} required disabled={!timed} defaultValue={minutes ?? 30} />
      </label>
    </>
  );
}
