"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import type { Job, Company } from "@/types";
import Spinner from "@/components/ui/Spinner";
import Button from "@/components/ui/Button";

/** Dashboard principal du recruteur avec vue globale */
export default function RecruiterDashboardPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [company, setCompany] = useState<Company | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  /** Charge les offres et la company du recruteur */
  useEffect(() => {
    Promise.allSettled([
      api.get<Job[]>("/jobs/recruiter/mine"),
      api.get<Company>("/recruiters/company"),
    ]).then(([jobsResult, companyResult]) => {
      if (jobsResult.status === "fulfilled") setJobs(jobsResult.value.data);
      if (companyResult.status === "fulfilled") setCompany(companyResult.value.data);
      setIsLoading(false);
    });
  }, []);

  const totalApplications = jobs.reduce(
    (sum, job) => sum + (job._count?.applications ?? 0),
    0
  );

  if (isLoading) return <Spinner />;

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold text-gray-900">
        Bonjour, recruteur 👋
      </h1>
      <p className="mb-8 text-gray-500">{user?.email}</p>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-3xl font-bold text-blue-600">{jobs.length}</p>
          <p className="mt-1 text-sm text-gray-500">Offres publiées</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-3xl font-bold text-purple-600">{totalApplications}</p>
          <p className="mt-1 text-sm text-gray-500">Candidatures reçues</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-3xl font-bold text-green-600">
            {jobs.filter((j) => j.isActive).length}
          </p>
          <p className="mt-1 text-sm text-gray-500">Offres actives</p>
        </div>
      </div>

      {/* Company */}
      <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Mon entreprise</h2>
          <Link href="/recruiter/company">
            <Button variant="ghost" size="sm">
              Gérer
            </Button>
          </Link>
        </div>
        {company ? (
          <p className="mt-2 text-gray-700">
            <span className="font-medium">{company.name}</span>
            {" — "}
            {(company.jobs ?? []).length} offre
            {(company.jobs ?? []).length > 1 ? "s" : ""} associée
            {(company.jobs ?? []).length > 1 ? "s" : ""}
          </p>
        ) : (
          <p className="mt-2 text-sm text-gray-500">
            Aucune entreprise créée.{" "}
            <Link href="/recruiter/company" className="text-blue-600 hover:underline">
              En créer une
            </Link>
          </p>
        )}
      </div>

      {/* Offres récentes */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Mes offres récentes</h2>
          <Link href="/recruiter/jobs">
            <Button variant="ghost" size="sm">
              Tout voir
            </Button>
          </Link>
        </div>

        {jobs.length === 0 ? (
          <div className="py-8 text-center text-gray-500">
            <p className="mb-4">Vous n&apos;avez pas encore créé d&apos;offre.</p>
            <Link href="/recruiter/jobs/new">
              <Button>Créer ma première offre</Button>
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {jobs.slice(0, 5).map((job) => (
              <li key={job.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">{job.title}</p>
                  <p className="text-xs text-gray-500">
                    {job._count?.applications ?? 0} candidature
                    {(job._count?.applications ?? 0) > 1 ? "s" : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      job.isActive
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {job.isActive ? "Active" : "Inactive"}
                  </span>
                  <Link
                    href={`/recruiter/jobs/${job.id}/candidates`}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Candidats
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
