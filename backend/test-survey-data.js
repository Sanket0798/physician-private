const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testSurveyData() {
  try {
    console.log('🔍 Testing survey forms data...');
    
    // Try to get raw data first
    const rawData = await prisma.$queryRaw`SELECT id, created_at, updated_at FROM survey_forms LIMIT 3`;
    console.log('Raw data from database:', rawData);
    
    // Try Prisma query
    const prismaData = await prisma.surveyForm.findMany({
      take: 3,
      select: { id: true, created_at: true, updated_at: true }
    });
    console.log('Prisma query result:', prismaData);
    
  } catch (error) {
    console.error('Error:', error.message);
    console.error('Full error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testSurveyData();