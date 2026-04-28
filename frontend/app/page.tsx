import Link from "next/link";
import Button from "@/components/ui/Button";

/** Page d'accueil publique avec présentation de la plateforme */
export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-600 to-blue-800 px-4 py-24 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="mb-6 text-4xl font-extrabold leading-tight sm:text-5xl">
            Recrutez les meilleurs talents,{" "}
            <span className="text-blue-200">sans effort</span>
          </h1>
          <p className="mb-10 text-xl text-blue-100">
            ATSPro simplifie votre processus de recrutement de bout en bout —
            de la publication d&apos;offres au suivi des candidats.
          </p>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link href="/jobs">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                Voir les offres
              </Button>
            </Link>
            <Link href="/register">
              <Button
                size="lg"
                className="w-full sm:w-auto"
              >
                Commencer gratuitement
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-12 text-center text-3xl font-bold text-gray-900">
            Tout ce dont vous avez besoin
          </h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                  {feature.icon}
                </div>
                <h3 className="mb-2 text-lg font-semibold text-gray-900">
                  {feature.title}
                </h3>
                <p className="text-sm text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="bg-blue-50 py-16 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="mb-4 text-2xl font-bold text-gray-900">
            Prêt à simplifier votre recrutement ?
          </h2>
          <p className="mb-8 text-gray-600">
            Rejoignez des centaines de recruteurs qui font confiance à ATSPro.
          </p>
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link href="/register?role=RECRUITER">
              <Button size="lg">Je suis recruteur</Button>
            </Link>
            <Link href="/register">
              <Button size="lg" variant="secondary">
                Je cherche un emploi
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

const features = [
  {
    title: "Publication d'offres",
    description:
      "Créez et publiez des offres d'emploi en quelques clics. Gérez vos annonces depuis un tableau de bord centralisé.",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    title: "Pipeline Kanban",
    description:
      "Visualisez votre pipeline de recrutement en temps réel. Déplacez les candidats de l'entretien à l'offre en un clin d'œil.",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
      </svg>
    ),
  },
  {
    title: "Candidature simplifiée",
    description:
      "Les candidats postulent en quelques secondes. Suivez l'évolution de chaque candidature depuis votre espace personnel.",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
  },
];
