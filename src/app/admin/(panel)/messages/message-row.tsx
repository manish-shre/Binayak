"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { ActionButton } from "@/components/admin/ui";
import { EASE } from "@/components/site/motion";
import { deleteMessage, setRead } from "../actions";

export function MessageRow({ message: m }: { message: { id: number; name: string; email: string; phone: string | null; topic: string | null; body: string; isRead: boolean; date: string } }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="border-b border-black first:border-t">
      <h2>
        <button type="button" id={`m${m.id}`} aria-expanded={open} aria-controls={`b${m.id}`} onClick={() => setOpen(!open)} className="wipe grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-2.5 py-4 text-left min-[810px]:grid-cols-[2fr_1.2fr_0.8fr_auto]">
          <span className="truncate text-[clamp(22px,2.2vw,36px)] font-medium uppercase leading-[1.1] tracking-[-0.045em]">{!m.isRead && "■ "}{m.name}</span>
          <span className="label max-[809px]:order-3">{m.topic || "No topic"}{!m.isRead && ", new"}</span>
          <span className="label max-[809px]:order-4 max-[809px]:text-right">{m.date}</span>
          <span aria-hidden className={`label transition-transform duration-300 ${open ? "rotate-180" : ""}`}>▼</span>
        </button>
      </h2>
      <motion.div id={`b${m.id}`} role="region" aria-labelledby={`m${m.id}`} initial={false} animate={open ? { height: "auto", opacity: 1, visibility: "visible" } : { height: 0, opacity: 0, transitionEnd: { visibility: "hidden" } }} transition={{ duration: 0.4, ease: EASE }} className="overflow-hidden">
        <div className="grid gap-6 px-2.5 pb-10 pt-6 min-[810px]:grid-cols-2 min-[810px]:gap-0 min-[810px]:px-0">
          <p className="label min-[810px]:pl-2.5"><a className="underline" href={`mailto:${encodeURIComponent(m.email)}`}>{m.email}</a>{m.phone && <><br />{m.phone}</>}</p>
          <div>
            <p className="mb-8 max-w-[60ch] whitespace-pre-wrap break-words">{m.body}</p>
            <div className="flex flex-wrap gap-2.5">
              <a className="a-btn a-solid" href={`mailto:${encodeURIComponent(m.email)}`}>Reply by email</a>
              <ActionButton action={setRead.bind(null, m.id, !m.isRead)}>{m.isRead ? "Mark as unread" : "Mark as read"}</ActionButton>
              <ActionButton confirm={`Delete the message from ${m.name}?`} action={deleteMessage.bind(null, m.id)}>Delete</ActionButton>
            </div>
          </div>
        </div>
      </motion.div>
    </li>
  );
}
