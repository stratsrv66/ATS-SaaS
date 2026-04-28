import api from "@/lib/api";
import type { Job } from "@/types";
import JobCard from "@/components/jobs/JobCard";

/** Liste publique de toutes les offres d'emploi actives */
export default async function JobsPage() {
  let jobs: Job[] = [];
  let error: string | null = null;

  try {
    const response = await api.get<Job[]>("/jobs");
    jobs = response.data;
  } catch {
    error = "Impossible de charger les offres d'emploi.";
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Offres d&apos;emploi</h1>
        <p className="mt-2 text-gray-600">
          {jobs.length} offre{jobs.length > 1 ? "s" : ""} disponible
          {jobs.length > 1 ? "s" : ""}
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
          {error}
        </div>
      )}

      {!error && jobs.length === 0 && (
        <div className="py-16 text-center text-gray-500">
          Aucune offre disponible pour le moment.
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {jobs.map((job) => (
          <JobCard key={job.id} job={job} />
        ))}
      </div>
    </div>
  );
}
