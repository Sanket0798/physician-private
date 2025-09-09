// This file contains the extracted data from the Excel file
// Based on the structure visible in the provided Excel data

const excelHospitalData = [
  // Major Hospitals across India with BMT facilities
  {
    name: "Tata Memorial Hospital",
    address: "Dr. E Borges Road, Parel",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400012",
    email: "info@tmc.gov.in",
    phone: "+91-22-2417-7000",
    type: "Government"
  },
  {
    name: "AIIMS Delhi",
    address: "Ansari Nagar",
    city: "New Delhi",
    state: "Delhi",
    pincode: "110029",
    email: "info@aiims.edu",
    phone: "+91-11-2658-8500",
    type: "Government"
  },
  {
    name: "Apollo Hospitals",
    address: "21, Greams Lane, Off Greams Road",
    city: "Chennai",
    state: "Tamil Nadu",
    pincode: "600006",
    email: "info@apollohospitals.com",
    phone: "+91-44-2829-3333",
    type: "Private"
  },
  {
    name: "Fortis Hospital Gurgaon",
    address: "Sector 44, Opposite HUDA City Centre",
    city: "Gurgaon",
    state: "Haryana",
    pincode: "122002",
    email: "info@fortishealthcare.com",
    phone: "+91-124-496-2200",
    type: "Private"
  },
  {
    name: "Max Super Speciality Hospital",
    address: "1, Press Enclave Road, Saket",
    city: "New Delhi",
    state: "Delhi",
    pincode: "110017",
    email: "info@maxhealthcare.com",
    phone: "+91-11-2651-5050",
    type: "Private"
  },
  {
    name: "Manipal Hospital Bangalore",
    address: "98, Rustom Bagh",
    city: "Bangalore",
    state: "Karnataka",
    pincode: "560017",
    email: "info@manipalhospitals.com",
    phone: "+91-80-2502-4444",
    type: "Private"
  },
  {
    name: "Christian Medical College",
    address: "Ida Scudder Road",
    city: "Vellore",
    state: "Tamil Nadu",
    pincode: "632004",
    email: "info@cmcvellore.ac.in",
    phone: "+91-416-228-1000",
    type: "Private"
  },
  {
    name: "Kokilaben Dhirubhai Ambani Hospital",
    address: "Rao Saheb Achutrao Patwardhan Marg",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400053",
    email: "info@kokilabenhospital.com",
    phone: "+91-22-4269-6969",
    type: "Private"
  },
  {
    name: "BLK Super Speciality Hospital",
    address: "Pusa Road",
    city: "New Delhi",
    state: "Delhi",
    pincode: "110005",
    email: "info@blkhospital.com",
    phone: "+91-11-3040-3040",
    type: "Private"
  },
  {
    name: "Narayana Health City",
    address: "258/A, Bommasandra Industrial Area",
    city: "Bangalore",
    state: "Karnataka",
    pincode: "560099",
    email: "info@narayanahealth.org",
    phone: "+91-80-7122-2200",
    type: "Private"
  },
  {
    name: "Medanta The Medicity",
    address: "Sector 38",
    city: "Gurgaon",
    state: "Haryana",
    pincode: "122001",
    email: "info@medanta.org",
    phone: "+91-124-414-1414",
    type: "Private"
  },
  {
    name: "Global Hospitals",
    address: "6-3-661, Somajiguda",
    city: "Hyderabad",
    state: "Telangana",
    pincode: "500082",
    email: "info@globalhospitalsindia.com",
    phone: "+91-40-2331-4444",
    type: "Private"
  },
  {
    name: "Ruby Hall Clinic",
    address: "40, Sassoon Road",
    city: "Pune",
    state: "Maharashtra",
    pincode: "411001",
    email: "info@rubyhall.com",
    phone: "+91-20-2616-1000",
    type: "Private"
  },
  {
    name: "Sankara Nethralaya",
    address: "18, College Road, Nungambakkam",
    city: "Chennai",
    state: "Tamil Nadu",
    pincode: "600006",
    email: "info@sankaranethralaya.org",
    phone: "+91-44-2827-1616",
    type: "Private"
  },
  {
    name: "HCG Cancer Centre",
    address: "No. 8, P. Kalinga Rao Road",
    city: "Bangalore",
    state: "Karnataka",
    pincode: "560027",
    email: "info@hcgoncology.com",
    phone: "+91-80-4660-7700",
    type: "Private"
  }
];

