import type { ReactNode } from "react";
import Link from "next/link";

/** Layout du dashboard recruteur avec navigation latérale */
export default function RecruiterLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex gap-8">
        {/* Sidebar */}
        <aside className="w-52 shrink-0">
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Recruteur
          </p>
          <nav className="flex flex-col gap-1">
            <Link
              href="/recruiter"
              className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600"
            >
              Dashboard
            </Link>
            <Link
              href="/recruiter/jobs"
              className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600"
            >
              Mes offres
            </Link>
            <Link
              href="/recruiter/pipeline"
              className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600"
            >
              Pipeline
            </Link>
            <Link
              href="/recruiter/company"
              className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600"
            >
              Mon entreprise
            </Link>
          </nav>
        </aside>

        {/* Contenu principal */}
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}
