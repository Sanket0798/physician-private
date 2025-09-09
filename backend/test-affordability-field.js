const axios = require('axios');

async function testAffordabilityField() {
    try {
        console.log('🧪 Testing OOP Affordability Field Implementation...\n');

        // Test data with affordability field
        const testData = {
            physician_id: '1',
            hospital_id: '1',
            no_of_patients_in_month: 100,
            no_of_bmt_patients: 25,
            oop_patients_with_affordability_percentage: 60,
            sof_oop_without_insurance: 50,
            sof_oop_with_insurance: 30,
            sof_cghs: 20,
            status: 'draft'
        };

        console.log('📤 Creating survey form with affordability data...');
        console.log('Test data:', JSON.stringify(testData, null, 2));

        // Create survey form
        const createResponse = await axios.post('http://localhost:8080/api/surveyForms', testData, {
            headers: {
                'Authorization': 'Bearer test-token', // You'll need a valid token
                'Content-Type': 'application/json'
            }
        });

        console.log('✅ Survey form created successfully');
        console.log('Response:', createResponse.data);

        const surveyId = createResponse.data.data.survey_form_id;

        // Retrieve the survey form
        console.log('\n📥 Retrieving survey form...');
        const getResponse = await axios.get(`http://localhost:8080/api/surveyForms/${surveyId}`, {
            headers: {
                'Authorization': 'Bearer test-token'
            }
        });

        console.log('✅ Survey form retrieved successfully');
        const retrievedData = getResponse.data.data;

        // Check if affordability field is preserved
        console.log('\n🔍 Checking affordability field...');
        console.log('Original affordability:', testData.oop_patients_with_affordability_percentage);
        console.log('Retrieved affordability:', retrievedData.oop_patients_with_affordability_percentage);

        if (retrievedData.oop_patients_with_affordability_percentage === testData.oop_patients_with_affordability_percentage) {
            console.log('✅ Affordability field correctly preserved!');
        } else {
            console.log('❌ Affordability field not preserved correctly');
        }

        console.log('\n🎉 Test completed successfully!');

    } catch (error) {
        console.log('❌ Test failed:', error.response?.status, error.response?.data || error.message);
        if (error.response?.data) {
            console.log('Error details:', JSON.stringify(error.response.data, null, 2));
        }
    }
}

// Run the test
testAffordabilityField();