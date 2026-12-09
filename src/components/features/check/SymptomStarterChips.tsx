import type { Locale } from "@/i18n";
import { SYMPTOM_STARTERS } from "@/domain/modules/symptomStarters";

export function SymptomStarterChips({
  lang,
  title,
  intro,
  selected,
  onToggle,
}: {
  lang: Locale;
  title: string;
  intro: string;
  selected: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <section aria-labelledby="symptom-starters-title" className="card flex flex-col gap-3 p-4 sm:p-5">
      <div>
        <h2 id="symptom-starters-title" className="text-h3 font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted">{intro}</p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {SYMPTOM_STARTERS.map((starter) => {
          const isSelected = selected.includes(starter.id);
          return (
            <button
              key={starter.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onToggle(starter.id)}
              className={`flex min-h-14 flex-col items-start justify-center rounded-xl border p-3 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                isSelected ? "border-gold bg-gold-subtle" : "border-border bg-surface-1 hover:border-border-strong"
              }`}
            >
              <span className="font-semibold leading-relaxed">{starter.label[lang]}</span>
              {starter.description && <span className="mt-1 text-sm text-muted">{starter.description[lang]}</span>}
            </button>
          );
        })}
      </div>
    </section>
  );
}
