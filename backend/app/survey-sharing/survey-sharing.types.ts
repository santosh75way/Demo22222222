export type SurveySharePermission = "VIEW" | "EDIT";

export type SharedUserItem = {
    shareId: string;
    userId: string;
    fullName: string;
    email: string;
    permission: SurveySharePermission;
    token?: string;
    createdAt: Date;
};

export type ShareSurveyInput = {
    userEmail: string;
    permission: SurveySharePermission;
};

export type UpdateSurveyShareInput = {
    permission: SurveySharePermission;
};