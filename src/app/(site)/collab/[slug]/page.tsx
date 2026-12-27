import { EntryPage, entryMetadata } from "@/components/site/entries";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export const generateMetadata = async ({ params }: Props) => entryMetadata("collab", (await params).slug);

export default async function CollabItem({ params }: Props) {
  return <EntryPage section="collab" slug={(await params).slug} />;
}
