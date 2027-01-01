const conditions = [
  {
    title: "Back & neck pain",
    body: "Mechanical pain, desk strain, and post-flare recovery with movement that sticks.",
  },
  {
    title: "Sports & joints",
    body: "Shoulder, knee, ankle, and return-to-sport protocols for active adults.",
  },
  {
    title: "Post-surgery rehab",
    body: "Structured progression after ortho procedures—safe load, clear milestones.",
  },
  {
    title: "Mobility & balance",
    body: "Geriatric and neuro-informed care for confidence walking, stairs, and daily life.",
  },
  {
    title: "Home-bound care",
    body: "When travel is hard, therapy comes to you with the same clinical standard.",
  },
  {
    title: "Desk & posture strain",
    body: "Work-from-home fatigue, stiffness, and habits that keep pain cycling.",
  },
];

export function ConditionsWeHelp() {
  return (
    <section className="relative overflow-hidden border-y border-lilac/30 bg-surface/70">
      <div
        className="pointer-events-none absolute -left-20 top-0 h-64 w-64 rounded-full bg-rebecca/5 blur-3xl"
        aria-hidden
      />
      <div className="relative section-pad">
        <div className="container-narrow">
          <p className="eyebrow">
            <span className="signal-dot" aria-hidden />
            Who we help
          </p>
          <h2 className="display-title mt-3 max-w-2xl text-3xl sm:mt-4 sm:text-4xl">
            Conditions we treat every week
          </h2>
          <p className="mt-3 max-w-xl text-[0.98rem] text-muted sm:text-base">
            Evidence-led physiotherapy for the problems Bengaluru patients
            bring most often.
          </p>

          <div className="mobile-section-rule mt-7 md:hidden" aria-hidden />

          {/* Mobile carousel-like vertical stack with soft surfaces */}
          <ul className="scroll-cascade mt-7 grid gap-3 md:hidden">
            {conditions.map((item) => (
              <li key={item.title} className="mobile-surface px-4 py-4">
                <h3 className="font-display text-[1.2rem] tracking-tight text-ink">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[0.9rem] leading-relaxed text-muted">
                  {item.body}
                </p>
              </li>
            ))}
          </ul>

          <ul className="scroll-cascade mt-12 hidden gap-x-10 gap-y-0 sm:grid-cols-2 md:grid lg:grid-cols-3">
            {conditions.map((item) => (
              <li
                key={item.title}
                className="border-t border-lilac/35 py-7 transition duration-300 hover:border-signal/40"
              >
                <h3 className="font-display text-xl tracking-tight text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {item.body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
