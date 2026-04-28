"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth, getErrorMessage } from "@/context/AuthContext";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

const schema = z.object({
  email: z.string().email("Adresse email invalide"),
  password: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères"),
  role: z.enum(["USER", "RECRUITER"]),
});

type FormData = z.infer<typeof schema>;

/** Formulaire d'inscription avec sélection du rôle */
function RegisterForm() {
  const { register: registerUser } = useAuth();
  const searchParams = useSearchParams();
  const defaultRole = searchParams.get("role") === "RECRUITER" ? "RECRUITER" : "USER";
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: defaultRole },
  });

  /** Soumet les données d'inscription */
  async function onSubmit(data: FormData) {
    try {
      setApiError(null);
      await registerUser(data);
    } catch (error) {
      setApiError(getErrorMessage(error));
    }
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
          <h1 className="mb-2 text-2xl font-bold text-gray-900">Créer un compte</h1>
          <p className="mb-6 text-sm text-gray-500">
            Déjà inscrit ?{" "}
            <Link href="/login" className="text-blue-600 hover:underline">
              Se connecter
            </Link>
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            {/* Sélection du rôle */}
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">
                Je suis…
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: "USER", label: "Candidat", desc: "Je cherche un emploi" },
                  { value: "RECRUITER", label: "Recruteur", desc: "Je recrute" },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className="relative flex cursor-pointer rounded-lg border p-3 transition has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50"
                  >
                    <input
                      type="radio"
                      value={opt.value}
                      className="sr-only"
                      {...register("role")}
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {opt.label}
                      </p>
                      <p className="text-xs text-gray-500">{opt.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
              {errors.role && (
                <p className="text-xs text-red-500">{errors.role.message}</p>
              )}
            </div>

            <Input
              id="email"
              type="email"
              label="Adresse email"
              placeholder="vous@exemple.com"
              error={errors.email?.message}
              {...register("email")}
            />
            <Input
              id="password"
              type="password"
              label="Mot de passe"
              placeholder="Minimum 8 caractères"
              error={errors.password?.message}
              {...register("password")}
            />

            {apiError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {apiError}
              </div>
            )}

            <Button type="submit" isLoading={isSubmitting} className="mt-2">
              Créer mon compte
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

/** Page d'inscription (wrappée dans Suspense pour useSearchParams) */
export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
