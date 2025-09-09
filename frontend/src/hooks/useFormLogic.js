import { useState, useMemo, useEffect } from "react";
import { useNavigate } from 'react-router-dom'; // Import useNavigate
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { formSchema } from "../lib/schema"; // Adjusted path

import { toast } from "react-hot-toast";
import api from '../api/axios';

const getInitialFormData = () => ({
  physician_id: null,
  speciality: "",
  selectedHospitalCodes: [],
  hospitalData: {},
  sourceFunds: {},
  patientDistributionMatrix: {},
  additional_insight: "",
});

// Transform frontend form data to backend survey form format for a specific hospital
const transformToBackendFormat = (formData, hospitalId, surveyId) => {
  const hospitalData = formData.hospitalData?.[hospitalId] || {};
  const sourceFunds = formData.sourceFunds?.[hospitalId] || {};
  const patientDistMatrix = formData.patientDistributionMatrix?.[hospitalId] || {};

  console.log("Transform Debug - hospitalId:", hospitalId);
  console.log("Transform Debug - patientDistMatrix:", patientDistMatrix);

  const backendData = {
    physician_id: String(formData.physician_id) || '00000000-0000-0000-0000-000000000000',
    hospital_id: hospitalId,
    specialty: formData.speciality || '',

    // Basic patient data - use backend field names directly
    no_of_patients_in_month: parseInt(hospitalData.no_of_patients_in_month) || 0,
    no_of_bmt_patients: parseInt(hospitalData.no_of_bmt_patients) || 0,
    oop_patients_with_affordability_percentage: parseInt(hospitalData.oop_patients_with_affordability) || 0,

    // Source of funds - use backend field names directly
    sof_oop_without_insurance: parseInt(sourceFunds.sof_oop_without_insurance) || 0,
    sof_oop_with_insurance: parseInt(sourceFunds.sof_oop_with_insurance) || 0,
    sof_cghs: parseInt(sourceFunds.sof_cghs) || 0,
    sof_esi: parseInt(sourceFunds.sof_esi) || 0,
    sof_railways: parseInt(sourceFunds.sof_railways) || 0,
    sof_echs: parseInt(sourceFunds.sof_echs) || 0,
    sof_psus: parseInt(sourceFunds.sof_psus) || 0,
    sof_state_government: parseInt(sourceFunds.sof_state_government) || 0,
    sof_defence: parseInt(sourceFunds.sof_defence) || 0,

    // Patient distribution percentages - use backend field names directly
    pd_all_patients_percentage: parseInt(hospitalData.pd_all_patients_percentage) || 0,
    pd_other_hemat_malignancies_percentage: parseInt(hospitalData.pd_other_hemat_malignancies_percentage) || 0,
    pd_nhl_patients_percentage: parseInt(hospitalData.pd_nhl_patients_percentage) || 0,
    pd_glioblastomas_percentage: parseInt(hospitalData.pd_glioblastomas_percentage) || 0,
    pd_mm_patients_percentage: parseInt(hospitalData.pd_mm_patients_percentage) || 0,
    pd_other_solid_tumours_percentage: parseInt(hospitalData.pd_other_solid_tumours_percentage) || 0,

    // ALL patients distribution
    all_patients_newly_diagnosed_percentage: parseInt(patientDistMatrix["pd_all_patients_percentage"]?.newlyDiagnosed) || 0,
    all_patients_relapsed_percentage: parseInt(patientDistMatrix["pd_all_patients_percentage"]?.relapsed) || 0,
    all_patients_refractory_percentage: parseInt(patientDistMatrix["pd_all_patients_percentage"]?.refractory) || 0,
    all_patients_2nd_opinion_percentage: parseInt(patientDistMatrix["pd_all_patients_percentage"]?.secondOpinion) || 0,
    all_patients_maintence_percentage: parseInt(patientDistMatrix["pd_all_patients_percentage"]?.maintenance) || 0,

    // NHL patients distribution
    nhl_patients_newly_diagnosed_percentage: parseInt(patientDistMatrix["pd_nhl_patients_percentage"]?.newlyDiagnosed) || 0,
    nhl_patients_relapsed_percentage: parseInt(patientDistMatrix["pd_nhl_patients_percentage"]?.relapsed) || 0,
    nhl_patients_refractory_percentage: parseInt(patientDistMatrix["pd_nhl_patients_percentage"]?.refractory) || 0,
    nhl_patients_2nd_opinion_percentage: parseInt(patientDistMatrix["pd_nhl_patients_percentage"]?.secondOpinion) || 0,
    nhl_patients_maintenance_percentage: parseInt(patientDistMatrix["pd_nhl_patients_percentage"]?.maintenance) || 0,

    // MM patients distribution
    mm_patients_newly_diagnosed_percentage: parseInt(patientDistMatrix["pd_mm_patients_percentage"]?.newlyDiagnosed) || 0,
    mm_patients_relapsed_percentage: parseInt(patientDistMatrix["pd_mm_patients_percentage"]?.relapsed) || 0,
    mm_patients_refractory_percentage: parseInt(patientDistMatrix["pd_mm_patients_percentage"]?.refractory) || 0,
    mm_patients_2nd_opinion_percentage: parseInt(patientDistMatrix["pd_mm_patients_percentage"]?.secondOpinion) || 0,
    mm_patients_maintenance_percentage: parseInt(patientDistMatrix["pd_mm_patients_percentage"]?.maintenance) || 0,

    // Other hemat malignancies distribution
    other_hemat_malignancies_newly_diagnosed_percentage: parseInt(patientDistMatrix["pd_other_hemat_malignancies_percentage"]?.newlyDiagnosed) || 0,
    other_hemat_malignancies_relapsed_percentage: parseInt(patientDistMatrix["pd_other_hemat_malignancies_percentage"]?.relapsed) || 0,
    other_hemat_malignancies_refractory_percentage: parseInt(patientDistMatrix["pd_other_hemat_malignancies_percentage"]?.refractory) || 0,
    other_hemat_malignancies_2nd_opinion_percentage: parseInt(patientDistMatrix["pd_other_hemat_malignancies_percentage"]?.secondOpinion) || 0,
    other_hemat_malignancies_maintenance_percentage: parseInt(patientDistMatrix["pd_other_hemat_malignancies_percentage"]?.maintenance) || 0,

    // Glioblastomas distribution
    glioblastomas_newly_diagnosed_percentage: parseInt(patientDistMatrix["pd_glioblastomas_percentage"]?.newlyDiagnosed) || 0,
    glioblastomas_relapsed_percentage: parseInt(patientDistMatrix["pd_glioblastomas_percentage"]?.relapsed) || 0,
    glioblastomas_refractory_percentage: parseInt(patientDistMatrix["pd_glioblastomas_percentage"]?.refractory) || 0,
    glioblastomas_2nd_opinion_percentage: parseInt(patientDistMatrix["pd_glioblastomas_percentage"]?.secondOpinion) || 0,
    glioblastomas_maintenance_percentage: parseInt(patientDistMatrix["pd_glioblastomas_percentage"]?.maintenance) || 0,

    // Other solid tumours distribution
    other_solid_tumours_newly_diagnosed_percentage: parseInt(patientDistMatrix["pd_other_solid_tumours_percentage"]?.newlyDiagnosed) || 0,
    other_solid_tumours_relapsed_percentage: parseInt(patientDistMatrix["pd_other_solid_tumours_percentage"]?.relapsed) || 0,
    other_solid_tumours_refractory_percentage: parseInt(patientDistMatrix["pd_other_solid_tumours_percentage"]?.refractory) || 0,
    other_solid_tumours_2nd_opinion_percentage: parseInt(patientDistMatrix["pd_other_solid_tumours_percentage"]?.secondOpinion) || 0,
    other_solid_tumours_maintenance_percentage: parseInt(patientDistMatrix["pd_other_solid_tumours_percentage"]?.maintenance) || 0,

    // Age distribution
    age_distribution_all_patients_below_15: parseInt(patientDistMatrix.allPatients?.ageDistribution?.below15) || 0,
    age_distribution_all_patients_above_15: parseInt(patientDistMatrix.allPatients?.ageDistribution?.above15) || 0,
    age_distribution_nhl_patients_below_15: parseInt(patientDistMatrix.nhlPatients?.ageDistribution?.below15) || 0,
    age_distribution_nhl_patients_above_15: parseInt(patientDistMatrix.nhlPatients?.ageDistribution?.above15) || 0,

    // Status and additional data
    status: 'draft', // Will be set by the calling function
    additional_insight: formData.additional_insight || ""
  };

  return backendData;
};

