/*
  Warnings:

  - You are about to drop the `Agent` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "TypeBoisson" AS ENUM ('Eau', 'SOFT', 'BIERES', 'WHISKY', 'VODKA', 'IMPORTÉES', 'AUTRES');

-- CreateEnum
CREATE TYPE "TypeVente" AS ENUM ('SUR_PLACE', 'EMPORTER', 'LIVRAISON');

-- CreateEnum
CREATE TYPE "StatutVente" AS ENUM ('COMPLETE', 'EN_SORTIE', 'ANNULEE', 'EN_ATTENTE', 'EN_PREPARATION', 'EN_ATTENTE_PAIEMENT', 'EN_ATTENTE_LIVRAISON');

-- CreateEnum
CREATE TYPE "StatutTable" AS ENUM ('LIBRE', 'OCCUPEE', 'RESERVEE');

-- CreateEnum
CREATE TYPE "StatutCommandeTable" AS ENUM ('OUVERTE', 'FERMEE', 'ANNULEE');

-- DropTable
DROP TABLE "public"."Agent";

-- DropEnum
DROP TYPE "public"."Role";

-- CreateTable
CREATE TABLE "employes" (
    "id" SERIAL NOT NULL,
    "nom" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "email" TEXT,
    "telephone" TEXT,
    "adresse" TEXT,
    "dateNaissance" DATE,
    "dateEmbauche" DATE,
    "dateCreation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "salaire" DECIMAL(10,2),
    "notes" TEXT,
    "passwordHash" TEXT,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "archive" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "employes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" SERIAL NOT NULL,
    "employeId" INTEGER NOT NULL,
    "dateConnexion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dateDeconnexion" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "horaires" (
    "id" SERIAL NOT NULL,
    "employeId" INTEGER NOT NULL,
    "date" DATE NOT NULL,
    "heureEntree" TIME,
    "heureSortie" TIME,
    "heuresTravaillees" DECIMAL(5,2),

    CONSTRAINT "horaires_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permissions" (
    "id" SERIAL NOT NULL,
    "role" TEXT NOT NULL,
    "module" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "autorise" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "permissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "modifications_employe" (
    "id" SERIAL NOT NULL,
    "employeId" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "type" TEXT NOT NULL,
    "ancienValeur" TEXT,
    "nouvelleValeur" TEXT,
    "modifiePar" INTEGER NOT NULL,

    CONSTRAINT "modifications_employe_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "produits" (
    "id" SERIAL NOT NULL,
    "nom" TEXT NOT NULL,
    "categorie" TEXT NOT NULL,
    "typeBoisson" "TypeBoisson" NOT NULL,
    "prix" DECIMAL(10,2) NOT NULL,
    "coutMatiere" DECIMAL(10,2),
    "actif" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "produits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recettes_produits" (
    "id" SERIAL NOT NULL,
    "produitId" INTEGER NOT NULL,
    "ingredientId" INTEGER NOT NULL,
    "quantite" DECIMAL(10,3) NOT NULL,
    "unite" TEXT NOT NULL,

    CONSTRAINT "recettes_produits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ingredients" (
    "id" SERIAL NOT NULL,
    "nom" TEXT NOT NULL,
    "unite" TEXT NOT NULL,
    "stockActuel" DECIMAL(10,3) NOT NULL DEFAULT 0,
    "stockMin" DECIMAL(10,3) NOT NULL DEFAULT 0,
    "prixUnitaire" DECIMAL(10,2) NOT NULL,
    "unitePrincipale" TEXT NOT NULL,
    "uniteSecondaire" TEXT,
    "facteurConversion" DECIMAL(10,3) NOT NULL DEFAULT 0,

    CONSTRAINT "ingredients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mouvements_stock" (
    "id" SERIAL NOT NULL,
    "ingredientId" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "quantite" DECIMAL(10,3) NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "motif" TEXT,
    "prixUnitaire" DECIMAL(10,2),
    "uniteUtilisee" TEXT NOT NULL DEFAULT 'principale',

    CONSTRAINT "mouvements_stock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ventes" (
    "id" SERIAL NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "total" DECIMAL(10,2) NOT NULL,
    "type" "TypeVente" NOT NULL DEFAULT 'SUR_PLACE',
    "statut" "StatutVente" NOT NULL DEFAULT 'COMPLETE',
    "employeId" INTEGER NOT NULL,
    "paiement" TEXT,
    "client" TEXT,
    "reduction" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "tva" DECIMAL(5,2),

    CONSTRAINT "ventes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "articles_vente" (
    "id" SERIAL NOT NULL,
    "venteId" INTEGER NOT NULL,
    "produitId" INTEGER NOT NULL,
    "quantite" INTEGER NOT NULL,
    "prix" DECIMAL(10,2) NOT NULL,
    "total" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "articles_vente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tables" (
    "id" SERIAL NOT NULL,
    "numero" INTEGER NOT NULL,
    "capacite" INTEGER NOT NULL,
    "statut" "StatutTable" NOT NULL DEFAULT 'LIBRE',
    "positionX" DECIMAL(10,2),
    "positionY" DECIMAL(10,2),

    CONSTRAINT "tables_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "commandes_table" (
    "id" SERIAL NOT NULL,
    "tableId" INTEGER NOT NULL,
    "venteId" INTEGER NOT NULL,
    "dateOuverture" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dateFermeture" TIMESTAMP(3),
    "statut" TEXT NOT NULL,
    "employeId" INTEGER NOT NULL,

    CONSTRAINT "commandes_table_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "depenses" (
    "id" SERIAL NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "montant" DECIMAL(10,2) NOT NULL,
    "categorie" TEXT NOT NULL,
    "description" TEXT,
    "employeId" INTEGER NOT NULL,

    CONSTRAINT "depenses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recettes" (
    "id" SERIAL NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "montant" DECIMAL(10,2) NOT NULL,
    "categorie" TEXT NOT NULL,
    "description" TEXT,
    "employeId" INTEGER NOT NULL,

    CONSTRAINT "recettes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "comptes" (
    "id" SERIAL NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "type" TEXT NOT NULL,
    "montant" DECIMAL(10,2) NOT NULL,
    "description" TEXT,
    "soldeAvant" DECIMAL(10,2) NOT NULL,
    "soldeApres" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "comptes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "login_attempts" (
    "id" SERIAL NOT NULL,
    "nom" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "success" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "login_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER,
    "action" TEXT NOT NULL,
    "resource" TEXT,
    "resourceId" INTEGER,
    "details" JSONB,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "parametres" (
    "id" SERIAL NOT NULL,
    "cle" TEXT NOT NULL,
    "valeur" TEXT NOT NULL,

    CONSTRAINT "parametres_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sauvegardes" (
    "id" SERIAL NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "nom" TEXT NOT NULL,
    "taille" INTEGER NOT NULL,
    "donnees" TEXT NOT NULL,

    CONSTRAINT "sauvegardes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "employes_email_key" ON "employes"("email");

-- CreateIndex
CREATE INDEX "employes_role_idx" ON "employes"("role");

-- CreateIndex
CREATE INDEX "employes_actif_idx" ON "employes"("actif");

-- CreateIndex
CREATE INDEX "employes_archive_idx" ON "employes"("archive");

-- CreateIndex
CREATE INDEX "sessions_employeId_idx" ON "sessions"("employeId");

-- CreateIndex
CREATE INDEX "sessions_expiresAt_idx" ON "sessions"("expiresAt");

-- CreateIndex
CREATE INDEX "horaires_employeId_idx" ON "horaires"("employeId");

-- CreateIndex
CREATE INDEX "horaires_date_idx" ON "horaires"("date");

-- CreateIndex
CREATE UNIQUE INDEX "horaires_employeId_date_key" ON "horaires"("employeId", "date");

-- CreateIndex
CREATE INDEX "permissions_role_idx" ON "permissions"("role");

-- CreateIndex
CREATE UNIQUE INDEX "permissions_role_module_action_key" ON "permissions"("role", "module", "action");

-- CreateIndex
CREATE INDEX "modifications_employe_employeId_idx" ON "modifications_employe"("employeId");

-- CreateIndex
CREATE INDEX "modifications_employe_date_idx" ON "modifications_employe"("date");

-- CreateIndex
CREATE INDEX "produits_categorie_idx" ON "produits"("categorie");

-- CreateIndex
CREATE INDEX "produits_typeBoisson_idx" ON "produits"("typeBoisson");

-- CreateIndex
CREATE INDEX "produits_actif_idx" ON "produits"("actif");

-- CreateIndex
CREATE INDEX "recettes_produits_produitId_idx" ON "recettes_produits"("produitId");

-- CreateIndex
CREATE INDEX "recettes_produits_ingredientId_idx" ON "recettes_produits"("ingredientId");

-- CreateIndex
CREATE UNIQUE INDEX "recettes_produits_produitId_ingredientId_key" ON "recettes_produits"("produitId", "ingredientId");

-- CreateIndex
CREATE UNIQUE INDEX "ingredients_nom_key" ON "ingredients"("nom");

-- CreateIndex
CREATE INDEX "ingredients_nom_idx" ON "ingredients"("nom");

-- CreateIndex
CREATE INDEX "mouvements_stock_ingredientId_idx" ON "mouvements_stock"("ingredientId");

-- CreateIndex
CREATE INDEX "mouvements_stock_date_idx" ON "mouvements_stock"("date");

-- CreateIndex
CREATE INDEX "mouvements_stock_type_idx" ON "mouvements_stock"("type");

-- CreateIndex
CREATE INDEX "ventes_date_idx" ON "ventes"("date");

-- CreateIndex
CREATE INDEX "ventes_type_idx" ON "ventes"("type");

-- CreateIndex
CREATE INDEX "ventes_statut_idx" ON "ventes"("statut");

-- CreateIndex
CREATE INDEX "ventes_employeId_idx" ON "ventes"("employeId");

-- CreateIndex
CREATE INDEX "articles_vente_venteId_idx" ON "articles_vente"("venteId");

-- CreateIndex
CREATE INDEX "articles_vente_produitId_idx" ON "articles_vente"("produitId");

-- CreateIndex
CREATE UNIQUE INDEX "tables_numero_key" ON "tables"("numero");

-- CreateIndex
CREATE INDEX "tables_statut_idx" ON "tables"("statut");

-- CreateIndex
CREATE INDEX "commandes_table_tableId_idx" ON "commandes_table"("tableId");

-- CreateIndex
CREATE INDEX "commandes_table_venteId_idx" ON "commandes_table"("venteId");

-- CreateIndex
CREATE INDEX "commandes_table_statut_idx" ON "commandes_table"("statut");

-- CreateIndex
CREATE INDEX "depenses_date_idx" ON "depenses"("date");

-- CreateIndex
CREATE INDEX "depenses_categorie_idx" ON "depenses"("categorie");

-- CreateIndex
CREATE INDEX "depenses_employeId_idx" ON "depenses"("employeId");

-- CreateIndex
CREATE INDEX "recettes_date_idx" ON "recettes"("date");

-- CreateIndex
CREATE INDEX "recettes_categorie_idx" ON "recettes"("categorie");

-- CreateIndex
CREATE INDEX "recettes_employeId_idx" ON "recettes"("employeId");

-- CreateIndex
CREATE INDEX "comptes_date_idx" ON "comptes"("date");

-- CreateIndex
CREATE INDEX "comptes_type_idx" ON "comptes"("type");

-- CreateIndex
CREATE INDEX "login_attempts_nom_idx" ON "login_attempts"("nom");

-- CreateIndex
CREATE INDEX "login_attempts_date_idx" ON "login_attempts"("date");

-- CreateIndex
CREATE INDEX "login_attempts_success_idx" ON "login_attempts"("success");

-- CreateIndex
CREATE INDEX "audit_logs_userId_idx" ON "audit_logs"("userId");

-- CreateIndex
CREATE INDEX "audit_logs_action_idx" ON "audit_logs"("action");

-- CreateIndex
CREATE INDEX "audit_logs_resource_idx" ON "audit_logs"("resource");

-- CreateIndex
CREATE INDEX "audit_logs_timestamp_idx" ON "audit_logs"("timestamp");

-- CreateIndex
CREATE UNIQUE INDEX "parametres_cle_key" ON "parametres"("cle");

-- CreateIndex
CREATE INDEX "sauvegardes_date_idx" ON "sauvegardes"("date");

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_employeId_fkey" FOREIGN KEY ("employeId") REFERENCES "employes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "horaires" ADD CONSTRAINT "horaires_employeId_fkey" FOREIGN KEY ("employeId") REFERENCES "employes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "modifications_employe" ADD CONSTRAINT "modifications_employe_employeId_fkey" FOREIGN KEY ("employeId") REFERENCES "employes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recettes_produits" ADD CONSTRAINT "recettes_produits_produitId_fkey" FOREIGN KEY ("produitId") REFERENCES "produits"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recettes_produits" ADD CONSTRAINT "recettes_produits_ingredientId_fkey" FOREIGN KEY ("ingredientId") REFERENCES "ingredients"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mouvements_stock" ADD CONSTRAINT "mouvements_stock_ingredientId_fkey" FOREIGN KEY ("ingredientId") REFERENCES "ingredients"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ventes" ADD CONSTRAINT "ventes_employeId_fkey" FOREIGN KEY ("employeId") REFERENCES "employes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "articles_vente" ADD CONSTRAINT "articles_vente_venteId_fkey" FOREIGN KEY ("venteId") REFERENCES "ventes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "articles_vente" ADD CONSTRAINT "articles_vente_produitId_fkey" FOREIGN KEY ("produitId") REFERENCES "produits"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commandes_table" ADD CONSTRAINT "commandes_table_tableId_fkey" FOREIGN KEY ("tableId") REFERENCES "tables"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commandes_table" ADD CONSTRAINT "commandes_table_venteId_fkey" FOREIGN KEY ("venteId") REFERENCES "ventes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commandes_table" ADD CONSTRAINT "commandes_table_employeId_fkey" FOREIGN KEY ("employeId") REFERENCES "employes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "depenses" ADD CONSTRAINT "depenses_employeId_fkey" FOREIGN KEY ("employeId") REFERENCES "employes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recettes" ADD CONSTRAINT "recettes_employeId_fkey" FOREIGN KEY ("employeId") REFERENCES "employes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "employes"("id") ON DELETE SET NULL ON UPDATE CASCADE;
