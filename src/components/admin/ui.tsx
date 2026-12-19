"use client";

import { startTransition, useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import type { ActionState } from "@/app/admin/actions";

type FormAction = (state: ActionState, fd: FormData) => Promise<ActionState>;

/**
 * Like useActionState, but submits via onSubmit so React does NOT clear the form
 * afterwards (React 19 resets forms that use the `action` prop). Typed values survive validation errors.
 */
export function useActionForm(fn: FormAction) {
  const [state, dispatch, pending] = useActionState(fn, undefined);
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  };
  return { state, onSubmit, pending };
}

export function SubmitButton({ children, className = "btn-primary", pending: pendingProp }: { children: React.ReactNode; className?: string; pending?: boolean }) {
  const status = useFormStatus();
  const pending = pendingProp ?? status.pending;
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function FormMessage({ state }: { state: ActionState }) {
  if (!state?.message) return null;
  return (
    <p role={state.ok ? "status" : "alert"} className={`rounded-xl px-4 py-3 text-sm ${state.ok ? "bg-success/10 text-success" : "bg-danger/5 text-danger"}`}>
      {state.message}
    </p>
  );
}

export function Err({ state, name }: { state: ActionState; name: string }) {
  const msg = state?.errors?.[name];
  return msg ? <p className="mt-1.5 text-sm text-danger">{msg}</p> : null;
}

export function ConfirmButton({ children, message, className }: { children: React.ReactNode; message: string; className?: string }) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
