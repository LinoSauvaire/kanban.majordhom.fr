# 🎯 Kanban Plane × Notion

Application Kanban collaborative hybride fusionnant la rigueur de Plane avec la flexibilité de Notion.

## 📚 Stack Technique

- **Frontend & Backend**: Next.js 16 (App Router)
- **Base de données**: PostgreSQL
- **ORM**: Prisma
- **Authentification**: NextAuth.js v5
- **UI**: Tailwind CSS
- **Drag & Drop**: @dnd-kit
- **Markdown**: react-markdown + remark-gfm

## 🚀 Installation

### 1. Cloner le projet

```bash
git clone <repository-url>
cd kanban.majordhom.fr
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configurer l'environnement

Copier `.env.example` vers `.env` et configurer :

```bash
cp .env.example .env
```

Modifier les variables :

```env
DATABASE_URL="postgresql://user:password@localhost:5432/kanban_db"
NEXTAUTH_SECRET="<générer-avec-openssl-rand-base64-32>"
DEFAULT_ALLOWED_DOMAIN="@tremplin.dev"
```

### 4. Initialiser la base de données

```bash
# Créer la base de données et appliquer le schéma
npm run db:push

# Seeder les données initiales (admin + projet démo)
npm run db:seed
```

### 5. Générer le client Prisma

```bash
npx prisma generate
```

### 6. Lancer le serveur de développement

```bash
npm run dev
```

L'application sera accessible sur `http://localhost:3000`

## 🔐 Connexion par défaut

Après le seeding :

- **Email**: `admin@tremplin.dev`
- **Mot de passe**: `admin123`

## 📁 Architecture du Projet

```
kanban.majordhom.fr/
├── app/                        # Next.js App Router
│   ├── api/
│   │   └── auth/              # Routes NextAuth
│   ├── auth/
│   │   └── signin/            # Page de connexion
│   ├── dashboard/             # Dashboard utilisateur
│   ├── project/
│   │   └── [id]/              # Page projet (Kanban)
│   ├── layout.tsx             # Layout global
│   ├── page.tsx               # Page d'accueil (redirection)
│   └── globals.css            # Styles globaux
├── components/                # Composants React
│   ├── auth/                  # Composants d'authentification
│   ├── dashboard/             # Composants dashboard
│   ├── kanban/                # Composants Kanban
│   └── project/               # Composants projet
├── actions/                   # Server Actions Next.js
│   └── index.ts              # Actions CRUD complètes
├── lib/                       # Utilitaires
│   ├── prisma.ts             # Client Prisma singleton
│   └── utils.ts              # Fonctions utilitaires
├── prisma/                    # Configuration Prisma
│   ├── schema.prisma         # Schéma de base de données
│   └── seed.ts               # Script de seeding
├── types/                     # Déclarations TypeScript
│   └── next-auth.d.ts        # Types NextAuth
└── auth.ts                    # Configuration NextAuth

```

## 🗄️ Modèle de Données

### Entités principales

- **User** : Utilisateurs avec rôles (ADMIN, MEMBER, READER)
- **Project** : Projets isolés
- **Task** : Tâches avec versionnage complet
- **Status** : Statuts personnalisables par projet
- **Priority** : Priorités configurables
- **Comment** : Commentaires avec mentions
- **Notification** : Système de notifications
- **TaskHistory** : Historique et versionnage des tâches
- **ActivityLog** : Journal d'activité
- **ExtranetLink** : Liens sécurisés lecture seule
- **TaskTemplate** : Templates réutilisables

## ✨ Fonctionnalités Implémentées

### Authentification & Sécurité

- [x] Connexion email/password (bcrypt)
- [x] Restriction par domaine (`@tremplin.dev`)
- [x] Gestion des emails autorisés
- [x] Système de rôles (ADMIN/MEMBER/READER)
- [x] Protection des routes

### Gestion des Projets

- [x] Création/modification/suppression de projets
- [x] Isolation totale des projets
- [x] Membres avec rôles par projet
- [x] Personnalisation (couleur, icône)

### Kanban

- [x] Vue Kanban avec colonnes personnalisables
- [x] Drag & drop des tâches
- [x] Création rapide de tâches
- [x] Assignation multi-utilisateurs
- [x] Priorités visuelles
- [x] Dates d'échéance
- [x] Compteurs (commentaires, images)

