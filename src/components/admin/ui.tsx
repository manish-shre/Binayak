"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { createContext, startTransition, useActionState, useCallback, useContext, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { logoutAction } from "@/app/admin/(panel)/actions";
import { Clock } from "@/components/site/chrome";
import { EASE, Lines, RollText } from "@/components/site/motion";
import { sections, type SectionKey } from "@/lib/sections";
import type { FormState } from "@/lib/validate";

const Ui = createContext<{ toast: (state: FormState) => void; ask: (question: string, yes?: string) => Promise<boolean> }>({ toast: () => {}, ask: async () => false });
export const useToast = () => useContext(Ui).toast;
export const useAsk = () => useContext(Ui).ask;

/** Saved and failed messages, and the "are you sure" window. */
export function AdminUi({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<FormState>(null);
  const [question, setQuestion] = useState({ text: "", yes: "Delete" });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const dialog = useRef<HTMLDialogElement>(null);
  const answer = useRef<(yes: boolean) => void>(() => {});

  const show = useCallback((state: FormState) => {
    clearTimeout(timer.current);
    setToast(state);
    timer.current = setTimeout(() => setToast(null), state?.ok ? 4000 : 8000);
  }, []);
  const ask = useCallback((text: string, yes = "Delete") => {
    setQuestion({ text, yes });
    dialog.current?.showModal();
    return new Promise<boolean>((resolve) => (answer.current = resolve));
  }, []);
  const value = useMemo(() => ({ toast: show, ask }), [show, ask]);
  const reply = (yes: boolean) => {
    answer.current(yes);
    dialog.current?.close();
  };

  return (
    <MotionConfig reducedMotion="user">
      <Ui value={value}>
        {children}
        <dialog ref={dialog} aria-labelledby="ask" onClose={() => answer.current(false)} onClick={(e) => e.target === dialog.current && reply(false)} className="a-dialog mx-0 mb-auto mt-0 w-screen max-w-none bg-black text-white">
          <div className="wrap grid gap-12 pb-2.5 pt-20 min-[810px]:grid-cols-2">
            <p id="ask" className="text-[clamp(26px,3vw,48px)] font-medium leading-[1.05] tracking-[-0.045em] min-[810px]:col-start-2">{question.text}</p>
            <div className="flex gap-2.5 min-[810px]:col-start-2">
              <button type="button" className="a-btn a-dark flex-1" onClick={() => reply(false)}>Cancel</button>
              <button type="button" className="a-btn a-dark flex-1" data-yes onClick={() => reply(true)}>{question.yes}</button>
            </div>
          </div>
        </dialog>
        <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-0 z-[70] overflow-hidden">
          <AnimatePresence>
            {toast && (
              <motion.p key={toast.message} initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ duration: 0.5, ease: EASE }} className={`wrap label flex justify-between py-5 font-medium text-white ${toast.ok ? "bg-black" : "bg-accent"}`}>
                <span>{toast.message}</span><span aria-hidden>[{toast.ok ? "Done" : "Not done"}]</span>
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </Ui>
    </MotionConfig>
  );
}

/** Shows the message carried over by a redirect, then cleans the address. */
export function DoneToast() {
  const done = useSearchParams().get("done");
  const path = usePathname();
  const router = useRouter();
  const toast = useToast();
  useEffect(() => {
    if (!done) return;
    toast({ ok: true, message: done.slice(0, 80) });
    router.replace(path, { scroll: false });
  }, [done, path, router, toast]);
  return null;
}

type Counts = { projects: number; media: number; unread: number };
export function AdminNav({ brand, timezone, email, counts, sectionCounts }: { brand: string; timezone: string; email: string; counts: Counts; sectionCounts: { key: SectionKey; count: number }[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const groups: [string, string, number?][][] = [
    [["/admin", "Overview"], ["/admin/projects", "Projects", counts.projects], ["/admin/categories", "Categories"]],
    sectionCounts.map(({ key, count }) => [`/admin/${key}`, sections[key].name, count]),
    [["/admin/media", "Media", counts.media], ["/admin/content", "Page content"], ["/admin/messages", "Messages", counts.unread]],
  ];
  const link = ([href, text, count]: [string, string, number?], className = "navlink") => (
    <Link key={href} href={href} onClick={() => setOpen(false)} className={className} aria-current={(href === "/admin" ? path === href : path.startsWith(href)) ? "page" : undefined}>
      {text}{count ? <span className="pl-0.5">[{count}]</span> : null}
    </Link>
  );
  const last = <>{link(["/admin/settings", "Settings"])}<a href="/" target="_blank" rel="noreferrer" className="navlink">View site ↗</a><form action={logoutAction}><button className="navlink uppercase">Log out</button></form></>;

  return (
    <>
      <header className="wrap sticky top-0 z-50 grid grid-cols-2 border-b min-[810px]:max-[1199px]:grid-cols-[1fr_auto] border-black bg-white pb-2.5 pt-2.5">
        <Link href="/admin" aria-label={`${brand} admin, overview`} className="w-fit text-[36px] font-medium uppercase leading-[0.8] tracking-[-0.07em]" onClick={() => setOpen(false)}>{brand}</Link>
        <nav aria-label="Admin" className="label hidden justify-between gap-4 whitespace-nowrap font-medium min-[810px]:flex">
          {groups.map((g, i) => <div key={i}>{g.map((l) => link(l))}</div>)}
          <div>{last}</div>
          <div className="min-w-0 truncate text-right max-[1199px]:hidden"><Clock timezone={timezone} /><br /><span title={email}>{email}</span></div>
        </nav>
        <button type="button" className="label justify-self-end py-2 min-[810px]:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>[ {open ? "Close" : "Menu"} ]</button>
      </header>
      <AnimatePresence>
        {open && (
          <motion.nav aria-label="Admin, phone" initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} exit={{ clipPath: "inset(0 0 100% 0)" }} transition={{ duration: 0.5, ease: EASE }} className="wrap fixed inset-0 z-40 flex flex-col justify-end overflow-y-auto bg-black pb-6 pt-20 text-white min-[810px]:hidden">
            {groups.flat().map((l, i) => (
              <span className="mask" key={l[0]}><motion.span initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.1 + i * 0.05 }}>{link(l, "block text-[clamp(30px,10vw,40px)] font-medium uppercase leading-none tracking-[-0.05em]")}</motion.span></span>
            ))}
            <div className="label mt-8">{last}</div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}

/** Giant heading with a count, a way back, and an action on the right. */
export function PageHead({ title, count, back, children }: { title: string; count?: number; back?: { href: string; text: string }; children?: React.ReactNode }) {
  return (
    <div className="wrap pb-16 pt-10 min-[810px]:pb-24">
      <p className="label mb-6 min-h-4">{back && <Link href={back.href} className="navlink">← {back.text}</Link>}</p>
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div className="flex min-w-0 gap-1"><Lines as="h1" now text={title} className="display min-w-0 break-words" />{count !== undefined && <span className="label pt-1">[{count}]</span>}</div>
        {children}
      </div>
    </div>
  );
}

export function FieldError({ children, id }: { children?: string; id?: string }) {
  return children ? <span id={id} role="alert" className="a-error">{children}</span> : null;
}

/** One form line: the name on the left, the control on the centre line. */
export function Row({ label, id, help, error, children }: { label: string; id?: string; help?: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="a-field">
      <div className="min-[810px]:pr-10">
        {id ? <label htmlFor={id} className="a-label">{label}</label> : <p className="a-label">{label}</p>}
        {help && <p className="a-help" id={id && `${id}-help`}>{help}</p>}
      </div>
      <div className="min-w-0">{children}<FieldError id={id && `${id}-error`}>{error}</FieldError></div>
    </div>
  );
}

type Action = (prev: FormState, form: FormData) => Promise<FormState>;

/** Submits without React's automatic reset, so nothing typed is lost after an error. */
export function ActionForm({ action, submit = "Save", children, className, bar, onSaved }: {
  action: Action; submit?: string; className?: string; bar?: boolean; onSaved?: (form: HTMLFormElement) => void;
  children: (errors: Record<string, string>) => React.ReactNode;
}) {
  const form = useRef<HTMLFormElement>(null);
  const toast = useToast();
  const [state, dispatch, pending] = useActionState<FormState, FormData>(async (prev, data) => {
    try {
      const next = await action(prev, data);
      toast(next);
      if (next?.ok && form.current) onSaved?.(form.current);
      return next;
    } catch (e) {
      // Redirects arrive as thrown errors and must keep going.
      if (e && typeof e === "object" && "digest" in e && String(e.digest).startsWith("NEXT_")) throw e;
      const lost = { ok: false, message: "Could not reach the server. Nothing was saved." };
      toast(lost);
      return lost;
    }
  }, null);
  // Take the person to the first field that needs attention.
  useEffect(() => {
    if (state?.errors) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);
  const button = <button className={`a-btn a-solid roll ${bar ? "w-full !min-h-14" : ""}`} disabled={pending}><RollText text={pending ? "Saving" : submit} /></button>;
  return (
    <form ref={form} noValidate className={className} onSubmit={(e) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      startTransition(() => dispatch(data));
    }}>
      {children(state?.errors ?? {})}
      {bar ? <div className="sticky bottom-0 z-30 mt-10 bg-white py-2.5 min-[810px]:ml-[50%]">{button}</div> : button}
    </form>
  );
}

export function ActionButton({ action, confirm, children, className = "a-btn", label, disabled }: {
  action: () => Promise<FormState>; confirm?: string; children: React.ReactNode; className?: string; label?: string; disabled?: boolean;
}) {
  const [pending, start] = useTransition();
  const { toast, ask } = useContext(Ui);
  return (
    <button type="button" className={className} disabled={pending || disabled} aria-label={label} onClick={async () => {
      if (confirm && !(await ask(confirm))) return;
      start(async () => {
        try {
          toast(await action());
        } catch {
          toast({ ok: false, message: "That did not work. Try again." });
        }
      });
    }}>{children}</button>
  );
}
