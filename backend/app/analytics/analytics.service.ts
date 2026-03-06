import { AppError } from '@/common/errors/AppError';
import { surveyAccessService } from '@/survey-access/survey-access.service';
import { analyticsRepository } from './analytics.repository';

export const analyticsService = {
    /**
     * Returns stats for a survey. VIEW access required.
     */
    async getSurveyStats(surveyId: string, userId: string) {
        await surveyAccessService.assertSurveyViewAccess(surveyId, userId);
        return analyticsRepository.getStats(surveyId);
    },

    /**
     * Returns all responses for a survey. VIEW access required.
     */
    async getSurveyResponses(surveyId: string, userId: string) {
        await surveyAccessService.assertSurveyViewAccess(surveyId, userId);
        return analyticsRepository.getResponsesBySurvey(surveyId);
    },

    /**
     * Returns a high-level summary across all surveys (admin-level report).
     * No per-survey access check — guarded at the route level by ADMIN role.
     */
    async getSurveysSummary() {
        return analyticsRepository.getSurveysSummary();
    },
};
