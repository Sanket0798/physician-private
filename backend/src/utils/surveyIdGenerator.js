const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Generates a sequential survey ID in the format SURVEY-0001
 * @returns {Promise<string>} The next survey ID
 */
async function generateSurveyId() {
  try {
    // Get the latest survey form to determine the next ID
    const latestSurvey = await prisma.surveyForm.findFirst({
      where: {
        form_id: {
          startsWith: 'SURVEY-'
        }
      },
      orderBy: {
        form_id: 'desc'
      }
    });

    let nextNumber = 1;

    if (latestSurvey && latestSurvey.form_id) {
      // Extract the number from the latest ID (e.g., "SURVEY-0001" -> "0001")
      const match = latestSurvey.form_id.match(/SURVEY-(\d+)/);
      if (match) {
        nextNumber = parseInt(match[1], 10) + 1;
      }
    }

    // Format the number with leading zeros (4 digits)
    const formattedNumber = nextNumber.toString().padStart(4, '0');

    return `SURVEY-${formattedNumber}`;
  } catch (error) {
    console.error('Error generating survey ID:', error);
    // Fallback to timestamp-based ID if database query fails
    const timestamp = Date.now().toString().slice(-4);
    return `SURVEY-${timestamp}`;
  }
}

module.exports = {
  generateSurveyId
};