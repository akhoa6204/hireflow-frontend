import { describe, expect, it } from "vitest";
import { scorecard, stageDays } from "../src/pages/applications/candidate-format";

const day = (n: number) => new Date(Date.UTC(2026, 11, n)).toISOString();

describe("candidate detail helpers", () => {
  it("counts days per stage from the history and ignores notes", () => {
    const days = stageDays(
      day(1),
      "EVALUATION",
      [
        { to: "INTERVIEW", createdAt: day(3) },
        { to: "INTERVIEW", createdAt: day(4) },
        { to: "EVALUATION", createdAt: day(7) },
      ],
      Date.parse(day(10)),
    );
    expect(days).toEqual({ SCREENING: 2, INTERVIEW: 4, EVALUATION: 3 });
  });

  it("averages feedback per criterion and counts recommendations", () => {
    const card = scorecard([
      {
        attendees: [
          { feedback: { technical: 5, communication: 4, problemSolving: 4, recommendation: "STRONG_HIRE" } },
          { feedback: { technical: 4, communication: 4, problemSolving: 3, recommendation: "HIRE" } },
          { feedback: null },
        ],
      },
    ]);
    expect(card.count).toBe(2);
    expect(card.criteria.map(([, value]) => value)).toEqual([4.5, 4, 3.5]);
    expect(card.overall).toBe(4);
    expect(card.recommendations).toEqual({ STRONG_HIRE: 1, HIRE: 1 });
    expect(scorecard([]).overall).toBeNull();
  });
});
