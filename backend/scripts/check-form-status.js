const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkFormStatus() {
  try {
    const forms = await prisma.surveyForm.findMany({
      where: { form_id: 6 },
      select: {
        id: true,
        form_id: true,
        status: true,
        zbm_reviewed_by: true,
        zbm_reviewed_at: true,
        zbm_comments: true,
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
    
    console.log('Form #6 details:');
    forms.forEach(form => {
      console.log(`- ID: ${form.id}, Status: ${form.status}`);
      console.log(`- ZBM Reviewed By: ${form.zbm_reviewed_by}`);
      console.log(`- ZBM Reviewed At: ${form.zbm_reviewed_at}`);
      console.log(`- ZBM Comments: ${form.zbm_comments}`);
      console.log(`- Created By: ${form.user.name}`);
      console.log(`- Assigned ZBM: ${form.user.assigned_zbm?.name || 'None'}`);
      console.log('---');
    });
    
    // Also check all forms with submitted_to_zbm status
    const pendingForms = await prisma.surveyForm.findMany({
      where: {
        status: 'submitted_to_zbm'
      },
      select: {
        id: true,
        form_id: true,
        status: true,
        user: { select: { name: true } }
      }
    });
    
    console.log('\nAll forms with submitted_to_zbm status:');
    pendingForms.forEach(form => {
      console.log(`- Form #${form.form_id} (ID: ${form.id}) by ${form.user.name}`);
    });
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkFormStatus();