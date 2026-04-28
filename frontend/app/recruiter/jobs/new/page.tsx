"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import api, { getErrorMessage } from "@/lib/api";
import type { Job } from "@/types";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";

const schema = z.object({
  title: z.string().min(1, "Le titre est requis"),
  description: z.string().min(10, "La description doit faire au moins 10 caractères"),
  location: z.string().optional(),
  salary: z.string().optional(),
  companyId: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

/** Formulaire de création d'une nouvelle offre d'emploi */
export default function NewJobPage() {
  const router = useRouter();
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  /** Envoie la nouvelle offre à l'API et redirige vers la liste */
  async function onSubmit(data: FormData) {
    try {
      setApiError(null);
      const body = {
        title: data.title,
        description: data.description,
        ...(data.location ? { location: data.location } : {}),
        ...(data.salary ? { salary: data.salary } : {}),
        ...(data.companyId ? { companyId: data.companyId } : {}),
      };
      await api.post<Job>("/jobs", body);
      router.push("/recruiter/jobs");
    } catch (error) {
      setApiError(getErrorMessage(error));
    }
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Nouvelle offre</h1>

      <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          <Input
            id="title"
            label="Titre du poste *"
            placeholder="Ex : Développeur Full-Stack Senior"
            error={errors.title?.message}
            {...register("title")}
          />

          <Textarea
            id="description"
            label="Description du poste *"
            placeholder="Décrivez les missions, les compétences requises, les avantages…"
            error={errors.description?.message}
            rows={6}
            {...register("description")}
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              id="location"
              label="Localisation"
              placeholder="Ex : Paris, France (Hybride)"
              error={errors.location?.message}
              {...register("location")}
            />
            <Input
              id="salary"
              label="Salaire"
              placeholder="Ex : 60k–80k EUR"
              error={errors.salary?.message}
              {...register("salary")}
            />
          </div>

          <Input
            id="companyId"
            label="ID de l'entreprise (optionnel)"
            placeholder="Laissez vide pour utiliser votre entreprise par défaut"
            error={errors.companyId?.message}
            {...register("companyId")}
          />

          {apiError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {apiError}
            </div>
          )}

          <div className="flex gap-3">
            <Button type="submit" isLoading={isSubmitting}>
              Publier l&apos;offre
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => router.push("/recruiter/jobs")}
            >
              Annuler
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
