// Pure-CSS aurora backdrop: colored rays fanning up from the bottom edge of the
// hero, plus two soft blobs. No JS; the gentle sway is disabled under
// prefers-reduced-motion by the global reduced-motion rule.
export function AuroraRays() {
  return (
    <div aria-hidden="true" className="world-fallback-only pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-x-0 bottom-0 h-[90%]"
        style={{
          WebkitMaskImage: "radial-gradient(ellipse 60% 100% at 50% 100%, #000 0%, transparent 75%)",
          maskImage: "radial-gradient(ellipse 60% 100% at 50% 100%, #000 0%, transparent 75%)",
        }}
      >
        <div
          className="aurora-fan absolute inset-0 opacity-60"
          style={{
            background: "linear-gradient(90deg, #3b5bdb 0%, #a78bfa 50%, #ff9d5c 100%)",
            WebkitMaskImage:
              "repeating-conic-gradient(from -80deg at 50% 100%, #000 0deg 1.6deg, transparent 1.6deg 5.5deg)",
            maskImage:
              "repeating-conic-gradient(from -80deg at 50% 100%, #000 0deg 1.6deg, transparent 1.6deg 5.5deg)",
          }}
        />
      </div>
      <div className="absolute left-[8%] bottom-[10%] h-72 w-72 rounded-full bg-violet/20 blur-[110px]" />
      <div className="absolute right-[8%] bottom-[10%] h-72 w-72 rounded-full bg-gold/15 blur-[110px]" />
    </div>
  );
}
