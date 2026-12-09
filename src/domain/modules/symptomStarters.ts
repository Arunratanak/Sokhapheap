/**
 * Health Check tab starters that route common concerns to existing screening modules.
 */
import type { ModuleDefinition, Text } from "./types";

export interface SymptomStarter {
  id: string;
  label: Text;
  description?: Text;
  moduleIds: string[];
  urgentHint?: boolean;
}

export const SYMPTOM_STARTERS: SymptomStarter[] = [
  {
    id: "tb_cough",
    label: { km: "ក្អកយូរ ឬក្អកមានឈាម", en: "A cough that lasts, or coughing blood" },
    description: {
      km: "ការពិនិត្យរោគសញ្ញារបេងអាចជួយណែនាំថាតើគួរធ្វើតេស្តរបេងឬអត់។",
      en: "A TB symptom screen can help indicate whether you should get a TB test.",
    },
    moduleIds: ["tb_symptom"],
  },
  {
    id: "tb_other_signs",
    label: { km: "ក្តៅខ្លួន បែកញើសពេលយប់ ឬស្រកទម្ងន់", en: "Fever, night sweats, or weight loss" },
    description: {
      km: "រោគសញ្ញាទាំងនេះអាចត្រូវពិនិត្យបន្ថែម រួមទាំងការធ្វើតេស្តរបេង។",
      en: "These symptoms may need further assessment, including a TB test.",
    },
    moduleIds: ["tb_symptom"],
  },
  {
    id: "metabolic_changes",
    label: { km: "ស្រេកទឹក នោមញឹកញាប់ អស់កម្លាំង ឬប្រែប្រួលទម្ងន់", en: "Thirst, frequent urination, fatigue, or weight changes" },
    description: {
      km: "ពិនិត្យហានិភ័យជំងឺទឹកនោមផ្អែម។ ការពិនិត្យនេះមិនមែនជាការធ្វើរោគវិនិច្ឆ័យទេ។",
      en: "Check diabetes risk. This screening is not a diagnosis.",
    },
    moduleIds: ["findrisc"],
  },
  {
    id: "blood_pressure_concerns",
    label: { km: "បារម្ភអំពីសម្ពាធឈាម ឈឺក្បាល ឬវិលមុខ", en: "Blood pressure concerns, headache, or dizziness" },
    description: {
      km: "ពិនិត្យលទ្ធផលសម្ពាធឈាម និងហានិភ័យបេះដូងដែលអាចមានសិទ្ធិប្រើបាន។",
      en: "Check a blood pressure reading and any eligible heart-risk screening.",
    },
    moduleIds: ["bp_check", "who_cvd", "who_cvd_lab"],
  },
  {
    id: "breathing_difficulty",
    label: { km: "ពិបាកដកដង្ហើមខ្លាំង", en: "Severe difficulty breathing" },
    description: {
      km: "សូមស្វែងរកជំនួយសុខភាពបន្ទាន់ជាមុន។ ការពិនិត្យរបេងមិនមែនជាការពិនិត្យសម្រាប់ភាពបន្ទាន់នេះទេ។",
      en: "Seek urgent medical help first. A TB screen does not assess this emergency.",
    },
    moduleIds: ["tb_symptom"],
    urgentHint: true,
  },
  {
    id: "routine_checkup",
    label: { km: "ពិនិត្យសុខភាពជាប្រចាំ", en: "Routine health checkup" },
    description: {
      km: "មើលការពិនិត្យសុខភាពទូទៅដែលមាន។ ការពិនិត្យខ្លះត្រូវការលទ្ធផលតេស្ត ឬលក្ខខណ្ឌសមស្រប។",
      en: "Explore available general checks. Some need a test result or specific eligibility.",
    },
    moduleIds: ["bp_check", "who_cvd", "who_cvd_lab", "findrisc", "egfr", "tb_symptom"],
  },
];

/**
 * Stably prioritizes modules matched by selected starters.
 * Eligibility is intentionally left to the existing profile-aware module flow.
 */
export function rankModulesByStarters(starterIds: string[], modules: ModuleDefinition[]): ModuleDefinition[] {
  const selectedIds = new Set(starterIds);
  const matchedModuleIds = new Set(
    SYMPTOM_STARTERS.filter((starter) => selectedIds.has(starter.id)).flatMap((starter) => starter.moduleIds),
  );
  return [
    ...modules.filter((module) => matchedModuleIds.has(module.id)),
    ...modules.filter((module) => !matchedModuleIds.has(module.id)),
  ];
}

export function hasStarterRedFlagHint(starterIds: string[]): boolean {
  const selectedIds = new Set(starterIds);
  return SYMPTOM_STARTERS.some((starter) => starter.urgentHint && selectedIds.has(starter.id));
}
