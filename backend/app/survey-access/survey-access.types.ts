export type SurveyAccessLevel = "NONE" | "VIEW" | "EDIT" | "OWNER";

export interface SurveyAccessResult {
    surveyId: string;
    userId: string;
    isOwner: boolean;
    accessLevel: SurveyAccessLevel;
    canView: boolean;
    canEdit: boolean;
    canManageSharing: boolean;
}