### Tâches

- [x] Titre et description Markdown
- [x] Statut obligatoire
- [x] Priorités configurables
- [x] Multi-assignation
- [x] Dates (création, modification, échéance)
- [x] Position pour tri

### Versionnage & Historique

- [x] Historique complet des modifications
- [x] Snapshots JSON de chaque version
- [x] Tracking des changements
- [x] Journal d'activité global

### Notifications

- [x] Notifications in-app
- [x] Types : assignation, mention, changement statut
- [x] Liens directs vers les entités

### Commentaires

- [x] Commentaires Markdown
- [x] Mentions @utilisateur
- [x] Notifications automatiques

## 🎨 Design System

### Couleurs

- **Primary** : Bleu (#0ea5e9) - Actions principales
- **Secondary** : Violet (#a855f7) - Accents
- **Accent** : Orange (#f97316) - Alertes
- **Gris** : Échelle complète pour UI neutre

### Typographie

- **Font principale** : Inter
- **Taille de base** : 16px
- **Hiérarchie** : Bold pour titres, Regular pour corps

### Composants

- Cards avec shadow-sm/md/lg
- Boutons avec états hover/disabled
- Inputs avec focus ring
- Transitions légères (200-300ms)

## 🔧 Scripts disponibles

```bash
# Développement
npm run dev

# Build production
npm run build

# Démarrer en production
npm start

# Base de données
npm run db:push      # Pousser le schéma vers la DB
npm run db:migrate   # Créer une migration
npm run db:studio    # Interface Prisma Studio
npm run db:seed      # Seeder les données
npm run db:reset     # Reset complet de la DB
```

## 🚧 Fonctionnalités à Implémenter

### Priorité Haute

- [ ] Page détail de tâche (modale ou page)
- [ ] Upload et affichage d'images
- [ ] Filtres et tri avancés
- [ ] Recherche globale
- [ ] Vue Liste
- [ ] Vue Timeline

### Priorité Moyenne

- [ ] Templates de tâches
- [ ] Liens extranet (tokens)
- [ ] Export de données
- [ ] Gestion administration complète
- [ ] Préférences utilisateur (thème, vue par défaut)
- [ ] Restauration depuis historique

### Priorité Basse

- [ ] Mode Focus
- [ ] Suggestions IA (optionnel)
- [ ] Webhooks
- [ ] API publique
- [ ] Mode hors-ligne (PWA)

## 🔒 Sécurité

- **Passwords** : Hash bcrypt (10 rounds)
- **Sessions** : JWT via NextAuth
- **CSRF** : Protection native Next.js
- **SQL Injection** : Prisma (requêtes paramétrées)
- **XSS** : React (échappement automatique)
- **Authorization** : Vérification rôles sur chaque action

## 🌐 Déploiement

### Vercel (Recommandé)

```bash
# Installer Vercel CLI
npm i -g vercel

# Déployer
vercel
```

Variables d'environnement à configurer :

- `DATABASE_URL`
- `NEXTAUTH_URL`
- `NEXTAUTH_SECRET`
- `DEFAULT_ALLOWED_DOMAIN`

### Docker

```dockerfile
# À venir
```

## 📊 Performance

- **SSR** : Pages serveur par défaut
- **ISR** : Revalidation incrémentale
- **Server Actions** : Pas de routes API inutiles
- **Optimistic Updates** : À implémenter
- **Lazy Loading** : Images et composants

## 🧪 Tests

```bash
# À venir
npm run test
npm run test:e2e
```

## 📝 Convention de Code

- **TypeScript strict** : Activé
- **ESLint** : Configuration Next.js
- **Naming** :
  - Composants : PascalCase
  - Fonctions : camelCase
  - Fichiers : kebab-case
  - Actions : verbe + nom (createTask, updateProject)

## 🤝 Contribution

1. Fork le projet
2. Créer une branche (`git checkout -b feature/AmazingFeature`)
3. Commit (`git commit -m 'Add AmazingFeature'`)
4. Push (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📄 Licence

Propriétaire - © 2025

## 🆘 Support

Pour toute question : [admin@tremplin.dev](mailto:admin@tremplin.dev)

---

**Construit avec ❤️ par l'équipe Tremplin**
