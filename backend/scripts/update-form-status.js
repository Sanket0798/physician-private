import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function updateFormStatus() {
    try {
        const updated = await prisma.surveyForm.updateMany({
            where: { status: 'submitted' },
            data: { status: 'submitted_to_zbm' }
        });

        console.log(`✅ Updated ${updated.count} forms from 'submitted' to 'submitted_to_zbm'`);

        // Also update any 'draft' forms that might be old
        const draftUpdated = await prisma.surveyForm.updateMany({
            where: {
                status: 'draft',
                created_at: {
                    lt: new Date(Date.now() - 24 * 60 * 60 * 1000) // Older than 1 day
                }
            },
            data: { status: 'submitted_to_zbm' }
        });

        console.log(`✅ Updated ${draftUpdated.count} old draft forms to 'submitted_to_zbm'`);

    } catch (error) {
        console.error('❌ Error updating form status:', error);
    } finally {
        await prisma.$disconnect();
    }
}

updateFormStatus();