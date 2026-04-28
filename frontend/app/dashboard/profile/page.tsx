import ResumeUploader from "@/components/profile/ResumeUploader";

/** Page profil utilisateur — gestion du CV */
export default function ProfilePage() {
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold text-gray-900">Mon profil</h1>
      <p className="mb-6 text-gray-500">
        Gérez les informations qui seront partagées avec les recruteurs.
      </p>

      <ResumeUploader />
    </div>
  );
}
