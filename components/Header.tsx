import Link from "next/link";
import { getSession } from "@/lib/session";
import LogoutButton from "./LogoutButton";

export default async function Header() {
  const session = await getSession();

  return (
    <header className="border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
      <div className="mx-auto max-w-4xl px-4 py-3 flex items-center justify-between">
        <Link
          href="/dashboard"
          className="text-xl font-bold text-neutral-900 hover:text-neutral-600 dark:text-neutral-100 dark:hover:text-neutral-400 transition-colors"
        >
          NextNodes
        </Link>
        {session && <LogoutButton />}
      </div>
    </header>
  );
}
