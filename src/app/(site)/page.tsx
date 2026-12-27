import { Count, CoveredBy, Faq, Ink, PhotoStrip, ServiceRow, Testimonials } from "@/components/site/home";
import { Lines, Pic, Rise, RollLink } from "@/components/site/motion";
import { ProjectGrid } from "@/components/site/projects";
import { Room, Showcase } from "@/components/site/reel";
import { Ring } from "@/components/site/ring";
import { ContactSection, SectionHead } from "@/components/site/sections";
import { getCards } from "@/lib/cards";
import { coverImages, getBlock, getImage, getImages, getRingImages } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [site, hero, latest, services, statement, panel, stats, showcase, faq, voices, photos, cards, covers] = await Promise.all([
    getBlock("settings.site"), getBlock("home.hero"), getBlock("home.latest"), getBlock("home.services"), getBlock("home.statement"), getBlock("home.panel"), getBlock("home.stats"),
    getBlock("home.showcase"), getBlock("home.faq"), getBlock("home.testimonials"), getBlock("home.photos"), getCards(), coverImages(),
  ]);
  const orCovers = async (urls: string[]) => {
    const own = await getImages(urls);
    return own.length ? own : covers;
  };
  const [ring, roomImages, strip, serviceImages, voiceItems] = await Promise.all([
    getRingImages(), orCovers(showcase.images), orCovers(photos.images),
    Promise.all(services.items.map((s) => getImages(s.images))),
    Promise.all(voices.items.map(async (v) => ({ ...v, photo: await getImage(v.photo) }))),
  ]);
  const featured = cards.filter((c) => c.featured);
  const room = <Room images={roomImages} brand={site.brand} titles={cards.map((c) => c.title)} video={showcase.video} />;
  const intro = ring.slice(0, 5);

  return (
    <>
      <div className="loader" aria-hidden>
        <p className="loader-item text-[15px] font-medium uppercase tracking-[-0.05em]">{site.tagline}</p>
        {intro.length > 0 && <div className="loader-item loader-card" style={{ "--n": intro.length } as React.CSSProperties}>{intro.map((img, i) => <div key={i} className="contents" style={{ "--i": i } as React.CSSProperties}><Pic img={{ ...img, alt: "" }} sizes="160px" priority /></div>)}</div>}
      </div>

      <section className="relative h-[100svh] overflow-hidden bg-white">
        <h1 className="sr-only">{site.tagline}</h1>
        <Ring images={ring} />
        <div className="wrap label absolute inset-x-0 top-[28%] flex justify-between min-[810px]:top-1/2"><p>{hero.left}</p><p>{hero.right}</p></div>
        <a href="#latest" className="label absolute bottom-3 left-1/2 -translate-x-1/2">[ Scroll down ]</a>
      </section>

      <section id="latest" className="wrap relative bg-white pb-24 pt-[52px]">
        <div className="mb-16 flex items-start justify-between">
          <div className="flex gap-1"><Lines text={latest.heading} className="display" /><span className="label pt-1">[{cards.length}]</span></div>
          <RollLink href="/works" text="View all" className="pt-1.5" />
        </div>
        <ProjectGrid projects={featured} />
      </section>

      {services.items.length > 0 && <section className="wrap relative bg-white pb-24">
        <div className="mb-20 flex items-start justify-between"><Lines text={services.heading} className="display" /><RollLink href="/about#services" text="View all" className="pt-1.5" /></div>
        <ul>{services.items.map((s, i) => <ServiceRow key={i} number={String(i + 1).padStart(2, "0")} title={s.title} kind={s.kind} description={s.description} images={serviceImages[i]} />)}</ul>
      </section>}

      <section data-pinned className="wrap sticky top-0 bg-white pb-24 pt-10">
        <div className="label mb-16 flex justify-between"><p>{statement.left}</p><p>{statement.right}</p></div>
        <Ink text={statement.text} />
      </section>
      <section data-pinned aria-hidden className="pointer-events-none sticky top-0 h-screen"><div className="ml-auto h-full min-[810px]:w-1/2">{room}</div></section>
      <section data-pinned className="pointer-events-none sticky top-0 h-screen">
        <div className="swap pointer-events-auto relative flex h-full flex-col bg-black text-center text-white min-[810px]:w-1/2">
          <div className="flex flex-1 items-center justify-center"><p className="whitespace-pre-line text-[22px] font-medium uppercase leading-[1.05] min-[810px]:text-[32px] tracking-[-0.04em]">{panel.lines}</p></div>
          <div className="flex flex-1 flex-col items-center justify-center gap-8 p-6 max-[809px]:hidden"><p className="max-w-[18ch] text-[32px] font-medium uppercase leading-[0.95] tracking-[-0.04em]">{panel.quote}</p>{panel.button && <RollLink href="/about" text={panel.button} />}</div>
        </div>
      </section>

      <CoveredBy>
        <section className="relative flex h-[338px] flex-col items-center justify-center gap-8 bg-[#f4f4f4] p-6 text-center min-[810px]:hidden">
          {panel.quote && <p className="max-w-[20ch] text-[22px] font-medium uppercase leading-[1.05] tracking-[-0.04em]">{panel.quote}</p>}
          {panel.button && <RollLink href="/about" text={panel.button} />}
        </section>
        <section className="relative bg-white pb-24 pt-24">
          <SectionHead left={stats.left} right={stats.right} heading={stats.heading} />
          <dl className="wrap mt-14">{stats.items.map((s, i) => (
            <div key={i} className="grid grid-cols-[1fr_auto] items-center border-b border-black py-2.5 min-[810px]:grid-cols-[2fr_1fr_1fr]">
              <span className="label max-[809px]:hidden">[{String(i + 1).padStart(2, "0")}]</span>
              <dd className="text-right text-[32px] max-[809px]:order-2 min-[810px]:text-left font-medium leading-none tracking-[-0.05em]"><Count value={s.value} /></dd>
              <dt className="label max-[809px]:order-1 min-[810px]:text-right">{s.label}</dt>
            </div>
          ))}</dl>
        </section>
      </CoveredBy>

      <Showcase first={showcase.first} second={showcase.second}>{room}</Showcase>

      {faq.items.length > 0 && <section className="relative bg-white py-24"><SectionHead left={faq.left} right={faq.right} heading={faq.heading} /><Rise className="mt-14"><Faq items={faq.items} /></Rise></section>}
      {voiceItems.length > 0 && <Testimonials items={voiceItems} left={voices.left} right={voices.right} heading={voices.heading} />}
      <ContactSection />
      <PhotoStrip images={strip} />
    </>
  );
}
