import { Request, Response, NextFunction } from 'express';
import { questionService } from './question.service';
import { successResponse } from '@/common/types/response.type';
import { CreateQuestionDTO, UpdateQuestionDTO } from './question.types';

export const questionController = {
    async createQuestion(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { surveyId } = req.params;
            const data = req.body as CreateQuestionDTO;
            const question = await questionService.createQuestion(surveyId, req.user!.userId, data);
            res.status(201).json(successResponse('Question created successfully', question));
        } catch (error) {
            next(error);
        }
    },

    async listQuestions(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { surveyId } = req.params;
            const questions = await questionService.listQuestions(surveyId, req.user!.userId);
            res.status(200).json(successResponse('Questions retrieved successfully', questions));
        } catch (error) {
            next(error);
        }
    },

    async updateQuestion(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { questionId } = req.params;
            const data = req.body as UpdateQuestionDTO;
            const question = await questionService.updateQuestion(questionId, req.user!.userId, data);
            res.status(200).json(successResponse('Question updated successfully', question));
        } catch (error) {
            next(error);
        }
    },

    async deleteQuestion(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { questionId } = req.params;
            await questionService.deleteQuestion(questionId, req.user!.userId);
            res.status(200).json(successResponse('Question deleted successfully'));
        } catch (error) {
            next(error);
        }
    },
};
