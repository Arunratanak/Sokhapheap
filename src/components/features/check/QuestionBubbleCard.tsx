import { MessageCircle } from "lucide-react";
import type { Locale } from "@/i18n";

export function QuestionBubbleCard({
  lang,
  moduleTitle,
  prompt,
  help,
  headingRef,
  headingId,
  children,
}: {
  lang: Locale;
  moduleTitle: string;
  prompt: string;
  help?: string;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  headingId: string;
  children: React.ReactNode;
}) {
  return (
    <section lang={lang} aria-labelledby={headingId} className="card flex flex-col gap-4 p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <MessageCircle aria-hidden size={18} className="shrink-0 text-gold" />
        <p className="eyebrow">{moduleTitle}</p>
      </div>
      <h1 ref={headingRef} tabIndex={-1} id={headingId} className="text-2xl font-semibold leading-relaxed outline-none">
        {prompt}
      </h1>
      {help && <p className="text-body text-secondary">{help}</p>}
      {children}
    </section>
  );
}
