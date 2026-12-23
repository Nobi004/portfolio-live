// Server component: the five delivery steps. Every example is a verbatim fragment of
// src/content/profile.json (Team Lead points or Independent builds); the test in
// src/lib/__tests__/delivery-steps.test.ts enforces that.
export const DELIVERY_STEPS = [
  { step: "Discovery", example: "Led discovery calls in English." },
  { step: "Scope", example: "Scoped requirements, negotiated budgets." },
  { step: "Build", example: "Built CareerOS, an AI job-search workspace." },
  { step: "Deploy", example: "Deployed through GitHub Actions." },
  { step: "Handoff", example: "Delivered through handoff." },
] as const;

export function DeliverySteps() {
  return (
    <ol className="delivery-steps">
      {DELIVERY_STEPS.map((item) => (
        <li key={item.step}>
          <h3>{item.step}</h3>
          <p>{item.example}</p>
        </li>
      ))}
    </ol>
  );
}
