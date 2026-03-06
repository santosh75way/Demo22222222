import { AppError } from '@/common/errors/AppError';
import { surveyAccessRepository } from './survey-access.repository';
import type { SurveyAccessResult, SurveyAccessLevel } from './survey-access.types';
import { SurveyPermission } from '@prisma/client';

export const surveyAccessService = {
    async getSurveyAccess(surveyId: string, userId: string): Promise<SurveyAccessResult> {
        const survey = await surveyAccessRepository.findSurveyAccessContext(surveyId, userId);

        if (!survey) {
            throw new AppError(404, 'Survey not found', 'NOT_FOUND');
        }

        if (survey.createdById === userId) {
            return {
                surveyId,
                userId,
                isOwner: true,
                accessLevel: 'OWNER',
                canView: true,
                canEdit: true,
                canManageSharing: true,
            };
        }

        const share = survey.shares[0];

        if (!share) {
            return {
                surveyId,
                userId,
                isOwner: false,
                accessLevel: 'NONE',
                canView: false,
                canEdit: false,
                canManageSharing: false,
            };
        }

        if (share.permission === SurveyPermission.EDIT) {
            return {
                surveyId,
                userId,
                isOwner: false,
                accessLevel: 'EDIT',
                canView: true,
                canEdit: true,
                canManageSharing: false,
            };
        }

        // VIEW Permission
        return {
            surveyId,
            userId,
            isOwner: false,
            accessLevel: 'VIEW',
            canView: true,
            canEdit: false,
            canManageSharing: false,
        };
    },

    async assertSurveyViewAccess(surveyId: string, userId: string): Promise<SurveyAccessResult> {
        const access = await this.getSurveyAccess(surveyId, userId);

        if (!access.canView) {
            throw new AppError(403, 'You do not have permission to view this survey', 'FORBIDDEN');
        }

        return access;
    },

    async assertSurveyEditAccess(surveyId: string, userId: string): Promise<SurveyAccessResult> {
        const access = await this.getSurveyAccess(surveyId, userId);

        if (!access.canEdit) {
            throw new AppError(403, 'You do not have permission to edit this survey', 'FORBIDDEN');
        }

        return access;
    },

    async assertSurveyOwnerAccess(surveyId: string, userId: string): Promise<SurveyAccessResult> {
        const access = await this.getSurveyAccess(surveyId, userId);

        if (!access.isOwner) {
            throw new AppError(403, 'Only the survey owner can perform this action', 'FORBIDDEN');
        }

        return access;
    },
};