import { useMemo, useRef, useState } from "react";
import {
  buildAdaptiveQuestionQueue,
  runModules,
  sortByUrgency,
  type AdaptiveQuestion,
  type CardResult,
} from "@/domain/modules/registry";
import type { Profile } from "@/domain/modules/profile";
import type { Answers, FacilityType, ModuleDefinition, ModuleQuestion } from "@/domain/modules/types";

export type CheckPhase = "intro" | "profile" | "choose" | "questions" | "dashboard";
export type CheckDraft = Record<string, string | boolean | null>;

interface QuestionHistoryEntry {
  qStep: number;
  answers: Record<string, Answers>;
  numText: Record<string, string>;
}

export interface RedFlagTrigger {
  module: ModuleDefinition;
  question?: ModuleQuestion;
}

export function useCheckChatState(modules: ModuleDefinition[]) {
  const [phase, setPhase] = useState<CheckPhase>("intro");
  const [draft, setDraft] = useState<CheckDraft>({ waistUnknown: false, bpUnknown: false });
  const [errors, setErrors] = useState<string[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [selectedStarters, setSelectedStarters] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Record<string, Answers>>({});
  const [numText, setNumText] = useState<Record<string, string>>({});
  const [qStep, setQStep] = useState(0);
  const [historyStack, setHistoryStack] = useState<QuestionHistoryEntry[]>([]);
  const [redFlagTriggered, setRedFlagTriggered] = useState<RedFlagTrigger | null>(null);
  const [cards, setCards] = useState<CardResult[]>([]);
  const answersRef = useRef(answers);
  const numTextRef = useRef(numText);
  const redFlagRef = useRef(redFlagTriggered);

  const activeModules = useMemo(
    () => modules.filter((definition) => selected.includes(definition.id)),
    [modules, selected],
  );
  const activeQuestionQueue: AdaptiveQuestion[] = useMemo(
    () => profile ? buildAdaptiveQuestionQueue(activeModules, answers, profile) : [],
    [activeModules, answers, profile],
  );
  const redFlagFacilityType: FacilityType | null = useMemo(() => {
    if (!redFlagTriggered || !profile) return null;
    if (redFlagTriggered.module.id === "tb_symptom") return "tb_testing";
    const type = redFlagTriggered.module.score(answers[redFlagTriggered.module.id] ?? {}, profile).facilityType;
    return type === "referral_hospital" || type === "tb_testing" ? type : "health_centre";
  }, [answers, profile, redFlagTriggered]);

  function replaceAnswers(nextAnswers: Record<string, Answers>) {
    answersRef.current = nextAnswers;
    setAnswers(nextAnswers);
  }

  function replaceNumText(nextNumText: Record<string, string>) {
    numTextRef.current = nextNumText;
    setNumText(nextNumText);
  }

  function interceptRedFlag(nextAnswers: Record<string, Answers>): boolean {
    if (!profile) return false;

    const flagged: { module: ModuleDefinition; question?: ModuleQuestion }[] = [];
    for (const definition of activeModules) {
      const moduleAnswers = nextAnswers[definition.id] ?? {};
      const question = definition.questions.find((item) => {
        const answer = moduleAnswers[item.id];
        return item.isRedFlagQuestion &&
          (answer === true || (typeof answer === "string" && answer.trim().toLowerCase() === "yes"));
      });
      if (definition.redFlags(moduleAnswers, profile) || question) {
        flagged.push({ module: definition, ...(question ? { question } : {}) });
      }
    }

    if (!flagged.length) return false;

    const flaggedIds = new Set(flagged.map(({ module: definition }) => definition.id));
    const urgentCards = runModules(profile, selected, nextAnswers, modules).map((card) =>
      flaggedIds.has(card.moduleId) ? { ...card, redFlag: true, result: null } : card,
    );
    const trigger = flagged[0];
    redFlagRef.current = trigger;
    setRedFlagTriggered(trigger);
    setCards(sortByUrgency(urgentCards));
    setPhase("dashboard");
    return true;
  }

  function answerQuestion(moduleId: string, question: ModuleQuestion, value: Answers[string] | undefined) {
    const nextModuleAnswers = { ...(answersRef.current[moduleId] ?? {}) };
    if (value === undefined) delete nextModuleAnswers[question.id];
    else nextModuleAnswers[question.id] = value;

    const nextAnswers = { ...answersRef.current, [moduleId]: nextModuleAnswers };
    replaceAnswers(nextAnswers);
    interceptRedFlag(nextAnswers);
  }

  function updateNumText(key: string, value: string) {
    replaceNumText({ ...numTextRef.current, [key]: value });
  }

  function advanceQuestion(nextStep: number) {
    if (redFlagRef.current) return;
    setHistoryStack((history) => [
      ...history,
      {
        qStep,
        answers: { ...answersRef.current },
        numText: { ...numTextRef.current },
      },
    ]);
    setQStep(nextStep);
  }

  function backQuestion(): boolean {
    const previous = historyStack[historyStack.length - 1];
    if (!previous) return false;

    setHistoryStack((history) => history.slice(0, -1));
    replaceAnswers(previous.answers);
    replaceNumText(previous.numText);
    setQStep(previous.qStep);
    return true;
  }

  function resetAll() {
    const emptyAnswers: Record<string, Answers> = {};
    const emptyNumText: Record<string, string> = {};
    answersRef.current = emptyAnswers;
    numTextRef.current = emptyNumText;
    redFlagRef.current = null;
    setPhase("profile");
    setDraft({ waistUnknown: false, bpUnknown: false });
    setErrors([]);
    setProfile(null);
    setSelectedStarters([]);
    setSelected([]);
    setAnswers(emptyAnswers);
    setNumText(emptyNumText);
    setQStep(0);
    setHistoryStack([]);
    setRedFlagTriggered(null);
    setCards([]);
  }

  return {
    phase,
    setPhase,
    draft,
    setDraft,
    errors,
    setErrors,
    profile,
    setProfile,
    selectedStarters,
    setSelectedStarters,
    selected,
    setSelected,
    answers,
    setCards,
    numText,
    updateNumText,
    qStep,
    setQStep,
    historyStack,
    redFlagTriggered,
    redFlagFacilityType,
    cards,
    activeQuestionQueue,
    answerQuestion,
    interceptRedFlag,
    advanceQuestion,
    backQuestion,
    resetAll,
  };
}
