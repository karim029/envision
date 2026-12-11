import { AuthPanel } from "@/components/auth-panel";

/** The blue panel shared by /signup and /signup/check-email, so the text lives in one place. */
export function SignupPanel() {
  return (
    <AuthPanel
      eyebrow="Interview practice for HR teams"
      headline="Hire better by interviewing better."
    >
      <p className="text-secondary">
        Rehearse with an AI candidate built from a real CV, then get scored on
        depth, bias and follow-up questions.
      </p>
    </AuthPanel>
  );
}
