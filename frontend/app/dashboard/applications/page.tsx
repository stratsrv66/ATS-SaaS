"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import type { Application } from "@/types";
import Badge from "@/components/ui/Badge";
import Spinner from "@/components/ui/Spinner";

/** Page listant toutes les candidatures de l'utilisateur connecté */
export default function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /** Charge toutes les candidatures de l'utilisateur */
  useEffect(() => {
    api
      .get<Application[]>("/users/me/applications")
      .then((res) => setApplications(res.data))
      .catch(() => setError("Impossible de charger vos candidatures."))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Mes candidatures</h1>

      {isLoading && <Spinner />}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {!isLoading && !error && applications.length === 0 && (
        <div className="rounded-xl border border-gray-200 bg-white py-16 text-center shadow-sm">
          <p className="mb-4 text-gray-500">
            Vous n&apos;avez encore postulé à aucune offre.
          </p>
          <Link
            href="/jobs"
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            Découvrir les offres disponibles
          </Link>
        </div>
      )}

      {!isLoading && applications.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Poste
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Entreprise
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Localisation
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Statut
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {applications.map((app) => (
                <tr key={app.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <Link
                      href={`/jobs/${app.jobId}`}
                      className="text-sm font-medium text-blue-600 hover:underline"
                    >
                      {app.job?.title ?? "—"}
                    </Link>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {app.job?.company?.name ?? "—"}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {app.job?.location ?? "—"}
                  </td>
                  <td className="px-6 py-4">
                    <Badge status={app.status} />
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(app.createdAt).toLocaleDateString("fr-FR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
