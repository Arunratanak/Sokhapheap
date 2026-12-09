export function Separator({ className = "" }: { className?: string }) {
  return <hr data-slot="separator" className={`border-0 border-t border-[#E2DDD2] ${className}`} />;
}
