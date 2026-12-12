"use client";
import { startTransition, useActionState } from "react";
import type { FormState } from "@/app/admin/actions";

/** onSubmit orqali yuboriladi: <form action> muvaffaqiyatdan keyin maydonlarni eski qiymatga qaytarib qoʻyadi. */
export function ActionForm({ action, submit, className, children }: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  submit: string;
  className?: string;
  children: React.ReactNode;
}) {
  const [state, run, pending] = useActionState(action, {});
  return (
    <form
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => run(data));
      }}
    >
      {children}
      <div className="row submit">
        <button disabled={pending}>{submit}</button>
        <span role="status" className={state.error ? "error" : "ok"}>{pending ? "" : (state.error ?? state.ok)}</span>
      </div>
    </form>
  );
}
