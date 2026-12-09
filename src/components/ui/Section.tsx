"use client";

import { useRef } from "react";
import * as m from "motion/react-m";
import { useReducedMotion, useScroll, useTransform } from "motion/react";
import { Reveal, RevealItem } from "./Reveal";

/** A home-page section: consistent width, vertical rhythm (4 px grid) and an optional heading block. */
export function Section({
  id,
  eyebrow,
  title,
  intro,
  children,
  className = "",
  tone = "plain",
}: {
  id?: string;
  eyebrow?: string;
  title?: string;
  intro?: string;
  children: React.ReactNode;
  className?: string;
  tone?: "plain" | "tinted" | "paper";
}) {
  const content = (
    <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
      {(eyebrow || title) && (
        <Reveal className="mb-10 max-w-2xl sm:mb-12">
          {eyebrow && <RevealItem><p className="eyebrow">{eyebrow}</p></RevealItem>}
          {title && (
            <RevealItem>
              <h2 id={id ? `${id}-title` : undefined} className="mt-2 text-h1 font-semibold text-balance">
                {title}
              </h2>
            </RevealItem>
          )}
          {intro && <RevealItem><p className="mt-3 text-body text-secondary">{intro}</p></RevealItem>}
        </Reveal>
      )}
      {children}
    </div>
  );
  const classNameForTone = {
    plain: "",
    tinted: "border-y border-border bg-surface-1",
    paper: "section-paper",
  }[tone];

  if (tone === "paper") {
    return (
      <ScrollPaperSection id={id} title={title} className={className}>
        {content}
      </ScrollPaperSection>
    );
  }

  return (
    <section
      id={id}
      aria-labelledby={title && id ? `${id}-title` : undefined}
      className={`${classNameForTone} py-16 sm:py-24 ${className}`}
    >
      {content}
    </section>
  );
}

function ScrollPaperSection({
  id,
  title,
  className,
  children,
}: {
  id?: string;
  title?: string;
  className: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const paperOpacity = useTransform(
    scrollYProgress,
    [0, 0.03, 0.08, 0.92, 0.97, 1],
    [0, 0.9, 1, 1, 0.9, 0],
  );

  return (
    <m.section
      ref={ref}
      id={id}
      aria-labelledby={title && id ? `${id}-title` : undefined}
      className={`section-paper relative isolate py-16 sm:py-24 ${className}`}
    >
      <m.div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 bg-white"
        style={{ opacity: reduceMotion ? 1 : paperOpacity }}
      />
      <div className="relative z-10">{children}</div>
    </m.section>
  );
}
