"use client";

import { useSearchParams } from "next/navigation";
import { loginAction } from "../actions";
import { FormMessage, SubmitButton, useActionForm } from "@/components/admin/ui";

export function LoginForm() {
  const { state, onSubmit, pending } = useActionForm(loginAction);
  const next = useSearchParams().get("next") ?? "";
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <FormMessage state={state} />
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required className="field" />
      </div>
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="field" />
      </div>
      <SubmitButton className="btn-primary w-full" pending={pending}>Log in</SubmitButton>
    </form>
  );
}
