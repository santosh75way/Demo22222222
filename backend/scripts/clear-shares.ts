import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
p.surveyShare.deleteMany().then(() => console.log('Deleted array')).catch(console.error).finally(() => p.$disconnect());
