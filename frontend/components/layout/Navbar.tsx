"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/ui/Button";

/** Barre de navigation principale avec liens selon le rôle de l'utilisateur */
export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <nav className="border-b border-gray-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="text-xl font-bold text-blue-600">
          ATS<span className="text-gray-800">Pro</span>
        </Link>

        <div className="flex items-center gap-4">
          <Link
            href="/jobs"
            className="text-sm font-medium text-gray-600 hover:text-blue-600"
          >
            Offres d&apos;emploi
          </Link>

          {isAuthenticated && user?.role === "USER" && (
            <>
              <Link
                href="/dashboard"
                className="text-sm font-medium text-gray-600 hover:text-blue-600"
              >
                Mon espace
              </Link>
              <Link
                href="/dashboard/applications"
                className="text-sm font-medium text-gray-600 hover:text-blue-600"
              >
                Mes candidatures
              </Link>
            </>
          )}

          {isAuthenticated && user?.role === "RECRUITER" && (
            <>
              <Link
                href="/recruiter"
                className="text-sm font-medium text-gray-600 hover:text-blue-600"
              >
                Dashboard
              </Link>
              <Link
                href="/recruiter/jobs"
                className="text-sm font-medium text-gray-600 hover:text-blue-600"
              >
                Mes offres
              </Link>
              <Link
                href="/recruiter/pipeline"
                className="text-sm font-medium text-gray-600 hover:text-blue-600"
              >
                Pipeline
              </Link>
            </>
          )}

          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">{user?.email}</span>
              <Button variant="secondary" size="sm" onClick={logout}>
                Déconnexion
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Connexion
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">S&apos;inscrire</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
