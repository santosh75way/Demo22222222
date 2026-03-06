import { Router } from 'express';
import { surveyController } from './survey.controller';
import { authenticate, authorize } from '@/common/middleware/auth';
import { validateRequest } from '@/common/middleware/zodValidation';
import { CreateSurveySchema, UpdateSurveySchema, UpdateSurveyStatusSchema } from './survey.schema';
import { Role } from '@prisma/client';

const router = Router();

// All survey routes require authentication and ADMIN role.
// Per-survey access control (VIEW/EDIT/OWNER) is enforced inside the service layer.
router.use(authenticate);
router.use(authorize([Role.ADMIN]));

// Owner-only: create and list own surveys
router.post('/', validateRequest(CreateSurveySchema), surveyController.createSurvey);
router.get('/', surveyController.listSurveys);

// VIEW access: get survey details (includes access metadata)
router.get('/:surveyId', surveyController.getSurveyDetails);

// EDIT access: update title/description
router.patch('/:surveyId', validateRequest(UpdateSurveySchema), surveyController.updateSurvey);

// OWNER-only: change status (publish/close) or delete
router.patch('/:surveyId/status', validateRequest(UpdateSurveyStatusSchema), surveyController.updateSurveyStatus);
router.delete('/:surveyId', surveyController.deleteSurvey);

export default router;
