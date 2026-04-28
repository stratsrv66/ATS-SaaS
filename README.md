# ATS SaaS — Applicant Tracking System

**ATS SaaS** est une plateforme de recrutement complète conçue pour simplifier le processus d'embauche. Elle permet aux recruteurs de publier des offres d'emploi et de gérer le pipeline de candidatures, tout en offrant aux candidats une interface simple pour postuler et suivre leurs dossiers.

Ce projet est structuré en deux parties principales : un **Backend** (NestJS) et un **Frontend** (Next.js).

---

## 🚀 Fonctionnalités

### Pour les Recruteurs (`RECRUITER`)
- **Gestion des Offres** : Création, modification et suppression d'offres d'emploi.
- **Pipeline de Recrutement** : Vue Kanban pour suivre les candidats par statut (APPLIED, INTERVIEW, OFFER, REJECTED).
- **Gestion d'Entreprise** : Création et gestion du profil de l'entreprise.
- **Tableau de Bord** : Statistiques globales sur les offres et les candidatures.

### Pour les Candidats (`USER`)
- **Recherche d'Emploi** : Consultation des offres actives.
- **Candidatures** : Postuler à des offres avec un lien vers un CV.
- **Suivi** : Historique des candidatures et suivi de l'état d'avancement en temps réel.

---

## 🛠️ Stack Technique

### Backend
- **Framework** : [NestJS](https://nestjs.com/)
- **ORM** : [Prisma](https://www.prisma.io/)
- **Base de données** : PostgreSQL
- **Authentification** : JWT (JSON Web Token) & Passport
- **Documentation** : Swagger API

### Frontend
- **Framework** : [Next.js 14+](https://nextjs.org/) (App Router)
- **Styling** : Tailwind CSS
- **Langage** : TypeScript
- **Gestion de Formulaires** : React Hook Form & Zod
- **Client HTTP** : Axios

---

## ⚙️ Installation et Configuration

### Prérequis
- [Node.js](https://nodejs.org/) (v18+)
- [Docker](https://www.docker.com/) (pour PostgreSQL) ou une instance PostgreSQL locale.

### 1. Configuration du Backend

```bash
cd backend
npm install
```

#### Variables d'environnement
Créez un fichier `.env` dans le dossier `backend` :
```env
PORT=3000
CORS_ORIGIN=http://localhost:3001
DATABASE_URL="postgresql://user:password@localhost:5432/ats_saas?schema=public"
JWT_SECRET=votre_secret_tres_securise
JWT_EXPIRES_IN=7d
```

#### Base de données
```bash
# Lancer la base de données via Docker (si docker-compose.yml est présent)
docker-compose up -d

# Appliquer les migrations Prisma
npx prisma migrate dev

# (Optionnel) Initialiser la base avec des données de test
npm run db:seed
```

#### Lancement
```bash
npm run start:dev
```
L'API sera disponible sur `http://localhost:3000`. La documentation Swagger est accessible sur `http://localhost:3000/api/docs`.

### 2. Configuration du Frontend

```bash
cd ../frontend
npm install
```

#### Variables d'environnement
Créez un fichier `.env.local` dans le dossier `frontend` :
```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
```

#### Lancement
```bash
npm run dev
```
Le frontend sera disponible sur `http://localhost:3001`.

---

## 🔑 Comptes de Test

Si vous avez utilisé le script de seed, vous pouvez vous connecter avec les comptes suivants :

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| **Recruteur** | `recruiter@ats.dev` | `Recruiter@123` |
| **Candidat** | `alice@example.com` | `User@1234` |
| **Candidat** | `bob@example.com` | `User@1234` |

---

## 📁 Structure du Projet

```text
.
├── backend/          # API NestJS
│   ├── src/          # Code source
│   ├── prisma/       # Schéma et migrations BDD
│   └── uploads/      # Stockage des fichiers (CV, etc.)
└── frontend/         # Application Next.js
    ├── app/          # Routes et pages
    ├── components/   # Composants UI réutilisables
    └── lib/          # Utilitaires et configuration API
```
