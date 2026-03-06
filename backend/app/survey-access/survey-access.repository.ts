import prisma from '@/common/lib/prisma';

export const surveyAccessRepository = {
    async findSurveyAccessContext(surveyId: string, userId: string) {
        return prisma.survey.findUnique({
            where: { id: surveyId },
            select: {
                id: true,
                createdById: true,
                shares: {
                    where: { userId },
                    select: {
                        id: true,
                        permission: true,
                        userId: true,
                    },
                    take: 1,
                },
            },
        });
    },
};
