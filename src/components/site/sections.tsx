import { getBlock } from "@/lib/content";
import { ContactForm } from "./contact-form";
import { Lines, Rise } from "./motion";

/** Small label, big heading on the centre line, small label. */
export function SectionHead({ left, right, heading, as }: { left: string; right: string; heading: string; as?: "h1" | "h2" }) {
  return (
    <div className="wrap grid grid-cols-2 gap-y-8 min-[810px]:grid-cols-[2fr_1.5fr_0.5fr]">
      <p className="label">{left}</p>
      <div className="max-[809px]:order-3 max-[809px]:col-span-2"><Lines as={as} text={heading} className="display" now={as === "h1"} /></div>
      <p className="label text-right">{right}</p>
    </div>
  );
}

export async function ContactSection({ as }: { as?: "h1" }) {
  const [intro, contact] = await Promise.all([getBlock("contact.intro"), getBlock("settings.contact")]);
  return (
    <section className={`relative bg-white pb-24 ${as ? "pt-28 min-[810px]:pt-44" : "pt-24"}`}>
      <SectionHead left={intro.left} right={intro.right} heading={intro.heading} as={as} />
      <div className="wrap min-[810px]:pl-0"><div className="half">
        <Rise><p className="copy mt-6 max-w-[42ch]">{intro.text}</p>
          {as && <p className="label mt-6">
            <a className="underline" href={`mailto:${contact.email}`}>{contact.email}</a>
            {contact.phone && <><br /><a className="underline" href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}>{contact.phone}</a></>}
            {contact.socials.map((s) => <span key={s.url}><br /><a className="underline" href={s.url} target="_blank" rel="noreferrer">{s.label}</a></span>)}
          </p>}
        </Rise>
        <div className="mt-14"><ContactForm topics={intro.topics.map((t) => t.name)} /></div>
      </div></div>
    </section>
  );
}

/** Plain text with empty lines between paragraphs and ## subheadings. */
export function Prose({ text }: { text: string }) {
  return (
    <div className="copy max-w-[68ch] space-y-4 leading-[1.4]">
      {text.split(/\r?\n\s*\r?\n/).map((part, i) => part.startsWith("## ") ? <h2 key={i} className="pt-4 text-xl font-medium">{part.slice(3)}</h2> : <p key={i} className="whitespace-pre-line">{part}</p>)}
    </div>
  );
}
