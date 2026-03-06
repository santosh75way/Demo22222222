import { Request, Response, NextFunction } from 'express';
import { conditionService } from './condition.service';
import { successResponse } from '@/common/types/response.type';
import { CreateConditionDTO, UpdateConditionDTO } from './condition.types';

export const conditionController = {
    async createCondition(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { surveyId } = req.params;
            const data = req.body as CreateConditionDTO;
            const condition = await conditionService.createCondition(surveyId, req.user!.userId, data);
            res.status(201).json(successResponse('Condition created successfully', condition));
        } catch (error) {
            next(error);
        }
    },

    async listConditions(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { surveyId } = req.params;
            const conditions = await conditionService.listConditions(surveyId, req.user!.userId);
            res.status(200).json(successResponse('Conditions retrieved successfully', conditions));
        } catch (error) {
            next(error);
        }
    },

    async updateCondition(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { conditionId } = req.params;
            const data = req.body as UpdateConditionDTO;
            const condition = await conditionService.updateCondition(conditionId, req.user!.userId, data);
            res.status(200).json(successResponse('Condition updated successfully', condition));
        } catch (error) {
            next(error);
        }
    },

    async deleteCondition(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { conditionId } = req.params;
            await conditionService.deleteCondition(conditionId, req.user!.userId);
            res.status(200).json(successResponse('Condition deleted successfully'));
        } catch (error) {
            next(error);
        }
    },
};
