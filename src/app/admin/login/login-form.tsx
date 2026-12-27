"use client";

import { useActionState } from "react";
import { RollText } from "@/components/site/motion";
import { login } from "./actions";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="space-y-8">
      <label className="a-label">Email<input className="a-input a-big !text-[28px] !normal-case" name="email" type="email" autoComplete="username" required autoFocus /></label>
      <label className="a-label">Password<input className="a-input a-big !text-[28px] !normal-case" name="password" type="password" autoComplete="current-password" required /></label>
      {error && <p role="alert" className="a-error">{error}</p>}
      <button className="a-btn a-solid roll w-full !min-h-14" disabled={pending}><RollText text={pending ? "Checking" : "Log in"} /></button>
    </form>
  );
}
