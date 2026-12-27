import Link from "next/link";
import { Lines } from "@/components/site/motion";
import { Ring } from "@/components/site/ring";
import { getBlock, getRingImages } from "@/lib/content";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const [site, images] = await Promise.all([getBlock("settings.site"), getRingImages()]);
  return (
    <main className="admin grid min-[810px]:grid-cols-2">
      <div className="relative h-[42vh] overflow-hidden bg-black text-white min-[810px]:h-screen">
        <Ring images={images} />
        <Link href="/" className="absolute left-2.5 top-2.5 text-[36px] font-medium uppercase leading-[0.8] tracking-[-0.07em]">{site.brand}</Link>
        <p className="label absolute bottom-2.5 left-2.5 max-[809px]:hidden">Admin</p>
      </div>
      <div className="flex flex-col justify-between gap-16 p-2.5 pt-10 min-[810px]:pt-2.5">
        <Lines as="h1" now text="Log in" className="display" />
        <LoginForm />
      </div>
    </main>
  );
}
