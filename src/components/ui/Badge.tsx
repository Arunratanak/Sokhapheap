type BadgeVariant = "neutral" | "normal" | "caution";

const variants: Record<BadgeVariant, string> = {
  neutral: "border-[#E2DDD2] bg-[#F7F5F0] text-[#57534E]",
  normal: "border-emerald-200 bg-emerald-50 text-emerald-800",
  caution: "border-amber-300 bg-amber-50 text-amber-900",
};

export function Badge({
  children,
  variant = "neutral",
  className = "",
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      data-slot="badge"
      className={`inline-flex min-h-6 items-center gap-1 rounded-md border px-2 py-0.5 text-micro font-semibold leading-4 ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
