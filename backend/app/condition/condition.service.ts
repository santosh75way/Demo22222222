import { AppError } from '@/common/errors/AppError';
import { surveyAccessService } from '@/survey-access/survey-access.service';
import { conditionRepository } from './condition.repository';
import { questionRepository } from '../question/question.repository';
import { CreateConditionDTO, UpdateConditionDTO } from './condition.types';

export const conditionService = {
    /**
     * Creates a condition for a survey. EDIT access required.
     * Also verifies the referenced question belongs to the same survey.
     */
    async createCondition(surveyId: string, userId: string, data: CreateConditionDTO) {
        await surveyAccessService.assertSurveyEditAccess(surveyId, userId);

        const question = await questionRepository.findByIdWithSurvey(data.questionId);
        if (!question || question.surveyId !== surveyId) {
            throw new AppError(404, 'Question not found or does not belong to this survey', 'NOT_FOUND');
        }

        return conditionRepository.create(surveyId, data);
    },

    /**
     * Lists conditions for a survey. VIEW access required.
     */
    async listConditions(surveyId: string, userId: string) {
        await surveyAccessService.assertSurveyViewAccess(surveyId, userId);
        return conditionRepository.findManyBySurveyId(surveyId);
    },

    /**
     * Updates a condition. Resolves surveyId from the condition, then asserts EDIT access.
     */
    async updateCondition(conditionId: string, userId: string, data: UpdateConditionDTO) {
        const condition = await conditionRepository.findByIdWithSurvey(conditionId);
        if (!condition) {
            throw new AppError(404, 'Condition not found', 'NOT_FOUND');
        }

        await surveyAccessService.assertSurveyEditAccess(condition.surveyId, userId);

        return conditionRepository.update(conditionId, data);
    },

    /**
     * Deletes a condition. Resolves surveyId from the condition, then asserts EDIT access.
     */
    async deleteCondition(conditionId: string, userId: string) {
        const condition = await conditionRepository.findByIdWithSurvey(conditionId);
        if (!condition) {
            throw new AppError(404, 'Condition not found', 'NOT_FOUND');
        }

        await surveyAccessService.assertSurveyEditAccess(condition.surveyId, userId);

        return conditionRepository.delete(conditionId);
    },
};
