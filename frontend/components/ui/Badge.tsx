import type { ApplicationStatus } from "@/types";

interface BadgeProps {
  status: ApplicationStatus;
}

const config: Record<ApplicationStatus, { label: string; classes: string }> = {
  APPLIED: { label: "Candidature envoyée", classes: "bg-blue-100 text-blue-800" },
  INTERVIEW: { label: "Entretien", classes: "bg-yellow-100 text-yellow-800" },
  OFFER: { label: "Offre reçue", classes: "bg-green-100 text-green-800" },
  REJECTED: { label: "Refusé", classes: "bg-red-100 text-red-800" },
};

/** Badge coloré indiquant le statut d'une candidature */
export default function Badge({ status }: BadgeProps) {
  const { label, classes } = config[status];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${classes}`}
    >
      {label}
    </span>
  );
}
