"use client";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "../../components/ui/accordion";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Trash2, Info } from "lucide-react";

const colors = [
  { border: "border-green-200", bg: "bg-green-50", text: "text-green-800", accent: "bg-green-100" },
  { border: "border-blue-200", bg: "bg-blue-50", text: "text-blue-800", accent: "bg-blue-100" },
  { border: "border-purple-200", bg: "bg-purple-50", text: "text-purple-800", accent: "bg-purple-100" },
  { border: "border-orange-200", bg: "bg-orange-50", text: "text-orange-800", accent: "bg-orange-100" },
  { border: "border-pink-200", bg: "bg-pink-50", text: "text-pink-800", accent: "bg-pink-100" },
  { border: "border-indigo-200", bg: "bg-indigo-50", text: "text-indigo-800", accent: "bg-indigo-100" },
  { border: "border-red-200", bg: "bg-red-50", text: "text-red-800", accent: "bg-red-100" },
  { border: "border-yellow-200", bg: "bg-yellow-50", text: "text-yellow-800", accent: "bg-yellow-100" },
  { border: "border-teal-200", bg: "bg-teal-50", text: "text-teal-800", accent: "bg-teal-100" },
  { border: "border-cyan-200", bg: "bg-cyan-50", text: "text-cyan-800", accent: "bg-cyan-100" },
];

