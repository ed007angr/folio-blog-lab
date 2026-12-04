import { formatDate } from "../../src/utils/formatDate.js";

describe("formatDate", () => {
  const baseNow = new Date("2026-12-03T12:00:00.000Z");

  it("returns empty string for empty or invalid inputs", () => {
    expect(formatDate(null, baseNow)).toBe("");
    expect(formatDate(undefined, baseNow)).toBe("");
    expect(formatDate("", baseNow)).toBe("");
    expect(formatDate("not-a-valid-date", baseNow)).toBe("");
    expect(formatDate("2026-12-03T11:59:00.000Z", "invalid-now")).toBe("");
  });

  it('returns "just now" for differences under 60 seconds and future dates', () => {
    const thirtySecondsAgo = new Date(baseNow.getTime() - 30_000);
    const futureDate = new Date(baseNow.getTime() + 60_000);

    expect(formatDate(thirtySecondsAgo, baseNow)).toBe("just now");
    expect(formatDate(futureDate, baseNow)).toBe("just now");
  });

  it("formats singular and plural minutes", () => {
    const oneMinuteAgo = new Date(baseNow.getTime() - 60_000);
    const fiveMinutesAgo = new Date(baseNow.getTime() - 5 * 60_000);

    expect(formatDate(oneMinuteAgo, baseNow)).toBe("1 minute ago");
    expect(formatDate(fiveMinutesAgo, baseNow)).toBe("5 minutes ago");
  });

  it("formats singular and plural hours including 2 hours ago", () => {
    const oneHourAgo = new Date(baseNow.getTime() - 60 * 60_000);
    const twoHoursAgo = new Date(baseNow.getTime() - 2 * 60 * 60_000);

    expect(formatDate(oneHourAgo, baseNow)).toBe("1 hour ago");
    expect(formatDate(twoHoursAgo, baseNow)).toBe("2 hours ago");
  });

  it("formats singular and plural days", () => {
    const oneDayAgo = new Date(baseNow.getTime() - 24 * 60 * 60_000);
    const threeDaysAgo = new Date(baseNow.getTime() - 3 * 24 * 60 * 60_000);

    expect(formatDate(oneDayAgo, baseNow)).toBe("1 day ago");
    expect(formatDate(threeDaysAgo, baseNow)).toBe("3 days ago");
  });

  it("formats dates 30 days or older as UTC short date", () => {
    expect(formatDate("2026-10-15T10:00:00.000Z", baseNow)).toBe("Oct 15, 2026");
  });
});
