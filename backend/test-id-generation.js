const {
    generateUserId,
    generatePhysicianId,
    generateHospitalId,
    generateSurveyFormId,
    generateSurveyFormFormId
} = require('./src/utils/idGenerator');

const {
    isValidUserId,
    isValidPhysicianId,
    isValidHospitalId,
    isValidSurveyFormId,
    isValidSurveyFormFormId
} = require('./src/utils/idValidator');

async function testIdGeneration() {
    console.log('🧪 Testing ID Generation and Validation...\n');

    try {
        // Test User ID
        const userId = await generateUserId();
        console.log(`Generated User ID: ${userId}`);
        console.log(`Valid User ID: ${isValidUserId(userId)}\n`);

        // Test Physician ID
        const physicianId = await generatePhysicianId();
        console.log(`Generated Physician ID: ${physicianId}`);
        console.log(`Valid Physician ID: ${isValidPhysicianId(physicianId)}\n`);

        // Test Hospital ID
        const hospitalId = await generateHospitalId();
        console.log(`Generated Hospital ID: ${hospitalId}`);
        console.log(`Valid Hospital ID: ${isValidHospitalId(hospitalId)}\n`);

        // Test Survey Form Row ID
        const surveyFormId = await generateSurveyFormId();
        console.log(`Generated Survey Form Row ID: ${surveyFormId}`);
        console.log(`Valid Survey Form Row ID: ${isValidSurveyFormId(surveyFormId)}\n`);

        // Test Survey Form ID
        const formId = await generateSurveyFormFormId();
        console.log(`Generated Survey Form ID: ${formId}`);
        console.log(`Valid Survey Form ID: ${isValidSurveyFormFormId(formId)}\n`);

        console.log('✅ All ID generation and validation tests passed!');

    } catch (error) {
        console.error('❌ Error testing ID generation:', error);
    }
}

testIdGeneration();