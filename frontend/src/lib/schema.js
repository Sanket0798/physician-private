import { z } from 'zod';

export const formSchema = z.object({
  physician_id: z.string().min(1, 'Physician ID is required'),
  speciality: z.string().min(1, 'Speciality is required'),
  selectedHospitalCodes: z.array(z.string()).min(1, 'At least one hospital must be selected'),
  hospitalData: z.record(z.string(), z.object({
    no_of_patients_in_month: z.number().min(0, 'Monthly patients must be a positive number'),
    no_of_bmt_patients: z.number().min(0, 'BMT patients must be a positive number'),
    oop_patients_with_affordability: z.number().min(0, 'OOP affordability must be between 0-100').max(100, 'OOP affordability must be between 0-100').optional(),
    pd_all_patients_percentage: z.number().min(0, 'Patient distribution must be a positive number').optional(),
    pd_nhl_patients_percentage: z.number().min(0, 'Patient distribution must be a positive number').optional(),
    pd_mm_patients_percentage: z.number().min(0, 'Patient distribution must be a positive number').optional(),
    pd_other_hemat_malignancies_percentage: z.number().min(0, 'Patient distribution must be a positive number').optional(),
    pd_glioblastomas_percentage: z.number().min(0, 'Patient distribution must be a positive number').optional(),
    pd_other_solid_tumours_percentage: z.number().min(0, 'Patient distribution must be a positive number').optional(),
  })).optional(),
  sourceFunds: z.record(z.string(), z.object({
    sof_oop_without_insurance: z.number().min(0, 'OOP without insurance must be a positive number'),
    sof_oop_with_insurance: z.number().min(0, 'OOP with insurance must be a positive number'),
    sof_cghs: z.number().min(0, 'CGHS must be a positive number'),
    sof_esi: z.number().min(0, 'ESI must be a positive number'),
    sof_railways: z.number().min(0, 'Railways must be a positive number'),
    sof_echs: z.number().min(0, 'ECHS must be a positive number'),
    sof_psus: z.number().min(0, 'PSUs must be a positive number'),
    sof_state_government: z.number().min(0, 'State government must be a positive number'),
    sof_defence: z.number().min(0, 'Defence must be a positive number'),
  })).optional(),
  patientDistributionMatrix: z.record(z.string(), z.any()).optional(), // Simplified for now
  additional_insight: z.string().optional(),
});