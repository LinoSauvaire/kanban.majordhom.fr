/*
  Warnings:

  - A unique constraint covering the columns `[slug]` on the table `projects` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `slug` to the `projects` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable: Ajouter slug avec une valeur temporaire
ALTER TABLE "projects" ADD COLUMN "slug" TEXT;

-- Générer les slugs pour les projets existants à partir de leur nom
UPDATE "projects" 
SET "slug" = lower(regexp_replace(
  regexp_replace(
    regexp_replace(name, '[éèêë]', 'e', 'g'),
    '[àâä]', 'a', 'g'
  ),
  '[^a-z0-9]+', '-', 'g'
))
WHERE "slug" IS NULL;

-- Rendre le champ slug NOT NULL maintenant qu'il a des valeurs
ALTER TABLE "projects" ALTER COLUMN "slug" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "projects_slug_key" ON "projects"("slug");

-- CreateIndex
CREATE INDEX "projects_slug_idx" ON "projects"("slug");
