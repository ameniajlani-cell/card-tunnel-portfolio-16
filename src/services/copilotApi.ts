import type { CopilotResponse, VisitorProfile } from "@/types/copilot";
import { previewCopilotStub } from "./copilotPreviewStub";

/**
 * The single integration boundary between the museum UI and the Copilot.
 * Every screen calls this function and nothing else.
 *
 * ┌──────────────────────────────────────────────────────────────────────┐
 * │ TEMPORARY UI-PREVIEW STUB                                             │
 * │ To connect the real backend, replace the body with:                   │
 * │                                                                       │
 * │   const res = await fetch("/api/copilot", {                           │
 * │     method: "POST",                                                   │
 * │     headers: { "Content-Type": "application/json" },                  │
 * │     body: JSON.stringify(profile),                                    │
 * │   });                                                                 │
 * │   if (!res.ok) throw new Error(`Copilot error ${res.status}`);        │
 * │   return (await res.json()) as CopilotResponse;                       │
 * │                                                                       │
 * │ then delete ./copilotPreviewStub.ts and its import above.             │
 * └──────────────────────────────────────────────────────────────────────┘
 */
export async function requestCopilotPlan(profile: VisitorProfile): Promise<CopilotResponse> {
  return previewCopilotStub(profile);
}
