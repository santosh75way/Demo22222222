import { SurveyStatus } from '@prisma/client';
import { AppError } from '@/common/errors/AppError';
import { surveyAccessService } from '@/survey-access/survey-access.service';
import { questionRepository } from './question.repository';
import { CreateQuestionDTO, UpdateQuestionDTO } from './question.types';

export const questionService = {
    /**
     * Creates a question inside a survey. EDIT access required.
     */
    async createQuestion(surveyId: string, userId: string, data: CreateQuestionDTO) {
        await surveyAccessService.assertSurveyEditAccess(surveyId, userId);
        return questionRepository.create(surveyId, data);
    },

    /**
     * Lists questions for a survey. VIEW access required.
     */
    async listQuestions(surveyId: string, userId: string) {
        await surveyAccessService.assertSurveyViewAccess(surveyId, userId);
        return questionRepository.findManyBySurveyId(surveyId);
    },

    /**
     * Updates a question. Resolves surveyId from the question, then asserts EDIT access.
     */
    async updateQuestion(questionId: string, userId: string, data: UpdateQuestionDTO) {
        const question = await questionRepository.findByIdWithSurvey(questionId);
        if (!question) {
            throw new AppError(404, 'Question not found', 'NOT_FOUND');
        }

        await surveyAccessService.assertSurveyEditAccess(question.surveyId, userId);

        if (question.survey.status === SurveyStatus.CLOSED) {
            throw new AppError(400, 'Cannot edit a question in a closed survey', 'BAD_REQUEST');
        }

        return questionRepository.update(questionId, data);
    },

    /**
     * Deletes a question. Resolves surveyId from the question, then asserts EDIT access.
     */
    async deleteQuestion(questionId: string, userId: string) {
        const question = await questionRepository.findByIdWithSurvey(questionId);
        if (!question) {
            throw new AppError(404, 'Question not found', 'NOT_FOUND');
        }

        await surveyAccessService.assertSurveyEditAccess(question.surveyId, userId);

        return questionRepository.delete(questionId);
    },
};
