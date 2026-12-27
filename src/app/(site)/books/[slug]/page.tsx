import { EntryPage, entryMetadata } from "@/components/site/entries";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export const generateMetadata = async ({ params }: Props) => entryMetadata("books", (await params).slug);

export default async function Book({ params }: Props) {
  return <EntryPage section="books" slug={(await params).slug} />;
}
