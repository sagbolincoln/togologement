# Cahier des Charges — TogoLogement

**Plateforme de recherche et gestion de logements au Togo**

**Version :** 1.0
**Date :** 05 mars 2026

---

## 1. Présentation du projet

### 1.1 Contexte

Le marché immobilier togolais manque d'une plateforme centralisée permettant aux propriétaires de publier leurs biens et aux locataires/acheteurs de les trouver facilement. Les recherches se font principalement par le bouche-à-oreille ou via les réseaux sociaux, sans outil dédié.

### 1.2 Objectif

TogoLogement est une plateforme web bilingue (français/anglais) permettant :
- Aux **visiteurs** de rechercher des logements à louer ou acheter au Togo
- Aux **propriétaires** de publier et gérer leurs biens immobiliers
- Aux **locataires** de faire des demandes de location et signer des contrats en ligne
- Aux **administrateurs** de superviser l'ensemble de la plateforme

### 1.3 Périmètre

La plateforme couvre les villes principales du Togo : Lomé, Kara, Sokodé, Kpalimé, Atakpamé et Tsévié.

---

## 2. Acteurs et rôles

| Rôle | Description |
|------|-------------|
| **Visiteur** | Utilisateur non connecté. Peut consulter les annonces, rechercher, filtrer, voir la carte et contacter les propriétaires. |
| **Propriétaire (ROLE_OWNER)** | Utilisateur inscrit. Publie et gère ses biens, traite les demandes de location, gère les contrats. |
| **Locataire (ROLE_USER)** | Utilisateur connecté. Fait des demandes de location, signe des contrats, effectue des paiements. |
| **Administrateur (ROLE_ADMIN)** | Gestion complète : propriétés, utilisateurs, modération. |

L'inscription est libre et crée un compte propriétaire par défaut. Un administrateur peut désactiver un compte (l'utilisateur ne peut plus se connecter).

---

## 3. Fonctionnalités

### 3.1 Module public (visiteurs)

#### 3.1.1 Page d'accueil
- Section héro avec barre de recherche
- Annonces mises en avant (locations et ventes séparées, carrousel)
- Section "Comment ça marche" en 3 étapes (chercher, visiter, emménager)
- Statistiques de la plateforme (nombre de biens, villes, utilisateurs)
- Section incitant les propriétaires à publier

#### 3.1.2 Recherche et filtrage
- **Recherche textuelle** avec debounce
- **Filtres** :
  - Type de transaction : location / achat
  - Type de bien : appartement, maison, chambre, studio, villa
  - Ville
  - Fourchette de prix (min/max)
  - Nombre de pièces (1 à 5+)
  - Meublé / non meublé
  - Statut : disponible, loué, vendu
- **Tri** : plus récent, prix croissant/décroissant, surface décroissante
- **Affichage** : grille de cartes ou vue carte interactive (toggle)

#### 3.1.3 Vue carte
- Carte interactive plein écran (Leaflet / OpenStreetMap)
- Marqueurs sur chaque bien avec popup de prévisualisation
- Filtres et recherche disponibles sur la carte

#### 3.1.4 Détail d'un bien
- Galerie d'images avec carrousel et navigation
- Caractéristiques : pièces, chambres, salles de bain, surface, étage, meublé
- Équipements avec icônes (wifi, clim, parking, piscine, jardin, sécurité, groupe électrogène, citerne, balcon, cuisine, buanderie)
- Localisation sur carte interactive
- Formulaire de contact (nom, email, téléphone, message)
- Boutons d'appel direct et WhatsApp
- Biens similaires recommandés
- Compteur de vues (incrémenté automatiquement)
- Modal de demande de location (si connecté)

#### 3.1.5 Contact
- Formulaire de contact avec validation
- Incrémentation du compteur de contacts du bien

### 3.2 Module authentification

#### 3.2.1 Inscription
- Champs : nom (2-255 car.), email (unique), téléphone (optionnel), mot de passe (6-255 car.)
- Création automatique d'un compte propriétaire (ROLE_OWNER)
- Connexion automatique après inscription

#### 3.2.2 Connexion
- Email + mot de passe
- Authentification JWT (JSON Web Token)
- Redirection automatique selon le rôle (admin → /admin, owner → /owner, tenant → /tenant)
- Déconnexion automatique à l'expiration du token (401)

#### 3.2.3 Protection des routes
- Routes admin : ROLE_ADMIN requis
- Routes propriétaire : ROLE_OWNER requis
- Routes locataire : authentification requise
- Vérification du statut actif du compte à chaque connexion

