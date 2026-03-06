import { SurveyPermission } from '@prisma/client';
import { AppError } from '@/common/errors/AppError';
import { surveyAccessService } from '@/survey-access/survey-access.service';
import { surveySharingRepository } from './survey-sharing.repository';
import { sendSurveyShareEmail } from '@/common/helpers/email';
import type {
    ShareSurveyInput,
    SharedUserItem,
    UpdateSurveyShareInput,
} from './survey-sharing.types';

export const surveySharingService = {
    /**
     * Share a survey with a user by email.
     * - Owner cannot share with themselves.
     * - Target user must already exist.
     * - If a share already exists, update permission instead of duplicating.
     */
    async shareSurvey(
        surveyId: string,
        requestingUserId: string,
        input: ShareSurveyInput,
    ): Promise<SharedUserItem> {
        // Only the owner can manage sharing
        await surveyAccessService.assertSurveyOwnerAccess(surveyId, requestingUserId);

        // Resolve target user
        const targetUser = await surveySharingRepository.findUserByEmail(input.userEmail);
        if (!targetUser) {
            throw new AppError(404, 'No user found with that email address', 'NOT_FOUND');
        }

        // Owner cannot share with themselves
        if (targetUser.id === requestingUserId) {
            throw new AppError(400, 'You cannot share a survey with yourself', 'BAD_REQUEST');
        }

        // Upsert: update existing share or create a new one
        const existingShare = await surveySharingRepository.findShareBySurveyAndUser(
            surveyId,
            targetUser.id,
        );

        if (existingShare) {
            const updated = await surveySharingRepository.updateSharePermission(
                existingShare.id,
                input.permission,
            );

            // Fire & forget the email notification
            const surveyUrl = `http://localhost:5173/survey/shared/${updated.token}`;
            sendSurveyShareEmail(targetUser.email, surveyUrl, input.permission).catch((err) => {
                console.error('Failed to send survey share email:', err);
            });

            return mapToSharedUserItem(updated);
        }

        const created = await surveySharingRepository.createShare({
            surveyId,
            userId: targetUser.id,
            permission: input.permission,
        });

        // Fire & forget the email notification
        const surveyUrl = `http://localhost:5173/survey/shared/${created.token}`;
        sendSurveyShareEmail(targetUser.email, surveyUrl, input.permission).catch((err) => {
            console.error('Failed to send survey share email:', err);
        });

        return mapToSharedUserItem(created);
    },

    /**
     * List all shares for a survey (owner only).
     */
    async listSurveyShares(surveyId: string, requestingUserId: string): Promise<SharedUserItem[]> {
        await surveyAccessService.assertSurveyOwnerAccess(surveyId, requestingUserId);

        const shares = await surveySharingRepository.listSurveyShares(surveyId);
        return shares.map(mapToSharedUserItem);
    },

    /**
     * Update the permission for an existing share.
     * Verifies that the share belongs to the given survey.
     */
    async updateSurveySharePermission(
        surveyId: string,
        shareId: string,
        requestingUserId: string,
        input: UpdateSurveyShareInput,
    ): Promise<SharedUserItem> {
        await surveyAccessService.assertSurveyOwnerAccess(surveyId, requestingUserId);

        const share = await surveySharingRepository.findShareById(shareId);
        if (!share) {
            throw new AppError(404, 'Share not found', 'NOT_FOUND');
        }
        if (share.surveyId !== surveyId) {
            throw new AppError(404, 'Share does not belong to this survey', 'NOT_FOUND');
        }

        const updated = await surveySharingRepository.updateSharePermission(shareId, input.permission);

        // Fire & forget the email notification
        const surveyUrl = `http://localhost:5173/survey/shared/${updated.token}`;
        // `updated` includes the user relation as defined in the repository
        sendSurveyShareEmail((updated as any).user.email, surveyUrl, input.permission).catch((err) => {
            console.error('Failed to send survey share email on update:', err);
        });

        return mapToSharedUserItem(updated);
    },

    /**
     * Remove a share from a survey.
     * Verifies that the share belongs to the given survey.
     */
    async removeSurveyShare(
        surveyId: string,
        shareId: string,
        requestingUserId: string,
    ): Promise<void> {
        await surveyAccessService.assertSurveyOwnerAccess(surveyId, requestingUserId);

        const share = await surveySharingRepository.findShareById(shareId);
        if (!share) {
            throw new AppError(404, 'Share not found', 'NOT_FOUND');
        }
        if (share.surveyId !== surveyId) {
            throw new AppError(404, 'Share does not belong to this survey', 'NOT_FOUND');
        }

        await surveySharingRepository.deleteShare(shareId);
    },

    /**
     * Verify a survey share token and return access details
     */
    async verifySurveyShareToken(token: string, requestingUserId: string) {
        const share = await surveySharingRepository.findShareByToken(token);
        if (!share) {
            throw new AppError(404, 'Invalid or expired share link', 'NOT_FOUND');
        }

        if (share.userId !== requestingUserId) {
            throw new AppError(403, 'This share link was not sent to your account', 'FORBIDDEN');
        }

        return {
            surveyId: share.surveyId,
            permission: share.permission
        };
    },
};

// ---------------------------------------------------------------------------
// Internal mapper
// ---------------------------------------------------------------------------

type ShareWithUser = {
    id: string;
    userId: string;
    permission: SurveyPermission;
    createdAt: Date;
    user: {
        fullName: string;
        email: string;
    };
};

function mapToSharedUserItem(share: ShareWithUser): SharedUserItem {
    return {
        shareId: share.id,
        userId: share.userId,
        fullName: share.user.fullName,
        email: share.user.email,
        permission: share.permission,
        token: (share as any).token,
        createdAt: share.createdAt,
    };
}
