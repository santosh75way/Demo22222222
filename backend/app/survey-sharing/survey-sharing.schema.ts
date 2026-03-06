import { z } from "zod";

export const surveyIdParamSchema = z.object({
  surveyId: z.string().min(1, "Survey id is required"),
});

export const shareIdParamSchema = z.object({
  surveyId: z.string().min(1, "Survey id is required"),
  shareId: z.string().min(1, "Share id is required"),
});

export const createSurveyShareSchema = z.object({
  userEmail: z.string().trim().email("Valid email is required"),
  permission: z.enum(["VIEW", "EDIT"]),
});

export const updateSurveyShareSchema = z.object({
  permission: z.enum(["VIEW", "EDIT"]),
});