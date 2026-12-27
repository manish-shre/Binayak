import type { Metadata } from "next";
import { WorksBrowser } from "@/components/site/projects";
import { getCards } from "@/lib/cards";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Works" };

export default async function Works() {
  return (
    <section className="wrap relative min-h-screen bg-white pb-32 pt-28 min-[810px]:pt-44">
      <WorksBrowser projects={await getCards()} />
    </section>
  );
}
