import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkZBMAssignments() {
    try {
        // Get ZBM user
        const zbmUser = await prisma.user.findFirst({
            where: { email: 'zbm1@medicalsystem.com' },
            select: { user_id: true, name: true }
        });

        console.log('ZBM User:', zbmUser);

        // Get forms assigned to this ZBM
        const assignedForms = await prisma.surveyForm.findMany({
            where: {
                status: 'submitted_to_zbm',
                user: {
                    assigned_zbm_id: zbmUser.user_id
                }
            },
            select: {
                id: true,
                form_id: true,
                status: true,
                user: {
                    select: {
                        name: true,
                        assigned_zbm_id: true
                    }
                }
            }
        });

        console.log('\nForms assigned to this ZBM for review:');
        if (assignedForms.length === 0) {
            console.log('No forms pending review for this ZBM');
        } else {
            assignedForms.forEach(form => {
                console.log(`- Form #${form.form_id} by ${form.user.name} (assigned_zbm_id: ${form.user.assigned_zbm_id})`);
            });
        }

        // Check all forms with submitted_to_zbm status and their assignments
        console.log('\nAll submitted_to_zbm forms and their ZBM assignments:');
        const allSubmittedForms = await prisma.surveyForm.findMany({
            where: { status: 'submitted_to_zbm' },
            select: {
                id: true,
                form_id: true,
                user: {
                    select: {
                        name: true,
                        assigned_zbm_id: true,
                        assigned_zbm: {
                            select: { name: true }
                        }
                    }
                }
            }
        });

        allSubmittedForms.forEach(form => {
            console.log(`- Form #${form.form_id} by ${form.user.name} → ZBM: ${form.user.assigned_zbm?.name || 'None'} (ID: ${form.user.assigned_zbm_id || 'None'})`);
        });

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

checkZBMAssignments();