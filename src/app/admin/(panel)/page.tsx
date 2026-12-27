import Link from "next/link";
import { PageHead } from "@/components/admin/ui";
import { Count } from "@/components/site/home";
import { Rise, RollLink } from "@/components/site/motion";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { sectionKeys, sections } from "@/lib/sections";
import { MediaStrip } from "./media-strip";

export default async function Overview() {
  await requireAdmin();
  const [live, drafts, unread, noAlt, messages, media, entries] = await Promise.all([
    db.project.count({ where: { status: "PUBLISHED" } }), db.project.count({ where: { status: "DRAFT" } }), db.message.count({ where: { isRead: false } }), db.media.count({ where: { alt: "" } }),
    db.message.findMany({ orderBy: { id: "desc" }, take: 3 }), db.media.findMany({ where: { type: "IMAGE" }, orderBy: { id: "desc" }, take: 12 }),
    db.entry.groupBy({ by: ["kind", "status"], _count: true }),
  ]);
  const rows: [number, string, string][] = [
    [live, "Projects on the site", "/admin/projects"],
    ...sectionKeys.map((key): [number, string, string] => [entries.find((e) => e.kind === sections[key].kind && e.status === "PUBLISHED")?._count ?? 0, `${sections[key].name} on the site`, `/admin/${key}`]),
    [drafts, "Project drafts", "/admin/projects"], [unread, "Unread messages", "/admin/messages"], [noAlt, "Images without alt text", "/admin/media"],
  ];
  return (
    <>
      <PageHead title="Overview"><RollLink href="/admin/projects/new" text="New project" className="a-btn a-solid" /></PageHead>
      <ul className="wrap">
        {rows.map(([n, text, href], i) => (
          <li key={text} className="border-b border-black">
            <Link href={href} className="wipe grid grid-cols-[1fr_auto] items-center gap-4 px-2.5 py-3 min-[810px]:grid-cols-[2fr_1fr_1fr]">
              <span className="label max-[809px]:hidden">[{String(i + 1).padStart(2, "0")}]</span>
              <span className="text-[clamp(40px,4.45vw,88px)] font-medium leading-none tracking-[-0.05em]"><Count value={String(n)} /></span>
              <span className="label text-right">{text}</span>
            </Link>
          </li>
        ))}
      </ul>
      {media.length > 0 && <Rise className="mt-24 overflow-hidden"><MediaStrip images={media.map((m) => ({ url: m.url, alt: "", width: m.width ?? 1600, height: m.height ?? 1200 }))} /></Rise>}
      <section className="wrap mt-24 grid gap-6 min-[810px]:grid-cols-2 min-[810px]:gap-0">
        <h2 className="label">Latest messages</h2>
        <div>
          {messages.length === 0 && <p>No messages yet. They appear here when someone uses the contact form.</p>}
          {messages.map((m) => (
            <Link key={m.id} href="/admin/messages" className="wipe grid grid-cols-[1fr_auto] gap-4 border-b border-black px-2.5 py-3"><span className="truncate">{m.name}: {m.body}</span><span className="label">{m.isRead ? "Read" : "New"}</span></Link>
          ))}
        </div>
      </section>
    </>
  );
}
