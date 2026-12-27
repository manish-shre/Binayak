import { BlockForm } from "@/components/admin/block-form";
import { PageHead } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { blocks } from "@/lib/blocks";
import { getBlock } from "@/lib/content";
import { db } from "@/lib/db";
import { saveBlock } from "../actions";

export default async function SettingsPage() {
  await requireAdmin();
  const library = await db.media.findMany({ orderBy: { id: "desc" } });
  const keys = ["settings.site", "settings.contact"] as const;
  const values = await Promise.all(keys.map((k) => getBlock(k)));
  return (
    <>
      <PageHead title="Settings" />
      <div className="space-y-32">
        {keys.map((key, i) => (
          <section key={key}>
            <h2 className="wrap mb-4 text-[32px] font-medium uppercase leading-none tracking-[-0.045em]">{blocks[key].label}</h2>
            <BlockForm action={saveBlock.bind(null, key)} fields={blocks[key].fields} initial={values[i]} library={library} />
          </section>
        ))}
      </div>
    </>
  );
}
