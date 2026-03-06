import { Router } from 'express';
import { authenticate, authorize } from '@/common/middleware/auth';
import { surveySharingController } from './survey-sharing.controller';

const router = Router({ mergeParams: true });

// All sharing routes require authentication and ADMIN role
router.use(authenticate, authorize(['ADMIN']));

// POST   /api/admin/surveys/:surveyId/share
router.post('/share', surveySharingController.shareSurvey);



// GET    /api/admin/surveys/:surveyId/shares
router.get('/shares', surveySharingController.listSurveyShares);

// PATCH  /api/admin/surveys/:surveyId/shares/:shareId
router.patch('/shares/:shareId', surveySharingController.updateSurveySharePermission);

// DELETE /api/admin/surveys/:surveyId/shares/:shareId
router.delete('/shares/:shareId', surveySharingController.removeSurveyShare);

export default router;