// Transform backend survey form data to frontend format
const transformFromBackendFormat = (backendData) => {
  const hospitalId = String(backendData.hospital_id);

  return {
    physicianId: backendData.physician_id,
    speciality: backendData.specialty || backendData.physician?.specialty || "",
    selectedHospitalCodes: [hospitalId],
    hospitalData: {
      [hospitalId]: {
        monthlyPatients: backendData.no_of_patients_in_month || 0,
        bmtPatients: backendData.no_of_bmt_patients || 0,
        oopAffordability: backendData.oop_patients_with_affordability_percentage || 0,
        patientDistribution: {
          all: backendData.pd_all_patients_percentage || 0,
          other_hemat_malignancies: backendData.pd_other_hemat_malignancies_percentage || 0,
          nhl: backendData.pd_nhl_patients_percentage || 0,
          glioblastomas: backendData.pd_glioblastomas_percentage || 0,
          mm: backendData.pd_mm_patients_percentage || 0,
          other_solid_tumours: backendData.pd_other_solid_tumours_percentage || 0,
        }
      }
    },
    sourceFunds: {
      [hospitalId]: {
        oopWithoutInsurance: backendData.sof_oop_without_insurance || 0,
        oopWithInsurance: backendData.sof_oop_with_insurance || 0,
        cghs: backendData.sof_cghs || 0,
        esi: backendData.sof_esi || 0,
        railways: backendData.sof_railways || 0,
        echs: backendData.sof_echs || 0,
        psus: backendData.sof_psus || 0,
        stateGovt: backendData.sof_state_government || 0,
        defence: backendData.sof_defence || 0,
      }
    },
    patientDistributionMatrix: {
      [hospitalId]: {
        "pd_all_patients_percentage": {
          newlyDiagnosed: backendData.all_patients_newly_diagnosed_percentage || 0,
          relapsed: backendData.all_patients_relapsed_percentage || 0,
          refractory: backendData.all_patients_refractory_percentage || 0,
          secondOpinion: backendData.all_patients_2nd_opinion_percentage || 0,
          maintenance: backendData.all_patients_maintence_percentage || 0,
        },
        "pd_nhl_patients_percentage": {
          newlyDiagnosed: backendData.nhl_patients_newly_diagnosed_percentage || 0,
          relapsed: backendData.nhl_patients_relapsed_percentage || 0,
          refractory: backendData.nhl_patients_refractory_percentage || 0,
          secondOpinion: backendData.nhl_patients_2nd_opinion_percentage || 0,
          maintenance: backendData.nhl_patients_maintenance_percentage || 0,
        },
        "pd_mm_patients_percentage": {
          newlyDiagnosed: backendData.mm_patients_newly_diagnosed_percentage || 0,
          relapsed: backendData.mm_patients_relapsed_percentage || 0,
          refractory: backendData.mm_patients_refractory_percentage || 0,
          secondOpinion: backendData.mm_patients_2nd_opinion_percentage || 0,
          maintenance: backendData.mm_patients_maintenance_percentage || 0,
        },
        "pd_other_hemat_malignancies_percentage": {
          newlyDiagnosed: backendData.other_hemat_malignancies_newly_diagnosed_percentage || 0,
          relapsed: backendData.other_hemat_malignancies_relapsed_percentage || 0,
          refractory: backendData.other_hemat_malignancies_refractory_percentage || 0,
          secondOpinion: backendData.other_hemat_malignancies_2nd_opinion_percentage || 0,
          maintenance: backendData.other_hemat_malignancies_maintenance_percentage || 0,
        },
        "pd_glioblastomas_percentage": {
          newlyDiagnosed: backendData.glioblastomas_newly_diagnosed_percentage || 0,
          relapsed: backendData.glioblastomas_relapsed_percentage || 0,
          refractory: backendData.glioblastomas_refractory_percentage || 0,
          secondOpinion: backendData.glioblastomas_2nd_opinion_percentage || 0,
          maintenance: backendData.glioblastomas_maintenance_percentage || 0,
        },
        "pd_other_solid_tumours_percentage": {
          newlyDiagnosed: backendData.other_solid_tumours_newly_diagnosed_percentage || 0,
          relapsed: backendData.other_solid_tumours_relapsed_percentage || 0,
          refractory: backendData.other_solid_tumours_refractory_percentage || 0,
          secondOpinion: backendData.other_solid_tumours_2nd_opinion_percentage || 0,
          maintenance: backendData.other_solid_tumours_maintenance_percentage || 0,
        },
        allPatients: {
          ageDistribution: {
            below15: backendData.age_distribution_all_patients_below_15 || 0,
            above15: backendData.age_distribution_all_patients_above_15 || 0,
          }
        },
        nhlPatients: {
          ageDistribution: {
            below15: backendData.age_distribution_nhl_patients_below_15 || 0,
            above15: backendData.age_distribution_nhl_patients_above_15 || 0,
          }
        }
      }
    },
    additionalInsights: backendData.additional_insight || "",
  };
};