export const HospitalData = ({
  register,
  watch,
  selectedHospitalCodes,
  getHospitalName,
  getHospitalCode,
  patientTypes,
  caseTypes,
  setValue,
}) => {

  // Don't render if no hospital codes are selected
  if (!selectedHospitalCodes || selectedHospitalCodes.length === 0) {
    return null;
  }

  const populateTestData = (hospitalCode) => {
    // Populate basic hospital data
    setValue(`hospitalData.${hospitalCode}.no_of_patients_in_month`, 100);
    setValue(`hospitalData.${hospitalCode}.no_of_bmt_patients`, 25);
    setValue(`hospitalData.${hospitalCode}.oop_patients_with_affordability`, 60);

    // Populate source of funds (should add up to monthly patients)
    setValue(`sourceFunds.${hospitalCode}.sof_oop_without_insurance`, 17);
    setValue(`sourceFunds.${hospitalCode}.sof_oop_with_insurance`, 25);
    setValue(`sourceFunds.${hospitalCode}.sof_cghs`, 15);
    setValue(`sourceFunds.${hospitalCode}.sof_esi`, 10);
    setValue(`sourceFunds.${hospitalCode}.sof_railways`, 8);
    setValue(`sourceFunds.${hospitalCode}.sof_echs`, 5);
    setValue(`sourceFunds.${hospitalCode}.sof_psus`, 3);
    setValue(`sourceFunds.${hospitalCode}.sof_state_government`, 2);
    setValue(`sourceFunds.${hospitalCode}.sof_defence`, 2);
    setValue(`sourceFunds.${hospitalCode}.echs`, 5);
    setValue(`sourceFunds.${hospitalCode}.psus`, 4);
    setValue(`sourceFunds.${hospitalCode}.stateGovt`, 2);
    setValue(`sourceFunds.${hospitalCode}.defence`, 1);

    // Populate patient distribution (should add up to 100%)
    patientTypes.forEach((patientType, index) => {
      const percentage = index === 0 ? 40 : index === 1 ? 25 : index === 2 ? 20 : 5;
      setValue(`hospitalData.${hospitalCode}.${patientType.key || patientType.id}`, percentage);
    });

    // Populate patient distribution matrix
    patientTypes.forEach((patientType) => {
      caseTypes.forEach((caseType, caseIndex) => {
        const percentage = caseIndex === 0 ? 40 : caseIndex === 1 ? 30 : caseIndex === 2 ? 20 : 5;
        setValue(`patientDistributionMatrix.${hospitalCode}.${patientType.key || patientType.id}.${caseType.key || caseType.id}`, percentage);
      });
    });

    // Populate age distribution
    setValue(`patientDistributionMatrix.${hospitalCode}.allPatients.ageDistribution.below15`, 30);
    setValue(`patientDistributionMatrix.${hospitalCode}.allPatients.ageDistribution.above15`, 70);
    setValue(`patientDistributionMatrix.${hospitalCode}.nhlPatients.ageDistribution.below15`, 20);
    setValue(`patientDistributionMatrix.${hospitalCode}.nhlPatients.ageDistribution.above15`, 80);
  };

  return (
    <Accordion
      type="multiple"
      defaultValue={selectedHospitalCodes.length > 0 ? [selectedHospitalCodes[0]] : []}
      className="w-full space-y-4"
    >
      {selectedHospitalCodes.map((hospitalCode, index) => {
        const hospitalName = getHospitalName(hospitalCode);
        const hospitalCodeDisplay = getHospitalCode(hospitalCode);
        const colorScheme = colors[index % colors.length];

        const monthlyPatients = parseInt(watch(`hospitalData.${hospitalCode}.no_of_patients_in_month`)) || 0;

        const sourceFunds = watch(`sourceFunds.${hospitalCode}`) || {};
        const sourceTotal = Object.values(sourceFunds).reduce(
          (sum, value) => sum + (parseInt(value) || 0),
          0
        );
        const sourcePercentage =
          monthlyPatients > 0 ? (sourceTotal / monthlyPatients) * 100 : 0;

        // Calculate patient distribution total from backend field names
        const patientDistributionFields = [
          'pd_all_patients_percentage',
          'pd_nhl_patients_percentage',
          'pd_mm_patients_percentage',
          'pd_other_hemat_malignancies_percentage',
          'pd_glioblastomas_percentage',
          'pd_other_solid_tumours_percentage'
        ];
        const patientDistTotal = patientDistributionFields.reduce((sum, field) => {
          const value = watch(`hospitalData.${hospitalCode}.${field}`);
          return sum + (parseFloat(value) || 0);
        }, 0);


        return (
          <AccordionItem value={hospitalCode} key={hospitalCode}>
            <AccordionTrigger
              className={`px-4 py-3 rounded-md ${colorScheme.accent} ${colorScheme.text} flex justify-between items-center`}
            >
              <span>{hospitalName}</span>
              <a 
                type="button"
                size="sm"
                variant="outline"
                className="ml-2 text-xs bg-white hover:bg-gray-50"
                onClick={(e) => {
                  e.stopPropagation(); // Prevent accordion toggle
                  populateTestData(hospitalCode);
                }}
              >
                Populate Test Data
              </a>
            </AccordionTrigger>
            <AccordionContent>
              <div
                key={hospitalCode}
                className={`border-2 ${colorScheme.border} rounded-lg p-6 ${colorScheme.bg}`}
              >
                {/* Basic Hospital Data */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="space-y-2">
                    <Label
                      className={`text-sm font-medium ${colorScheme.text.replace(
                        "800",
                        "700"
                      )}`}
                    >
                      Number of Patients in a Month
                    </Label>
                    <Input
                      type="number"
                      min="0"
                      step="1"
                      placeholder="0"
                      className="bg-white"
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                          e.preventDefault();
                        }
                      }}
                      onWheel={(e) => e.target.blur()}
                      {...register(`hospitalData.${hospitalCode}.no_of_patients_in_month`, {
                        setValueAs: (value) => value === '' ? 0 : Number(value),
                        validate: (value) => {
                          if (value === undefined || value === null || value === '') return true;
                          if (isNaN(value)) return 'Please enter a valid number';
                          if (value < 0) return 'Patient count cannot be negative';
                          if (!Number.isInteger(value)) return 'Patient count must be a whole number';
                          return true;
                        }
                      })}
                    />
                    {(() => {
                      const value = watch(`hospitalData.${hospitalCode}.no_of_patients_in_month`);
                      if (value !== undefined && value !== null && value !== '' && value < 0) {
                        return <p className="text-xs text-red-600 mt-1">⚠ Patient count cannot be negative</p>;
                      }
                      if (value !== undefined && value !== null && value !== '' && !Number.isInteger(value)) {
                        return <p className="text-xs text-red-600 mt-1">⚠ Patient count must be a whole number</p>;
                      }
                      return null;
                    })()}
                  </div>
                  <div className="space-y-2">
                    <Label
                      className={`text-sm font-medium ${colorScheme.text.replace(
                        "800",
                        "700"
                      )}`}
                    >
                      Number of BMT Patients
                    </Label>
                    <Input
                      type="number"
                      min="0"
                      step="1"
                      placeholder="0"
                      className="bg-white"
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                          e.preventDefault();
                        }
                      }}
                      onWheel={(e) => e.target.blur()}
                      {...register(`hospitalData.${hospitalCode}.no_of_bmt_patients`, {
                        setValueAs: (value) => value === '' ? 0 : Number(value),
                        validate: (value) => {
                          if (value === undefined || value === null || value === '') return true;
                          if (isNaN(value)) return 'Please enter a valid number';
                          if (value < 0) return 'BMT patient count cannot be negative';
                          if (!Number.isInteger(value)) return 'BMT patient count must be a whole number';
                          return true;
                        }
                      })}
                    />
                    {(() => {
                      const value = watch(`hospitalData.${hospitalCode}.no_of_bmt_patients`);
                      if (value !== undefined && value !== null && value !== '' && value < 0) {
                        return <p className="text-xs text-red-600 mt-1">⚠ BMT patient count cannot be negative</p>;
                      }
                      if (value !== undefined && value !== null && value !== '' && !Number.isInteger(value)) {
                        return <p className="text-xs text-red-600 mt-1">⚠ BMT patient count must be a whole number</p>;
                      }
                      return null;
                    })()}
                  </div>
                </div>

                {/* Source of Funds */}
                <div className="mb-6">
                  <h4
                    className={`text-lg font-semibold ${colorScheme.text.replace(
                      "800",
                      "700"
                    )} mb-4`}
                  >
                    Source of Funds: (Out of {monthlyPatients} patients)
                  </h4>
                  {/* {sourceTotal > monthlyPatients && (
                    <div className="mb-4 p-4 bg-red-50 border-2 border-red-300 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-red-600 text-lg">⚠️</span>
                        <p className="text-red-700 text-sm font-bold">
                          VALIDATION ERROR: Source of funds exceeds monthly patients!
                        </p>
                      </div>
                      <p className="text-red-600 text-sm">
                        Total source of funds: <strong>{sourceTotal} patients</strong> cannot exceed monthly patients: <strong>{monthlyPatients} patients</strong>
                      </p>
                      <p className="text-red-600 text-xs mt-1">
                        Please either increase "Number of Patients in a Month" or reduce the source of funds values by <strong>{sourceTotal - monthlyPatients} patients</strong>.
                      </p>
                    </div>
                  )} */}
                  {/* {sourceTotal < monthlyPatients && monthlyPatients > 0 && (
                    <div className="mb-4 p-4 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-yellow-600 text-lg">⚠️</span>
                        <p className="text-yellow-700 text-sm font-medium">
                          INCOMPLETE: Source of funds doesn't match monthly patients
                        </p>
                      </div>
                      <p className="text-yellow-600 text-sm">
                        You have <strong>{monthlyPatients - sourceTotal} patients</strong> unaccounted for in source of funds.
                      </p>
                      <p className="text-yellow-600 text-xs mt-1">
                        Please add <strong>{monthlyPatients - sourceTotal} more patients</strong> to the source of funds categories below.
                      </p>
                    </div>
                  )} */}
                  <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 ${sourceTotal > monthlyPatients ? 'opacity-75' : ''}`}>
                    <div className="space-y-2">
                      <Label className={`text-sm font-medium ${sourceTotal > monthlyPatients ? 'text-red-600' : ''}`}>
                        OOP without Insurance
                      </Label>
                      <Input
                        type="number"
                        min="0"
                        step="1"
                        placeholder="0"
                        className={`bg-white ${sourceTotal > monthlyPatients ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                        onKeyDown={(e) => {
                          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                            e.preventDefault();
                          }
                        }}
                        onWheel={(e) => e.target.blur()}
                        {...register(
                          `sourceFunds.${hospitalCode}.sof_oop_without_insurance`,
                          {
                            setValueAs: (value) => value === '' ? 0 : Number(value),
                            validate: (value) => {
                              if (value === undefined || value === null || value === '') return true;
                              if (isNaN(value)) return 'Please enter a valid number';
                              if (value < 0) return 'Patient count cannot be negative';
                              if (!Number.isInteger(value)) return 'Patient count must be a whole number';
                              return true;
                            }
                          }
                        )}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">
                        OOP with Insurance
                      </Label>
                      <Input
                        type="number"
                        min="0"
                        step="1"
                        placeholder="0"
                        className="bg-white"
                        onKeyDown={(e) => {
                          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                            e.preventDefault();
                          }
                        }}
                        onWheel={(e) => e.target.blur()}
                        {...register(
                          `sourceFunds.${hospitalCode}.sof_oop_with_insurance`,
                          {
                            setValueAs: (value) => value === '' ? 0 : Number(value),
                            validate: (value) => {
                              if (value === undefined || value === null || value === '') return true;
                              if (isNaN(value)) return 'Please enter a valid number';
                              if (value < 0) return 'Patient count cannot be negative';
                              if (!Number.isInteger(value)) return 'Patient count must be a whole number';
                              return true;
                            }
                          }
                        )}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">CGHS</Label>
                      <Input
                        type="number"
                        min="0"
                        step="1"
                        placeholder="0"
                        className="bg-white"
                        onKeyDown={(e) => {
                          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                            e.preventDefault();
                          }
                        }}
                        onWheel={(e) => e.target.blur()}
                        {...register(`sourceFunds.${hospitalCode}.sof_cghs`, {
                          setValueAs: (value) => value === '' ? 0 : Number(value),
                          validate: (value) => {
                            if (value === undefined || value === null || value === '') return true;
                            if (isNaN(value)) return 'Please enter a valid number';
                            if (value < 0) return 'Patient count cannot be negative';
                            if (!Number.isInteger(value)) return 'Patient count must be a whole number';
                            return true;
                          }
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">ESI</Label>
                      <Input
                        type="number"
                        min="0"
                        step="1"
                        placeholder="0"
                        className="bg-white"
                        onKeyDown={(e) => {
                          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                            e.preventDefault();
                          }
                        }}
                        onWheel={(e) => e.target.blur()}
                        {...register(`sourceFunds.${hospitalCode}.sof_esi`, {
                          setValueAs: (value) => value === '' ? 0 : Number(value),
                          validate: (value) => {
                            if (value === undefined || value === null || value === '') return true;
                            if (isNaN(value)) return 'Please enter a valid number';
                            if (value < 0) return 'Patient count cannot be negative';
                            if (!Number.isInteger(value)) return 'Patient count must be a whole number';
                            return true;
                          }
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Railways</Label>
                      <Input
                        type="number"
                        min="0"
                        step="1"
                        placeholder="0"
                        className="bg-white"
                        onKeyDown={(e) => {
                          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                            e.preventDefault();
                          }
                        }}
                        onWheel={(e) => e.target.blur()}
                        {...register(`sourceFunds.${hospitalCode}.sof_railways`, {
                          setValueAs: (value) => value === '' ? 0 : Number(value),
                          validate: (value) => {
                            if (value === undefined || value === null || value === '') return true;
                            if (isNaN(value)) return 'Please enter a valid number';
                            if (value < 0) return 'Patient count cannot be negative';
                            if (!Number.isInteger(value)) return 'Patient count must be a whole number';
                            return true;
                          }
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">ECHS</Label>
                      <Input
                        type="number"
                        min="0"
                        step="1"
                        placeholder="0"
                        className="bg-white"
                        onKeyDown={(e) => {
                          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                            e.preventDefault();
                          }
                        }}
                        onWheel={(e) => e.target.blur()}
                        {...register(`sourceFunds.${hospitalCode}.sof_echs`, {
                          setValueAs: (value) => value === '' ? 0 : Number(value),
                          validate: (value) => {
                            if (value === undefined || value === null || value === '') return true;
                            if (isNaN(value)) return 'Please enter a valid number';
                            if (value < 0) return 'Patient count cannot be negative';
                            if (!Number.isInteger(value)) return 'Patient count must be a whole number';
                            return true;
                          }
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">PSUs</Label>
                      <Input
                        type="number"
                        min="0"
                        step="1"
                        placeholder="0"
                        className="bg-white"
                        onKeyDown={(e) => {
                          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                            e.preventDefault();
                          }
                        }}
                        onWheel={(e) => e.target.blur()}
                        {...register(`sourceFunds.${hospitalCode}.sof_psus`, {
                          setValueAs: (value) => value === '' ? 0 : Number(value),
                          validate: (value) => {
                            if (value === undefined || value === null || value === '') return true;
                            if (isNaN(value)) return 'Please enter a valid number';
                            if (value < 0) return 'Patient count cannot be negative';
                            if (!Number.isInteger(value)) return 'Patient count must be a whole number';
                            return true;
                          }
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">
                        State Government
                      </Label>
                      <Input
                        type="number"
                        min="0"
                        step="1"
                        placeholder="0"
                        className="bg-white"
                        onKeyDown={(e) => {
                          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                            e.preventDefault();
                          }
                        }}
                        onWheel={(e) => e.target.blur()}
                        {...register(`sourceFunds.${hospitalCode}.sof_state_government`, {
                          setValueAs: (value) => value === '' ? 0 : Number(value),
                          validate: (value) => {
                            if (value === undefined || value === null || value === '') return true;
                            if (isNaN(value)) return 'Please enter a valid number';
                            if (value < 0) return 'Patient count cannot be negative';
                            if (!Number.isInteger(value)) return 'Patient count must be a whole number';
                            return true;
                          }
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Defence</Label>
                      <Input
                        type="number"
                        min="0"
                        step="1"
                        placeholder="0"
                        className="bg-white"
                        onKeyDown={(e) => {
                          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                            e.preventDefault();
                          }
                        }}
                        onWheel={(e) => e.target.blur()}
                        {...register(`sourceFunds.${hospitalCode}.sof_defence`, {
                          setValueAs: (value) => value === '' ? 0 : Number(value),
                          validate: (value) => {
                            if (value === undefined || value === null || value === '') return true;
                            if (isNaN(value)) return 'Please enter a valid number';
                            if (value < 0) return 'Patient count cannot be negative';
                            if (!Number.isInteger(value)) return 'Patient count must be a whole number';
                            return true;
                          }
                        })}
                      />
                    </div>
                  </div>
                  <div
                    className={`mt-4 p-3 rounded-lg flex justify-between items-center ${sourceTotal > monthlyPatients
                        ? 'bg-red-100 border-2 border-red-300'
                        : sourceTotal < monthlyPatients
                          ? 'bg-yellow-100 border-2 border-yellow-300'
                          : 'bg-green-100 border-2 border-green-300'
                      }`}
                  >
                    <span
                      className={`text-sm font-medium ${sourceTotal > monthlyPatients
                          ? 'text-red-700'
                          : sourceTotal < monthlyPatients
                            ? 'text-yellow-700'
                            : 'text-green-700'
                        }`}
                    >
                      Total Source of Funds: {sourceTotal} patients (
                      {sourcePercentage.toFixed(1)}%)
                    </span>
                    {sourceTotal > monthlyPatients && (
                      <span className="text-red-600 text-sm font-bold">
                        ⚠ Exceeds 100% by {(sourcePercentage - 100).toFixed(1)}% ({sourceTotal - monthlyPatients} patients over limit)
                      </span>
                    )}
                    {sourceTotal < monthlyPatients && monthlyPatients > 0 && (
                      <span className="text-yellow-600 text-sm font-medium">
                        ⚠ Missing {monthlyPatients - sourceTotal} patients
                      </span>
                    )}
                    {sourceTotal === monthlyPatients && monthlyPatients > 0 && (
                      <span className="text-green-600 text-sm font-medium">
                        ✓ Perfect match!
                      </span>
                    )}
                  </div>
                </div>

                {/* OOP Affordability Section */}
                <div className="mb-6">
                  <h4
                    className={`text-lg font-semibold ${colorScheme.text.replace(
                      "800",
                      "700"
                    )} mb-4`}
                  >
                    % of OOP Patients with affordability of &gt; 25 lakhs
                  </h4>
                  {/* {console.log("OOP Affordability field name:", `hospitalData.${hospitalCode}.oop_patients_with_affordability`)} */}
                  <p className="text-sm text-gray-600 mb-4 italic">
                    Ask doctor to estimate how many OOP patients could afford
                    treatment &gt; ₹25 lakhs of overall patients
                  </p>
                  <div className="max-w-md">
                    <Input
                      type="number"
                      step="0.1"
                      min="0"
                      max="100"
                      placeholder="0"
                      className={`w-full bg-white ${(() => {
                        const value = watch(`hospitalData.${hospitalCode}.oop_patients_with_affordability`);
                        if (value === undefined || value === null || value === '') return '';
                        if (value < 0 || value > 100) return 'border-red-500 border-2 focus:ring-red-500';
                        // if (value < 100) return 'border-orange-500 focus:ring-orange-500';
                        return 'border-green-500 border-2 focus:ring-green-500';
                      })()
                        }`}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                          e.preventDefault();
                        }
                      }}
                      onWheel={(e) => e.target.blur()}
                      {...register(`hospitalData.${hospitalCode}.oop_patients_with_affordability`, {
                        setValueAs: (value) => value === '' ? 0 : Number(value),
                        validate: (value) => {
                          if (value === undefined || value === null || value === '') return true;
                          if (isNaN(value)) return 'Please enter a valid number';
                          if (value < 0) return 'Percentage cannot be negative';
                          if (value > 100) return 'Percentage cannot exceed 100%';
                          return true;
                        }
                      })}
                    />
                    <div className="mt-2">
                      {(() => {
                        const value = watch(`hospitalData.${hospitalCode}.oop_patients_with_affordability`);
                        if (value === undefined || value === null || value == '') {
                          return <p className="text-xs text-gray-500">Enter percentage (0-100%)</p>;
                        }
                        if (value < 0) {
                          return <p className="text-xs text-red-600 font-medium">⚠ Percentage cannot be negative</p>;
                        }
                        if (value > 100) {
                          return <p className="text-xs text-red-600 font-medium">⚠ Percentage cannot exceed 100%</p>;
                        }

                      })()}
                    </div>
                  </div>
                </div>

                {/* Patient Distribution Table */}
                <h4
                  className={`text-lg font-semibold ${colorScheme.text.replace(
                    "800",
                    "700"
                  )} mb-4`}
                >
                  Patient Distribution:
                </h4>
                <p className="text-sm text-gray-600 mb-2">
                  Fill percentage of patients per diagnosis category
                </p>

                <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    {patientTypes.map(({ label, key }) => (
                      <div key={key}>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          {label}
                        </label>
                        <input
                          type="number"
                          inputMode="numeric"
                          step="0.1"
                          min="0"
                          max="100"
                          placeholder="0"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          onKeyDown={(e) => {
                            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                              e.preventDefault();
                            }
                          }}
                          onWheel={(e) => e.target.blur()}
                          {...register(
                            `hospitalData.${hospitalCode}.${key}`,
                            {
                              setValueAs: (value) => value === '' ? 0 : Number(value),
                              validate: (value) => {
                                if (value === undefined || value === null || value === '') return true;
                                if (isNaN(value)) return 'Please enter a valid number';
                                if (value < 0) return 'Percentage cannot be negative';
                                if (value > 100) return 'Percentage cannot exceed 100%';
                                return true;
                              }
                            }
                          )}
                        />
                        {(() => {
                          const value = watch(`hospitalData.${hospitalCode}.${key}`);
                          if (value !== undefined && value !== null && value !== '' && value < 0) {
                            return <p className="text-xs text-red-600 mt-1">⚠ Percentage cannot be negative</p>;
                          }
                          if (value !== undefined && value !== null && value !== '' && value > 100) {
                            return <p className="text-xs text-red-600 mt-1">⚠ Percentage cannot exceed 100%</p>;
                          }
                          return null;
                        })()}
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg border-2">
                    <div className="flex items-center justify-between">
                      <span className={`text-sm font-medium ${(patientDistTotal < 100 || patientDistTotal > 100)
                        ? "text-red-600"
                        : "text-green-600"

                        } `}>
                        Total Patient Distribution:
                      </span>
                      <span
                        className={`text-lg font-bold ${(patientDistTotal < 100 || patientDistTotal > 100)
                          ? "text-red-600"
                          : "text-green-600"
                          }`}
                      >
                        {patientDistTotal}%
                      </span>
                    </div>

                    {patientDistTotal !== 100 && (
                      <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
                        ⚠️ Warning: Total percentage should be <b className="text-red-700">100%</b>.
                        {patientDistTotal > 100
                          ? ` Exceeds 100% by ${(patientDistTotal - 100)}%.`
                          : ` Short by ${(100 - patientDistTotal)}%.`
                        } Please adjust the values.
                      </div>
                    )}
                    {patientDistTotal === 100 && (
                      <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded text-green-700 text-sm">
                        ✅ Perfect! Total percentage equals 100%.
                      </div>
                    )}
                  </div>
                </div>

                {/* Patient Distribution Category Table */}
                <div className="">
                  <h4
                    className={`text-lg font-semibold ${colorScheme.text.replace(
                      "800",
                      "700"
                    )} mb-4`}
                  >
                    Patient Distribution Category:
                  </h4>

                  <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-start gap-3">
                      <Info
                        className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0"
                      />
                      <div className="flex-1">
                        <h5 className="font-medium text-blue-800 mb-2">
                          Patient Distribution Category Definitions:
                        </h5>
                        <ul className="space-y-2 text-sm text-blue-700">
                          <li className="flex items-start gap-2">
                            <span className="font-medium">•</span>
                            <span>
                              <strong>Newly Diagnosed %:</strong> Patients
                              recently confirmed with the disease for the first
                              time, initiating their first line of treatment.
                            </span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="font-medium">•</span>
                            <span>
                              <strong>Relapsed %:</strong> Patients whose
                              disease has returned after an initial response to
                              treatment.
                            </span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="font-medium">•</span>
                            <span>
                              <strong>Refractory %:</strong> Patients whose
                              disease does not respond to standard treatments or
                              progresses despite therapy.
                            </span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="font-medium">•</span>
                            <span>
                              <strong>2nd Opinion %:</strong> Patients seeking a
                              re-evaluation or confirmation of
                              diagnosis/treatment from another specialist or
                              center.
                            </span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="font-medium">•</span>
                            <span>
                              <strong>Maintenance %:</strong> Patients undergoing
                              ongoing, lower-intensity therapy to maintain
                              remission or prevent relapse or those who had
                              response to therapy.
                            </span>
                          </li>
                        </ul>
                        <div className="mt-3 p-2 bg-blue-100 rounded text-xs text-blue-800">
                          <strong>Note:</strong> Ensure the total percentage for
                          each patient type adds up to 100%. The table below
                          allows you to input these percentages for each
                          category.
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="overflow-x-auto border rounded-lg">
                    <table className="w-full table-auto text-sm text-left">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="p-2 font-medium text-gray-700">
                            Patient Type
                          </th>
                          {caseTypes.map((caseType) => (
                            <th
                              key={caseType.key}
                              className="p-2 font-medium text-gray-700 text-center"
                            >
                              {caseType.label}
                            </th>
                          ))}
                          <th className="p-2 font-medium text-gray-700 text-center">
                            Total %
                          </th>
                          <th className="p-2 font-medium text-gray-700 text-center">
                            Remaining %
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {patientTypes.map((patient) => {
                          const caseDistribution = watch(`patientDistributionMatrix.${hospitalCode}.${patient.key}`) || {};
                          const totalPercentage = Object.values(caseDistribution).reduce(
                            (sum, value) => sum + (parseFloat(value) || 0),
                            0
                          );
                          const remainingPercentage = 100 - totalPercentage;
                          const statusColor =
                            totalPercentage === 0
                              ? "text-gray-400"
                              : totalPercentage === 100
                                ? "text-green-600"
                                : totalPercentage > 100
                                  ? "text-red-600"
                                  : "text-orange-500";

                          return (
                            <tr key={patient.key} className="even:bg-gray-50">
                              <td className="p-2 font-medium text-gray-800">
                                {patient.label}
                              </td>
                              {caseTypes.map((caseType) => (
                                <td
                                  key={caseType.key}
                                  className="p-2 text-center"
                                >
                                  <Input
                                    type="number"
                                    step="0.1"
                                    min="0"
                                    max="100"
                                    placeholder="0"
                                    className="w-full text-center"
                                    onKeyDown={(e) => {
                                      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                                        e.preventDefault();
                                      }
                                    }}
                                    onWheel={(e) => e.target.blur()}
                                    {...register(
                                      `patientDistributionMatrix.${hospitalCode}.${patient.key}.${caseType.key}`,
                                      {
                                        setValueAs: (value) => value === '' ? 0 : Number(value),
                                        validate: (value) => {
                                          if (value === undefined || value === null || value === '') return true;
                                          if (isNaN(value)) return 'Please enter a valid number';
                                          if (value < 0) return 'Percentage cannot be negative';
                                          if (value > 100) return 'Percentage cannot exceed 100%';
                                          return true;
                                        }
                                      }
                                    )}
                                  />
                                </td>
                              ))}
                              <td
                                className={`p-2 text-center font-medium ${statusColor}`}
                              >
                                {totalPercentage}%
                                {totalPercentage > 100 && (
                                  <div className="text-xs text-red-600 mt-1">
                                    Exceeds by {(totalPercentage - 100).toFixed(1)}%
                                  </div>
                                )}
                              </td>
                              <td className="p-2 text-center">
                                {remainingPercentage}%
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Age Distribution UI */}
                  <div className="mt-8">
                    <h4
                      className={`text-lg font-semibold ${colorScheme.text.replace(
                        "800",
                        "700"
                      )} `}
                    >
                      Age Distribution of Patients
                    </h4>
                    <p className="text-sm text-gray-600 mb-2">
                      For both ALL and NHL patients, ask what % of cases are 15
                      years and below vs above 15 years. Ensure the total adds
                      up to 100% for each diagnosis category.
                    </p>
                    <div className="overflow-x-auto border rounded-lg">
                      <table className="w-full table-auto text-sm text-left">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="p-2 font-medium text-gray-700"></th>
                            <th className="p-2 font-medium text-gray-700 text-center">
                              Below 15 Years
                            </th>
                            <th className="p-2 font-medium text-gray-700 text-center">
                              Above 15 Years
                            </th>
                            <th className="p-2 font-medium text-gray-700 text-center">
                              Total %
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {["allPatients", "nhlPatients"].map((patientType) => {
                            const ageDistribution = watch(`patientDistributionMatrix.${hospitalCode}.${patientType}.ageDistribution`) || {};
                            const below15 = parseFloat(ageDistribution.below15) || 0;
                            const above15 = parseFloat(ageDistribution.above15) || 0;
                            const total = below15 + above15;
                            const statusColor =
                              total === 0
                                ? "text-gray-400"
                                : total === 100
                                  ? "text-green-600"
                                  : total > 100
                                    ? "text-red-600"
                                    : "text-orange-500";

                            return (
                              <tr key={patientType}>
                                <td className="p-2 font-medium text-gray-800">
                                  {patientType === "allPatients"
                                    ? "ALL Patients"
                                    : "NHL Patients"}
                                </td>
                                <td className="p-2 text-center">
                                  <Input
                                    type="number"
                                    step="0.1"
                                    min="0"
                                    max="100"
                                    placeholder="0"
                                    className="w-full text-center"
                                    onKeyDown={(e) => {
                                      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                                        e.preventDefault();
                                      }
                                    }}
                                    onWheel={(e) => e.target.blur()}
                                    {...register(
                                      `patientDistributionMatrix.${hospitalCode}.${patientType}.ageDistribution.below15`,
                                      {
                                        setValueAs: (value) => value === '' ? 0 : Number(value),
                                        validate: (value) => {
                                          if (value === undefined || value === null || value === '') return true;
                                          if (isNaN(value)) return 'Please enter a valid number';
                                          if (value < 0) return 'Percentage cannot be negative';
                                          if (value > 100) return 'Percentage cannot exceed 100%';
                                          return true;
                                        }
                                      }
                                    )}
                                  />
                                </td>
                                <td className="p-2 text-center">
                                  <Input
                                    type="number"
                                    step="0.1"
                                    min="0"
                                    max="100"
                                    placeholder="0"
                                    className="w-full text-center"
                                    onKeyDown={(e) => {
                                      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                                        e.preventDefault();
                                      }
                                    }}
                                    onWheel={(e) => e.target.blur()}
                                    {...register(
                                      `patientDistributionMatrix.${hospitalCode}.${patientType}.ageDistribution.above15`,
                                      {
                                        setValueAs: (value) => value === '' ? 0 : Number(value),
                                        validate: (value) => {
                                          if (value === undefined || value === null || value === '') return true;
                                          if (isNaN(value)) return 'Please enter a valid number';
                                          if (value < 0) return 'Percentage cannot be negative';
                                          if (value > 100) return 'Percentage cannot exceed 100%';
                                          return true;
                                        }
                                      }
                                    )}
                                  />
                                </td>
                                <td
                                  className={`p-2 text-center font-medium ${statusColor}`}
                                >
                                  {total}%
                                  {total > 100 && (
                                    <div className="text-xs text-red-600 mt-1">
                                      Exceeds by {(total - 100).toFixed(1)}%
                                    </div>
                                  )}
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
};
