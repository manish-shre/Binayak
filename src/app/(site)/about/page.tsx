import type { Metadata } from "next";
import { Stack } from "@/components/site/home";
import { Lines, Pic, Rise } from "@/components/site/motion";
import { SectionHead } from "@/components/site/sections";
import { getBlock, getImages } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "About" };

export default async function About() {
  const [hero, story, skills, jobs, services] = await Promise.all([getBlock("about.hero"), getBlock("about.story"), getBlock("about.skills"), getBlock("about.experience"), getBlock("home.services")]);
  const [photos, serviceImages] = await Promise.all([getImages(story.images), Promise.all(services.items.map((s) => getImages(s.images)))]);
  return (
    <>
      <section className="wrap relative grid h-[100svh] items-center bg-black text-white min-[810px]:justify-items-center min-[810px]:text-center">
        <Lines as="h1" now text={hero.text} className="display max-[809px]:hidden" />
        <Lines as="h1" now text={hero.text.replace(/\s*\n\s*/g, " ")} className="display min-[810px]:hidden" />
        <a href="#story" className="label absolute bottom-3 left-1/2 -translate-x-1/2">[ Scroll down ]</a>
      </section>
      <section id="story" className="relative bg-white pt-24">
        <SectionHead left={story.left} right={story.right} heading={story.heading} />
        <div className="wrap min-[810px]:pl-0"><div className="half mt-14 space-y-10">{story.items.map((s, i) => <Rise key={i}><h3 className="label mb-3">{s.title}</h3><p className="copy max-w-[58ch]">{s.text}</p></Rise>)}</div></div>
        {photos.length > 0 && <div className="wrap mt-16 grid gap-1.5 min-[810px]:grid-cols-2">{photos.map((p) => <Rise key={p.url}><Pic img={p} sizes="(min-width: 810px) 50vw, 100vw" className="h-full w-full object-cover" /></Rise>)}</div>}
      </section>
      {skills.items.length > 0 && <section className="relative bg-white pt-24">
        <SectionHead left={skills.left} right={skills.right} heading={skills.heading} />
        <ul className="wrap mt-12 min-[810px]:pl-0"><li className="half grid gap-x-2.5 min-[600px]:grid-cols-2">{skills.items.map((s, i) => <span key={i} className="label border-b border-black py-3">{s.name}</span>)}</li></ul>
      </section>}
      {jobs.items.length > 0 && <section className="relative bg-white py-24">
        <SectionHead left={jobs.left} right={jobs.right} heading={jobs.heading} />
        <ul className="wrap mt-14">{jobs.items.map((j, i) => (
          <li key={i} className="label grid grid-cols-2 gap-2 border-b border-black px-2.5 py-5 min-[810px]:grid-cols-[2fr_0.7fr_0.8fr_0.5fr]"><span>{j.role}</span><span className="max-[809px]:text-right">{j.type}</span><span>{j.company}</span><span className="text-right">{j.years && `(${j.years})`}</span></li>
        ))}</ul>
      </section>}
      <section id="services" className="relative bg-white">
        <div className="wrap pb-12"><Lines text={services.heading} className="display" /></div>
        <Stack>{services.items.map((s, i) => (
          <div key={i} className="wrap grid h-full content-start min-[810px]:grid-cols-2 min-[810px]:border-t min-[810px]:border-black min-[810px]:pt-20">
            <p className="label max-[809px]:hidden">[{String(i + 1).padStart(2, "0")}]</p>
            <div className="flex min-h-0 flex-col min-[810px]:h-[calc(100vh-140px)]">
              <h3 className="label mb-3"><span className="mr-3 min-[810px]:hidden">[{String(i + 1).padStart(2, "0")}]</span>{s.title}</h3><p className="copy mb-12 min-[810px]:mb-6 max-w-[52ch]">{s.description}</p>
              {serviceImages[i][0] && <Pic img={serviceImages[i][0]} sizes="(min-width: 810px) 50vw, 100vw" className="w-full object-cover max-[809px]:aspect-[16/10] min-[810px]:min-h-0 min-[810px]:flex-1" />}
            </div>
          </div>
        ))}</Stack>
      </section>
      <div className="h-24 bg-white" />
    </>
  );
}
