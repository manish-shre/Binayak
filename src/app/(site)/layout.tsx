import type { Metadata } from "next";
import Link from "next/link";
import { Nav, Wordmark } from "@/components/site/chrome";
import { SmoothScroll } from "@/components/site/motion";
import { getBlock, getEntryCounts, getImage, siteUrl } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getBlock("settings.site");
  const share = await getImage(site.shareImage);
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: site.seoTitle, template: `%s — ${site.brand}` },
    description: site.seoDescription,
    openGraph: { siteName: site.brand, type: "website", images: share ? [share] : undefined },
    twitter: { card: "summary_large_image" },
  };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [site, contact, counts] = await Promise.all([getBlock("settings.site"), getBlock("settings.contact"), getEntryCounts()]);
  const logo = await getImage(site.logo);
  return (
    <SmoothScroll>
      <a href="#main" className="label sr-only z-[60] bg-black p-3 text-white focus:not-sr-only focus:fixed">Skip to content</a>
      <Nav brand={site.brand} logo={logo} location={site.location} timezone={site.timezone} counts={counts} />
      <div id="main">{children}</div>
      <footer className="wrap relative bg-white pb-2.5 pt-10">
        <div className="label mb-4 grid grid-cols-2 font-medium min-[810px]:ml-[50%]">
          <Link href="/contact" className="navlink h-fit">Contact</Link>
          <p>For all enquiries please write to<br /><a href={`mailto:${contact.email}`} className="hover:underline">{contact.email}</a></p>
        </div>
        <Wordmark text={site.brand} />
        <div className="label mt-4 grid grid-cols-2 gap-y-4 font-medium min-[810px]:grid-cols-4">
          <p>{site.brand}</p>
          <p className="min-[810px]:col-start-3">© {new Date().getFullYear()}<br />All rights reserved</p>
          <div className="col-start-2 min-[810px]:col-start-4 min-[810px]:text-right">{contact.socials.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="navlink min-[810px]:ml-auto">{s.label}</a>)}</div>
        </div>
      </footer>
    </SmoothScroll>
  );
}
