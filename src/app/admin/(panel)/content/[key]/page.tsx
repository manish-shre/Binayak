import { notFound } from "next/navigation";
import { BlockForm } from "@/components/admin/block-form";
import { PageHead } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { blocks, isBlockKey } from "@/lib/blocks";
import { getBlock } from "@/lib/content";
import { db } from "@/lib/db";
import { saveBlock } from "../../actions";

export default async function EditBlock({ params }: { params: Promise<{ key: string }> }) {
  await requireAdmin();
  const { key } = await params;
  if (!isBlockKey(key) || key.startsWith("settings.")) notFound();
  const [initial, library] = await Promise.all([getBlock(key), db.media.findMany({ orderBy: { id: "desc" } })]);
  return (
    <>
      <PageHead title={`${blocks[key].page} /\n${blocks[key].label}`} back={{ href: "/admin/content", text: "Page content" }} />
      <BlockForm action={saveBlock.bind(null, key)} fields={blocks[key].fields} initial={initial} library={library} />
    </>
  );
}
