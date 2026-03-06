import { Request, Response, NextFunction } from 'express';
import { analyticsService } from './analytics.service';
import { successResponse } from '@/common/types/response.type';

export const analyticsController = {
    async getSurveyStats(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { surveyId } = req.params;
            const stats = await analyticsService.getSurveyStats(surveyId, req.user!.userId);
            res.status(200).json(successResponse('Survey statistics retrieved', stats));
        } catch (error) {
            next(error);
        }
    },

    async getSurveyResponses(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { surveyId } = req.params;
            const responses = await analyticsService.getSurveyResponses(surveyId, req.user!.userId);
            res.status(200).json(successResponse('Survey responses retrieved', responses));
        } catch (error) {
            next(error);
        }
    },

    async getSurveysSummary(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const data = await analyticsService.getSurveysSummary();
            res.status(200).json(successResponse('Survey report fetched successfully', {
                generatedAt: new Date().toISOString(),
                totalSurveys: data.totalSurveys,
                surveys: data.surveys,
            }));
        } catch (error) {
            next(error);
        }
    },
};
