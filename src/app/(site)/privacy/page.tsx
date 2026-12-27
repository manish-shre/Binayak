import type { Metadata } from "next";
import { Lines } from "@/components/site/motion";
import { Prose } from "@/components/site/sections";
import { getBlock } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Privacy policy" };

export default async function Privacy() {
  const page = await getBlock("privacy.page");
  return (
    <section className="wrap relative bg-white pb-32 pt-28 min-[810px]:pt-44">
      <Lines as="h1" now text={page.heading} className="display mb-14" />
      <div className="half"><Prose text={page.body} /></div>
    </section>
  );
}
