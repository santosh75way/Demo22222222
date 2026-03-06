import { SurveyStatus } from '@prisma/client';
import { AppError } from '@/common/errors/AppError';
import { surveyAccessService } from '@/survey-access/survey-access.service';
import { surveyRepository } from './survey.repository';
import { CreateSurveyDTO, UpdateSurveyDTO } from './survey.types';

export const surveyService = {
    async createSurvey(data: CreateSurveyDTO, userId: string) {
        return surveyRepository.create(data, userId);
    },

    async listSurveys(userId: string) {
        return surveyRepository.findManyByUserId(userId);
    },

    /**
     * Returns survey details merged with the requesting user's access profile.
     * VIEW permission or above is required.
     */
    async getSurveyDetails(surveyId: string, userId: string) {
        const access = await surveyAccessService.assertSurveyViewAccess(surveyId, userId);

        const survey = await surveyRepository.findById(surveyId);
        if (!survey) {
            throw new AppError(404, 'Survey not found', 'NOT_FOUND');
        }

        return {
            ...survey,
            access: {
                accessLevel: access.accessLevel,
                isOwner: access.isOwner,
                canView: access.canView,
                canEdit: access.canEdit,
                canManageSharing: access.canManageSharing,
            },
        };
    },

    /**
     * Updates survey title/description. EDIT permission or above is required.
     */
    async updateSurvey(surveyId: string, userId: string, data: UpdateSurveyDTO) {
        await surveyAccessService.assertSurveyEditAccess(surveyId, userId);

        const survey = await surveyRepository.findById(surveyId);
        if (!survey) {
            throw new AppError(404, 'Survey not found', 'NOT_FOUND');
        }

        if (survey.status === SurveyStatus.CLOSED) {
            throw new AppError(400, 'Cannot edit a closed survey', 'BAD_REQUEST');
        }

        return surveyRepository.update(surveyId, data);
    },

    /**
     * Updates survey status (publish/close). OWNER-only.
     */
    async updateSurveyStatus(surveyId: string, userId: string, status: SurveyStatus) {
        await surveyAccessService.assertSurveyOwnerAccess(surveyId, userId);

        const survey = await surveyRepository.findById(surveyId);
        if (!survey) {
            throw new AppError(404, 'Survey not found', 'NOT_FOUND');
        }

        if (status === SurveyStatus.PUBLISHED) {
            if (!survey.questions || survey.questions.length === 0) {
                throw new AppError(400, 'Cannot publish a survey with zero questions', 'BAD_REQUEST');
            }
        }

        return surveyRepository.update(surveyId, { status });
    },

    /**
     * Deletes a survey permanently. OWNER-only.
     */
    async deleteSurvey(surveyId: string, userId: string) {
        await surveyAccessService.assertSurveyOwnerAccess(surveyId, userId);
        return surveyRepository.delete(surveyId);
    },
};
