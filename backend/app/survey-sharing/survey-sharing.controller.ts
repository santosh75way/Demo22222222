import type { Request, Response, NextFunction } from 'express';
import { successResponse, errorResponse } from '@/common/types/response.type';
import { surveySharingService } from './survey-sharing.service';
import {
    createSurveyShareSchema,
    shareIdParamSchema,
    surveyIdParamSchema,
    updateSurveyShareSchema,
} from './survey-sharing.schema';

export const surveySharingController = {
    /**
     * POST /api/admin/surveys/:surveyId/share
     */
    async shareSurvey(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { surveyId } = surveyIdParamSchema.parse(req.params);
            const body = createSurveyShareSchema.parse(req.body);
            const requestingUserId = req.user!.userId;

            const share = await surveySharingService.shareSurvey(surveyId, requestingUserId, body);

            res.status(201).json(successResponse('Survey shared successfully', share));
        } catch (error) {
            next(error);
        }
    },

    /**
     * GET /api/admin/surveys/:surveyId/shares
     */
    async listSurveyShares(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { surveyId } = surveyIdParamSchema.parse(req.params);
            const requestingUserId = req.user!.userId;

            const shares = await surveySharingService.listSurveyShares(surveyId, requestingUserId);

            res.status(200).json(successResponse('Survey shares retrieved', shares));
        } catch (error) {
            next(error);
        }
    },

    /**
     * PATCH /api/admin/surveys/:surveyId/shares/:shareId
     */
    async updateSurveySharePermission(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { surveyId, shareId } = shareIdParamSchema.parse(req.params);
            const body = updateSurveyShareSchema.parse(req.body);
            const requestingUserId = req.user!.userId;

            const updated = await surveySharingService.updateSurveySharePermission(
                surveyId,
                shareId,
                requestingUserId,
                body,
            );

            res.status(200).json(successResponse('Share permission updated', updated));
        } catch (error) {
            next(error);
        }
    },

    /**
     * DELETE /api/admin/surveys/:surveyId/shares/:shareId
     */
    async removeSurveyShare(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { surveyId, shareId } = shareIdParamSchema.parse(req.params);
            const requestingUserId = req.user!.userId;

            await surveySharingService.removeSurveyShare(surveyId, shareId, requestingUserId);

            res.status(200).json(successResponse('Share removed successfully'));
        } catch (error) {
            next(error);
        }
    },

    /**
     * GET /api/admin/surveys/shares/verify/:token
     */
    async verifySurveyShareToken(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const token = req.params.token;
            if (!token) {
                res.status(400).json(errorResponse('Token is required'));
                return;
            }
            const requestingUserId = req.user!.userId;

            const result = await surveySharingService.verifySurveyShareToken(token, requestingUserId);

            res.status(200).json(successResponse('Token verified successfully', result));
        } catch (error) {
            next(error);
        }
    },
};
