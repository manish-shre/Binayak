import { PageHead } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { getBlock } from "@/lib/content";
import { db } from "@/lib/db";
import { MessageRow } from "./message-row";

export default async function MessagesPage() {
  await requireAdmin();
  const [messages, { timezone }] = await Promise.all([db.message.findMany({ orderBy: { id: "desc" }, take: 200 }), getBlock("settings.site")]);
  const date = new Intl.DateTimeFormat("en-GB", { timeZone: timezone, day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  return (
    <>
      <PageHead title="Messages" count={messages.length} />
      {messages.length === 0 && <p className="wrap">No messages yet. They appear here when someone uses the contact form.</p>}
      <ul className="wrap">{messages.map(({ createdAt, ...m }) => <MessageRow key={m.id} message={{ ...m, date: date.format(createdAt) }} />)}</ul>
    </>
  );
}
