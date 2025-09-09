import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Hospital } from "lucide-react";
import { useFormLogic } from "../hooks/useFormLogic";
import { PhysicianInfo } from "../components/form/PhysicianInfo";
import { HospitalData } from "../components/form/HospitalData";
import { AdditionalInsights } from "../components/form/AdditionalInsights";
import { PhysicianRequestModal } from "../components/modals/PhysicianRequestModal";
import { useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import { toast } from "react-hot-toast";
import api from "../api/axios";
import { useDebounceSubmit, useDebounceClick } from "../hooks/useDebounce";

export default function HealthcareSurveyForm() {
  const [searchParams] = useSearchParams();
  const surveyId = searchParams.get('surveyId');
  const formId = searchParams.get('formId');

  // Modal state for adding new physician
  const [showPhysicianModal, setShowPhysicianModal] = useState(false);
  const [suggestedPhysicianName, setSuggestedPhysicianName] = useState('');

  const {
    register,
    handleSubmit,
    handleSaveDraft,
    control,
    errors,
    watch,
    setValue,
    selectedHospitalCodes,
    hospitalCodeOptions,
    getHospitalName,
    getHospitalCode,
    handleInputChange,
    physicians,
    patientTypes,
    caseTypes,
    refreshPhysicians,
  } = useFormLogic(surveyId, formId);

  // Debounced handlers for form actions
  const debouncedHandleSubmit = useDebounceSubmit(handleSubmit, 500);
  const debouncedHandleSaveDraft = useDebounceSubmit(handleSaveDraft, 300);

  const formData = watch();
  console.log("FormPage - errors:", errors);
  console.log("FormPage - selectedHospitalCodes:", formData.selectedHospitalCodes);

  // Handle adding new physician
  const handleAddNewPhysician = (searchedName) => {
    console.log("FormPage - handleAddNewPhysician called with:", searchedName);
    setSuggestedPhysicianName(searchedName);
    setShowPhysicianModal(true);
  };

  // Handle physician request submission with debounce
  const handlePhysicianRequestOriginal = async (physicianData) => {
    console.log("FormPage - handlePhysicianRequest called with:", physicianData);
    
    try {
      console.log("FormPage - Making API call to /physicians/create");
      const response = await api.post("/physicians/create", physicianData);
      console.log("FormPage - API response:", response);
      
      if (response.data.success) {
        console.log("FormPage - Success response, showing toast");
        toast.success("Physician request submitted successfully! It will be reviewed by admin.");
        
        // Refresh physicians list
        console.log("FormPage - Calling refreshPhysicians");
        refreshPhysicians();
      } else {
        console.log("FormPage - Failed response:", response.data);
        toast.error("Failed to submit physician request");
      }
    } catch (error) {
      console.error("FormPage - Error submitting physician request:", error);
      toast.error("Error submitting physician request: " + (error.response?.data?.message || error.message));
    }
  };

  const { onClick: handlePhysicianRequest } = useDebounceClick(handlePhysicianRequestOriginal, 300);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Editing Draft Indicator */}
        {formId && (
          <div className="mb-6 p-4 bg-blue-100 border border-blue-300 rounded-lg shadow-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
              <span className="text-blue-900 font-semibold text-lg">
                Editing Draft: {formId}
              </span>
            </div>
            <p className="text-blue-700 text-sm mt-1">
              You are editing an existing draft. Changes will update the current form.
            </p>
          </div>
        )}
        
        <div className="text-center mb-6">
          <div className="flex items-center justify-center mb-4">
            <img
              src="/assets/common/ImmunoACT_Logo.png"
              alt="ImmunoACT Logo"
              className="w-[180px] h-auto md:w-[140px] lg:w-[160px]"
            />
          </div>
          <div className="flex items-center justify-center gap-3 mb-4">
            <h2 className="text-3xl font-bold text-gray-800">
              Healthcare Survey Form
            </h2>
          </div>
          <p className="text-base md:text-lg text-gray-600">
            Physician Data Collection for Sales Representatives
          </p>
        </div>

        <form onSubmit={debouncedHandleSubmit} className="space-y-6">
          <PhysicianInfo
            control={control}
            errors={errors}
            doctors={physicians}
            hospitalCodeOptions={hospitalCodeOptions}
            setValue={setValue}
            watch={watch}
            onAddNewPhysician={handleAddNewPhysician}
          />

          {selectedHospitalCodes && selectedHospitalCodes.length > 0 && (
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-green-600 to-green-700 text-white">
                <CardTitle className="flex items-center gap-2">
                  <Hospital className="w-5 h-5" />
                  Hospital Data - {selectedHospitalCodes.length} Selected
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-8">
                  <HospitalData
                    control={control}
                    register={register}
                    watch={watch}
                    setValue={setValue}
                    selectedHospitalCodes={selectedHospitalCodes}
                    getHospitalName={getHospitalName}
                    getHospitalCode={getHospitalCode}
                    patientTypes={patientTypes}
                    caseTypes={caseTypes}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          <AdditionalInsights
            formData={formData}
            handleInputChange={handleInputChange}
          />

          <div className="text-center space-x-4">
            <Button
              type="button"
              onClick={debouncedHandleSaveDraft}
              className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-8 rounded-lg shadow-lg transition-transform transform hover:scale-105 cursor-pointer"
            >
              Save as Draft
            </Button>
            <Button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg shadow-lg transition-transform transform hover:scale-105 cursor-pointer"
              // disabled={
              //   Object.keys(errors).length > 0 ||
              //   !formData.selectedHospitalCodes.length
              // }
              title={
                Object.keys(errors).length > 0
                  ? "Please fix errors before submitting"
                  : !formData.selectedHospitalCodes.length
                  ? "Please select at least one hospital before submitting"
                  : "Submit Survey"
              }
            >
              Submit Survey
            </Button>
          </div>
        </form>

        {/* Physician Request Modal - Outside the form to avoid nesting */}
        <PhysicianRequestModal
          isOpen={showPhysicianModal}
          onClose={() => {
            setShowPhysicianModal(false);
            setSuggestedPhysicianName('');
          }}
          onSubmit={handlePhysicianRequest}
          suggestedName={suggestedPhysicianName}
        />
      </div>
    </div>
  );
}
