import Link from "next/link";
import { PageHead } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { blocks } from "@/lib/blocks";

export default async function ContentPage() {
  await requireAdmin();
  const list = Object.values(blocks).filter((b) => b.page !== "Settings");
  return (
    <>
      <PageHead title="Page content" />
      <div className="wrap space-y-20">
        {[...new Set(list.map((b) => b.page))].map((page) => (
          <section key={page} className="grid gap-4 min-[810px]:grid-cols-2 min-[810px]:gap-0">
            <h2 className="label">{page}</h2>
            <ul>
              {list.filter((b) => b.page === page).map((b, i) => (
                <li key={b.key} className={`border-b border-black ${i ? "" : "border-t"}`}>
                  <Link className="wipe grid grid-cols-[3rem_1fr_auto] items-baseline px-2.5 py-3" href={`/admin/content/${b.key}`}>
                    <span className="label">[{String(i + 1).padStart(2, "0")}]</span>
                    <span className="text-[clamp(22px,2.2vw,36px)] font-medium uppercase leading-none tracking-[-0.045em]">{b.label}</span>
                    <span className="label">Edit</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
