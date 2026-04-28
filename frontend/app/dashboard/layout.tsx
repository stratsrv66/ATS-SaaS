import type { ReactNode } from "react";
import Link from "next/link";

/** Layout du dashboard utilisateur avec navigation latérale */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex gap-8">
        {/* Sidebar */}
        <aside className="w-48 shrink-0">
          <nav className="flex flex-col gap-1">
            <Link
              href="/dashboard"
              className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600"
            >
              Mon espace
            </Link>
            <Link
              href="/dashboard/applications"
              className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600"
            >
              Mes candidatures
            </Link>
            <Link
              href="/dashboard/profile"
              className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600"
            >
              Mon profil
            </Link>
          </nav>
        </aside>

        {/* Contenu principal */}
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}
