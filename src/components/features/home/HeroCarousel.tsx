"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { HeroVisual, type HeroVisualData } from "./HeroVisual";

export interface HeroSlide {
  eyebrow: string;
  title: string;
  desc: string;
  cta: string;
  href: string;
  visual: HeroVisualData;
}

export interface CarouselLabels {
  label: string;
}

export function HeroCarousel({ slides, labels }: { slides: HeroSlide[]; labels: CarouselLabels }) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const setActiveSlide = useCallback((index: number) => setActive(index), []);
  const activeSlide = slides[active] ?? slides[0];

  return (
    <section aria-label={labels.label} className="relative">
      <div className="mx-auto grid w-full max-w-6xl items-start gap-10 px-5 pt-10 pb-6 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:pt-16">
        <div>
          {slides.map((slide, index) => (
            <HeroSlideSection
              key={slide.title}
              slide={slide}
              index={index}
              active={index === active}
              reduce={reduce === true}
              onActive={setActiveSlide}
            />
          ))}
        </div>

        <div className="hidden lg:block">
          <div className="sticky top-24 self-start">
            <AnimatePresence mode="wait" initial={false}>
              {activeSlide && (
                <motion.div
                  key={active}
                  initial={reduce ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduce ? { opacity: 1 } : { opacity: 0, y: -8, scale: 0.985 }}
                  transition={{ duration: reduce ? 0 : 0.35, ease: "easeOut" }}
                >
                  <HeroVisual data={activeSlide.visual} active />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroSlideSection({
  slide,
  index,
  active,
  reduce,
  onActive,
}: {
  slide: HeroSlide;
  index: number;
  active: boolean;
  reduce: boolean;
  onActive: (index: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-40% 0px -40% 0px" });
  const Heading = index === 0 ? "h1" : "h2";

  useEffect(() => {
    if (inView) onActive(index);
  }, [inView, index, onActive]);

  return (
    <div ref={ref} className="flex min-h-[60vh] scroll-mt-24 items-center py-12">
      <motion.article
        animate={{ opacity: active ? 1 : 0.4 }}
        transition={{ duration: reduce ? 0 : 0.35, ease: "easeOut" }}
        className="w-full"
      >
        <p className="eyebrow">{slide.eyebrow}</p>
        <Heading className="mt-3 text-display font-semibold text-balance">{slide.title}</Heading>
        <p className="mt-4 max-w-xl text-body text-secondary">{slide.desc}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={slide.href} className="btn-primary w-full sm:w-auto">
            {slide.cta}
            <ArrowRight aria-hidden size={20} />
          </Link>
        </div>

        <div className="mt-8 lg:hidden">
          <HeroVisual data={slide.visual} active />
        </div>
      </motion.article>
    </div>
  );
}
