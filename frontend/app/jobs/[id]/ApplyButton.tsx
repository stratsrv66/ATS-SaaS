"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/context/AuthContext";
import api, { getErrorMessage } from "@/lib/api";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

interface Props {
  jobId: string;
  jobTitle: string;
}

const schema = z.object({
  resumeUrl: z
    .string()
    .url("L'URL du CV doit être valide (https://...)")
    .optional()
    .or(z.literal("")),
});

type FormData = z.infer<typeof schema>;

/** Bouton de candidature avec formulaire d'URL de CV intégré */
export default function ApplyButton({ jobId, jobTitle }: Props) {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [success, setSuccess] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  /** Redirige vers la connexion si l'utilisateur n'est pas authentifié */
  function handleClick() {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    if (user?.role === "RECRUITER") return;
    setOpen(true);
  }

  /** Soumet la candidature à l'API */
  async function onSubmit(data: FormData) {
    try {
      setApiError(null);
      await api.post("/applications", {
        jobId,
        ...(data.resumeUrl ? { resumeUrl: data.resumeUrl } : {}),
      });
      setSuccess(true);
      setOpen(false);
    } catch (error) {
      setApiError(getErrorMessage(error));
    }
  }

  if (user?.role === "RECRUITER") {
    return (
      <p className="text-sm text-gray-500">
        Les recruteurs ne peuvent pas postuler à des offres.
      </p>
    );
  }

  if (success) {
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
        Votre candidature pour &quot;{jobTitle}&quot; a bien été envoyée !
      </div>
    );
  }

  return (
    <div>
      {!open ? (
        <Button size="lg" onClick={handleClick}>
          {isAuthenticated ? "Postuler à cette offre" : "Se connecter pour postuler"}
        </Button>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Postuler — {jobTitle}
          </h3>
          <Input
            id="resumeUrl"
            type="url"
            label="Lien vers votre CV (optionnel)"
            placeholder="https://monsite.com/cv.pdf"
            error={errors.resumeUrl?.message}
            {...register("resumeUrl")}
          />
          {apiError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {apiError}
            </div>
          )}
          <div className="flex gap-3">
            <Button type="submit" isLoading={isSubmitting}>
              Envoyer ma candidature
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setOpen(false)}
            >
              Annuler
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
