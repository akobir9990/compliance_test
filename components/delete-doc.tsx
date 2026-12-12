"use client";
import { useState } from "react";
import { deleteDoc } from "@/app/admin/actions";

export function DeleteDoc({ id }: { id: string }) {
  const [asking, setAsking] = useState(false);
  if (!asking) return <button className="secondary" onClick={() => setAsking(true)}>Hujjatni oʻchirish</button>;
  return (
    <form action={deleteDoc}>
      <p role="alert">Hujjat, uning savollari va statistikasi butunlay oʻchadi. Vaqtincha yashirish uchun hujjatlar roʻyxatida &quot;Ochiq&quot; belgisini olib tashlang.</p>
      <input type="hidden" name="id" value={id} />
      <div className="row">
        <button className="danger">Butunlay oʻchirish</button>
        <button type="button" className="secondary" onClick={() => setAsking(false)}>Bekor qilish</button>
      </div>
    </form>
  );
}
