import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@lib/currentUser";
import AppShell from "../_components/AppShell";

export default async function CommunitiesLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <AppShell
      user={user}
      nav={
      <nav className="flex flex-wrap items-center gap-1">
        <Link href="/tools" className="rounded-md px-3 py-1.5 text-sm text-ui-300 transition-colors hover:text-ui-50">
          Tools
        </Link>
        <Link href="/soup-kitchen" className="rounded-md px-3 py-1.5 text-sm text-ui-300 transition-colors hover:text-ui-50">
          Soup Kitchen
        </Link>
        <Link href="/learning" className="rounded-md px-3 py-1.5 text-sm text-ui-300 transition-colors hover:text-ui-50">
          Learning
        </Link>
        <Link href="/communities" className="rounded-md bg-ui-800 px-3 py-1.5 text-sm font-medium text-ui-50">
          Communities
        </Link>
        <Link href="/portal" className="rounded-md px-3 py-1.5 text-sm text-ui-300 transition-colors hover:text-ui-50">
          Dashboard
        </Link>
      </nav>
      }
    >
      <nav className="mb-6 flex flex-wrap items-center gap-1 border-b border-ui-700 pb-3">
        <Link href="/communities/browse" className="rounded-md px-3 py-1.5 text-sm text-ui-300 transition-colors hover:text-ui-50">
          Browse
        </Link>
        <Link href="/communities/memberships" className="rounded-md px-3 py-1.5 text-sm text-ui-300 transition-colors hover:text-ui-50">
          My communities
        </Link>
        <Link href="/communities/quick-register" className="rounded-md px-3 py-1.5 text-sm text-ui-300 transition-colors hover:text-ui-50">
          Quick Register
        </Link>
      </nav>
      {children}
    </AppShell>
  );
}
