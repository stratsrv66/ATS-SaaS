"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import type { PipelineEntry, ApplicationStatus } from "@/types";
import Badge from "@/components/ui/Badge";
import Spinner from "@/components/ui/Spinner";

const COLUMNS: { status: ApplicationStatus; label: string; color: string }[] = [
  { status: "APPLIED", label: "Candidatures", color: "bg-blue-50 border-blue-200" },
  { status: "INTERVIEW", label: "Entretiens", color: "bg-yellow-50 border-yellow-200" },
  { status: "OFFER", label: "Offres", color: "bg-green-50 border-green-200" },
  { status: "REJECTED", label: "Refusés", color: "bg-red-50 border-red-200" },
];

/** Vue Kanban du pipeline de recrutement par statut */
export default function PipelinePage() {
  const [pipeline, setPipeline] = useState<PipelineEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedJob, setSelectedJob] = useState<string>("all");

  /** Charge le pipeline complet du recruteur */
  useEffect(() => {
    api
      .get<PipelineEntry[]>("/recruiters/pipeline")
      .then((res) => {
        setPipeline(res.data);
        if (res.data.length > 0) setSelectedJob(res.data[0].id);
      })
      .catch(() => setError("Impossible de charger le pipeline."))
      .finally(() => setIsLoading(false));
  }, []);

  const currentJob = pipeline.find((j) => j.id === selectedJob);

  if (isLoading) return <Spinner />;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Pipeline de recrutement</h1>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {pipeline.length === 0 && !error && (
        <div className="rounded-xl border border-gray-200 bg-white py-16 text-center text-gray-500 shadow-sm">
          Aucune offre avec des candidatures.
        </div>
      )}

      {pipeline.length > 0 && (
        <>
          {/* Sélecteur d'offre */}
          <div className="mb-6">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Offre d&apos;emploi
            </label>
            <select
              value={selectedJob}
              onChange={(e) => setSelectedJob(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {pipeline.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title}
                  {!job.isActive ? " (inactive)" : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Tableau Kanban */}
          {currentJob && (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {COLUMNS.map(({ status, label, color }) => {
                const cards = currentJob.pipeline[status];
                return (
                  <div
                    key={status}
                    className={`rounded-xl border p-4 ${color}`}
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-gray-700">
                        {label}
                      </h3>
                      <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-gray-600 shadow-sm">
                        {cards.length}
                      </span>
                    </div>

                    <div className="flex flex-col gap-2">
                      {cards.length === 0 && (
                        <p className="py-4 text-center text-xs text-gray-400">
                          Aucun candidat
                        </p>
                      )}
                      {cards.map((app) => (
                        <div
                          key={app.id}
                          className="rounded-lg border border-white bg-white p-3 shadow-sm"
                        >
                          <p className="mb-1 text-sm font-medium text-gray-800">
                            {app.user?.email ?? "—"}
                          </p>
                          <p className="text-xs text-gray-400">
                            {new Date(app.createdAt).toLocaleDateString("fr-FR")}
                          </p>
                          {app.notes && (
                            <p className="mt-1 text-xs text-gray-500 italic">
                              {app.notes}
                            </p>
                          )}
                          <div className="mt-2">
                            <Badge status={app.status} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
