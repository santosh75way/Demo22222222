import prisma from "@/common/lib/prisma";

export const surveySharingRepository = {
    async findUserByEmail(email: string) {
        return prisma.user.findUnique({
            where: { email },
            select: {
                id: true,
                email: true,
                fullName: true,
            },
        });
    },

    async findShareBySurveyAndUser(surveyId: string, userId: string) {
        return prisma.surveyShare.findUnique({
            where: {
                surveyId_userId: {
                    surveyId,
                    userId,
                },
            },
            select: {
                id: true,
                surveyId: true,
                userId: true,
                permission: true,
            },
        });
    },

    async createShare(input: { surveyId: string; userId: string; permission: "VIEW" | "EDIT" }) {
        return prisma.surveyShare.create({
            data: input,
            select: {
                id: true,
                userId: true,
                permission: true,
                token: true,
                createdAt: true,
                user: {
                    select: {
                        fullName: true,
                        email: true,
                    },
                },
            },
        });
    },

    async updateSharePermission(shareId: string, permission: "VIEW" | "EDIT") {
        return prisma.surveyShare.update({
            where: { id: shareId },
            data: { permission },
            select: {
                id: true,
                surveyId: true,
                userId: true,
                permission: true,
                token: true,
                createdAt: true,
                user: {
                    select: {
                        fullName: true,
                        email: true,
                    },
                },
            },
        });
    },

    async listSurveyShares(surveyId: string) {
        return prisma.surveyShare.findMany({
            where: { surveyId },
            orderBy: { createdAt: "asc" },
            select: {
                id: true,
                userId: true,
                permission: true,
                createdAt: true,
                user: {
                    select: {
                        fullName: true,
                        email: true,
                    },
                },
            },
        });
    },

    async findShareById(shareId: string) {
        return prisma.surveyShare.findUnique({
            where: { id: shareId },
            select: {
                id: true,
                surveyId: true,
                userId: true,
                permission: true,
                token: true,
            },
        });
    },

    async findShareByToken(token: string) {
        return prisma.surveyShare.findUnique({
            where: { token },
            select: {
                id: true,
                surveyId: true,
                userId: true,
                permission: true,
            },
        });
    },

    async deleteShare(shareId: string) {
        return prisma.surveyShare.delete({
            where: { id: shareId },
        });
    },
};