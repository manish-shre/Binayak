import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Lines, Pic, Rise } from "@/components/site/motion";
import { NextProject } from "@/components/site/projects";
import { Prose } from "@/components/site/sections";
import { coverImages, getProject, getProjects, toImg } from "@/lib/content";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProject((await params).slug);
  if (!project) return {};
  const image = project.cover?.type === "IMAGE" ? toImg(project.cover) : null;
  return { title: project.seoTitle || project.title, description: project.seoDescription || project.summary, ...(image ? { openGraph: { images: [image] } } : {}) };
}

export default async function ProjectPage({ params }: Props) {
  const project = await getProject((await params).slug);
  if (!project) notFound();
  const all = await getProjects();
  const next = all[(all.findIndex((p) => p.id === project.id) + 1) % all.length];
  const nextFull = next.id === project.id ? null : await getProject(next.slug);
  const own = nextFull ? [...(nextFull.cover ? [nextFull.cover] : []), ...nextFull.gallery.map((g) => g.media)].filter((m) => m.type === "IMAGE").map(toImg) : [];
  const images = [...own, ...(await coverImages()).filter((c) => !own.some((o) => o.url === c.url))];
  const media = [...(project.cover ? [project.cover] : []), ...project.gallery.map((g) => g.media).filter((m) => m.id !== project.coverId)];
  const facts = [["Client", project.client], ["Year", project.year], ["Category", project.category?.name]].filter(([, v]) => v);

  return (
    <>
      <article className="wrap relative bg-white pb-24 pt-28 min-[810px]:pt-44">
        <Lines as="h1" now text={project.title} className="display" />
        <Rise className="mt-14 grid gap-10 min-[810px]:grid-cols-2">
          <div><h2 className="label mb-3">About the project</h2><p className="copy max-w-[60ch]">{project.summary}</p></div>
          <dl className="label space-y-6 min-[810px]:space-y-1">
            {facts.map(([k, v]) => <div key={String(k)} className="flex gap-x-3 gap-y-2.5 max-[809px]:flex-col"><dt className="w-24 min-[810px]:text-neutral-500">{k}</dt><dd>{v}</dd></div>)}
            {project.liveUrl && <div className="pt-3"><a className="underline" href={project.liveUrl} target="_blank" rel="noreferrer">[ Visit site ]</a></div>}
          </dl>
        </Rise>
        <ul className="mt-20 grid gap-1.5 min-[810px]:grid-cols-2">
          {media.map((m, i) => (
            <li key={m.id} className={`overflow-hidden bg-neutral-100 ${m.type === "VIDEO_EMBED" || (i === media.length - 1 && media.length % 2) ? "min-[810px]:col-span-2" : ""}`}>
              {m.type === "VIDEO_EMBED"
                ? <iframe src={m.url} title={m.alt || project.title} loading="lazy" allow="fullscreen; picture-in-picture" allowFullScreen className="aspect-video w-full" />
                : <Rise className="h-full"><Pic img={toImg(m)} sizes="(min-width: 810px) 50vw, 100vw" priority={i < 2} className="h-full w-full object-cover" /></Rise>}
            </li>
          ))}
        </ul>
        {project.body && <Rise className="mt-20 min-[810px]:ml-[50%]"><Prose text={project.body} /></Rise>}
      </article>
      {nextFull && <NextProject key={next.slug} slug={next.slug} title={next.title} images={images} />}
    </>
  );
}
