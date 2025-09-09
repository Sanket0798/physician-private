# Survey Form API - cURL Testing Examples

This document provides cURL commands to test all survey form management endpoints.

## Prerequisites

1. Server running on `http://localhost:3000`
2. Valid JWT token (obtain from login endpoint)
3. Active physician and hospital IDs
4. SalesPerson user account

## Environment Variables

```bash
# Set these variables before running the commands
export API_BASE="http://localhost:3000/api"
export JWT_TOKEN="your-jwt-token-here"
export PHYSICIAN_ID="physician-uuid-here"
export HOSPITAL_ID="hospital-uuid-here"
```

## 1. Create Survey Form (Draft)

Create a new survey form with draft status:

```bash
curl -X POST "${API_BASE}/surveyForms/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${JWT_TOKEN}" \
  -d '{
    "form_id": "SURVEY_DRAFT_001",
    "physician_id": "'${PHYSICIAN_ID}'",
    "hospital_id": "'${HOSPITAL_ID}'",
    "no_of_patients_in_month": 50,
    "no_of_bmt_patients": 25,
    "no_of_allo_patients": 15,
    "no_of_auto_patients": 10,
    "no_of_paed_patients": 5,
    "no_of_aml_patients": 8,
    "no_of_all_patients": 7,
    "no_of_cml_patients": 6,
    "no_of_cll_patients": 4,
    "no_of_mm_patients": 3,
    "no_of_lymphoma_patients": 2,
    "no_of_solid_tumor_patients": 1,
    "no_of_other_patients": 2,
    "percentage_of_patients_getting_inj_cyclosporine": 60.5,
    "percentage_of_patients_getting_tab_cyclosporine": 30.2,
    "percentage_of_patients_getting_inj_tacrolimus": 45.0,
    "percentage_of_patients_getting_tab_tacrolimus": 25.0,
    "percentage_of_patients_getting_mmf": 70.0,
    "percentage_of_patients_getting_sirolimus": 15.0,
    "percentage_of_patients_getting_steroids": 85.0,
    "percentage_of_patients_getting_azathioprine": 20.0,
    "percentage_of_patients_getting_methotrexate": 35.0,
    "percentage_of_patients_getting_other_drugs": 10.0,
    "percentage_of_patients_on_prophylaxis_antifungal": 90.0,
    "percentage_of_patients_on_prophylaxis_antibacterial": 85.0,
    "percentage_of_patients_on_prophylaxis_antiviral": 80.0,
    "percentage_of_patients_on_prophylaxis_pcp": 75.0,
    "percentage_of_patients_monitored_drug_levels": 95.0,
    "percentage_of_patients_getting_bk_virus_monitoring": 70.0,
    "percentage_of_patients_getting_cmv_monitoring": 85.0,
    "percentage_of_patients_getting_ebv_monitoring": 60.0,
    "percentage_of_patients_developing_acute_gvhd": 25.0,
    "percentage_of_patients_developing_chronic_gvhd": 15.0,
    "percentage_of_patients_with_skin_gvhd": 20.0,
    "percentage_of_patients_with_git_gvhd": 10.0,
    "percentage_of_patients_with_liver_gvhd": 8.0,
    "percentage_of_patients_with_lung_gvhd": 5.0,
    "percentage_of_patients_with_eye_gvhd": 3.0,
    "percentage_of_patients_with_oral_gvhd": 12.0,
    "percentage_of_patients_responding_to_steroids": 70.0,
    "percentage_of_patients_requiring_second_line": 25.0,
    "percentage_of_patients_requiring_third_line": 10.0,
    "average_time_to_engraftment_neutrophil": 14.5,
    "average_time_to_engraftment_platelet": 21.0,
    "percentage_of_patients_with_primary_graft_failure": 5.0,
    "percentage_of_patients_with_secondary_graft_failure": 3.0,
    "overall_survival_at_100_days": 85.5,
    "overall_survival_at_1_year": 75.0,
    "disease_free_survival_at_100_days": 80.0,
    "disease_free_survival_at_1_year": 70.0,
    "transplant_related_mortality_at_100_days": 10.0,
    "transplant_related_mortality_at_1_year": 15.0,
    "status": "draft"
  }'
```

## 2. Create Survey Form (Submitted)

Create a new survey form with submitted status:

```bash
curl -X POST "${API_BASE}/surveyForms/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${JWT_TOKEN}" \
  -d '{
    "form_id": "SURVEY_SUBMITTED_001",
    "physician_id": "'${PHYSICIAN_ID}'",
    "hospital_id": "'${HOSPITAL_ID}'",
    "no_of_patients_in_month": 75,
    "no_of_bmt_patients": 40,
    "no_of_allo_patients": 25,
    "no_of_auto_patients": 15,
    "percentage_of_patients_getting_inj_cyclosporine": 65.0,
    "percentage_of_patients_getting_tab_cyclosporine": 35.0,
    "percentage_of_patients_developing_acute_gvhd": 30.0,
    "percentage_of_patients_developing_chronic_gvhd": 18.0,
    "overall_survival_at_100_days": 88.0,
    "overall_survival_at_1_year": 78.0,
    "status": "submitted"
  }'
```

