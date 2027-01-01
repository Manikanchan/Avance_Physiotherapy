const steps = [
  {
    id: "request",
    title: "Request your slot",
    body: "Book online in minutes. Share symptoms, visit type, and preferred time—we confirm before you arrive or we visit.",
  },
  {
    id: "assess",
    title: "Precise assessment",
    body: "Your clinician maps movement, pain patterns, and goals so the plan fits your body—not a generic template.",
  },
  {
    id: "sessions",
    title: "Guided sessions",
    body: "Hands-on therapy plus clear home exercises. Every visit builds on the last with measurable progress.",
  },
  {
    id: "strength",
    title: "Lasting strength",
    body: "Plans, history, and reviews stay in your care record so recovery continues between appointments.",
  },
];

export function CarePath() {
  return (
    <section className="section-pad">
      <div className="container-narrow">
        <p className="eyebrow">
          <span className="signal-dot" aria-hidden />
          Care path
        </p>
        <h2 className="display-title mt-3 max-w-3xl text-3xl sm:mt-4 sm:text-5xl">
          From first request to lasting strength
        </h2>
        <p className="mt-3 max-w-2xl text-[0.98rem] leading-relaxed text-muted sm:mt-4 sm:text-lg">
          A calm, structured journey—so you always know what happens next.
        </p>

        <ol className="scroll-cascade mt-8 space-y-3 md:hidden">
          {steps.map((step) => (
            <li key={step.id} className="mobile-surface mobile-step">
              <h3 className="pl-3 font-display text-[1.3rem] tracking-tight text-ink">
                {step.title}
              </h3>
              <p className="mt-1.5 pl-3 text-[0.92rem] leading-relaxed text-muted">
                {step.body}
              </p>
            </li>
          ))}
        </ol>

        <ol className="scroll-cascade mt-16 hidden gap-0 md:grid md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li
              key={step.id}
              className="group relative border-l border-lilac/40 px-6 py-2 first:border-l-0 first:pl-0 lg:px-7"
            >
              <h3 className="font-display text-2xl tracking-tight text-ink">
                {step.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {step.body}
              </p>
              {i < steps.length - 1 ? (
                <span
                  className="absolute -right-3 top-6 hidden h-px w-6 bg-gradient-to-r from-signal/60 to-transparent lg:block"
                  aria-hidden
                />
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
