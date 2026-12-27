# Site catalogue de mobilier de bureau

Site e-commerce « catalogue » : les visiteurs parcourent les produits, composent une sélection et envoient une
demande de commande ou de devis. **Aucun prix n'est affiché.**

Technologies : Next.js (App Router), React, Tailwind CSS, PostgreSQL via Drizzle ORM.

## Pages

| Adresse | Contenu |
| --- | --- |
| `/` | Accueil : bannière, univers, produits populaires, présentation, engagements, WhatsApp |
| `/catalogue`, `/catalogue/[categorie]` | Catalogue avec recherche et filtre par catégorie |
| `/produit/[slug]` | Fiche produit : galerie, référence, description, caractéristiques, « Commander » |
| `/panier` | « Ma sélection » (panier sans prix) + formulaire de commande |
| `/devis` | Demande de devis |
| `/contact`, `/a-propos` | Coordonnées, formulaire de contact, présentation de l'entreprise |
| adresse privée | Administration : produits, commandes et demandes, paramètres, sécurité |

## Administration

L'administration n'est accessible qu'à une **adresse privée** (par exemple `/gestion-privee-xxxxxx`), générée au
premier démarrage et modifiable (variable `ADMIN_PATH` ou page *Sécurité*). L'adresse `/admin` répond 404 et
aucun lien du site n'y mène. Ce masquage est une discrétion, pas une protection : la protection vient du mot de
passe, de la double authentification et des contrôles côté serveur.

- **Première connexion** : un code de configuration à usage unique est exigé pour créer le mot de passe
  (affiché une fois dans la sortie du serveur au premier démarrage ; `node scripts/admin-acces.mjs code`
  pour en obtenir un nouveau). Ouvrez l'adresse dans un onglet à part.
- **Sécurité** : double authentification (TOTP), sessions ouvertes, journal de sécurité, adresse de l'administration.
- **Paramètres** : nom de l'entreprise, téléphone, numéro WhatsApp, e-mail, adresse, horaires, Messenger.
  Les horaires et le lien Messenger sont facultatifs : laissés vides, ils ne sont pas affichés sur le site.
- **Produits** : ajout, modification, suppression, photos (envoi de fichiers ou lien https), caractéristiques,
  mise en avant « populaire », masquage.
- **Commandes & demandes** : coordonnées des clients, produits demandés, statut, note interne, export CSV.

Rapport d'audit, risques résiduels, procédures (récupération d'accès, sauvegarde) et checklist de mise en
production : [`docs/securite.md`](docs/securite.md).

Le catalogue fourni au premier démarrage est un jeu de démonstration (`src/db/seed-data.ts`, photos Pexels) :
remplacez-le par vos produits depuis l'administration.

## Assistant IA

Un assistant de chat est affiché en bas à droite des pages publiques (français, wolof, autres langues sur
demande) : recherche dans le catalogue, fiches produits illustrées, aide au remplissage du formulaire de
commande, orientation vers le devis, voix en option. Il se connecte à votre agent IA via un service serveur
dédié ; sans clé d'API il fonctionne en « mode guidé » (réponses automatiques, sans IA).

Connexion de l'agent : administration → *Paramètres* → **Assistant IA** → collez la clé privée de l'agent, puis
« Enregistrer et tester ». Détails, variables d'environnement et dépannage : [`docs/assistant-ia.md`](docs/assistant-ia.md).

## Variables d'environnement

| Variable | Rôle |
| --- | --- |
| `DATABASE_URL` | Connexion PostgreSQL (obligatoire) |
| `NEXT_PUBLIC_SITE_URL` | Adresse publique du site, ex. `https://ndiambourequipement.com` (recommandé en production : liens canoniques, sitemap) |
| `ADMIN_PASSWORD` | Mot de passe administrateur initial (facultatif) |
| `AI_AGENT_API_KEY` | Clé privée de l'API de l'agent IA (secret) ; peut aussi être saisie dans l'administration — voir `docs/assistant-ia.md` |

## Organisation du code

```
src/app/(site)/      pages publiques (en-tête, pied de page, sélection, WhatsApp)
src/app/admin/       pages de l'administration
src/app/api/         routes API (demandes publiques, recherche, images, administration)
src/components/      composants d'interface (admin/ pour l'administration)
src/db/              schéma Drizzle, initialisation de la base, catalogue de démonstration
src/lib/             catégories, paramètres, catalogue, authentification, utilitaires
src/lib/assistant/   service de l'assistant IA (connecteur de l'agent, recherche, garde-fou, textes)
src/components/assistant/  interface de chat
```

Les neuf catégories sont définies dans `src/lib/categories.ts`.

## Commandes utiles

```bash
npm run dev                 # développement
npm run build && npm start  # production
npx drizzle-kit push        # appliquer le schéma (les tables sont aussi créées au premier démarrage)
```

## Sécurité

- Mot de passe haché (scrypt), sessions stockées hachées, cookie `httpOnly`.
- Routes d'administration protégées (session + en-tête anti-CSRF), tentatives de connexion limitées.
- Formulaires publics validés côté serveur, limités en fréquence, avec champ piège anti-robots.
- Images envoyées : type vérifié par signature, taille limitée.

À prévoir selon vos besoins : notification par e-mail des nouvelles demandes (non incluse : elles sont
consultables dans l'administration) et mentions légales / politique de confidentialité.