### 3.3 Module propriétaire

#### 3.3.1 Tableau de bord
- Statistiques : total biens, disponibles, loués, vues totales, contacts, demandes en attente
- Interface à onglets : Propriétés / Demandes / Contrats

#### 3.3.2 Gestion des biens
- **Création/modification** d'un bien :
  - Titre (FR + EN)
  - Description (FR + EN)
  - Type de bien et de transaction
  - Prix et devise (FCFA, EUR, USD)
  - Localisation : ville, quartier, adresse, coordonnées GPS
  - Caractéristiques : pièces, chambres, SDB, surface, étage, meublé
  - Équipements (sélection multiple parmi 12 options)
  - Contact : nom, téléphone, email, WhatsApp
  - Option "négociable" (pour les ventes)
  - Upload d'images multiples (JPEG, PNG, WebP, GIF — max 5 Mo/image)
- **Suppression** avec confirmation
- Le propriétaire et les infos de contact sont auto-renseignés à la création

#### 3.3.3 Gestion des demandes de location
- Liste des demandes reçues sur ses biens
- Détails du locataire : nom, email, profession, nombre d'occupants, animaux, motif de déménagement, date souhaitée, durée
- **Accepter** une demande → génération automatique d'un contrat (PDF)
- **Refuser** avec motif obligatoire

#### 3.3.4 Gestion des contrats
- Liste des contrats actifs
- Détails : loyer mensuel, caution, dates, statut du paiement
- Téléchargement du PDF du contrat
- Mise à jour du statut de paiement (méthode + statut)
- Quand le paiement est marqué "payé" → le bien passe en statut "loué" et le contrat en "actif"

### 3.4 Module locataire

#### 3.4.1 Demande de location
- Depuis la page détail d'un bien disponible en location
- Formulaire : occupants, profession, animaux (oui/non), motif, date souhaitée, durée (3-36 mois), message
- Restrictions : pas de demande sur son propre bien, pas de doublon en attente

#### 3.4.2 Suivi des demandes
- Liste de ses demandes avec statut (en attente, acceptée, refusée, annulée)
- Possibilité d'annuler une demande en attente
- Affichage du motif de refus le cas échéant

#### 3.4.3 Contrats
- Signature électronique du contrat
- Paiement avec choix de méthode (espèces, virement, mobile money, chèque)
- Téléchargement du PDF

### 3.5 Module administration

#### 3.5.1 Tableau de bord
- Statistiques : total biens, disponibles, loués, nombre de propriétaires

#### 3.5.2 Gestion des biens
- CRUD complet sur tous les biens (pas seulement les siens)
- Peut marquer un bien comme "mis en avant" (featured)
- Table avec colonnes : titre, type, prix, statut, ville, vues, contacts

#### 3.5.3 Gestion des utilisateurs
- Liste des utilisateurs avec rôle, nombre de biens, date d'inscription
- Activation / désactivation d'un compte
- Statistiques : total utilisateurs, propriétaires, admins

---

## 4. Données

### 4.1 Entités principales

#### Utilisateur (User)
| Champ | Type | Contraintes |
|-------|------|-------------|
| email | varchar(180) | Unique, obligatoire |
| password | varchar(255) | 6-255 caractères |
| name | varchar(255) | 2-255 caractères |
| phone | varchar(50) | Optionnel |
| roles | json | ROLE_USER par défaut |
| active | boolean | true par défaut |
| createdAt | datetime | Auto |

#### Bien immobilier (Property)
| Champ | Type | Contraintes |
|-------|------|-------------|
| titleFr / titleEn | varchar(255) | Obligatoire |
| descriptionFr / descriptionEn | text | — |
| type | varchar(20) | apartment, house, room, studio, villa |
| listingType | varchar(20) | location, achat |
| status | varchar(20) | available, rented, sold |
| price | int | > 0 |
| currency | varchar(10) | FCFA, EUR, USD |
| city | relation | Obligatoire |
| neighborhood / address | varchar(255) | — |
| latitude / longitude | decimal(10,7) | — |
| rooms / bedrooms / bathrooms | int | >= 0 |
| surface | int | > 0 |
| floor | int | 0 par défaut |
| furnished / featured / negotiable | boolean | false par défaut |
| contactName / contactPhone | varchar | — |
| contactEmail / contactWhatsapp | varchar | Optionnel |
| viewCount / contactCount | int | 0, incrémentation atomique |
| amenities | relation M-N | — |
| images | relation 1-N | Cascade, orphanRemoval |
| owner | relation M-1 | Auto-assigné |