## 3. Get All Survey Forms

Retrieve all survey forms (filtered by user role):

```bash
curl -X GET "${API_BASE}/surveyForms/all" \
  -H "Authorization: Bearer ${JWT_TOKEN}"
```

## 4. Get Survey Form by ID

Retrieve a specific survey form by ID:

```bash
# Replace SURVEY_ID with actual survey form ID
export SURVEY_ID="survey-uuid-here"

curl -X GET "${API_BASE}/surveyForms/${SURVEY_ID}" \
  -H "Authorization: Bearer ${JWT_TOKEN}"
```

## 5. Update Survey Form (Draft Only)

Update a draft survey form:

```bash
# Replace SURVEY_ID with actual draft survey form ID
export SURVEY_ID="survey-uuid-here"

curl -X PUT "${API_BASE}/surveyForms/${SURVEY_ID}" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${JWT_TOKEN}" \
  -d '{
    "no_of_patients_in_month": 60,
    "no_of_bmt_patients": 30,
    "percentage_of_patients_getting_inj_cyclosporine": 70.0,
    "percentage_of_patients_developing_acute_gvhd": 28.0,
    "overall_survival_at_100_days": 87.0
  }'
```

## 6. Submit Draft Survey Form

Change a draft survey form to submitted status:

```bash
# Replace SURVEY_ID with actual draft survey form ID
export SURVEY_ID="survey-uuid-here"

curl -X PUT "${API_BASE}/surveyForms/${SURVEY_ID}" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${JWT_TOKEN}" \
  -d '{
    "status": "submitted"
  }'
```

## Error Testing Examples

### 1. Create Survey Form with Invalid Data

Test validation with invalid percentage values:

```bash
curl -X POST "${API_BASE}/surveyForms/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${JWT_TOKEN}" \
  -d '{
    "form_id": "INVALID_SURVEY",
    "physician_id": "'${PHYSICIAN_ID}'",
    "hospital_id": "'${HOSPITAL_ID}'",
    "percentage_of_patients_getting_inj_cyclosporine": 150.0
  }'
```

### 2. Create Survey Form with Missing Required Fields

```bash
curl -X POST "${API_BASE}/surveyForms/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${JWT_TOKEN}" \
  -d '{
    "form_id": "INCOMPLETE_SURVEY"
  }'
```

### 3. Update Submitted Survey Form (Should Fail)

```bash
# Replace SURVEY_ID with actual submitted survey form ID
export SUBMITTED_SURVEY_ID="submitted-survey-uuid-here"

curl -X PUT "${API_BASE}/surveyForms/${SUBMITTED_SURVEY_ID}" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${JWT_TOKEN}" \
  -d '{
    "no_of_patients_in_month": 100
  }'
```

### 4. Access Survey Form Without Authorization

```bash
curl -X GET "${API_BASE}/surveyForms/all"
```

### 5. Access Survey Form with Invalid Token

```bash
curl -X GET "${API_BASE}/surveyForms/all" \
  -H "Authorization: Bearer invalid-token"
```

## Response Examples

### Successful Survey Form Creation

```json
{
  "success": true,
  "message": "Survey form saved as draft successfully",
  "data": {
    "id": "uuid-here",
    "form_id": "SURVEY_DRAFT_001",
    "user_id": "user-uuid",
    "physician_id": "physician-uuid",
    "hospital_id": "hospital-uuid",
    "no_of_patients_in_month": 50,
    "status": "draft",
    "created_at": "2024-01-01T00:00:00.000Z",
    "user": {
      "user_id": "user-uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "SalesPerson"
    },
    "physician": {
      "physician_id": "physician-uuid",
      "name": "Dr. Smith",
      "specialty": "Hematology",
      "email": "dr.smith@hospital.com"
    },
    "hospital": {
      "hospital_id": "hospital-uuid",
      "name": "City Hospital",
      "city": "New York",
      "state": "NY"
    }
  }
}
```

### Error Response Example

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Percentage fields must be between 0 and 100"
  }
}
```

## Testing Workflow

1. **Setup**: Get JWT token from login endpoint
2. **Get IDs**: Retrieve active physician and hospital IDs
3. **Create Draft**: Create a survey form with draft status
4. **Update Draft**: Modify the draft survey form
5. **Submit**: Change status from draft to submitted
6. **Retrieve**: Get all survey forms and specific forms by ID
7. **Error Testing**: Test various error conditions
8. **Role Testing**: Test with different user roles (SuperAdmin vs SalesPerson)

## Notes

- Only SalesPerson users can create and update survey forms
- Only draft survey forms can be updated
- SuperAdmin can view all survey forms, SalesPerson can only view their own
- All percentage fields must be between 0 and 100
- All patient count fields must be non-negative integers
- Physician and hospital must exist and be active