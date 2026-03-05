# Cas d'utilisation — TogoLogement

---

## 1. Diagramme d'architecture

![Architecture](diagrams/architecture.png)

---

## 2. Cas d'utilisation par acteur

### 2.1 Visiteur (non connecté)

![Cas d'utilisation - Visiteur](diagrams/uc-visiteur.png)

| # | Cas d'utilisation | Description | Préconditions | Postconditions |
|---|-------------------|-------------|---------------|----------------|
| CU-V01 | Consulter la page d'accueil | Le visiteur accède à la page d'accueil avec les biens mis en avant, les statistiques et le guide d'utilisation | Aucune | Page affichée |
| CU-V02 | Rechercher un bien | Le visiteur saisit un mot-clé dans la barre de recherche (recherche sur titre FR/EN) | Aucune | Liste filtrée affichée |
| CU-V03 | Filtrer les annonces | Le visiteur applique des filtres : type de bien, ville, prix, pièces, meublé, statut, type de transaction | Aucune | Liste filtrée en temps réel |
| CU-V04 | Trier les résultats | Le visiteur trie par : plus récent, prix croissant/décroissant, surface | Au moins un résultat | Liste réordonnée |
| CU-V05 | Basculer grille/carte | Le visiteur alterne entre la vue grille (cartes) et la vue carte interactive | Page annonces | Affichage modifié |
| CU-V06 | Voir le détail d'un bien | Le visiteur clique sur un bien pour voir : galerie, caractéristiques, équipements, carte, contact | Bien existant | Vue compteur +1, page détail affichée |
| CU-V07 | Voir la carte interactive | Le visiteur accède à la carte plein écran avec les marqueurs de tous les biens | Aucune | Carte avec marqueurs |
| CU-V08 | Contacter un propriétaire | Le visiteur remplit le formulaire de contact (nom, email, téléphone, message) | Page détail d'un bien | Message envoyé, compteur contact +1 |
| CU-V09 | Contacter via WhatsApp/Téléphone | Le visiteur clique sur le bouton WhatsApp ou appel direct | Page détail, numéro disponible | Redirection vers WhatsApp/téléphone |
| CU-V10 | S'inscrire | Le visiteur crée un compte avec nom, email, téléphone, mot de passe | Aucune | Compte ROLE_OWNER créé, connexion auto |
| CU-V11 | Se connecter | Le visiteur se connecte avec email et mot de passe | Compte existant et actif | Token JWT, redirection vers dashboard |
| CU-V12 | Changer la langue | Le visiteur bascule entre français et anglais | Aucune | Interface traduite, préférence sauvegardée |

---

### 2.2 Propriétaire (ROLE_OWNER)

![Cas d'utilisation - Propriétaire](diagrams/uc-proprietaire.png)

| # | Cas d'utilisation | Description | Préconditions | Postconditions |
|---|-------------------|-------------|---------------|----------------|
| CU-P01 | Voir son tableau de bord | Le propriétaire consulte ses statistiques : total biens, disponibles, loués, vues, contacts, demandes en attente | Connecté en tant que propriétaire | Dashboard affiché |
| CU-P02 | Publier un bien | Le propriétaire remplit le formulaire complet : titre FR/EN, description, type, prix, localisation, caractéristiques, équipements, contact | Connecté | Bien créé, propriétaire auto-assigné, contact pré-rempli |
| CU-P03 | Modifier un bien | Le propriétaire modifie les informations d'un de ses biens | Propriétaire du bien | Bien mis à jour |
| CU-P04 | Supprimer un bien | Le propriétaire supprime un de ses biens après confirmation | Propriétaire du bien | Bien et images supprimés |
| CU-P05 | Uploader des images | Le propriétaire ajoute des photos à un bien (JPEG, PNG, WebP, GIF, max 5 Mo) | Propriétaire du bien | Images uploadées avec nom unique |
| CU-P06 | Supprimer une image | Le propriétaire supprime une photo d'un bien | Propriétaire du bien, image existante | Image supprimée du serveur et de la BDD |
| CU-P07 | Voir les demandes de location | Le propriétaire consulte les demandes reçues sur ses biens avec les détails du locataire | Connecté, a des biens | Liste des demandes |
| CU-P08 | Accepter une demande | Le propriétaire accepte une demande de location | Demande en attente sur son bien | Contrat PDF généré, demande acceptée, propriétaire signe auto |
| CU-P09 | Refuser une demande | Le propriétaire refuse avec un motif obligatoire | Demande en attente sur son bien | Demande refusée, motif visible par le locataire |
| CU-P10 | Voir les contrats | Le propriétaire consulte ses contrats actifs | Connecté | Liste des contrats |
| CU-P11 | Télécharger un contrat PDF | Le propriétaire télécharge le PDF d'un contrat | Contrat existant | Fichier PDF téléchargé |
| CU-P12 | Confirmer un paiement | Le propriétaire marque un paiement comme reçu (méthode + statut) | Contrat signé par le locataire | Paiement marqué, si payé → bien = loué, contrat = actif |

---

### 2.3 Locataire (utilisateur connecté)

![Cas d'utilisation - Locataire](diagrams/uc-locataire.png)

| # | Cas d'utilisation | Description | Préconditions | Postconditions |
|---|-------------------|-------------|---------------|----------------|
| CU-L01 | Faire une demande de location | Le locataire remplit le formulaire : occupants, profession, animaux, motif, date, durée, message | Connecté, bien disponible en location, pas son propre bien, pas de doublon en attente | Demande créée en statut "en attente" |
| CU-L02 | Voir ses demandes | Le locataire consulte la liste de ses demandes avec leur statut | Connecté | Liste affichée |
| CU-L03 | Annuler une demande | Le locataire annule une demande qu'il a faite | Demande en attente | Statut → annulée |
| CU-L04 | Voir le motif de refus | Le locataire consulte la raison du refus de sa demande | Demande refusée | Motif affiché |
| CU-L05 | Signer un contrat | Le locataire signe électroniquement un contrat | Contrat en attente de signature | Statut → signé, date de signature enregistrée |
| CU-L06 | Effectuer un paiement | Le locataire choisit une méthode de paiement (espèces, virement, mobile money, chèque) | Contrat signé | Paiement enregistré |
| CU-L07 | Télécharger le contrat PDF | Le locataire télécharge le PDF de son contrat | Contrat existant | Fichier PDF téléchargé |

---

### 2.4 Administrateur (ROLE_ADMIN)

![Cas d'utilisation - Admin](diagrams/uc-admin.png)

| # | Cas d'utilisation | Description | Préconditions | Postconditions |
|---|-------------------|-------------|---------------|----------------|
| CU-A01 | Voir le tableau de bord | L'admin consulte les statistiques globales : total biens, disponibles, loués, propriétaires | Connecté en tant qu'admin | Dashboard affiché |
| CU-A02 | Gérer tous les biens | L'admin peut créer, modifier, supprimer n'importe quel bien | Connecté admin | CRUD complet sur tous les biens |
| CU-A03 | Mettre en avant un bien | L'admin marque un bien comme "featured" pour l'afficher en page d'accueil | Connecté admin | Bien mis en avant |
| CU-A04 | Voir les utilisateurs | L'admin consulte la liste des utilisateurs avec rôle, nombre de biens, date d'inscription | Connecté admin | Liste affichée |
| CU-A05 | Activer/Désactiver un compte | L'admin active ou désactive un compte utilisateur | Connecté admin, utilisateur non admin | Compte activé/désactivé, utilisateur bloqué si désactivé |

---

## 3. Flux de location (processus complet)

![Flux de location](diagrams/flux-location.png)

### Description détaillée du flux

**Étape 1 — Demande**
1. Le locataire consulte un bien disponible en location
2. Il vérifie que ce n'est pas son propre bien et qu'il n'a pas déjà une demande en attente
3. Il remplit le formulaire (occupants, profession, animaux, motif, date, durée, message)
4. La demande est créée en statut **EN ATTENTE**

**Étape 2 — Décision du propriétaire**
- **Acceptation** :
  1. Le propriétaire accepte la demande
  2. Un contrat PDF est généré automatiquement (via Dompdf)
  3. Le propriétaire est considéré comme ayant signé
  4. La demande passe en statut **ACCEPTÉE**
- **Refus** :
  1. Le propriétaire saisit un motif obligatoire
  2. La demande passe en statut **REFUSÉE**
- **Annulation** (par le locataire) :
  1. Le locataire peut annuler tant que la demande est en attente
  2. La demande passe en statut **ANNULÉE**

**Étape 3 — Signature**
1. Le locataire consulte le contrat généré
2. Il signe électroniquement
3. Le contrat passe en statut **SIGNÉ**

**Étape 4 — Paiement**
1. Le locataire choisit une méthode de paiement (espèces, virement, mobile money, chèque)
2. Le propriétaire confirme la réception du paiement
3. Le contrat passe en statut **ACTIF**
4. Le bien passe automatiquement en statut **LOUÉ**

---

## 4. Scénarios détaillés

### CU-V10 : S'inscrire

| Élément | Détail |
|---------|--------|
| **Acteur** | Visiteur |
| **Précondition** | Aucune |
| **Scénario principal** | 1. Le visiteur clique sur "S'inscrire" 2. Il remplit : nom, email, téléphone (optionnel), mot de passe 3. Le système vérifie l'unicité de l'email 4. Le compte est créé avec ROLE_OWNER 5. Le système connecte automatiquement l'utilisateur 6. Redirection vers le dashboard propriétaire |
| **Scénario alternatif** | 3a. L'email existe déjà → message d'erreur |
| **Postcondition** | Compte créé, utilisateur connecté |

### CU-P02 : Publier un bien

| Élément | Détail |
|---------|--------|
| **Acteur** | Propriétaire |
| **Précondition** | Connecté en tant que propriétaire |
| **Scénario principal** | 1. Le propriétaire clique sur "Nouveau bien" 2. Il remplit le formulaire (titre FR/EN, description, type, prix, ville, caractéristiques, équipements) 3. Il uploade des images 4. Le système assigne automatiquement le propriétaire 5. Les infos de contact sont pré-remplies depuis le profil 6. Le bien est créé avec statut "disponible" |
| **Scénario alternatif** | 3a. Image trop lourde (>5 Mo) → message d'erreur 3b. Format non supporté → message d'erreur |
| **Postcondition** | Bien créé, visible dans les annonces |

### CU-L01 : Faire une demande de location

| Élément | Détail |
|---------|--------|
| **Acteur** | Locataire |
| **Précondition** | Connecté, bien disponible en location |
| **Scénario principal** | 1. Le locataire ouvre la page détail d'un bien 2. Il clique sur "Demander à louer" 3. Il remplit : occupants, profession, animaux, motif, date souhaitée, durée, message 4. Le système vérifie les contraintes (pas son bien, pas de doublon, bien disponible) 5. La demande est créée en statut "en attente" 6. Le propriétaire est notifié |
| **Scénario alternatif** | 4a. C'est son propre bien → refus 4b. Demande en attente existante → refus 4c. Bien non disponible ou non en location → refus |
| **Postcondition** | Demande créée, visible par le propriétaire |

### CU-P08 : Accepter une demande

| Élément | Détail |
|---------|--------|
| **Acteur** | Propriétaire |
| **Précondition** | Demande en attente sur un de ses biens |
| **Scénario principal** | 1. Le propriétaire consulte les demandes reçues 2. Il examine les détails du locataire 3. Il clique sur "Accepter" 4. Le système génère automatiquement un contrat PDF (Dompdf) 5. La demande passe en statut "acceptée" 6. Le contrat est créé avec les infos du bien (loyer, caution) 7. Le propriétaire est considéré comme ayant signé |
| **Postcondition** | Contrat PDF généré, en attente de signature du locataire |

### CU-A05 : Désactiver un compte

| Élément | Détail |
|---------|--------|
| **Acteur** | Administrateur |
| **Précondition** | Connecté en tant qu'admin |
| **Scénario principal** | 1. L'admin consulte la liste des utilisateurs 2. Il clique sur "Désactiver" pour un utilisateur 3. Le compte passe en statut inactif 4. L'utilisateur ne peut plus se connecter (UserChecker) |
| **Scénario alternatif** | 2a. L'utilisateur est admin → action impossible |
| **Postcondition** | Compte désactivé, connexion bloquée |
