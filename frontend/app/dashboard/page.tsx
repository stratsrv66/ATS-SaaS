"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import type { Application } from "@/types";
import Badge from "@/components/ui/Badge";
import Spinner from "@/components/ui/Spinner";

/** Page d'accueil du dashboard utilisateur avec résumé des candidatures */
export default function DashboardPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  /** Charge les candidatures récentes de l'utilisateur connecté */
  useEffect(() => {
    api
      .get<Application[]>("/users/me/applications")
      .then((res) => setApplications(res.data.slice(0, 5)))
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold text-gray-900">Bonjour 👋</h1>
      <p className="mb-8 text-gray-500">{user?.email}</p>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-3xl font-bold text-blue-600">{applications.length}</p>
          <p className="mt-1 text-sm text-gray-500">Candidatures récentes</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-3xl font-bold text-yellow-500">
            {applications.filter((a) => a.status === "INTERVIEW").length}
          </p>
          <p className="mt-1 text-sm text-gray-500">Entretiens</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-3xl font-bold text-green-500">
            {applications.filter((a) => a.status === "OFFER").length}
          </p>
          <p className="mt-1 text-sm text-gray-500">Offres reçues</p>
        </div>
      </div>

      {/* Candidatures récentes */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            Candidatures récentes
          </h2>
          <Link
            href="/dashboard/applications"
            className="text-sm text-blue-600 hover:underline"
          >
            Tout voir
          </Link>
        </div>

        {isLoading && <Spinner />}

        {!isLoading && applications.length === 0 && (
          <div className="py-8 text-center text-gray-500">
            <p className="mb-4">Vous n&apos;avez pas encore postulé à une offre.</p>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline"
            >
              Parcourir les offres
            </Link>
          </div>
        )}

        {!isLoading && applications.length > 0 && (
          <ul className="divide-y divide-gray-100">
            {applications.map((app) => (
              <li key={app.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {app.job?.title ?? "Offre inconnue"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {app.job?.company?.name ?? ""}
                  </p>
                </div>
                <Badge status={app.status} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
