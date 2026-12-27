import type { Metadata } from "next";
import { PhotoStrip } from "@/components/site/home";
import { ContactSection } from "@/components/site/sections";
import { coverImages, getBlock, getImages } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Contact" };

export default async function Contact() {
  const own = await getImages((await getBlock("home.photos")).images);
  return <><ContactSection as="h1" /><PhotoStrip images={own.length ? own : await coverImages()} /></>;
}
