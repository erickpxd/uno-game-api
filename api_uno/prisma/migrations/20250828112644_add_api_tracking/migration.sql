/*
  Warnings:

  - A unique constraint covering the columns `[username]` on the table `players` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `password` to the `players` table without a default value. This is not possible if the table is not empty.
  - Added the required column `username` to the `players` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "players" ADD COLUMN     "password" TEXT NOT NULL,
ADD COLUMN     "username" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "api_tracking" (
    "id" TEXT NOT NULL,
    "endpointAccess" TEXT NOT NULL,
    "requestMethod" TEXT NOT NULL,
    "statusCode" INTEGER NOT NULL,
    "responseTime" INTEGER NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT,

    CONSTRAINT "api_tracking_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "players_username_key" ON "players"("username");

-- AddForeignKey
ALTER TABLE "api_tracking" ADD CONSTRAINT "api_tracking_userId_fkey" FOREIGN KEY ("userId") REFERENCES "players"("id") ON DELETE SET NULL ON UPDATE CASCADE;
