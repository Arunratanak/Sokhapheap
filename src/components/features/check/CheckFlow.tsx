"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import type { Dictionary, Locale } from "@/i18n";
import { fmtClient, parseNumberInput, toKhmerDigits } from "@/lib/client/util";
import { asksPregnancy, profileSchema, type Profile } from "@/domain/modules/profile";
import { MODULES, chooseModules, runModules } from "@/domain/modules/registry";
import { type Answers, type ModuleDefinition, type Urgency } from "@/domain/modules/types";
import { Disclaimer } from "@/components/ui/Disclaimer";
import { InfoTip } from "@/components/ui/InfoTip";
import { waistInchesToCm } from "@/domain/units";
import { ArrowRight, CircleCheck, FlaskConical, Info, Lock, MapPin, RotateCcw } from "lucide-react";
import { IconHealthCheck } from "@/components/ui/BrandIcons";
import { SaveRecordButton } from "@/components/features/account/SaveRecordButton";
import { healthCheckRecord } from "@/domain/records";
import { StatusChip, lookFromUrgency } from "@/components/ui/Status";
import { useCheckChatState, type CheckPhase } from "@/components/features/check/useCheckChatState";
import { SymptomStarterChips } from "@/components/features/check/SymptomStarterChips";
import { QuestionBubbleCard } from "@/components/features/check/QuestionBubbleCard";
import { SYMPTOM_STARTERS, rankModulesByStarters } from "@/domain/modules/symptomStarters";

/** Opt-in screenings that need a lab report: pre-ticked when the person says they have one. */
const LAB_REPORT_MODULES = ["who_cvd_lab", "egfr"];

/** Read a dictionary value by dotted path (module questions reference existing i18n keys). */
function tr(t: Dictionary, key: string): string {
  const v = key.split(".").reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), t);
  return typeof v === "string" ? v : key;
}


