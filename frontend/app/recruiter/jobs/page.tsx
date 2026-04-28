"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api, { getErrorMessage } from "@/lib/api";
import type { Job } from "@/types";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";

/** Page listant toutes les offres créées par le recruteur avec actions CRUD */
export default function RecruiterJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  /** Charge les offres du recruteur connecté */
  useEffect(() => {
    api
      .get<Job[]>("/jobs/recruiter/mine")
      .then((res) => setJobs(res.data))
      .catch(() => setError("Impossible de charger vos offres."))
      .finally(() => setIsLoading(false));
  }, []);

  /** Supprime une offre après confirmation */
  async function handleDelete(jobId: string) {
    if (!confirm("Supprimer cette offre ? Cette action est irréversible.")) return;
    try {
      setDeletingId(jobId);
      await api.delete(`/jobs/${jobId}`);
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Mes offres</h1>
        <Link href="/recruiter/jobs/new">
          <Button>+ Nouvelle offre</Button>
        </Link>
      </div>

      {isLoading && <Spinner />}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {!isLoading && !error && jobs.length === 0 && (
        <div className="rounded-xl border border-gray-200 bg-white py-16 text-center shadow-sm">
          <p className="mb-4 text-gray-500">Aucune offre créée pour le moment.</p>
          <Link href="/recruiter/jobs/new">
            <Button>Créer ma première offre</Button>
          </Link>
        </div>
      )}

      {!isLoading && jobs.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Titre
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Localisation
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Candidatures
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Statut
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {jobs.map((job) => (
                <tr key={job.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {job.title}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {job.location ?? "—"}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {job._count?.applications ?? 0}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        job.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {job.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link href={`/recruiter/jobs/${job.id}/candidates`}>
                        <Button variant="ghost" size="sm">
                          Candidats
                        </Button>
                      </Link>
                      <Link href={`/recruiter/jobs/${job.id}/edit`}>
                        <Button variant="secondary" size="sm">
                          Modifier
                        </Button>
                      </Link>
                      <Button
                        variant="danger"
                        size="sm"
                        isLoading={deletingId === job.id}
                        onClick={() => handleDelete(job.id)}
                      >
                        Supprimer
                      </Button>
                    </div>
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
