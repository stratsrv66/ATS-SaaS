import { notFound } from "next/navigation";
import api from "@/lib/api";
import type { Job } from "@/types";
import ApplyButton from "./ApplyButton";

interface Props {
  params: Promise<{ id: string }>;
}

/** Page de détail d'une offre d'emploi avec bouton de candidature */
export default async function JobDetailPage({ params }: Props) {
  const { id } = await params;
  let job: Job | null = null;

  try {
    const response = await api.get<Job>(`/jobs/${id}`);
    job = response.data;
  } catch {
    notFound();
  }

  if (!job) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        {/* En-tête */}
        <div className="border-b border-gray-100 bg-blue-50 px-8 py-8">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            {job.company && (
              <span className="rounded-full bg-white px-3 py-1 text-sm font-medium text-blue-700 shadow-sm">
                {job.company.name}
              </span>
            )}
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                job.isActive
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-500"
              }`}
            >
              {job.isActive ? "Ouverte" : "Fermée"}
            </span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">{job.title}</h1>
        </div>

        <div className="px-8 py-8">
          {/* Infos rapides */}
          <div className="mb-8 flex flex-wrap gap-6 text-sm text-gray-600">
            {job.location && (
              <span className="flex items-center gap-2">
                <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {job.location}
              </span>
            )}
            {job.salary && (
              <span className="flex items-center gap-2">
                <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {job.salary}
              </span>
            )}
            {job.recruiter && (
              <span className="flex items-center gap-2">
                <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                {job.recruiter.email}
              </span>
            )}
          </div>

          {/* Description */}
          <div className="prose prose-gray max-w-none">
            <h2 className="mb-3 text-lg font-semibold text-gray-900">
              Description du poste
            </h2>
            <p className="whitespace-pre-wrap text-gray-700 leading-relaxed">
              {job.description}
            </p>
          </div>

          {/* Bouton de candidature */}
          {job.isActive && (
            <div className="mt-10 border-t border-gray-100 pt-8">
              <ApplyButton jobId={job.id} jobTitle={job.title} />
            </div>
          )}

          {!job.isActive && (
            <div className="mt-10 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500">
              Cette offre est actuellement fermée aux candidatures.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
