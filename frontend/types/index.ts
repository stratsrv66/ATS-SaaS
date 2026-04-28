/** Utilisateur retourné par l'API (sans le mot de passe) */
export interface User {
  id: string;
  email: string;
  role: "USER" | "RECRUITER";
  resumeUrl?: string | null;
  resumeName?: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Entreprise d'un recruteur */
export interface Company {
  id: string;
  name: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  jobs?: JobSummary[];
}

/** Offre d'emploi complète */
export interface Job {
  id: string;
  title: string;
  description: string;
  location: string | null;
  salary: string | null;
  isActive: boolean;
  recruiterId: string;
  companyId: string | null;
  createdAt: string;
  updatedAt: string;
  recruiter?: { id: string; email: string };
  company?: Company | null;
  _count?: { applications: number };
}

/** Résumé d'offre utilisé dans la company */
export interface JobSummary {
  id: string;
  title: string;
  _count: { applications: number };
}

/** Candidature d'un utilisateur */
export interface Application {
  id: string;
  userId: string;
  jobId: string;
  status: ApplicationStatus;
  resumeUrl: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    email: string;
    createdAt: string;
    resumeUrl?: string | null;
    resumeName?: string | null;
  };
  job?: {
    id: string;
    title: string;
    description: string;
    location: string | null;
    salary: string | null;
    isActive: boolean;
    recruiter?: { id: string; email: string };
    company?: { id: string; name: string } | null;
  };
}

export type ApplicationStatus = "APPLIED" | "INTERVIEW" | "OFFER" | "REJECTED";

/** Payload décodé du JWT */
export interface JwtPayload {
  sub: string;
  email: string;
  role: "USER" | "RECRUITER";
  iat: number;
  exp: number;
}

/** Réponse d'authentification */
export interface AuthResponse {
  accessToken: string;
  user: User;
}

/** Entrée du pipeline de recrutement */
export interface PipelineEntry {
  id: string;
  title: string;
  isActive: boolean;
  pipeline: {
    APPLIED: Application[];
    INTERVIEW: Application[];
    OFFER: Application[];
    REJECTED: Application[];
  };
}

/** Format d'erreur standard NestJS */
export interface ApiError {
  statusCode: number;
  message: string | string[];
  error: string;
}
