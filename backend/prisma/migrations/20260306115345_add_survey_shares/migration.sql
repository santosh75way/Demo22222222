-- CreateEnum
CREATE TYPE "SurveyPermission" AS ENUM ('VIEW', 'EDIT');

-- CreateTable
CREATE TABLE "survey_shares" (
    "id" TEXT NOT NULL,
    "surveyId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "permission" "SurveyPermission" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "survey_shares_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "survey_shares_surveyId_idx" ON "survey_shares"("surveyId");

-- CreateIndex
CREATE INDEX "survey_shares_userId_idx" ON "survey_shares"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "survey_shares_surveyId_userId_key" ON "survey_shares"("surveyId", "userId");

-- AddForeignKey
ALTER TABLE "survey_shares" ADD CONSTRAINT "survey_shares_surveyId_fkey" FOREIGN KEY ("surveyId") REFERENCES "surveys"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "survey_shares" ADD CONSTRAINT "survey_shares_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
