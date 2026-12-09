import { describe, expect, it } from "vitest";
import { MODULES, runModules } from "./registry";
import { hasStarterRedFlagHint, rankModulesByStarters, SYMPTOM_STARTERS } from "./symptomStarters";
import type { Profile } from "./profile";

describe("Health Check symptom starters", () => {
  it("uses bilingual labels and only registered module ids", () => {
    const moduleIds = new Set(MODULES.map((module) => module.id));

    for (const starter of SYMPTOM_STARTERS) {
      expect(starter.label.en.trim()).not.toBe("");
      expect(starter.label.km.trim()).not.toBe("");
      for (const moduleId of starter.moduleIds) expect(moduleIds.has(moduleId)).toBe(true);
    }
  });

  it("prioritizes matched modules without changing their relative order", () => {
    const modules = [MODULES[3], MODULES[5], MODULES[0], MODULES[1]];
    const ranked = rankModulesByStarters(["tb_cough", "blood_pressure_concerns"], modules);

    expect(ranked.map((module) => module.id)).toEqual(["tb_symptom", "bp_check", "who_cvd", "findrisc"]);
    expect(modules.map((module) => module.id)).toEqual(["findrisc", "tb_symptom", "bp_check", "who_cvd"]);
  });

  it("leaves eligibility checks to the existing module runner", () => {
    const profile: Profile = {
      age: 30,
      sex: "male",
      heightCm: 170,
      weightKg: 65,
      waistCm: 80,
      smokingStatus: "never",
      cigarettesPerDay: null,
      smokingYears: null,
      sbp: 120,
      dbp: 80,
      bpMedication: false,
      knownDiabetes: false,
      knownHighBp: false,
      knownHeartDisease: false,
      knownKidneyDisease: false,
      familyDiabetes: "none",
      pregnant: null,
      province: null,
      district: null,
    };
    const selected = rankModulesByStarters(["blood_pressure_concerns"], [MODULES[1], MODULES[0]]);

    expect(selected.map((module) => module.id)).toEqual(["who_cvd", "bp_check"]);
    expect(runModules(profile, selected.map((module) => module.id), {}, selected).map((card) => card.moduleId)).toEqual(["bp_check"]);
  });

  it("shows a red-flag hint only for selected urgent starters", () => {
    expect(hasStarterRedFlagHint(["tb_cough"])).toBe(false);
    expect(hasStarterRedFlagHint(["breathing_difficulty"])).toBe(true);
    expect(hasStarterRedFlagHint(["unknown"])).toBe(false);
  });
});
