import type { Metadata } from "next";
import { ContactForm } from "@/components/site/contact-form";
import { SectionPage, getEntryCards } from "@/components/site/entries";
import { Rise } from "@/components/site/motion";
import { ProjectGrid } from "@/components/site/projects";
import { SectionHead } from "@/components/site/sections";
import { getBlock } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Collab" };

export default async function Collab() {
  const [cards, invite] = await Promise.all([getEntryCards("collab"), getBlock("collab.invite")]);
  return (
    <>
      <SectionPage section="collab" empty={!cards.length}><ProjectGrid projects={cards} base="/collab" /></SectionPage>
      <section id="write" className="relative bg-white pb-24">
        <SectionHead left={invite.left} right={invite.right} heading={invite.heading} />
        <div className="wrap min-[810px]:pl-0"><div className="half">
          {invite.text && <Rise><p className="copy mt-6 max-w-[42ch]">{invite.text}</p></Rise>}
          <div className="mt-14"><ContactForm topics={invite.topics.map((t) => t.name)} /></div>
        </div></div>
      </section>
    </>
  );
}