// Transform multiple backend survey forms to frontend format (for editing drafts with multiple hospitals)
const transformMultipleSurveysFromBackendFormat = (surveysArray) => {
  console.log("transformMultipleSurveysFromBackendFormat called with:", surveysArray);
  if (!surveysArray || surveysArray.length === 0) {
    console.log("No surveys provided, returning initial form data");
    return getInitialFormData();
  }

  // Use the first survey for physician and basic info
  const firstSurvey = surveysArray[0];
  console.log("First survey:", firstSurvey);

  // Collect all hospital IDs
  const hospitalIds = surveysArray.map(survey => String(survey.hospital_id));

  // Build hospital data, source funds, and patient distribution for each hospital
  const hospitalData = {};
  const sourceFunds = {};
  const patientDistributionMatrix = {};

  surveysArray.forEach(survey => {
    const hospitalId = String(survey.hospital_id);

    // Hospital data
    hospitalData[hospitalId] = {
      monthlyPatients: survey.no_of_patients_in_month || 0,
      bmtPatients: survey.no_of_bmt_patients || 0,
      oopAffordability: survey.oop_patients_with_affordability_percentage || 0,
      patientDistribution: {
        all: survey.pd_all_patients_percentage || 0,
        other_hemat_malignancies: survey.pd_other_hemat_malignancies_percentage || 0,
        nhl: survey.pd_nhl_patients_percentage || 0,
        glioblastomas: survey.pd_glioblastomas_percentage || 0,
        mm: survey.pd_mm_patients_percentage || 0,
        other_solid_tumours: survey.pd_other_solid_tumours_percentage || 0,
      }
    };

    // Source funds
    sourceFunds[hospitalId] = {
      oopWithoutInsurance: survey.sof_oop_without_insurance || 0,
      oopWithInsurance: survey.sof_oop_with_insurance || 0,
      cghs: survey.sof_cghs || 0,
      esi: survey.sof_esi || 0,
      railways: survey.sof_railways || 0,
      echs: survey.sof_echs || 0,
      psus: survey.sof_psus || 0,
      stateGovt: survey.sof_state_government || 0,
      defence: survey.sof_defence || 0,
    };

    // Patient distribution matrix
    patientDistributionMatrix[hospitalId] = {
      "pd_all_patients_percentage": {
        newlyDiagnosed: survey.all_patients_newly_diagnosed_percentage || 0,
        relapsed: survey.all_patients_relapsed_percentage || 0,
        refractory: survey.all_patients_refractory_percentage || 0,
        secondOpinion: survey.all_patients_2nd_opinion_percentage || 0,
        maintenance: survey.all_patients_maintence_percentage || 0,
      },
      "pd_nhl_patients_percentage": {
        newlyDiagnosed: survey.nhl_patients_newly_diagnosed_percentage || 0,
        relapsed: survey.nhl_patients_relapsed_percentage || 0,
        refractory: survey.nhl_patients_refractory_percentage || 0,
        secondOpinion: survey.nhl_patients_2nd_opinion_percentage || 0,
        maintenance: survey.nhl_patients_maintenance_percentage || 0,
      },
      "pd_mm_patients_percentage": {
        newlyDiagnosed: survey.mm_patients_newly_diagnosed_percentage || 0,
        relapsed: survey.mm_patients_relapsed_percentage || 0,
        refractory: survey.mm_patients_refractory_percentage || 0,
        secondOpinion: survey.mm_patients_2nd_opinion_percentage || 0,
        maintenance: survey.mm_patients_maintenance_percentage || 0,
      },
      "pd_other_hemat_malignancies_percentage": {
        newlyDiagnosed: survey.other_hemat_malignancies_newly_diagnosed_percentage || 0,
        relapsed: survey.other_hemat_malignancies_relapsed_percentage || 0,
        refractory: survey.other_hemat_malignancies_refractory_percentage || 0,
        secondOpinion: survey.other_hemat_malignancies_2nd_opinion_percentage || 0,
        maintenance: survey.other_hemat_malignancies_maintenance_percentage || 0,
      },
      "pd_glioblastomas_percentage": {
        newlyDiagnosed: survey.glioblastomas_newly_diagnosed_percentage || 0,
        relapsed: survey.glioblastomas_relapsed_percentage || 0,
        refractory: survey.glioblastomas_refractory_percentage || 0,
        secondOpinion: survey.glioblastomas_2nd_opinion_percentage || 0,
        maintenance: survey.glioblastomas_maintenance_percentage || 0,
      },
      "pd_other_solid_tumours_percentage": {
        newlyDiagnosed: survey.other_solid_tumours_newly_diagnosed_percentage || 0,
        relapsed: survey.other_solid_tumours_relapsed_percentage || 0,
        refractory: survey.other_solid_tumours_refractory_percentage || 0,
        secondOpinion: survey.other_solid_tumours_2nd_opinion_percentage || 0,
        maintenance: survey.other_solid_tumours_maintenance_percentage || 0,
      },
      allPatients: {
        ageDistribution: {
          below15: survey.age_distribution_all_patients_below_15 || 0,
          above15: survey.age_distribution_all_patients_above_15 || 0,
        }
      },
      nhlPatients: {
        ageDistribution: {
          below15: survey.age_distribution_nhl_patients_below_15 || 0,
          above15: survey.age_distribution_nhl_patients_above_15 || 0,
        }
      }
    };
  });

  const result = {
    physicianId: String(firstSurvey.physician_id),
    speciality: firstSurvey.specialty || firstSurvey.physician?.specialty || "Hematologist", // Get from survey or physician data
    selectedHospitalCodes: hospitalIds,
    hospitalData,
    sourceFunds,
    patientDistributionMatrix,
    additionalInsights: firstSurvey.additional_insight || "",
  };

  console.log("Transformation result:", result);
  return result;
};

