import { Suspense } from "react";
import { AdminNav, AdminUi, DoneToast } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { getBlock } from "@/lib/content";
import { db } from "@/lib/db";
import { sectionKeys, sections } from "@/lib/sections";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [site, projects, media, unread, entries] = await Promise.all([getBlock("settings.site"), db.project.count(), db.media.count(), db.message.count({ where: { isRead: false } }), db.entry.groupBy({ by: ["kind"], _count: true })]);
  const sectionCounts = sectionKeys.map((key) => ({ key, count: entries.find((e) => e.kind === sections[key].kind)?._count ?? 0 }));
  return (
    <AdminUi>
      <Suspense><DoneToast /></Suspense>
      <div className="admin">
        <AdminNav brand={site.brand} timezone={site.timezone} email={admin.email} counts={{ projects, media, unread }} sectionCounts={sectionCounts} />
        {children}
      </div>
    </AdminUi>
  );
}
