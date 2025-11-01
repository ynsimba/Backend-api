# API Backend - Système de Gestion de Restaurant

API REST avec authentification JWT et gestion des rôles.

## Installation

```bash
npm install
```

## Configuration

Créez un fichier `.env` à la racine du projet avec les variables suivantes :

```env
DATABASE_URL="postgresql://user:password@localhost:5432/database_name?schema=public"
JWT_SECRET="your-secret-key-change-this-in-production"
JWT_EXPIRES_IN="7d"
PORT=3001
NODE_ENV=development
FRONTEND_URL="http://localhost:3000"
```

## Démarrage

```bash
# Développement
npm run dev

# Production
npm start
```

## Authentification

L'authentification utilise JWT stocké dans des cookies HTTP-only.

### Endpoints d'authentification

- `POST /api/auth/login` - Connexion
  ```json
  {
    "email": "user@example.com",
    "password": "password"
  }
  ```

- `POST /api/auth/logout` - Déconnexion (nécessite authentification)
- `GET /api/auth/me` - Récupérer l'utilisateur connecté (nécessite authentification)

## Structure des Routes

Toutes les routes sont préfixées par `/api/`.

### Employés (`/api/employes`)
- `GET /` - Liste des employés (admin uniquement)
- `GET /:id` - Détails d'un employé (admin uniquement)
- `POST /` - Créer un employé (admin uniquement)
- `PUT /:id` - Mettre à jour un employé (admin uniquement)
- `DELETE /:id` - Archiver un employé (admin uniquement)

### Produits (`/api/produits`)
- `GET /` - Liste des produits
- `GET /:id` - Détails d'un produit
- `POST /` - Créer un produit (admin, vendeur)
- `PUT /:id` - Mettre à jour un produit (admin, vendeur)
- `DELETE /:id` - Supprimer un produit (admin)

### Ingrédients (`/api/ingredients`)
- `GET /` - Liste des ingrédients
- `GET /:id` - Détails d'un ingrédient
- `POST /` - Créer un ingrédient (admin, cuisinier)
- `PUT /:id` - Mettre à jour un ingrédient (admin, cuisinier)
- `DELETE /:id` - Supprimer un ingrédient (admin)

### Mouvements de Stock (`/api/mouvements-stock`)
- `GET /` - Liste des mouvements
- `GET /:id` - Détails d'un mouvement
- `POST /` - Créer un mouvement (admin, cuisinier)
- `DELETE /:id` - Supprimer un mouvement (admin)

### Ventes (`/api/ventes`)
- `GET /` - Liste des ventes
- `GET /:id` - Détails d'une vente
- `POST /` - Créer une vente (admin, vendeur, caissier)
- `PUT /:id` - Mettre à jour une vente (admin, vendeur, caissier)
- `DELETE /:id` - Annuler une vente (admin, caissier)

### Tables (`/api/tables`)
- `GET /` - Liste des tables
- `GET /:id` - Détails d'une table
- `POST /` - Créer une table (admin, vendeur)
- `PUT /:id` - Mettre à jour une table (admin, vendeur)
- `DELETE /:id` - Supprimer une table (admin)

### Commandes de Table (`/api/commandes-table`)
- `GET /` - Liste des commandes
- `GET /:id` - Détails d'une commande
- `PUT /:id/fermer` - Fermer une commande (admin, vendeur, caissier)
- `PUT /:id/annuler` - Annuler une commande (admin, vendeur, caissier)

### Dépenses (`/api/depenses`)
- `GET /` - Liste des dépenses
- `GET /:id` - Détails d'une dépense
- `POST /` - Créer une dépense (admin, caissier)
- `PUT /:id` - Mettre à jour une dépense (admin, caissier)
- `DELETE /:id` - Supprimer une dépense (admin)

### Recettes (`/api/recettes`)
- `GET /` - Liste des recettes
- `GET /:id` - Détails d'une recette
- `POST /` - Créer une recette (admin, caissier)
- `PUT /:id` - Mettre à jour une recette (admin, caissier)
- `DELETE /:id` - Supprimer une recette (admin)

### Horaires (`/api/horaires`)
- `GET /` - Liste des horaires
- `GET /:id` - Détails d'un horaire
- `POST /` - Créer un horaire (admin)
- `PUT /:id` - Mettre à jour un horaire (admin)
- `DELETE /:id` - Supprimer un horaire (admin)

### Permissions (`/api/permissions`)
- `GET /` - Liste des permissions (admin)
- `GET /:id` - Détails d'une permission (admin)
- `POST /` - Créer une permission (admin)
- `PUT /:id` - Mettre à jour une permission (admin)
- `DELETE /:id` - Supprimer une permission (admin)

### Comptes (`/api/comptes`)
- `GET /` - Liste des comptes (admin, caissier)
- `GET /solde` - Récupérer le solde actuel (admin, caissier)
- `GET /:id` - Détails d'un compte (admin, caissier)

### Logs d'Audit (`/api/audit-logs`)
- `GET /` - Liste des logs (admin)
- `GET /:id` - Détails d'un log (admin)

### Paramètres (`/api/parametres`)
- `GET /` - Liste des paramètres
- `GET /:cle` - Récupérer un paramètre par clé
- `POST /` - Créer un paramètre (admin)
- `PUT /:cle` - Mettre à jour un paramètre (admin)
- `DELETE /:cle` - Supprimer un paramètre (admin)

## Rôles

- **admin** : Accès complet à toutes les fonctionnalités
- **vendeur** : Peut gérer les ventes, produits et tables
- **cuisinier** : Peut gérer les ingrédients et mouvements de stock
- **caissier** : Peut gérer les ventes, dépenses, recettes et comptes

## Sécurité

- Les tokens JWT sont stockés dans des cookies HTTP-only
- Toutes les routes (sauf login) nécessitent une authentification
- Les permissions sont vérifiées selon les rôles
- Toutes les actions sont enregistrées dans les logs d'audit

## Structure du Projet

```
backend-api/
├── controller/         # Contrôleurs pour chaque modèle
├── middleware/        # Middlewares d'authentification
├── routes/            # Définition des routes
├── utils/             # Utilitaires (Prisma client)
├── prisma/            # Schéma Prisma et migrations
├── app.js             # Configuration Express
└── server.js          # Point d'entrée du serveur
```