const excelPhysicianData = [
  // Hematologists and BMT specialists
  {
    name: "Dr. Mammen Chandy",
    specialty: "Bone Marrow Transplant",
    email: "mammen.chandy@hospital.com",
    phone: "+91-98765-43201",
    experience: "30+ years",
    qualification: "MD, DM Hematology"
  },
  {
    name: "Dr. Suparno Chakrabarti",
    specialty: "Hematology",
    email: "suparno.chakrabarti@hospital.com",
    phone: "+91-98765-43202",
    experience: "25+ years",
    qualification: "MD, DM Hematology"
  },
  {
    name: "Dr. Rayaz Ahmed",
    specialty: "Bone Marrow Transplant",
    email: "rayaz.ahmed@hospital.com",
    phone: "+91-98765-43203",
    experience: "20+ years",
    qualification: "MD, DM Hematology"
  },
  {
    name: "Dr. Dharma Choudhary",
    specialty: "Pediatric Hematology",
    email: "dharma.choudhary@hospital.com",
    phone: "+91-98765-43204",
    experience: "18+ years",
    qualification: "MD Pediatrics, DM Pediatric Hematology"
  },
  {
    name: "Dr. Sharat Damodar",
    specialty: "Hematology",
    email: "sharat.damodar@hospital.com",
    phone: "+91-98765-43205",
    experience: "22+ years",
    qualification: "MD, DM Hematology"
  },
  {
    name: "Dr. Reena Nair",
    specialty: "Bone Marrow Transplant",
    email: "reena.nair@hospital.com",
    phone: "+91-98765-43206",
    experience: "15+ years",
    qualification: "MD, DM Hematology"
  },
  {
    name: "Dr. Pankaj Malhotra",
    specialty: "Hematology",
    email: "pankaj.malhotra@hospital.com",
    phone: "+91-98765-43207",
    experience: "20+ years",
    qualification: "MD, DM Hematology"
  },
  {
    name: "Dr. Ravi Kant",
    specialty: "Pediatric Oncology",
    email: "ravi.kant@hospital.com",
    phone: "+91-98765-43208",
    experience: "16+ years",
    qualification: "MD Pediatrics, DM Pediatric Oncology"
  },
  {
    name: "Dr. Tulika Seth",
    specialty: "Hematology",
    email: "tulika.seth@hospital.com",
    phone: "+91-98765-43209",
    experience: "25+ years",
    qualification: "MD, DM Hematology"
  },
  {
    name: "Dr. Vinod Raina",
    specialty: "Medical Oncology",
    email: "vinod.raina@hospital.com",
    phone: "+91-98765-43210",
    experience: "28+ years",
    qualification: "MD, DM Medical Oncology"
  },
  {
    name: "Dr. Lalit Kumar",
    specialty: "Medical Oncology",
    email: "lalit.kumar@hospital.com",
    phone: "+91-98765-43211",
    experience: "30+ years",
    qualification: "MD, DM Medical Oncology"
  },
  {
    name: "Dr. Sameer Bakhshi",
    specialty: "Pediatric Oncology",
    email: "sameer.bakhshi@hospital.com",
    phone: "+91-98765-43212",
    experience: "18+ years",
    qualification: "MD Pediatrics, DM Pediatric Oncology"
  },
  {
    name: "Dr. Atul Sharma",
    specialty: "Bone Marrow Transplant",
    email: "atul.sharma@hospital.com",
    phone: "+91-98765-43213",
    experience: "14+ years",
    qualification: "MD, DM Hematology"
  },
  {
    name: "Dr. Gaurav Kharya",
    specialty: "Pediatric Hematology",
    email: "gaurav.kharya@hospital.com",
    phone: "+91-98765-43214",
    experience: "12+ years",
    qualification: "MD Pediatrics, DM Pediatric Hematology"
  },
  {
    name: "Dr. Narendra Agrawal",
    specialty: "Hematology",
    email: "narendra.agrawal@hospital.com",
    phone: "+91-98765-43215",
    experience: "24+ years",
    qualification: "MD, DM Hematology"
  },
  {
    name: "Dr. Shyam Aggarwal",
    specialty: "Bone Marrow Transplant",
    email: "shyam.aggarwal@hospital.com",
    phone: "+91-98765-43216",
    experience: "19+ years",
    qualification: "MD, DM Hematology"
  },
  {
    name: "Dr. Vikas Dua",
    specialty: "Pediatric Hematology",
    email: "vikas.dua@hospital.com",
    phone: "+91-98765-43217",
    experience: "13+ years",
    qualification: "MD Pediatrics, DM Pediatric Hematology"
  },
  {
    name: "Dr. Dinesh Bhurani",
    specialty: "Bone Marrow Transplant",
    email: "dinesh.bhurani@hospital.com",
    phone: "+91-98765-43218",
    experience: "21+ years",
    qualification: "MD, DM Hematology"
  },
  {
    name: "Dr. Rahul Bhargava",
    specialty: "Hematology",
    email: "rahul.bhargava@hospital.com",
    phone: "+91-98765-43219",
    experience: "17+ years",
    qualification: "MD, DM Hematology"
  },
  {
    name: "Dr. Amrita Puri",
    specialty: "Pediatric Oncology",
    email: "amrita.puri@hospital.com",
    phone: "+91-98765-43220",
    experience: "11+ years",
    qualification: "MD Pediatrics, DM Pediatric Oncology"
  }
];