export const useFormLogic = (surveyId, formId) => {
  const navigate = useNavigate(); // Initialize useNavigate

  // State for dynamic data
  const [hospitals, setHospitals] = useState([]);
  const [physicians, setPhysicians] = useState([]);
  const [patientTypes, setPatientTypes] = useState([]);
  const [caseTypes, setCaseTypes] = useState([]);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    watch,
    setValue,
    reset,
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: getInitialFormData(),
  });

  // Fetch initial data (hospitals, physicians, patient/case types) and existing survey data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [
          hospitalsRes,
          physiciansRes,
        ] = await Promise.all([
          api.get('/hospitals/active'),
          api.get('/physicians/active'),
        ]);

        // Patient types using exact backend field names
        const patientTypesData = [
          { key: "pd_all_patients_percentage", label: "% of ALL Patients" },
          { key: "pd_nhl_patients_percentage", label: "% of NHL Patients" },
          { key: "pd_mm_patients_percentage", label: "% of MM Patients" },
          { key: "pd_other_hemat_malignancies_percentage", label: "% of Other Hemat Malignancies" },
          { key: "pd_glioblastomas_percentage", label: "% of Glioblastomas" },
          { key: "pd_other_solid_tumours_percentage", label: "% of Other Solid Tumours" }
        ];

        const caseTypesData = [
          { key: "newlyDiagnosed", label: "Newly Diagnosed %" },
          { key: "relapsed", label: "Relapsed %" },
          { key: "refractory", label: "Refractory %" },
          { key: "secondOpinion", label: "2nd Opinion %" },
          { key: "maintenance", label: "Maintenance %" },
        ];

        // Handle backend response format
        console.log("Raw hospitals response:", hospitalsRes.data);
        const hospitalsData = hospitalsRes.data.success ? hospitalsRes.data.data : hospitalsRes.data;
        const physiciansData = physiciansRes.data.success ? physiciansRes.data.data : physiciansRes.data;

        console.log("Processed hospitals data:", hospitalsData);
        console.log("Sample hospital:", hospitalsData[0]);

        // Filter to show only active physicians and hospitals
        const activeHospitals = hospitalsData.filter(h => h.isActive);
        const activePhysicians = physiciansData.filter(p => p.isActive);

        console.log("Active hospitals after filtering:", activeHospitals);
        console.log("Active hospitals count:", activeHospitals.length);

        setHospitals(activeHospitals);
        setPhysicians(activePhysicians);
        setPatientTypes(patientTypesData);
        setCaseTypes(caseTypesData);

        // If surveyId or formId is present, fetch existing survey data and populate the form
        if (surveyId) {
          // Load single survey by ID (existing functionality)
          const surveyRes = await api.get(`/surveyForms/${surveyId}`);
          const backendSurveyData = surveyRes.data.success ? surveyRes.data.data : surveyRes.data;
          console.log("Raw surveyData from API:", backendSurveyData);

          // Transform backend data to frontend format
          const frontendSurveyData = transformFromBackendFormat(backendSurveyData);
          console.log("Transformed surveyData for frontend:", frontendSurveyData);

          // Set form values
          reset(frontendSurveyData);
        } else if (formId) {
          // Load all surveys with the same form_id (for editing drafts with multiple hospitals)
          console.log("Loading draft data for formId:", formId);
          const allSurveysRes = await api.get('/surveyForms/all');
          const allSurveys = allSurveysRes.data.success ? allSurveysRes.data.data : allSurveysRes.data;

          // Filter surveys with matching form_id
          const relatedSurveys = allSurveys.filter(survey => String(survey.form_id) === String(formId));
          console.log("Related surveys for form_id:", formId, relatedSurveys);

          if (relatedSurveys.length > 0) {
            // Simple transformation - just group by hospital, keep backend field names
            const firstSurvey = relatedSurveys[0];
            const hospitalIds = relatedSurveys.map(survey => String(survey.hospital_id));

            const hospitalData = {};
            const sourceFunds = {};
            const patientDistributionMatrix = {};

            relatedSurveys.forEach(survey => {
              const hospitalId = String(survey.hospital_id);

              // Copy backend fields directly - no transformation needed
              hospitalData[hospitalId] = {
                no_of_patients_in_month: survey.no_of_patients_in_month || 0,
                no_of_bmt_patients: survey.no_of_bmt_patients || 0,
                oop_patients_with_affordability: survey.oop_patients_with_affordability_percentage || 0,
                pd_all_patients_percentage: survey.pd_all_patients_percentage || 0,
                pd_other_hemat_malignancies_percentage: survey.pd_other_hemat_malignancies_percentage || 0,
                pd_nhl_patients_percentage: survey.pd_nhl_patients_percentage || 0,
                pd_glioblastomas_percentage: survey.pd_glioblastomas_percentage || 0,
                pd_mm_patients_percentage: survey.pd_mm_patients_percentage || 0,
                pd_other_solid_tumours_percentage: survey.pd_other_solid_tumours_percentage || 0,
              };

              sourceFunds[hospitalId] = {
                sof_oop_without_insurance: survey.sof_oop_without_insurance || 0,
                sof_oop_with_insurance: survey.sof_oop_with_insurance || 0,
                sof_cghs: survey.sof_cghs || 0,
                sof_esi: survey.sof_esi || 0,
                sof_railways: survey.sof_railways || 0,
                sof_echs: survey.sof_echs || 0,
                sof_psus: survey.sof_psus || 0,
                sof_state_government: survey.sof_state_government || 0,
                sof_defence: survey.sof_defence || 0,
              };

              // Map patient distribution matrix fields
              patientDistributionMatrix[hospitalId] = {
                "pd_all_patients_percentage": {
                  newlyDiagnosed: survey.all_patients_newly_diagnosed_percentage || 0,
                  relapsed: survey.all_patients_relapsed_percentage || 0,
                  refractory: survey.all_patients_refractory_percentage || 0,
                  secondOpinion: survey.all_patients_2nd_opinion_percentage || 0,
                  maintenance: survey.all_patients_maintence_percentage || 0,
                },
                "pd_nhl_patients_percentage": {
                  newlyDiagnosed: survey.nhl_patients_newly_diagnosed_percentage || 0,
                  relapsed: survey.nhl_patients_relapsed_percentage || 0,
                  refractory: survey.nhl_patients_refractory_percentage || 0,
                  secondOpinion: survey.nhl_patients_2nd_opinion_percentage || 0,
                  maintenance: survey.nhl_patients_maintenance_percentage || 0,
                },
                "pd_mm_patients_percentage": {
                  newlyDiagnosed: survey.mm_patients_newly_diagnosed_percentage || 0,
                  relapsed: survey.mm_patients_relapsed_percentage || 0,
                  refractory: survey.mm_patients_refractory_percentage || 0,
                  secondOpinion: survey.mm_patients_2nd_opinion_percentage || 0,
                  maintenance: survey.mm_patients_maintenance_percentage || 0,
                },
                "pd_other_hemat_malignancies_percentage": {
                  newlyDiagnosed: survey.other_hemat_malignancies_newly_diagnosed_percentage || 0,
                  relapsed: survey.other_hemat_malignancies_relapsed_percentage || 0,
                  refractory: survey.other_hemat_malignancies_refractory_percentage || 0,
                  secondOpinion: survey.other_hemat_malignancies_2nd_opinion_percentage || 0,
                  maintenance: survey.other_hemat_malignancies_maintenance_percentage || 0,
                },
                "pd_glioblastomas_percentage": {
                  newlyDiagnosed: survey.glioblastomas_newly_diagnosed_percentage || 0,
                  relapsed: survey.glioblastomas_relapsed_percentage || 0,
                  refractory: survey.glioblastomas_refractory_percentage || 0,
                  secondOpinion: survey.glioblastomas_2nd_opinion_percentage || 0,
                  maintenance: survey.glioblastomas_maintenance_percentage || 0,
                },
                "pd_other_solid_tumours_percentage": {
                  newlyDiagnosed: survey.other_solid_tumours_newly_diagnosed_percentage || 0,
                  relapsed: survey.other_solid_tumours_relapsed_percentage || 0,
                  refractory: survey.other_solid_tumours_refractory_percentage || 0,
                  secondOpinion: survey.other_solid_tumours_2nd_opinion_percentage || 0,
                  maintenance: survey.other_solid_tumours_maintenance_percentage || 0,
                },
                allPatients: {
                  ageDistribution: {
                    below15: survey.age_distribution_all_patients_below_15 || 0,
                    above15: survey.age_distribution_all_patients_above_15 || 0,
                  }
                },
                nhlPatients: {
                  ageDistribution: {
                    below15: survey.age_distribution_nhl_patients_below_15 || 0,
                    above15: survey.age_distribution_nhl_patients_above_15 || 0,
                  }
                }
              };
            });

            const frontendSurveyData = {
              physician_id: String(firstSurvey.physician_id),
              speciality: firstSurvey.specialty || firstSurvey.physician?.specialty || "Hematologist",
              selectedHospitalCodes: hospitalIds,
              hospitalData,
              sourceFunds,
              patientDistributionMatrix,
              additional_insight: firstSurvey.additional_insight || "",
            };

            console.log("Simplified survey data:", frontendSurveyData);
            console.log("Physician ID from survey:", firstSurvey.physician_id);
            console.log("Available physicians:", activePhysicians.map(p => ({ id: p.physician_id || p.id, name: p.name })));
            reset(frontendSurveyData);
          }
        }
      } catch (error) {
        console.error("Error fetching initial data or survey data:", error);
        toast.error("Failed to load form data.");
      }
    };
    fetchData();
  }, [surveyId, formId, reset]); // Depend on surveyId, formId and reset

  // Load and save form data to localStorage
  // Removed as form state is now managed by react-hook-form and persisted to backend

  const selectedHospitalCodes = watch("selectedHospitalCodes");

  const hospitalCodeOptions = useMemo(() => {
    return [
      ...hospitals.map((hospital) => ({
        value: String(hospital.hospital_id || hospital.id),
        label: hospital.name,
      })),
    ];
  }, [hospitals]);

  const getHospitalName = (hospitalId) => {
    if (!hospitals || hospitals.length === 0) {
      console.log("Hospitals not loaded yet, returning hospitalId:", hospitalId);
      return hospitalId;
    }
    const hospital = hospitals.find((h) => String(h.hospital_id || h.id) === String(hospitalId));
    if (hospital) return hospital.name;
    return hospitalId;
  };

  const getHospitalCode = (hospitalId) => {
    if (!hospitals || hospitals.length === 0) {
      console.log("Hospitals not loaded yet for code, returning hospitalId:", hospitalId);
      return hospitalId;
    }
    const hospital = hospitals.find((h) => String(h.hospital_id || h.id) === String(hospitalId));
    if (hospital) return hospital.hospital_id || hospital.id;
    return hospitalId;
  };

  const onSubmit = async (data) => {
    console.log("onSubmit function called (FINAL SUBMISSION)");
    console.log("Form data being submitted:", data);
    console.log("Patient distribution matrix:", data.patientDistributionMatrix);

    try {
      const selectedHospitals = data.selectedHospitalCodes || [];

      if (selectedHospitals.length === 0) {
        toast.error("Please select at least one hospital");
        return;
      }

      let createdFormId = formId;

      if (formId) {
        // Editing existing draft - use smart update approach
        await updateExistingDraft(data, selectedHospitals, 'draft');
      } else {
        // Creating new survey - create all surveys as draft first
        const result = await createNewSurveys(data, selectedHospitals, 'draft');
        createdFormId = result.form_id;
      }

      // Now submit the form to ZBM workflow
      if (createdFormId) {
        console.log("Submitting form to ZBM workflow, formId:", createdFormId);
        const workflowResponse = await api.post(`/survey-workflow/submit-to-zbm/${createdFormId}`);
        
        if (workflowResponse.data.success) {
          toast.success(`Survey submitted to ZBM for review successfully!`);
          navigate('/salesperson');
        } else {
          throw new Error(workflowResponse.data.error?.message || 'Failed to submit to ZBM');
        }
      } else {
        throw new Error('Failed to get form ID for workflow submission');
      }
    } catch (error) {
      console.error("Survey submission error:", error);
      const errorMessage = error.response?.data?.error?.message ||
        error.response?.data?.message ||
        error.message ||
        "Error submitting survey.";
      toast.error(errorMessage);
    }
  };

  const onSaveDraft = async (data) => {
    console.log("onSaveDraft function called (DRAFT SAVE)");
    console.log("Form data being saved as draft:", data);

    try {
      const selectedHospitals = data.selectedHospitalCodes || [];

      if (selectedHospitals.length === 0) {
        toast.error("Please select at least one hospital");
        return;
      }

      if (formId) {
        // Editing existing draft - use smart update approach
        await updateExistingDraft(data, selectedHospitals, 'draft');
      } else {
        // Creating new survey - create all surveys
        await createNewSurveys(data, selectedHospitals, 'draft');
      }

      toast.success(`Survey saved as draft for ${selectedHospitals.length} hospital(s)!`);
      navigate('/salesperson');
    } catch (error) {
      console.error("Draft save error:", error);
      const errorMessage = error.response?.data?.error?.message ||
        error.response?.data?.message ||
        error.message ||
        "Error saving draft.";
      toast.error(errorMessage);
    }
  };

  // Helper function to create new surveys
  const createNewSurveys = async (data, selectedHospitals, status) => {
    const promises = selectedHospitals.map(async (hospitalId) => {
      const backendData = transformToBackendFormat(data, hospitalId);
      backendData.status = status;
      return api.post('/surveyForms/create', backendData);
    });

    const results = await Promise.all(promises);
    console.log(`All ${status} survey forms created`);
    
    // Return the form_id from the first created survey
    if (results.length > 0 && results[0].data.success) {
      return { form_id: results[0].data.data.form_id };
    }
    throw new Error('Failed to create survey forms');
  };

  // Helper function to update existing draft with smart CRUD operations
  const updateExistingDraft = async (data, selectedHospitals, status) => {
    // First, get all existing surveys for this form_id
    const allSurveysRes = await api.get('/surveyForms/all');
    const allSurveys = allSurveysRes.data.success ? allSurveysRes.data.data : allSurveysRes.data;
    const existingSurveys = allSurveys.filter(survey => String(survey.form_id) === String(formId));

    const existingHospitalIds = existingSurveys.map(survey => String(survey.hospital_id));
    const selectedHospitalIds = selectedHospitals.map(id => String(id));

    console.log("Existing hospital IDs:", existingHospitalIds);
    console.log("Selected hospital IDs:", selectedHospitalIds);

    // 1. Update existing surveys for hospitals that are still selected
    const hospitalsToUpdate = existingHospitalIds.filter(id => selectedHospitalIds.includes(id));
    console.log("Hospitals to update:", hospitalsToUpdate);

    // 2. Create new surveys for newly added hospitals
    const hospitalsToCreate = selectedHospitalIds.filter(id => !existingHospitalIds.includes(id));
    console.log("Hospitals to create:", hospitalsToCreate);

    // 3. Delete surveys for hospitals that were removed
    const hospitalsToDelete = existingHospitalIds.filter(id => !selectedHospitalIds.includes(id));
    console.log("Hospitals to delete:", hospitalsToDelete);

    const promises = [];

    // Update existing surveys
    for (const hospitalId of hospitalsToUpdate) {
      const existingSurvey = existingSurveys.find(s => String(s.hospital_id) === hospitalId);
      if (existingSurvey) {
        const backendData = transformToBackendFormat(data, hospitalId);
        backendData.status = status;
        promises.push(api.put(`/surveyForms/${existingSurvey.id}`, backendData));
      }
    }

    // Create new surveys
    for (const hospitalId of hospitalsToCreate) {
      const backendData = transformToBackendFormat(data, hospitalId);
      backendData.status = status;
      backendData.form_id = formId;
      promises.push(api.post('/surveyForms/create', backendData));
    }

    // Delete removed surveys
    for (const hospitalId of hospitalsToDelete) {
      const surveyToDelete = existingSurveys.find(s => String(s.hospital_id) === hospitalId);
      if (surveyToDelete) {
        promises.push(api.delete(`/surveyForms/${surveyToDelete.id}`));
      }
    }

    const results = await Promise.allSettled(promises);

    // Check for any failures
    const failures = results.filter(result => result.status === 'rejected');
    if (failures.length > 0) {
      console.error('Some operations failed:', failures);
      throw new Error(`${failures.length} operations failed during update`);
    }

    console.log(`Smart update completed: ${hospitalsToUpdate.length} updated, ${hospitalsToCreate.length} created, ${hospitalsToDelete.length} deleted`);
  };

  // Add this function to handle input changes for the textarea
  const handleInputChange = (field, value) => {
    setValue(field, value);
  };

  // Function to refresh physicians list
  const refreshPhysicians = async () => {
    try {
      const response = await api.get('/physicians/active');
      const physiciansData = response.data.success ? response.data.data : response.data;
      const activePhysicians = physiciansData.filter(p => p.isActive);
      setPhysicians(activePhysicians);
      toast.success("Physicians list updated");
    } catch (error) {
      console.error("Error refreshing physicians:", error);
      toast.error("Failed to refresh physicians list");
    }
  };

  return {
    register,
    handleSubmit: handleSubmit(onSubmit),
    handleSaveDraft: handleSubmit(onSaveDraft),
    control,
    errors,
    watch,
    setValue,
    selectedHospitalCodes,
    hospitalCodeOptions,
    getHospitalName,
    getHospitalCode,
    handleInputChange,
    physicians: physicians.map(p => ({
      value: String(p.physician_id || p.id),
      label: p.name,
      specialty: p.specialty
    })),
    patientTypes,
    caseTypes,
    refreshPhysicians,
  };
};