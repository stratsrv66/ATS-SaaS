"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import api, { getErrorMessage } from "@/lib/api";
import type { Job } from "@/types";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Spinner from "@/components/ui/Spinner";

const schema = z.object({
  title: z.string().min(1, "Le titre est requis"),
  description: z.string().min(10, "La description doit faire au moins 10 caractères"),
  location: z.string().optional(),
  salary: z.string().optional(),
  isActive: z.boolean(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  params: Promise<{ id: string }>;
}

/** Formulaire de modification d'une offre existante */
export default function EditJobPage({ params }: Props) {
  const router = useRouter();
  const [jobId, setJobId] = useState<string | null>(null);
  const [isLoadingJob, setIsLoadingJob] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  /** Résout les params et charge l'offre existante */
  useEffect(() => {
    params.then(({ id }) => {
      setJobId(id);
      api
        .get<Job>(`/jobs/${id}`)
        .then((res) => {
          const j = res.data;
          reset({
            title: j.title,
            description: j.description,
            location: j.location ?? "",
            salary: j.salary ?? "",
            isActive: j.isActive,
          });
        })
        .catch(() => setApiError("Offre introuvable."))
        .finally(() => setIsLoadingJob(false));
    });
  }, [params, reset]);

  /** Envoie les modifications à l'API et redirige */
  async function onSubmit(data: FormData) {
    if (!jobId) return;
    try {
      setApiError(null);
      await api.patch(`/jobs/${jobId}`, {
        title: data.title,
        description: data.description,
        location: data.location || undefined,
        salary: data.salary || undefined,
        isActive: data.isActive,
      });
      router.push("/recruiter/jobs");
    } catch (error) {
      setApiError(getErrorMessage(error));
    }
  }

  if (isLoadingJob) return <Spinner />;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Modifier l&apos;offre</h1>

      <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          <Input
            id="title"
            label="Titre du poste *"
            error={errors.title?.message}
            {...register("title")}
          />

          <Textarea
            id="description"
            label="Description du poste *"
            error={errors.description?.message}
            rows={6}
            {...register("description")}
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              id="location"
              label="Localisation"
              error={errors.location?.message}
              {...register("location")}
            />
            <Input
              id="salary"
              label="Salaire"
              error={errors.salary?.message}
              {...register("salary")}
            />
          </div>

          {/* Toggle statut actif/inactif */}
          <label className="flex cursor-pointer items-center gap-3">
            <input type="checkbox" className="h-4 w-4 rounded" {...register("isActive")} />
            <span className="text-sm font-medium text-gray-700">
              Offre active (visible par les candidats)
            </span>
          </label>

          {apiError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {apiError}
            </div>
          )}

          <div className="flex gap-3">
            <Button type="submit" isLoading={isSubmitting}>
              Enregistrer les modifications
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