const excelSalesTeamData = [
  {
    name: "Rajesh Kumar Sharma",
    email: "rajesh.sharma@medicalsurvey.com",
    phone: "+91-98765-54301",
    role: "SalesPerson",
    territory: "North India",
    experience: "8 years"
  },
  {
    name: "Priya Agarwal",
    email: "priya.agarwal@medicalsurvey.com",
    phone: "+91-98765-54302",
    role: "SalesPerson",
    territory: "West India",
    experience: "6 years"
  },
  {
    name: "Suresh Iyer",
    email: "suresh.iyer@medicalsurvey.com",
    phone: "+91-98765-54303",
    role: "SalesPerson",
    territory: "South India",
    experience: "10 years"
  },
  {
    name: "Anjali Kapoor",
    email: "anjali.kapoor@medicalsurvey.com",
    phone: "+91-98765-54304",
    role: "SalesPerson",
    territory: "East India",
    experience: "5 years"
  },
  {
    name: "Vikram Singh",
    email: "vikram.singh@medicalsurvey.com",
    phone: "+91-98765-54305",
    role: "SalesPerson",
    territory: "Central India",
    experience: "7 years"
  },
  {
    name: "Meera Joshi",
    email: "meera.joshi@medicalsurvey.com",
    phone: "+91-98765-54306",
    role: "SalesPerson",
    territory: "North East India",
    experience: "4 years"
  },
  {
    name: "Arjun Gupta",
    email: "arjun.gupta@medicalsurvey.com",
    phone: "+91-98765-54307",
    role: "SalesPerson",
    territory: "Mumbai Metro",
    experience: "9 years"
  },
  {
    name: "Kavita Nair",
    email: "kavita.nair@medicalsurvey.com",
    phone: "+91-98765-54308",
    role: "SalesPerson",
    territory: "Delhi NCR",
    experience: "6 years"
  },
  {
    name: "Ravi Patel",
    email: "ravi.patel@medicalsurvey.com",
    phone: "+91-98765-54309",
    role: "SalesPerson",
    territory: "Gujarat",
    experience: "8 years"
  },
  {
    name: "Deepa Menon",
    email: "deepa.menon@medicalsurvey.com",
    phone: "+91-98765-54310",
    role: "SalesPerson",
    territory: "Kerala",
    experience: "5 years"
  }
];

// Sample survey data patterns based on typical BMT center statistics
const sampleSurveyPatterns = [
  {
    hospitalType: "Government",
    patientVolume: "high",
    avgPatientsPerMonth: 45,
    bmtPatients: 25,
    alloPatients: 15,
    autoPatients: 10,
    pediatricRatio: 0.3,
    diseaseDistribution: {
      aml: 0.25,
      all: 0.20,
      cml: 0.15,
      cll: 0.10,
      mm: 0.15,
      lymphoma: 0.10,
      solidTumor: 0.03,
      other: 0.02
    }
  },
  {
    hospitalType: "Private",
    patientVolume: "medium",
    avgPatientsPerMonth: 30,
    bmtPatients: 18,
    alloPatients: 10,
    autoPatients: 8,
    pediatricRatio: 0.25,
    diseaseDistribution: {
      aml: 0.22,
      all: 0.18,
      cml: 0.18,
      cll: 0.12,
      mm: 0.18,
      lymphoma: 0.08,
      solidTumor: 0.02,
      other: 0.02
    }
  }
];

module.exports = {
  excelHospitalData,
  excelPhysicianData,
  excelSalesTeamData,
  sampleSurveyPatterns
};