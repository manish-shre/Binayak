import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap grid min-h-screen place-content-center gap-6 bg-black text-center text-white">
      <h1 className="display">Page not found</h1>
      <p className="copy">This address does not lead anywhere.</p>
      <Link href="/" className="label underline">[ Back to home ]</Link>
    </main>
  );
}
