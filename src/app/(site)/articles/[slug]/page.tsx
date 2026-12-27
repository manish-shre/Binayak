import { EntryPage, entryMetadata } from "@/components/site/entries";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export const generateMetadata = async ({ params }: Props) => entryMetadata("articles", (await params).slug);

export default async function Article({ params }: Props) {
  return <EntryPage section="articles" slug={(await params).slug} />;
}
