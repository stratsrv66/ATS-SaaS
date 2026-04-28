"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth, getErrorMessage } from "@/context/AuthContext";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

const schema = z.object({
  email: z.string().email("Adresse email invalide"),
  password: z.string().min(1, "Le mot de passe est requis"),
});

type FormData = z.infer<typeof schema>;

/** Page de connexion pour tous les utilisateurs */
export default function LoginPage() {
  const { login } = useAuth();
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  /** Soumet les identifiants et gère les erreurs API */
  async function onSubmit(data: FormData) {
    try {
      setApiError(null);
      await login(data);
    } catch (error) {
      setApiError(getErrorMessage(error));
    }
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
          <h1 className="mb-2 text-2xl font-bold text-gray-900">Connexion</h1>
          <p className="mb-6 text-sm text-gray-500">
            Pas encore de compte ?{" "}
            <Link href="/register" className="text-blue-600 hover:underline">
              S&apos;inscrire
            </Link>
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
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
              placeholder="••••••••"
              error={errors.password?.message}
              {...register("password")}
            />

            {apiError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {apiError}
              </div>
            )}

            <Button type="submit" isLoading={isSubmitting} className="mt-2">
              Se connecter
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
