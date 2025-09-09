import { Stethoscope, User, ShieldCheck, PlusCircle, Info } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { SingleSelect } from "../../components/ui/SingleSelect";
import * as RadioGroup from "@radix-ui/react-radio-group";
import { MultiSelect } from "../../components/ui/multi-select";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { Label } from "../../components/ui/label";
import { Controller } from "react-hook-form";
import { MEDICAL_SPECIALTIES, isPredefinedSpecialty } from "../../constants/specialties";


export const PhysicianInfo = ({
  control,
  errors,
  doctors,
  hospitalCodeOptions,
  setValue,
  watch,
  onAddNewPhysician, // New prop to handle adding new physician
}) => {
  const [otherSpecialty, setOtherSpecialty] = useState('');
  const lastAutoPopulatedPhysician = useRef(null);
  const selectedPhysicianId = watch('physician_id');

  console.log("PhysicianInfo - doctors prop:", doctors); // Add this line

  // Handle adding new physician - just call the parent handler
  const handleAddNewPhysician = (searchedName) => {
    console.log("PhysicianInfo - handleAddNewPhysician called with:", searchedName);
    if (onAddNewPhysician) {
      onAddNewPhysician(searchedName);
    }
  };

  // Auto-populate specialty when physician is selected
  useEffect(() => {
    if (selectedPhysicianId && doctors && doctors.length > 0) {
      // Only auto-populate if we haven't already done it for this physician
      if (lastAutoPopulatedPhysician.current !== selectedPhysicianId) {
        const selectedPhysician = doctors.find(doctor => doctor.value === selectedPhysicianId);
        console.log('Selected physician:', selectedPhysician);

        if (selectedPhysician && selectedPhysician.specialty) {
          const specialty = selectedPhysician.specialty;
          console.log('Auto-populating specialty:', specialty);

          // Check if it's one of the predefined specialties
          if (isPredefinedSpecialty(specialty)) {
            setValue('speciality', specialty);
            setOtherSpecialty(''); // Clear other specialty input
          } else if (specialty) {
            // It's a custom specialty, set as "Other" and populate the input
            const otherText = specialty.startsWith('Other: ') ? specialty.substring(7) : specialty;
            setOtherSpecialty(otherText);
            setValue('speciality', `Other: ${otherText}`);
          }
        } else if (selectedPhysician) {
          console.log('Selected physician has no specialty, clearing field');
          // Clear specialty if physician has no specialty
          setValue('speciality', '');
          setOtherSpecialty('');
        }

        // Remember that we've auto-populated for this physician
        lastAutoPopulatedPhysician.current = selectedPhysicianId;
      }
    } else if (!selectedPhysicianId) {
      // Reset when no physician is selected
      lastAutoPopulatedPhysician.current = null;
    }
  }, [selectedPhysicianId, doctors, setValue]);
  return (
    <Card className="shadow-lg border-0">
      <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
        <CardTitle className="flex items-center gap-2">
          <Stethoscope className="w-5 h-5" />
          Physician Information
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Controller
            name="physician_id"
            control={control}
            render={({ field }) => (
              <SingleSelect
                options={doctors}
                value={field.value}
                onChange={field.onChange}
                placeholder="Select or search Clinician name"
                error={errors.physician_id}
                onAddNew={handleAddNewPhysician}
                addNewLabel="Add new physician"
              />
            )}
          />

          <div className="space-y-2">
            <label className="text-sm font-medium block">
              Speciality *
              <p className="text-xs text-gray-500">
                Select the most appropriate specialization
              </p>
            </label>
            <Controller
              name="speciality"
              control={control}
              render={({ field }) => (
                <RadioGroup.Root
                  className="flex flex-col gap-3"
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  {MEDICAL_SPECIALTIES.map((specialty) => {
                    const IconComponent = specialty.icon === 'Stethoscope' ? Stethoscope :
                                        specialty.icon === 'ShieldCheck' ? ShieldCheck :
                                        specialty.icon === 'User' ? User : PlusCircle;
                    
                    return (
                      <RadioGroup.Item
                        key={specialty.value}
                        value={specialty.value}
                        className="flex items-center gap-2 p-3 border rounded-md cursor-pointer hover:bg-gray-50 transition"
                      >
                        <RadioGroup.Indicator className="w-4 h-4 rounded-full border border-gray-400 flex items-center justify-center">
                          <div className="w-2 h-2 bg-black rounded-full" />
                        </RadioGroup.Indicator>
                        <IconComponent className="w-5 h-5 text-indigo-600" />
                        <span>{specialty.label}</span>
                      </RadioGroup.Item>
                    );
                  })}
                </RadioGroup.Root>
              )}
            />

            {errors.speciality && (
              <p className="text-red-500 text-sm">
                {errors.speciality.message}
              </p>
            )}

            {/* Show input field when "Other" is selected */}
            <Controller
              name="speciality"
              control={control}
              render={({ field }) => (
                (field.value === "Other" || field.value?.startsWith("Other: ")) && (
                  <div className="mt-3">
                    <Input
                      placeholder="Please specify the specialty..."
                      value={otherSpecialty}
                      onChange={(e) => {
                        setOtherSpecialty(e.target.value);
                        field.onChange(`Other: ${e.target.value}`);
                        value="doctor"
                      }}
                      className="w-full"
                    />
                  </div>
                )
              )}
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <div className="flex items-center gap-1">
              <Label className="text-sm font-medium">Select Hospitals *</Label>
              <div className="relative group inline-block">
                <Info className="w-3 h-3 cursor-pointer" />
                <div className="absolute z-10 hidden group-hover:block bg-black text-white text-xs rounded-md py-1 px-2 -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap mt-1 w-auto">
                  Ask the doctor how many hospitals they regularly consult at.
                </div>
              </div>
            </div>

            <Controller
              name="selectedHospitalCodes"
              control={control}
              render={({ field }) => (
                <MultiSelect
                  options={hospitalCodeOptions}
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Select hospitals to survey..."
                  className="w-full"
                />
              )}
            />

            <p className="text-xs text-gray-500">
              Select the hospitals you want to collect data for. Only selected
              hospitals will appear in the form below.
            </p>
            {errors.selectedHospitalCodes && (
              <p className="text-red-500 text-sm">
                {errors.selectedHospitalCodes.message}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