#### Image (PropertyImage)
| Champ | Type | Contraintes |
|-------|------|-------------|
| filename | varchar(255) | Nom unique généré |
| position | int | Ordre d'affichage |
| property | relation | Cascade delete |

Upload : JPEG, PNG, WebP, GIF — max 5 Mo — nommage unique (Vich Uploader)

#### Ville (City)
| Champ | Type | Contraintes |
|-------|------|-------------|
| name | varchar(100) | — |
| slug | varchar(100) | Unique |
| latitude / longitude | decimal(10,7) | — |

6 villes : Lomé, Kara, Sokodé, Kpalimé, Atakpamé, Tsévié

#### Equipement (Amenity)
| Champ | Type | Contraintes |
|-------|------|-------------|
| code | varchar(50) | Unique |
| labelFr / labelEn | varchar(100) | — |
| icon | varchar(50) | — |

12 équipements : wifi, clim, parking, piscine, jardin, sécurité, groupe électrogène, citerne, meublé, balcon, cuisine, buanderie

#### Demande de location (RentalRequest)
| Champ | Type | Contraintes |
|-------|------|-------------|
| property | relation | Obligatoire |
| tenant | relation | Obligatoire |
| status | varchar(20) | pending, accepted, rejected, cancelled |
| message | text | Optionnel |
| rejectionReason | text | Optionnel |
| desiredMoveInDate | date | Optionnel |
| duration | int | > 0 (mois) |
| occupants | int | > 0 |
| profession | varchar(255) | Optionnel |
| hasPets | varchar(10) | yes / no |
| moveReason | varchar(100) | Optionnel |

#### Contrat (Contract)
| Champ | Type | Contraintes |
|-------|------|-------------|
| rentalRequest | relation 1-1 | Unique |
| property / owner / tenant | relations | Obligatoire |
| startDate / endDate | date | — |
| monthlyRent | int | > 0 |
| deposit | int | >= 0 |
| status | varchar(30) | draft, pending_signature, signed, active, terminated |
| tenantSignedAt / ownerSignedAt | datetime | Nullable |
| paymentMethod | varchar(20) | cash, bank_transfer, mobile_money, check |
| paymentStatus | varchar(20) | unpaid, partial, paid |
| pdfFilename | varchar(255) | Généré automatiquement |
| terms | text | Conditions particulières |

---

## 5. Architecture technique

### 5.1 Stack

| Couche | Technologie |
|--------|-------------|
| **Frontend** | React 18, Vite, Tailwind CSS |
| **State management** | Zustand |
| **Internationalisation** | i18next |
| **Cartes** | Leaflet / React Leaflet / OpenStreetMap |
| **Animations** | Framer Motion |
| **Formulaires** | React Hook Form |
| **Carrousels** | Swiper |
| **Icônes** | Lucide React |
| **Notifications** | React Hot Toast |
| **Backend** | Symfony 6.4, PHP 8.1 |
| **API** | API Platform 3 |
| **ORM** | Doctrine |
| **Auth** | JWT (Lexik Bundle) |
| **Upload** | Vich Uploader |
| **PDF** | Dompdf |
| **BDD** | MySQL 8.0 |
| **Infra dev** | Docker (projet séparé `infra/`) |

### 5.2 Organisation du projet

```
Logement/
├── infra/                  # Infrastructure Docker (MySQL + phpMyAdmin)
│   ├── docker-compose.yml
│   ├── start
│   └── my.cnf
├── api/                    # Backend Symfony
│   ├── src/
│   │   ├── Entity/         # Entités Doctrine
│   │   ├── Controller/     # Contrôleurs (auth, contact, upload, rental, contract)
│   │   ├── State/          # Processeurs API Platform
│   │   ├── Security/       # UserChecker
│   │   ├── Service/        # Génération PDF
│   │   └── DataFixtures/   # Données de test
│   ├── config/
│   ├── migrations/
│   └── public/uploads/     # Images et PDFs
└── frontend/               # Frontend React
    ├── src/
    │   ├── pages/          # 14 pages
    │   ├── components/     # Composants par domaine
    │   ├── store/          # 5 stores Zustand
    │   ├── services/       # Couche API
    │   ├── layouts/        # 4 layouts (Root, Admin, Owner, Tenant)
    │   ├── hooks/          # Hooks personnalisés
    │   └── i18n/           # Configuration i18n
    └── public/locales/     # Fichiers de traduction FR/EN
```

