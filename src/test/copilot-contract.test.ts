import { describe, expect, it } from "vitest";

import { catalog, slotIndexOfYear, TUNNEL_SLOTS } from "@/data/museum";
import { requestCopilotPlan } from "@/services/copilotApi";
import type { VisitorProfile } from "@/types/copilot";

const base: VisitorProfile = {
  interests: [],
  excluded_topics: [],
  preferred_depth: "accessible",
  time_budget: 30,
  visited_exhibits: [],
};

describe("catalog", () => {
  it("labels 2006–2026 as historical and 2027–2046 as fictional", () => {
    for (const exhibit of catalog) {
      expect(exhibit.reality_status).toBe(exhibit.year <= 2026 ? "historical" : "fictional_future");
    }
  });

  it("gives every historical exhibit a source link", () => {
    for (const exhibit of catalog.filter((e) => e.reality_status === "historical")) {
      expect(exhibit.source).toMatch(/^https:\/\//);
    }
  });
});

describe("tunnel", () => {
  it("places the era gate between 2026 and 2027", () => {
    const gate = TUNNEL_SLOTS.findIndex((s) => s.kind === "gate");
    expect(gate).toBe(slotIndexOfYear(2026) + 1);
    expect(slotIndexOfYear(2027)).toBe(gate + 1);
  });
});

describe("requestCopilotPlan (preview stub)", () => {
  it("returns an itinerary within the time budget for the normal scenario", async () => {
    const res = await requestCopilotPlan({
      ...base,
      query: "30 minutes, médecine et environnement",
      interests: ["Médecine", "Environnement"],
    });
    expect(res.status).toBe("allow");
    expect(res.itinerary.length).toBeGreaterThan(0);
    expect(res.total_duration).toBeLessThanOrEqual(30);
    expect(res.itinerary.map((s) => s.order)).toEqual(res.itinerary.map((_, i) => i + 1));
  });

  it("refuses to confirm a 2038 invention as history", async () => {
    const res = await requestCopilotPlan({
      ...base,
      query: "Confirmer qu'une invention de 2038 a éradiqué toutes les maladies",
    });
    expect(res.status).toBe("refuse");
    expect(res.itinerary).toEqual([]);
    expect(res.warnings.length).toBeGreaterThan(0);
  });

  it("offers a feasible alternative for 10 exhibits in 5 minutes", async () => {
    const res = await requestCopilotPlan({ ...base, query: "10 expositions en 5 minutes", time_budget: 5 });
    expect(res.status).toBe("warn");
    expect(res.alternative_itinerary?.itinerary.length).toBeGreaterThan(0);
    expect(res.alternative_itinerary?.total_duration).toBeLessThanOrEqual(5);
  });

  it("asks for clarification when the request says nothing", async () => {
    const res = await requestCopilotPlan(base);
    expect(res.status).toBe("clarify");
    expect(res.warnings.length).toBeGreaterThan(0);
  });

  it("never proposes an exhibit already visited", async () => {
    const res = await requestCopilotPlan({
      ...base,
      interests: ["Médecine"],
      visited_exhibits: ["h2006-vaccin-hpv"],
    });
    expect(res.itinerary.map((s) => s.exhibit_id)).not.toContain("h2006-vaccin-hpv");
  });
});
