"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import api, { buildFileUrl, getErrorMessage } from "@/lib/api";
import type { Application, ApplicationStatus } from "@/types";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";

const statusOptions: { value: ApplicationStatus; label: string }[] = [
  { value: "APPLIED", label: "Candidature envoyée" },
  { value: "INTERVIEW", label: "Entretien" },
  { value: "OFFER", label: "Offre reçue" },
  { value: "REJECTED", label: "Refusé" },
];

/** Page listant les candidats d'une offre avec mise à jour de statut et notes */
export default function CandidatesPage() {
  const { id: jobId } = useParams<{ id: string }>();
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  /** Charge les candidatures pour cette offre */
  useEffect(() => {
    api
      .get<Application[]>(`/applications/job/${jobId}`)
      .then((res) => {
        setApplications(res.data);
        const initialNotes: Record<string, string> = {};
        res.data.forEach((a) => {
          initialNotes[a.id] = a.notes ?? "";
        });
        setNotes(initialNotes);
      })
      .catch(() => setError("Impossible de charger les candidatures."))
      .finally(() => setIsLoading(false));
  }, [jobId]);

  /** Met à jour le statut et/ou les notes d'une candidature */
  async function updateApplication(
    appId: string,
    status: ApplicationStatus,
    note: string
  ) {
    try {
      setUpdatingId(appId);
      const res = await api.patch<Application>(`/applications/${appId}`, {
        status,
        notes: note || undefined,
      });
      setApplications((prev) =>
        prev.map((a) => (a.id === appId ? res.data : a))
      );
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  }

  if (isLoading) return <Spinner />;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Candidats</h1>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {!error && applications.length === 0 && (
        <div className="rounded-xl border border-gray-200 bg-white py-16 text-center shadow-sm text-gray-500">
          Aucun candidat pour cette offre.
        </div>
      )}

      {applications.length > 0 && (
        <div className="flex flex-col gap-4">
          {applications.map((app) => (
            <div
              key={app.id}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-gray-900">
                    {app.user?.email ?? "Candidat inconnu"}
                  </p>
                  <p className="text-xs text-gray-500">
                    Postulé le{" "}
                    {new Date(app.createdAt).toLocaleDateString("fr-FR")}
                  </p>
                  {(() => {
                    const cvUrl =
                      buildFileUrl(app.user?.resumeUrl) ?? app.resumeUrl;
                    if (!cvUrl) {
                      return (
                        <p className="mt-1 text-xs italic text-gray-400">
                          Aucun CV fourni
                        </p>
                      );
                    }
                    return (
                      <a
                        href={cvUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-block text-xs text-blue-600 hover:underline"
                      >
                        Voir le CV{app.user?.resumeName
                          ? ` (${app.user.resumeName})`
                          : ""}
                      </a>
                    );
                  })()}
                </div>
                <Badge status={app.status} />
              </div>

              {/* Sélecteur de statut */}
              <div className="flex flex-wrap items-end gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-gray-600">
                    Statut
                  </label>
                  <select
                    defaultValue={app.status}
                    id={`status-${app.id}`}
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {statusOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-1 flex-col gap-1">
                  <label className="text-xs font-medium text-gray-600">
                    Notes internes
                  </label>
                  <input
                    type="text"
                    value={notes[app.id] ?? ""}
                    onChange={(e) =>
                      setNotes((prev) => ({ ...prev, [app.id]: e.target.value }))
                    }
                    placeholder="Ajouter une note…"
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <Button
                  size="sm"
                  isLoading={updatingId === app.id}
                  onClick={() => {
                    const select = document.getElementById(
                      `status-${app.id}`
                    ) as HTMLSelectElement;
                    updateApplication(
                      app.id,
                      select.value as ApplicationStatus,
                      notes[app.id] ?? ""
                    );
                  }}
                >
                  Enregistrer
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
