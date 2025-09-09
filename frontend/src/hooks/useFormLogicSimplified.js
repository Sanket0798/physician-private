import { useState, useMemo, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { formSchema } from "../lib/schema";
import { toast } from "react-hot-toast";
import api from '../api/axios';

// Use backend field names directly in frontend
const getInitialFormData = () => ({
  physician_id: null,
  speciality: "",
  selectedHospitalCodes: [],
  hospitalData: {},
  sourceFunds: {},
  patientDistributionMatrix: {},
  additional_insight: "",
});

// Simple transformation - just group/ungroup by hospital, keep same field names
const transformToBackendFormat = (formData, hospitalId) => {
  const hospitalData = formData.hospitalData?.[hospitalId] || {};
  const sourceFunds = formData.sourceFunds?.[hospitalId] || {};
  const patientDistMatrix = formData.patientDistributionMatrix?.[hospitalId] || {};
  
  return {
    physician_id: String(formData.physician_id) || '00000000-0000-0000-0000-000000000000',
    hospital_id: hospitalId,
    
    // Flatten hospital-specific data using exact backend field names
    ...hospitalData,
    ...sourceFunds,
    ...patientDistMatrix,
    
    status: 'draft', // Will be set by the calling function
    additional_insight: formData.additional_insight || ""
  };
};

// Simple reverse transformation - group by hospital, keep same field names
const transformFromBackendFormat = (surveysArray) => {
  if (!surveysArray || surveysArray.length === 0) return getInitialFormData();
  
  const firstSurvey = surveysArray[0];
  const hospitalIds = surveysArray.map(survey => String(survey.hospital_id));
  
  const hospitalData = {};
  const sourceFunds = {};
  const patientDistributionMatrix = {};
  
  surveysArray.forEach(survey => {
    const hospitalId = String(survey.hospital_id);
    
    // Extract hospital-specific fields
    hospitalData[hospitalId] = {
      no_of_patients_in_month: survey.no_of_patients_in_month || 0,
      no_of_bmt_patients: survey.no_of_bmt_patients || 0,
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
    
    patientDistributionMatrix[hospitalId] = {
      all_patients_newly_diagnosed_percentage: survey.all_patients_newly_diagnosed_percentage || 0,
      all_patients_relapsed_percentage: survey.all_patients_relapsed_percentage || 0,
      all_patients_refractory_percentage: survey.all_patients_refractory_percentage || 0,
      all_patients_2nd_opinion_percentage: survey.all_patients_2nd_opinion_percentage || 0,
      all_patients_maintence_percentage: survey.all_patients_maintence_percentage || 0,
      
      nhl_patients_newly_diagnosed_percentage: survey.nhl_patients_newly_diagnosed_percentage || 0,
      nhl_patients_relapsed_percentage: survey.nhl_patients_relapsed_percentage || 0,
      nhl_patients_refractory_percentage: survey.nhl_patients_refractory_percentage || 0,
      nhl_patients_2nd_opinion_percentage: survey.nhl_patients_2nd_opinion_percentage || 0,
      nhl_patients_maintenance_percentage: survey.nhl_patients_maintenance_percentage || 0,
      
      mm_patients_newly_diagnosed_percentage: survey.mm_patients_newly_diagnosed_percentage || 0,
      mm_patients_relapsed_percentage: survey.mm_patients_relapsed_percentage || 0,
      mm_patients_refractory_percentage: survey.mm_patients_refractory_percentage || 0,
      mm_patients_2nd_opinion_percentage: survey.mm_patients_2nd_opinion_percentage || 0,
      mm_patients_maintenance_percentage: survey.mm_patients_maintenance_percentage || 0,
      
      other_hemat_malignancies_newly_diagnosed_percentage: survey.other_hemat_malignancies_newly_diagnosed_percentage || 0,
      other_hemat_malignancies_relapsed_percentage: survey.other_hemat_malignancies_relapsed_percentage || 0,
      other_hemat_malignancies_refractory_percentage: survey.other_hemat_malignancies_refractory_percentage || 0,
      other_hemat_malignancies_2nd_opinion_percentage: survey.other_hemat_malignancies_2nd_opinion_percentage || 0,
      other_hemat_malignancies_maintenance_percentage: survey.other_hemat_malignancies_maintenance_percentage || 0,
      
      glioblastomas_newly_diagnosed_percentage: survey.glioblastomas_newly_diagnosed_percentage || 0,
      glioblastomas_relapsed_percentage: survey.glioblastomas_relapsed_percentage || 0,
      glioblastomas_refractory_percentage: survey.glioblastomas_refractory_percentage || 0,
      glioblastomas_2nd_opinion_percentage: survey.glioblastomas_2nd_opinion_percentage || 0,
      glioblastomas_maintenance_percentage: survey.glioblastomas_maintenance_percentage || 0,
      
      other_solid_tumours_newly_diagnosed_percentage: survey.other_solid_tumours_newly_diagnosed_percentage || 0,
      other_solid_tumours_relapsed_percentage: survey.other_solid_tumours_relapsed_percentage || 0,
      other_solid_tumours_refractory_percentage: survey.other_solid_tumours_refractory_percentage || 0,
      other_solid_tumours_2nd_opinion_percentage: survey.other_solid_tumours_2nd_opinion_percentage || 0,
      other_solid_tumours_maintenance_percentage: survey.other_solid_tumours_maintenance_percentage || 0,
      
      age_distribution_all_patients_below_15: survey.age_distribution_all_patients_below_15 || 0,
      age_distribution_all_patients_above_15: survey.age_distribution_all_patients_above_15 || 0,
      age_distribution_nhl_patients_below_15: survey.age_distribution_nhl_patients_below_15 || 0,
      age_distribution_nhl_patients_above_15: survey.age_distribution_nhl_patients_above_15 || 0,
    };
  });
  
  return {
    physician_id: String(firstSurvey.physician_id),
    speciality: firstSurvey.physician?.specialty || "Hematologist",
    selectedHospitalCodes: hospitalIds,
    hospitalData,
    sourceFunds,
    patientDistributionMatrix,
    additional_insight: firstSurvey.additional_insight || "",
  };
};

export const useFormLogicSimplified = (surveyId, formId) => {
  const navigate = useNavigate();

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

  // Fetch initial data and existing survey data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [hospitalsRes, physiciansRes] = await Promise.all([
          api.get('/hospitals/active'),
          api.get('/physicians/active'),
        ]);

        // Patient types using backend field names
        const patientTypesData = [
          { key: "pd_all_patients_percentage", label: "ALL Patients" },
          { key: "pd_nhl_patients_percentage", label: "NHL Patients" },
          { key: "pd_mm_patients_percentage", label: "MM Patients" },
          { key: "pd_other_hemat_malignancies_percentage", label: "Other Hemat Malignancies" },
          { key: "pd_glioblastomas_percentage", label: "Glioblastomas" },
          { key: "pd_other_solid_tumours_percentage", label: "Other Solid Tumours" }
        ];

        const caseTypesData = [
          { key: "newly_diagnosed_percentage", label: "Newly Diagnosed %" },
          { key: "relapsed_percentage", label: "Relapsed %" },
          { key: "refractory_percentage", label: "Refractory %" },
          { key: "2nd_opinion_percentage", label: "2nd Opinion %" },
          { key: "maintenance_percentage", label: "Maintenance %" },
        ];

        const hospitalsData = hospitalsRes.data.success ? hospitalsRes.data.data : hospitalsRes.data;
        const physiciansData = physiciansRes.data.success ? physiciansRes.data.data : physiciansRes.data;

        const activeHospitals = hospitalsData.filter(h => h.isActive);
        const activePhysicians = physiciansData.filter(p => p.isActive);

        setHospitals(activeHospitals);
        setPhysicians(activePhysicians);
        setPatientTypes(patientTypesData);
        setCaseTypes(caseTypesData);

        // Load existing survey data if formId is provided
        if (formId) {
          console.log("Loading draft data for formId:", formId);
          const allSurveysRes = await api.get('/surveyForms/all');
          const allSurveys = allSurveysRes.data.success ? allSurveysRes.data.data : allSurveysRes.data;
          
          const relatedSurveys = allSurveys.filter(survey => String(survey.form_id) === String(formId));
          console.log("Related surveys for form_id:", formId, relatedSurveys);
          
          if (relatedSurveys.length > 0) {
            const frontendSurveyData = transformFromBackendFormat(relatedSurveys);
            console.log("Transformed survey data:", frontendSurveyData);
            reset(frontendSurveyData);
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Failed to load form data.");
      }
    };
    fetchData();
  }, [surveyId, formId, reset]);

  const selectedHospitalCodes = watch("selectedHospitalCodes");

  const hospitalCodeOptions = useMemo(() => {
    return hospitals.map((hospital) => ({
      value: String(hospital.hospital_id || hospital.id),
      label: hospital.name,
    }));
  }, [hospitals]);

  const getHospitalName = (hospitalId) => {
    const hospital = hospitals.find((h) => (h.hospital_id || h.id) === hospitalId);
    return hospital ? hospital.name : hospitalId;
  };

  const getHospitalCode = (hospitalId) => {
    const hospital = hospitals.find((h) => (h.hospital_id || h.id) === hospitalId);
    return hospital ? (hospital.hospital_id || hospital.id) : hospitalId;
  };

  const onSubmit = async (data) => {
    try {
      const selectedHospitals = data.selectedHospitalCodes || [];
      
      if (selectedHospitals.length === 0) {
        toast.error("Please select at least one hospital");
        return;
      }

      // Delete existing surveys if editing
      if (formId) {
        await api.delete(`/surveyForms/form/${formId}`);
      }

      // Create new survey forms for each selected hospital
      const promises = selectedHospitals.map(async (hospitalId) => {
        const backendData = transformToBackendFormat(data, hospitalId);
        backendData.status = 'submitted';
        
        if (formId) {
          backendData.form_id = formId;
        }
        
        return api.post('/surveyForms/create', backendData);
      });

      await Promise.all(promises);
      toast.success(`Survey submitted successfully for ${selectedHospitals.length} hospital(s)!`);
      navigate('/salesperson');
    } catch (error) {
      console.error("Survey submission error:", error);
      toast.error("Error submitting survey.");
    }
  };

  const onSaveDraft = async (data) => {
    try {
      const selectedHospitals = data.selectedHospitalCodes || [];
      
      if (selectedHospitals.length === 0) {
        toast.error("Please select at least one hospital");
        return;
      }

      // Delete existing surveys if editing
      if (formId) {
        await api.delete(`/surveyForms/form/${formId}`);
      }

      // Create new survey forms for each selected hospital
      const promises = selectedHospitals.map(async (hospitalId) => {
        const backendData = transformToBackendFormat(data, hospitalId);
        backendData.status = 'draft';
        
        if (formId) {
          backendData.form_id = formId;
        }
        
        return api.post('/surveyForms/create', backendData);
      });

      await Promise.all(promises);
      toast.success(`Survey saved as draft for ${selectedHospitals.length} hospital(s)!`);
      navigate('/salesperson');
    } catch (error) {
      console.error("Draft save error:", error);
      toast.error("Error saving draft.");
    }
  };

  const handleInputChange = (field, value) => {
    setValue(field, value);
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
      id: p.physician_id || p.id, 
      name: p.name,
      specialty: p.specialty 
    })),
    patientTypes,
    caseTypes,
  };
};