### 5.3 API

- **Base URL** : `http://localhost:8000/api`
- **Format** : JSON-LD (API Platform)
- **Authentification** : JWT Bearer token
- **Pagination** : 30 éléments par page
- **CORS** : Autorisé pour localhost

### 5.4 Infrastructure de développement

Le dossier `infra/` est un projet séparé qui fournit les services d'infrastructure via Docker :
- **MySQL 8.0** — optimisé pour le dev (pas de double write, flush log désactivé)
- **phpMyAdmin** — accessible sur le port 8081
- **Réseau Docker externe** `togologement` — les autres services s'y connectent
- MySQL sans mot de passe root en dev
- Script `./start` pour démarrer/arrêter les services

---

## 6. Interfaces utilisateur

### 6.1 Principes
- **Mobile-first** : design responsive (breakpoints : 640, 768, 1024, 1280, 1536 px)
- **Bilingue** : français / anglais avec détection automatique de la langue du navigateur
- **Accessibilité** : HTML sémantique, labels ARIA, contrastes conformes WCAG

### 6.2 Pages

| Page | URL | Accès |
|------|-----|-------|
| Accueil | `/` | Public |
| Annonces | `/listings` | Public |
| Carte | `/map` | Public |
| Détail bien | `/property/:id` | Public |
| Connexion | `/login` | Public |
| Inscription | `/register` | Public |
| Dashboard admin | `/admin` | ROLE_ADMIN |
| Formulaire bien (admin) | `/admin/new`, `/admin/edit/:id` | ROLE_ADMIN |
| Gestion utilisateurs | `/admin/users` | ROLE_ADMIN |
| Dashboard propriétaire | `/owner` | ROLE_OWNER |
| Formulaire bien (proprio) | `/owner/new`, `/owner/edit/:id` | ROLE_OWNER |
| Dashboard locataire | `/tenant` | Authentifié |
| Contrats locataire | `/tenant/contracts` | Authentifié |
| 404 | `/*` | Public |

---

## 7. Règles métier

1. **Inscription** : gratuite, crée un compte ROLE_OWNER. Email unique.
2. **Publication** : le propriétaire est automatiquement assigné au bien créé. Les infos de contact sont pré-remplies depuis le profil.
3. **Demande de location** : uniquement sur les biens disponibles en location. Pas sur son propre bien. Pas de doublon en attente.
4. **Acceptation** : génère automatiquement un contrat PDF. Le propriétaire signe à l'acceptation.
5. **Refus** : motif obligatoire, visible par le locataire.
6. **Annulation** : seul le locataire peut annuler, uniquement si la demande est en attente.
7. **Signature** : le locataire signe le contrat → statut "signé".
8. **Paiement** : quand marqué "payé" → bien passe en "loué", contrat en "actif".
9. **Désactivation** : un admin peut désactiver un compte → l'utilisateur ne peut plus se connecter.
10. **Compteurs** : les vues et contacts sont incrémentés de manière atomique.
11. **Images** : max 5 Mo, formats JPEG/PNG/WebP/GIF, nommage unique automatique.

---

## 8. Jeux de données de test (fixtures)

| Données | Quantité | Détails |
|---------|----------|---------|
| Villes | 6 | Lomé, Kara, Sokodé, Kpalimé, Atakpamé, Tsévié |
| Équipements | 12 | wifi, clim, parking, piscine, jardin, sécurité... |
| Admin | 1 | admin@togologement.com / password |
| Propriétaires | 3 | kofi@email.com, ama@email.com, yao@email.com / password |
| Locataire | 1 | tenant@email.com / password |
| Biens | 18 | 13 locations + 5 ventes (1 vendu) |
| Demandes | 3 | 1 en attente, 1 acceptée, 1 refusée |
| Contrats | 1 | Signé, actif, payé |

---

## 9. Déploiement et mise en route

### Développement

```bash
# 1. Infrastructure (une seule fois : docker network create togologement)
cd infra && ./start start

# 2. Backend
cd api && bash setup.sh && php -S localhost:8000 -t public

# 3. Frontend
cd frontend && npm run dev
```

### Accès

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| API | http://localhost:8000/api |
| Documentation API | http://localhost:8000/api/docs |
| phpMyAdmin | http://localhost:8081 |
