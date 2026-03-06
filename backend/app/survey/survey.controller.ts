import { Request, Response, NextFunction } from 'express';
import { surveyService } from './survey.service';
import { successResponse } from '@/common/types/response.type';
import { CreateSurveyDTO, UpdateSurveyDTO, UpdateSurveyStatusDTO } from './survey.types';

export const surveyController = {
    async createSurvey(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { title, description } = req.body as CreateSurveyDTO;
            const survey = await surveyService.createSurvey({ title, description }, req.user!.userId);
            res.status(201).json(successResponse('Survey created successfully', survey));
        } catch (error) {
            next(error);
        }
    },

    async listSurveys(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const surveys = await surveyService.listSurveys(req.user!.userId);
            res.status(200).json(successResponse('Surveys retrieved successfully', surveys));
        } catch (error) {
            next(error);
        }
    },

    async getSurveyDetails(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { surveyId } = req.params;
            const survey = await surveyService.getSurveyDetails(surveyId, req.user!.userId);
            res.status(200).json(successResponse('Survey details retrieved', survey));
        } catch (error) {
            next(error);
        }
    },

    async updateSurvey(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { surveyId } = req.params;
            const data = req.body as UpdateSurveyDTO;
            const survey = await surveyService.updateSurvey(surveyId, req.user!.userId, data);
            res.status(200).json(successResponse('Survey updated successfully', survey));
        } catch (error) {
            next(error);
        }
    },

    async updateSurveyStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { surveyId } = req.params;
            const { status } = req.body as UpdateSurveyStatusDTO;
            const survey = await surveyService.updateSurveyStatus(surveyId, req.user!.userId, status);
            res.status(200).json(successResponse('Survey status updated successfully', survey));
        } catch (error) {
            next(error);
        }
    },

    async deleteSurvey(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { surveyId } = req.params;
            await surveyService.deleteSurvey(surveyId, req.user!.userId);
            res.status(200).json(successResponse('Survey deleted successfully'));
        } catch (error) {
            next(error);
        }
    },
};