export function CheckFlow({ lang, t, allowed, preview, hasDrafts = false }: { lang: Locale; t: Dictionary; allowed: string[]; preview: boolean; hasDrafts?: boolean }) {
  const c = t.check;
  const modules = useMemo(() => MODULES.filter((m) => allowed.includes(m.id)), [allowed]);
  const {
    phase, setPhase, draft, setDraft, errors, setErrors, profile, setProfile,
    selectedStarters, setSelectedStarters, selected, setSelected, answers, setCards, numText, updateNumText, qStep, setQStep,
    redFlagTriggered, redFlagFacilityType, cards, activeQuestionQueue, answerQuestion,
    interceptRedFlag, advanceQuestion, backQuestion, resetAll,
  } = useCheckChatState(modules);
  const headingRef = useRef<HTMLHeadingElement>(null);
  // Each new screening question gets keyboard / screen-reader focus on its heading.
  useEffect(() => {
    if (phase === "questions" || phase === "dashboard") {
      if (redFlagTriggered) window.scrollTo(0, 0);
      headingRef.current?.focus();
    }
  }, [qStep, phase, redFlagTriggered]);
  const go = (p: CheckPhase) => {
    setPhase(p);
    window.scrollTo(0, 0);
    requestAnimationFrame(() => headingRef.current?.focus());
  };
  const set = (k: string, v: string | boolean | null) => setDraft((d) => ({ ...d, [k]: v }));
  const n = (k: string) => parseNumberInput(String(draft[k] ?? ""));

  function submitProfile() {
    const smoker = draft.smokingStatus as Profile["smokingStatus"] | undefined;
    const candidate = {
      age: n("age"), sex: draft.sex, heightCm: n("heightCm"), weightKg: n("weightKg"),
      // Waist is typed in inches (trouser size) and converted to cm for scoring.
      waistCm: draft.waistUnknown ? null : (() => { const w = n("waistCm"); return w === null ? null : waistInchesToCm(w); })(),
      smokingStatus: smoker,
      // Not asked: no screening uses them (pack-years). The profile keeps the fields for future modules.
      cigarettesPerDay: null,
      smokingYears: null,
      // The bottom number is only asked once a top number is entered (adaptive).
      sbp: draft.bpUnknown ? null : n("sbp"), dbp: draft.bpUnknown || n("sbp") === null ? null : n("dbp"),
      // Yes/No question that must be answered (an unticked box used to mean "no" silently).
      bpMedication: draft.bpMedication === "yes" ? true : draft.bpMedication === "no" ? false : undefined,
      knownDiabetes: draft.knownDiabetes === true, knownHighBp: draft.knownHighBp === true,
      knownHeartDisease: draft.knownHeartDisease === true, knownKidneyDisease: draft.knownKidneyDisease === true,
      familyDiabetes: draft.familyDiabetes ?? undefined,
      pregnant: draft.pregnant === "yes" ? true : draft.pregnant === "no" ? false : null,
      province: null, district: null,
    };
    if (candidate.age !== null && candidate.sex && !asksPregnancy({ sex: candidate.sex as Profile["sex"], age: candidate.age })) candidate.pregnant = null;
    const parsed = profileSchema.safeParse(candidate);
    if (!parsed.success) {
      setErrors([...new Set(parsed.error.issues.map((i) => String(i.path[0])))]);
      return;
    }
    setErrors([]);
    setProfile(parsed.data);
    const choices = chooseModules(parsed.data, modules);
    // Adaptive: with a lab report at hand, also pre-tick the screenings that use cholesterol / creatinine.
    const withLab = draft.labReport === "yes" ? choices.filter((x) => x.eligible && LAB_REPORT_MODULES.includes(x.module.id)) : [];
    setSelected([...new Set([...choices.filter((x) => x.preselected), ...withLab].map((x) => x.module.id))]);
    go("choose");
  }

  function afterChoose() {
    if (interceptRedFlag(answers)) return;
    const needQuestions = activeQuestionQueue.length > 0;
    setQStep(0);
    if (needQuestions) go("questions");
    else finish(answers);
  }

  function finish(a: Record<string, Answers>) {
    setCards(runModules(profile!, selected, a, modules));
    go("dashboard");
  }

  if (phase === "intro") return <WelcomeScreen t={t} headingRef={headingRef} onStart={() => go("profile")} />;

  // Preview (localhost) keeps its own note; on the public site, draft screenings always carry the "not yet reviewed" banner.
  const bannerText = preview ? c.previewBanner : hasDrafts ? c.draftBanner : null;
  const BannerIcon = preview ? FlaskConical : Info;
  const banner = bannerText ? (
    <p role="note" className="flex items-start gap-2 rounded-xl border border-dashed border-border-strong bg-surface-1 px-3 py-2 text-caption text-secondary">
      <BannerIcon aria-hidden size={16} className="mt-0.5 shrink-0" />
      {bannerText}
    </p>
  ) : null;

  // ---------------------------------------------------------------- 1. profile
  if (phase === "profile") {
    const err = (k: string) => errors.includes(k);
    const num = (k: string, label: string, unit?: string, opts?: { disabled?: boolean; help?: string }) => (
      <label className="flex flex-col gap-1 font-medium">
        {label}
        {opts?.help && <span className="text-sm font-normal text-muted">{opts.help}</span>}
        <span className="flex items-center gap-2">
          <input
            inputMode="decimal"
            className={`field w-32 ${err(k) ? "border-status-out" : ""}`}
            value={String(draft[k] ?? "")}
            disabled={opts?.disabled}
            aria-invalid={err(k)}
            onChange={(e) => set(k, e.target.value)}
          />
          {unit && <span className="text-sm text-muted">{unit}</span>}
        </span>
      </label>
    );
    const choice = (k: string, legend: string, options: [string, string][]) => (
      <fieldset className="flex flex-col gap-2">
        <legend className={`mb-1 font-medium ${err(k) ? "text-status-out" : ""}`}>{legend}</legend>
        {options.map(([v, label]) => (
          <label key={v} className={`flex min-h-12 items-center gap-3 rounded-xl border px-3 ${draft[k] === v ? "border-gold bg-gold-subtle" : "border-border bg-surface-1"}`}>
            <input type="radio" name={k} checked={draft[k] === v} onChange={() => set(k, v)} />
            {label}
          </label>
        ))}
      </fieldset>
    );
    const check = (k: string, label: string) => (
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" className="h-5 w-5" checked={draft[k] === true} onChange={(e) => set(k, e.target.checked)} />
        {label}
      </label>
    );
    const age = n("age");
    const showPregnancy = draft.sex === "female" && age !== null && asksPregnancy({ sex: "female", age });
    return (
      <div className="flex flex-col gap-5 pt-2">
        {banner}
        <div>
          <h1 ref={headingRef} tabIndex={-1} className="text-h1 font-semibold outline-none">{c.profileTitle}</h1>
          <p className="text-sm text-muted">{c.profileIntro}</p>
        </div>
        <section className="flex flex-col gap-4">
          <h2 className="text-h3 font-semibold">{c.profileSection.body}</h2>
          {choice("sex", t.risk.sex.q, [["male", t.risk.sex.male], ["female", t.risk.sex.female]])}
          {num("age", t.risk.age.q, t.risk.age.unit)}
          {num("heightCm", t.risk.height.q, t.risk.height.unit)}
          {num("weightKg", t.risk.weight.q, t.risk.weight.unit)}
          {num("waistCm", t.risk.waist.q, t.risk.waist.unit, { disabled: draft.waistUnknown === true, help: t.risk.waist.help })}
          {check("waistUnknown", c.unknown)}
          {showPregnancy && choice("pregnant", c.pregnant.q, [["no", c.pregnant.no], ["yes", c.pregnant.yes], ["skip", c.pregnant.skip]])}
        </section>
        <section className="flex flex-col gap-4">
          <h2 className="text-h3 font-semibold">{c.profileSection.smoking}</h2>
          {choice("smokingStatus", c.smokingStatus.q, [["never", c.smokingStatus.never], ["former", c.smokingStatus.former], ["current", c.smokingStatus.current]])}
        </section>
        <section className="flex flex-col gap-4">
          <h2 className="text-h3 font-semibold">{c.profileSection.bp}</h2>
          {num("sbp", c.sbp, "mmHg", { disabled: draft.bpUnknown === true })}
          {!draft.bpUnknown && n("sbp") !== null && num("dbp", c.dbp, "mmHg")}
          {check("bpUnknown", c.bpUnknown)}
          {choice("bpMedication", t.risk.bpMeds.q, [["yes", t.common.yes], ["no", t.common.no]])}
          <InfoTip label={t.common.whatIsThis}>{t.risk.bpMeds.info}</InfoTip>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="text-h3 font-semibold">{c.profileSection.conditions}</h2>
          <p className="text-sm">{c.conditionsQ}</p>
          {(["knownDiabetes", "knownHighBp", "knownHeartDisease", "knownKidneyDisease"] as const).map((k) => <div key={k}>{check(k, c.conditions[k])}</div>)}
        </section>
        <section className="flex flex-col gap-2">
          {choice("labReport", c.labReport.q, [["yes", c.labReport.yes], ["no", c.labReport.no]])}
          <p className="text-sm text-muted">{c.labReport.help}</p>
        </section>
        <section className="flex flex-col gap-4">
          <h2 className="text-h3 font-semibold">{c.profileSection.family}</h2>
          {choice("familyDiabetes", t.risk.family.q, [["none", t.risk.family.none], ["second_degree", t.risk.family.second], ["first_degree", t.risk.family.first]])}
        </section>
        {errors.length > 0 && <p role="alert" className="font-medium text-status-out">{c.fixErrors}</p>}
        <button className="btn-primary" onClick={submitProfile}>{c.continue}</button>
      </div>
    );
  }

  // ---------------------------------------------------------------- 2. choose
  if (phase === "choose" && profile) {
    const choices = chooseModules(profile, rankModulesByStarters(selectedStarters, modules));
    const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
    const toggleStarter = (id: string) => {
      const active = selectedStarters.includes(id);
      setSelectedStarters((current) => active ? current.filter((starterId) => starterId !== id) : [...current, id]);
      if (active) return;

      const starter = SYMPTOM_STARTERS.find((item) => item.id === id);
      if (!starter) return;
      const eligibleIds = new Set(choices.filter((choice) => choice.eligible).map((choice) => choice.module.id));
      const matchingIds = starter.moduleIds.filter((moduleId) => eligibleIds.has(moduleId));
      setSelected((current) => [...new Set([...current, ...matchingIds])]);
    };
    const row = (m: ModuleDefinition) => (
      <label key={m.id} className={`flex items-start gap-3 rounded-xl border p-3 ${selected.includes(m.id) ? "border-gold bg-gold-subtle" : "border-border bg-surface-1"}`}>
        <input type="checkbox" className="mt-1 h-5 w-5" checked={selected.includes(m.id)} onChange={() => toggle(m.id)} />
        <span>
          <span className="block font-semibold">{m.title[lang]}{m.status === "draft" && <span className="ml-2 rounded-lg border border-border-strong px-1.5 text-caption font-normal text-secondary">{c.draftTag}</span>}</span>
          <span className="block text-sm text-muted">{c.areas[m.healthArea]} · {m.summary[lang]}</span>
        </span>
      </label>
    );
    const core = choices.filter((x) => x.eligible && x.module.sensitivity === "normal");
    const optional = choices.filter((x) => x.eligible && x.module.sensitivity === "sensitive");
    const notForYou = choices.filter((x) => !x.eligible);
    return (
      <div className="flex flex-col gap-5 pt-2">
        {banner}
        <div>
          <h1 ref={headingRef} tabIndex={-1} className="text-h1 font-semibold outline-none">{c.chooseTitle}</h1>
          <p className="text-sm text-muted">{c.chooseIntro}</p>
        </div>
        <SymptomStarterChips
          lang={lang}
          title={c.symptomStartersTitle}
          intro={c.symptomStartersIntro}
          selected={selectedStarters}
          onToggle={toggleStarter}
        />
        {core.length > 0 && (
          <section className="flex flex-col gap-2">
            <h2 className="text-h3 font-semibold">{c.recommended}</h2>
            {core.map((x) => row(x.module))}
          </section>
        )}
        {optional.length > 0 && (
          <section className="flex flex-col gap-2">
            <h2 className="text-h3 font-semibold">{c.optionalTitle}</h2>
            <p className="flex items-start gap-2 text-caption text-secondary"><Lock aria-hidden size={16} className="mt-0.5 shrink-0" />{c.optionalIntro}</p>
            {optional.map((x) => row(x.module))}
          </section>
        )}
        {notForYou.length > 0 && (
          <section className="flex flex-col gap-1 text-sm text-muted">
            <h2 className="font-semibold">{c.notForYou}</h2>
            {notForYou.map((x) => (
              <p key={x.module.id}>• {x.module.title[lang]}: {c.reasons[x.reason as keyof typeof c.reasons] ?? ""}</p>
            ))}
          </section>
        )}
        {!selected.length && <p role="status" className="text-sm">{c.noneSelected}</p>}
        <button className="btn-primary" disabled={!selected.length} onClick={afterChoose}>{c.continue}</button>
      </div>
    );
  }

  // ---------------------------------------------------------------- 3. module questions (one per screen, adaptive)
  if (phase === "questions" && profile) {
    const flow = activeQuestionQueue.map(({ module, question }) => ({ m: module, q: question }));
    if (!flow.length) return null;
    const i = Math.min(qStep, flow.length - 1);
    const { m, q } = flow[i];
    const v = answers[m.id]?.[q.id];
    const answered = v !== undefined;
    const isLast = i === flow.length - 1;
    const toStep = (k: number) => {
      advanceQuestion(k);
      window.scrollTo(0, 0); // focus moves to the new question in the effect above
    };
    // Tap answers move on by themselves (like the risk check); the next question is chosen from the new answers.
    const pick = (val: Answers[string]) => {
      answerQuestion(m.id, q, val);
      window.setTimeout(() => toStep(i + 1), 180);
    };
    const option = (value: string, label: string, selectedNow: boolean, onPick: () => void) => (
      <label key={value} className={`flex min-h-14 cursor-pointer items-center rounded-full border px-5 text-body transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold ${selectedNow ? "border-gold bg-gold-subtle" : "border-border bg-surface-1 hover:border-border-strong"}`}>
        <input type="radio" className="h-5 w-5 shrink-0" name={`${m.id}.${q.id}`} value={value} checked={selectedNow} onChange={onPick} />
        <span>{label}</span>
      </label>
    );
    const key = `${m.id}.${q.id}`;
    const unknown = v === null;
    const onText = (text: string) => {
      if (q.kind !== "number") return;
      updateNumText(key, text);
      const x = parseNumberInput(text);
      const ok = x !== null && x >= q.min && x <= q.max && (!q.integer || Number.isInteger(x));
      answerQuestion(m.id, q, ok ? x : undefined); // not answered until the number is valid
    };
    return (
      <div className="flex flex-col gap-5 pt-2">
        {banner}
        <div>
          <p className="mb-1 text-sm text-muted">{fmtClient(t.common.stepOf, { n: i + 1, total: flow.length }, lang)}</p>
          <div
            className="h-1.5 w-full overflow-hidden rounded-full bg-surface-3"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={flow.length}
            aria-valuenow={i + 1}
            aria-valuetext={fmtClient(t.common.stepOf, { n: i + 1, total: flow.length }, lang)}
            aria-label={c.questionsTitle}
          >
            <div className="h-full rounded-full bg-gold transition-[width] duration-300 ease-enter" style={{ width: `${((i + 1) / flow.length) * 100}%` }} />
          </div>
        </div>
        <div key={key} className="rise-in flex flex-col gap-4">
          <QuestionBubbleCard
            lang={lang}
            moduleTitle={m.title[lang]}
            prompt={q.promptOverride?.[lang] ?? tr(t, q.textKey)}
            help={q.helpKey ? tr(t, q.helpKey) : undefined}
            headingRef={headingRef}
            headingId={`q-${key}`}
          >
          {q.kind === "yesno" && (
            <div role="radiogroup" aria-labelledby={`q-${key}`} className="flex flex-wrap gap-2">
              {option("yes", t.common.yes, v === true, () => pick(true))}
              {option("no", t.common.no, v === false, () => pick(false))}
            </div>
          )}
          {q.kind === "choice" && (
            <div role="radiogroup" aria-labelledby={`q-${key}`} className="flex flex-wrap gap-2">
              {q.options.map((o) => option(o.value, tr(t, o.labelKey), v === o.value, () => pick(o.value)))}
            </div>
          )}
          {q.kind === "number" && (
            <div className="flex flex-col gap-3">
              <span className="flex items-center gap-3">
                <input
                  aria-labelledby={`q-${key}`}
                  inputMode="decimal"
                  autoComplete="off"
                  className="field min-h-14 w-40 px-4 text-h2 font-semibold"
                  value={unknown ? "" : (numText[key] ?? "")}
                  disabled={unknown}
                  onChange={(e) => onText(e.target.value)}
                />
                {q.unitKey && <span className="text-lg text-muted">{tr(t, q.unitKey)}</span>}
              </span>
              {q.allowUnknown && (
                <label className="flex min-h-11 items-center gap-3">
                  <input type="checkbox" className="h-5 w-5" checked={unknown} onChange={(e) => (e.target.checked ? answerQuestion(m.id, q, null) : onText(numText[key] ?? ""))} />
                  {c.unknown}
                </label>
              )}
            </div>
          )}
          </QuestionBubbleCard>
        </div>
        <div className="mt-2 flex items-center justify-between gap-3">
          <button className="btn-ghost" onClick={() => {
            if (i === 0 || !backQuestion()) go("choose");
            else window.scrollTo(0, 0);
          }}>← {t.common.back}</button>
          {isLast ? (
            <button className="btn-primary" disabled={!answered} onClick={() => finish(answers)}>{c.seeResults}</button>
          ) : (
            <button className="btn-primary" disabled={!answered} onClick={() => toStep(i + 1)}>{t.common.next} →</button>
          )}
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------- 4. dashboard
  const byId = new Map(modules.map((m) => [m.id, m]));
  const digits = (v: number) => (lang === "km" ? toKhmerDigits(v) : String(v));
  const urgentFacilityFilter = redFlagFacilityType === "referral_hospital" ? "hospital" : "health_centre";
  return (
    <div className="flex flex-col gap-5 pt-2">
      {banner}
      {redFlagTriggered && (
        <section role="alert" aria-labelledby="urgent-check-title" className="card flex flex-col gap-3 border-l-2 border-l-status-out p-5">
          <p className="eyebrow">{c.areas[redFlagTriggered.module.healthArea]}</p>
          <h1 ref={headingRef} tabIndex={-1} id="urgent-check-title" className="text-h1 font-semibold outline-none">{c.urgentCard}</h1>
          <p className="text-body font-medium">{redFlagTriggered.module.title[lang]}</p>
          <Link href={`/${lang}/map?type=${urgentFacilityFilter}`} className="btn-primary w-full sm:w-auto sm:self-start">
            <MapPin aria-hidden size={18} /> {c.findCare} <ArrowRight aria-hidden size={18} />
          </Link>
          <Disclaimer text={t.common.disclaimer} />
        </section>
      )}
      <div>
        {redFlagTriggered ? (
          <h2 className="text-h1 font-semibold">{c.dashboardTitle}</h2>
        ) : (
          <h1 ref={headingRef} tabIndex={-1} className="text-h1 font-semibold outline-none">{c.dashboardTitle}</h1>
        )}
        <p className="mt-1 text-body text-secondary">{c.dashboardIntro}</p>
      </div>
      <ul className="flex flex-col gap-3">
        {cards.map((card) => {
          const m = byId.get(card.moduleId)!;
          const urgency: Urgency = card.redFlag ? "red_flag" : card.result!.urgency;
          const look = lookFromUrgency(urgency);
          const r = card.result;
          const facilityType = redFlagTriggered?.module.id === card.moduleId ? redFlagFacilityType : r?.facilityType;
          const facilityFilter = facilityType === "referral_hospital" ? "hospital" : "health_centre";
          return (
            // Neutral card; status colour only on the chip. Urgent (red flag): pinned style with a left border (DESIGN.md §8.3).
            <li key={card.moduleId} className={`card p-5 ${card.redFlag ? "border-l-2 border-l-status-out" : ""}`}>
              <p className="eyebrow">{c.areas[m.healthArea]}</p>
              <h2 className="mt-1 text-h3 font-semibold">{m.title[lang]}</h2>
              {/* The tool's own band words; urgency words only where there is no band (urgent / not checked). */}
              <StatusChip className="mt-3" look={look} label={(r && r.band !== "unavailable" ? m.bands[r.band]?.[lang] : c.urgency[urgency]) ?? ""} />
              {card.redFlag && <p className="mt-3 text-body font-medium">{c.urgentCard}</p>}
              {r && r.band === "unavailable" && <p className="mt-3 text-body">{(m.bands[`unavailable:${String(r.details?.reason)}`] ?? m.bands.unavailable)?.[lang]}</p>}
              {r && r.score !== null && (
                <p className="mt-2 text-caption text-secondary">
                  {c.score}: <span className="tabular-nums">{digits(r.score)}{m.scoreUnit?.[lang] ?? ""}</span>
                  {m.id === "findrisc" && <> · {fmtClient(t.results.bmiLabel, { bmi: Number(r.details?.bmi) }, lang)}</>}
                </p>
              )}
              {r && r.factors.length > 0 && (
                <p className="mt-1 text-caption text-secondary">
                  <span className="font-medium">{c.topFactors}:</span>{" "}
                  {r.factors.slice(0, 3).map((f) => tr(t, `results.factors.${f.factor}`)).join(", ")}
                </p>
              )}
              {r && (
                <div className="mt-4 rounded-xl bg-surface-2 p-3">
                  <p className="text-caption text-secondary">{c.nextStep}</p>
                  <p className="text-body">{tr(t, r.nextStepKey)}</p>
                  {m.monitorIntervalMonths !== null && (
                    <p className="mt-1 text-caption text-secondary">
                      {fmtClient(t.results.checkRecheckReminder, { months: digits(m.monitorIntervalMonths) }, lang)}
                    </p>
                  )}
                </div>
              )}
              <Link
                href={`/${lang}/map?type=${facilityFilter}`}
                className="mt-3 inline-flex min-h-11 items-center gap-2 text-label font-medium text-gold hover:underline"
              >
                <MapPin aria-hidden size={16} /> {c.findCare} <ArrowRight aria-hidden size={16} />
              </Link>
            </li>
          );
        })}
      </ul>
      {cards.length > 0 && <SaveRecordButton lang={lang} t={t} record={healthCheckRecord(cards)} />}
      {!redFlagTriggered && <Disclaimer text={t.common.disclaimer} />}
      <button className="btn-ghost" onClick={() => {
        resetAll();
        window.scrollTo(0, 0);
        requestAnimationFrame(() => headingRef.current?.focus());
      }}><RotateCcw aria-hidden size={16} /> {c.startOver}</button>
    </div>
  );
}

/** Welcome before the health check: what it does, a gentle note, and a Start button (short CSS fade-in). */
function WelcomeScreen({ t, headingRef, onStart }: { t: Dictionary; headingRef: React.RefObject<HTMLHeadingElement | null>; onStart: () => void }) {
  const w = t.check.welcome;
  return (
    <div className="flex flex-col gap-5 pt-4">
      <div className="rise-in card p-5 sm:p-8">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-surface-2 text-secondary">
          <IconHealthCheck size={20} />
        </span>
        <p className="eyebrow mt-4">{w.eyebrow}</p>
        <h1 ref={headingRef} tabIndex={-1} className="mt-1 text-h1 font-semibold text-balance outline-none">
          {w.title}
        </h1>
        <p className="mt-3 text-body text-secondary">{w.body}</p>
        <ul className="mt-5 flex flex-col gap-3">
          {w.points.map((p) => (
            <li key={p} className="flex items-start gap-3">
              <CircleCheck aria-hidden size={20} className="mt-0.5 shrink-0 text-secondary" />
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="flex items-start gap-3 text-caption text-secondary">
        <Info aria-hidden size={16} className="mt-0.5 shrink-0" />
        <span>{w.note}</span>
      </p>
      <button className="btn-primary w-full sm:w-auto sm:self-start sm:px-10" onClick={onStart}>
        {w.start}
        <ArrowRight aria-hidden size={20} />
      </button>
    </div>
  );
}
