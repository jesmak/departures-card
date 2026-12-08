import { describe, expect, it } from "vitest";

import { compactRows, rowsPx, soonest } from "../src/layouts";

describe("compactRows", () => {
    it("fits the header and a row a stop in whole rows of a sections view", () => {
        expect(compactRows(1, true)).toBe(2);
        expect(compactRows(2, true)).toBe(3);
        expect(compactRows(3, true)).toBe(4);
        expect(compactRows(1, false)).toBe(2);
        // A card with no stops keeps the room of one, for its message.
        expect(compactRows(0, true)).toBe(2);
    });

    it("leaves every stop at least a 48 px row in the rows it takes", () => {
        for (const titled of [true, false]) {
            for (let stops = 1; stops <= 6; stops++) {
                const inner = rowsPx(compactRows(stops, titled)) - 2 - 32 - (titled ? 36 : 0) - (stops - 1);
                expect(inner / stops).toBeGreaterThanOrEqual(48);
            }
        }
    });
});

describe("soonest", () => {
    it("picks the stop whose next departure leaves first, skipping a stop with none", () => {
        expect(soonest([{ estimated: "2026-10-04T14:30:00Z" }, undefined, { estimated: "2026-10-04T14:01:00Z" }])).toBe(2);
        expect(soonest([undefined, undefined])).toBe(-1);
    });
});
