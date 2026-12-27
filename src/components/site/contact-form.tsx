"use client";

import { motion } from "motion/react";
import { startTransition, useActionState } from "react";
import { sendMessage } from "@/app/(site)/contact/actions";
import type { FormState } from "@/lib/validate";
import { RollButton } from "./motion";

export function ContactForm({ topics }: { topics: string[] }) {
  const [state, dispatch, pending] = useActionState<FormState, FormData>(async (prev, form) => {
    try {
      return await sendMessage(prev, form);
    } catch {
      return { ok: false, message: "Your message could not be sent. Check your connection and try again." };
    }
  }, null);
  if (state?.ok) return <motion.p role="status" initial={{ opacity: 0, filter: "blur(10px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} className="text-2xl font-medium tracking-[-0.03em]">{state.message}</motion.p>;

  const errors = state?.errors ?? {};
  const field = (name: string, label: string, control: (props: { id: string; name: string; className: string; "aria-invalid": boolean; "aria-describedby": string }) => React.ReactNode, wide = true) => (
    <div className={wide ? "min-[810px]:col-span-2" : ""}>
      <label htmlFor={`f-${name}`} className="label">{label}</label>
      {control({ id: `f-${name}`, name, "aria-invalid": Boolean(errors[name]), "aria-describedby": `e-${name}`, className: "copy block w-full rounded-none border-b border-neutral-400 bg-transparent py-2.5 outline-none transition-colors placeholder:text-neutral-500 focus:border-black aria-[invalid=true]:border-accent" })}
      <p id={`e-${name}`} role="alert" className="text-sm text-accent">{errors[name]}</p>
    </div>
  );
  return (
    <form noValidate className="grid gap-x-2.5 gap-y-6 min-[810px]:grid-cols-2" onSubmit={(e) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      startTransition(() => dispatch(data));
    }}>
      {field("name", "Name", (p) => <input {...p} autoComplete="name" placeholder="Your name" />)}
      {field("email", "Email", (p) => <input {...p} type="email" autoComplete="email" placeholder="you@example.com" />, false)}
      {field("phone", "Phone (optional)", (p) => <input {...p} type="tel" autoComplete="tel" placeholder="+977" />, false)}
      {field("topic", "Topic", (p) => <select {...p} defaultValue=""><option value="">Choose a topic</option>{topics.map((t) => <option key={t}>{t}</option>)}</select>)}
      {field("body", "Your message", (p) => <textarea {...p} rows={3} placeholder="Tell me about the project" />)}
      <div className="absolute -left-[9999px]" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="flex items-center gap-6 min-[810px]:col-span-2">
        <RollButton text={pending ? "Sending" : "Send"} type="submit" disabled={pending} className="py-2" />
        {state && !state.ok && <p role="alert" className="text-sm text-accent">{state.message}</p>}
      </div>
    </form>
  );
}
