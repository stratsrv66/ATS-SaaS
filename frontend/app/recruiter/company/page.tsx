"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import api, { getErrorMessage } from "@/lib/api";
import type { Company } from "@/types";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Spinner from "@/components/ui/Spinner";

const schema = z.object({
  name: z.string().min(1, "Le nom de l'entreprise est requis"),
});

type FormData = z.infer<typeof schema>;

/** Page de gestion de la company du recruteur (création ou affichage) */
export default function CompanyPage() {
  const [company, setCompany] = useState<Company | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  /** Tente de charger la company existante */
  useEffect(() => {
    api
      .get<Company>("/recruiters/company")
      .then((res) => setCompany(res.data))
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  /** Crée une nouvelle company */
  async function onSubmit(data: FormData) {
    try {
      setApiError(null);
      const res = await api.post<Company>("/recruiters/company", {
        name: data.name,
      });
      setCompany(res.data);
      setSuccess(true);
    } catch (error) {
      setApiError(getErrorMessage(error));
    }
  }

  if (isLoading) return <Spinner />;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Mon entreprise</h1>

      {/* Affichage si company existe */}
      {company && (
        <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-600">
              {company.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{company.name}</h2>
              <p className="text-sm text-gray-500">
                Créée le{" "}
                {new Date(company.createdAt).toLocaleDateString("fr-FR")}
              </p>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-6">
            <h3 className="mb-3 text-sm font-semibold text-gray-700">
              Offres associées ({(company.jobs ?? []).length})
            </h3>
            {(company.jobs ?? []).length === 0 ? (
              <p className="text-sm text-gray-500">
                Aucune offre liée.{" "}
                <Link
                  href="/recruiter/jobs/new"
                  className="text-blue-600 hover:underline"
                >
                  Créer une offre
                </Link>
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {(company.jobs ?? []).map((job) => (
                  <li
                    key={job.id}
                    className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-2 text-sm"
                  >
                    <span className="font-medium text-gray-800">{job.title}</span>
                    <span className="text-gray-500">
                      {job._count.applications} candidature
                      {job._count.applications > 1 ? "s" : ""}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Formulaire de création si pas de company */}
      {!company && (
        <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
          <p className="mb-6 text-gray-600">
            Vous n&apos;avez pas encore de profil d&apos;entreprise. Créez-en un
            pour associer vos offres à une entreprise.
          </p>

          {success && (
            <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              Entreprise créée avec succès !
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <Input
              id="name"
              label="Nom de l'entreprise *"
              placeholder="Ex : Acme Corp"
              error={errors.name?.message}
              {...register("name")}
            />

            {apiError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {apiError}
              </div>
            )}

            <Button type="submit" isLoading={isSubmitting} className="self-start">
              Créer mon entreprise
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
