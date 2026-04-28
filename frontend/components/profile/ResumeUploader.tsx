"use client";

import { useEffect, useRef, useState } from "react";
import api, { buildFileUrl, getErrorMessage } from "@/lib/api";
import type { User } from "@/types";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";

const ACCEPTED_TYPES = ".pdf,.doc,.docx";
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 Mo

/**
 * Composant d'upload du CV de l'utilisateur connecté.
 * Charge l'état initial via /users/me, gère l'upload (multipart) et la suppression.
 */
export default function ResumeUploader() {
  const [profile, setProfile] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  /** Charge le profil utilisateur (incluant resumeUrl/resumeName) */
  useEffect(() => {
    api
      .get<User>("/users/me")
      .then((res) => setProfile(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setIsLoading(false));
  }, []);

  /** Gère la sélection d'un fichier et déclenche l'upload */
  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setSuccess(null);

    if (file.size > MAX_SIZE_BYTES) {
      setError("Fichier trop volumineux (max 5 Mo).");
      event.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setIsUploading(true);
      const res = await api.post<User>("/resumes", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setProfile(res.data);
      setSuccess("CV mis à jour avec succès.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  }

  /** Supprime le CV courant */
  async function handleRemove() {
    if (!confirm("Supprimer votre CV ?")) return;
    setError(null);
    setSuccess(null);
    try {
      setIsUploading(true);
      const res = await api.delete<User>("/resumes");
      setProfile(res.data);
      setSuccess("CV supprimé.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsUploading(false);
    }
  }

  if (isLoading) return <Spinner />;

  const fileUrl = buildFileUrl(profile?.resumeUrl);

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="mb-1 text-lg font-semibold text-gray-900">Mon CV</h2>
      <p className="mb-4 text-sm text-gray-500">
        Formats acceptés : PDF, DOC, DOCX. Taille max : 5 Mo.
      </p>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-2 text-sm text-green-700">
          {success}
        </div>
      )}

      {profile?.resumeUrl ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-gray-900">
              {profile.resumeName ?? "Mon CV"}
            </p>
            {fileUrl && (
              <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-600 hover:underline"
              >
                Voir / télécharger
              </a>
            )}
          </div>
          <Button
            variant="danger"
            size="sm"
            onClick={handleRemove}
            isLoading={isUploading}
          >
            Supprimer
          </Button>
        </div>
      ) : (
        <p className="mb-4 text-sm text-gray-500">
          Aucun CV n&apos;est encore associé à votre profil.
        </p>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_TYPES}
        className="hidden"
        onChange={handleFileChange}
      />
      <Button
        onClick={() => fileInputRef.current?.click()}
        isLoading={isUploading}
      >
        {profile?.resumeUrl ? "Remplacer mon CV" : "Uploader mon CV"}
      </Button>
    </div>
  );
}
