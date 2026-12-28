import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import "../src/departures-card";
import type { DeparturesCard } from "../src/departures-card";
import { compactSections, configFromForm, formData } from "../src/editor";
import type { HomeAssistant } from "../src/hass";
import { browserLanguage, translate } from "../src/localize/localize";
import { popovers } from "./popover";
import type { Departure, DeparturesCardConfig } from "../src/types";

const NOW = Date.parse("2026-10-04T13:52:00Z");

// Made-up departures from two stops, shaped like the ones digitransit_live and digitraffic_live write.
function departure(id: string, minutes: number, extra: Partial<Departure> = {}): Departure {
    const time = new Date(NOW + minutes * 60_000).toISOString();
    return { id, line: "55", mode: "bus", headsign: "Koskela", scheduled: time, estimated: time, ...extra };
}

function hass(departures: Record<string, Departure[] | "unavailable">): HomeAssistant {
    return {
        locale: { language: "fi", time_zone: "server" },
        config: { time_zone: "Europe/Helsinki" },
        states: Object.fromEntries(
            Object.entries(departures).map(([id, list]) => [
                id,
                {
                    entity_id: id,
                    state: list === "unavailable" ? "unavailable" : "2026-10-04T13:52:00+00:00",
                    last_changed: "2026-10-04",
                    attributes:
                        list === "unavailable"
                            ? {}
                            : {
                                  departures_version: 1,
                                  stop_name: "Kauppatori",
                                  attribution: "Digitransit, CC BY 4.0",
                                  notices: id === "sensor.works" ? ["Ratatyöt. Junat korvataan busseilla.", 5] : undefined,
                                  departures: list,
                              },
                },
            ]),
        ),
    };
}

async function card(state: HomeAssistant, config: Partial<DeparturesCardConfig>, layout?: string): Promise<DeparturesCard> {
    const element = document.createElement("departures-card");
    element.layout = layout;
    element.setConfig({ type: "custom:departures-card", entities: ["sensor.kauppatori"], ...config } as DeparturesCardConfig);
    element.hass = state;
    document.body.append(element);
    await element.updateComplete;
    return element;
}

function text(element: Element | null | undefined): string {
    return (element?.textContent ?? "").replace(/\s+/g, " ").trim();
}

describe("departures-card", () => {
    beforeEach(() => {
        vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    });

    afterEach(() => {
        vi.useRealTimers();
        document.body.innerHTML = "";
    });

    it("shows the next departure large with its countdown, and the rest as rows", async () => {
        const element = await card(
            hass({
                "sensor.kauppatori": [
                    departure("a", 11, { realtime: true, delay: 120, platform: "3", scheduled: new Date(NOW + 9 * 60_000).toISOString() }),
                    departure("b", 26, { line: "16", headsign: "Kalasatama (M)" }),
                ],
            }),
            {},
        );
        const root = element.shadowRoot!;
        expect(text(root.querySelector(".look-title"))).toBe("Kauppatori");
        expect(text(root.querySelector(".next .countdown"))).toBe("11 min");
        expect(text(root.querySelector(".next .meta"))).toBe("+2 min·3");
        expect(text(root.querySelector(".row"))).toBe("17.18 16 Kalasatama (M)");
        // The data's source is in a departure's popup, not on the card.
        expect(root.querySelector("ha-card .attribution")).toBeNull();
    });

    // The stop's name as the title is text only, while a stop's heading under a title opens its sensor.
    it.each<[string, Partial<DeparturesCardConfig>, string | undefined, string | undefined, string[]]>([
        ["one stop left untitled has its name as the title, and its subtitle beside it", {}, "Kauppatori", "keskustaan", []],
        ["one stop with a title of its own has its heading under it", { title: "Lähdöt" }, "Lähdöt", undefined, ["Kauppatori keskustaan"]],
        [
            "a space for a title has none, and the stop's heading",
            { title: " ", icon_mode: "custom" },
            undefined,
            undefined,
            ["Kauppatori keskustaan"],
        ],
        [
            "two stops left untitled are Stops, each with its heading",
            { entities: [{ entity: "sensor.kauppatori", subtitle: "keskustaan" }, "sensor.works"] },
            "Pysäkit",
            undefined,
            ["Kauppatori keskustaan", "Kauppatori"],
        ],
        [
            "two stops in one list left untitled have their names as the title",
            { entities: ["sensor.kauppatori", "sensor.works"], combine: true },
            "Kauppatori",
            undefined,
            [],
        ],
    ])("titles the card: %s", async (_, config, title, subtitle, headings) => {
        const state = hass({ "sensor.kauppatori": [departure("a", 5)], "sensor.works": [departure("b", 6)] });
        const root = (await card(state, { entities: [{ entity: "sensor.kauppatori", subtitle: "keskustaan" }], ...config })).shadowRoot!;
        expect(root.querySelector(".look-title")?.textContent?.trim()).toBe(title);
        expect(root.querySelector(".head-sub")?.textContent?.trim()).toBe(subtitle);
        expect([...root.querySelectorAll(".heading")].map(text)).toEqual(headings);
        expect(root.querySelector(".look-header button"), "nothing in the title row to click").toBeNull();
    });

    it("puts the icon before the title, with the stop's name as the title too, and alone without a title", async () => {
        const state = hass({ "sensor.kauppatori": [departure("a", 5)], "sensor.works": [departure("b", 6)] });
        const icon = (config: Partial<DeparturesCardConfig>) =>
            card(state, config).then((element) =>
                element.shadowRoot!.querySelector(".look-header > .look-disc > ha-icon")?.getAttribute("icon"),
            );
        expect(await icon({ icon: "mdi:bus" }), "the stop's name as the title").toBe("mdi:bus");
        expect(await icon({ icon: "mdi:bus", title: "Lähdöt" })).toBe("mdi:bus");
        expect(await icon({ icon: "mdi:bus", entities: ["sensor.kauppatori", "sensor.works"] })).toBe("mdi:bus");
        expect(await icon({ icon: "mdi:bus", title: " " }), "alone without a title").toBe("mdi:bus");
        expect(await icon({ icon: "mdi:bus", title: "" })).toBe("mdi:bus");
    });

    it("has the soonest departure's mode as its icon, unless the user has chosen one or none", async () => {
        const state = hass({
            "sensor.kauppatori": [departure("a", 5, { mode: "tram", cancelled: true }), departure("b", 9, { mode: "tram" })],
            "sensor.works": [departure("c", 7, { mode: "train" })],
            "sensor.quiet": [],
        });
        const disc = (root: ShadowRoot) => root.querySelector(".look-disc > ha-icon")?.getAttribute("icon");
        for (const layout of ["full", "compact", "line"] as const) {
            const icon = async (config: Partial<DeparturesCardConfig>) => disc((await card(state, { layout, ...config })).shadowRoot!);
            expect(await icon({}), layout).toBe("mdi:tram");
            expect(await icon({ entities: ["sensor.kauppatori", "sensor.works"] }), layout).toBe("mdi:train");
            expect(await icon({ entities: ["sensor.quiet"] }), layout).toBe("mdi:transit-connection-variant");
            expect(await icon({ icon_mode: "auto", icon: "mdi:bus" }), layout).toBe("mdi:tram");
            expect(await icon({ icon_mode: "custom", icon: "mdi:bus" }), layout).toBe("mdi:bus");
            expect(await icon({ icon_mode: "custom" }), layout).toBeUndefined();
        }
        expect((await card(state, { title: " " })).shadowRoot!.querySelector(".look-header > .look-disc"), "alone").not.toBeNull();
        expect((await card(state, { title: " ", icon_mode: "custom" })).shadowRoot!.querySelector(".look-header")).toBeNull();
        // Compact's rows are fixed by the config, its header with the icon alone included.
        const rows = async (config: Partial<DeparturesCardConfig>) =>
            (
                await card(state, { layout: "compact", title: " ", entities: ["sensor.kauppatori", "sensor.works"], ...config })
            ).getGridOptions().rows;
        expect([await rows({}), await rows({ icon_mode: "custom" })]).toEqual([3, 3]);
    });

    it("puts two stops or more in panels, and one stop or one list in none", async () => {
        const state = hass({ "sensor.kauppatori": [departure("a", 5)], "sensor.works": [departure("b", 6)] });
        const panels = (config: Partial<DeparturesCardConfig>) =>
            card(state, config).then((element) => element.shadowRoot!.querySelectorAll("section.panel").length);
        expect(await panels({})).toBe(0);
        expect(await panels({ entities: ["sensor.kauppatori", "sensor.works"] })).toBe(2);
        expect(await panels({ entities: ["sensor.kauppatori", "sensor.works"], combine: true })).toBe(0);
        // One sensor given twice has nothing to merge, and stays two panels.
        expect(await panels({ entities: ["sensor.kauppatori", "sensor.kauppatori"], combine: true })).toBe(2);
    });

    it("names a stop in its heading without opening anything, in a panel and under the card's own title", async () => {
        const state = hass({ "sensor.kauppatori": [departure("a", 5)], "sensor.works": [departure("b", 6)] });
        const panels = (await card(state, { entities: ["sensor.kauppatori", "sensor.works"] })).shadowRoot!;
        const titled = (await card(state, { title: "Lähdöt" })).shadowRoot!;
        expect([...panels.querySelectorAll(".heading"), ...titled.querySelectorAll(".heading")].map((heading) => heading.tagName)).toEqual([
            "DIV",
            "DIV",
            "DIV",
        ]);
    });

    describe("lines up a stop's destinations", () => {
        // happy-dom lays nothing out, so each badge is given the width its line would have, held at least as wide as the
        // minimum the card sets, as min-width does in a browser. As in a browser, nothing has a size until ha-card has
        // drawn the slot the content sits in, which happens after the card's own update. The layout width is fractional
        // (the computed width), offsetWidth rounds it, and the drawn width (getBoundingClientRect) is scaled, as in a
        // dialog opening. A badge that isn't drawn has the computed width auto.
        const WIDTHS: Record<string, number> = { AY9411: 83, AY907: 50.22, SK9709: 58.08, "16": 30, "55": 30, "550": 38 };
        let widths: Record<string, number>;
        let drawn: boolean;
        let scale: number;
        let measured: number;

        // happy-dom's ResizeObserver never fires, so this one is fired by hand, as a resize would.
        const observers: FakeResizeObserver[] = [];
        class FakeResizeObserver {
            public targets = new Set<Element>();
            public constructor(private readonly callback: (entries: Array<{ target: Element }>) => void) {
                observers.push(this);
            }
            public observe(target: Element): void {
                this.targets.add(target);
            }
            public unobserve(target: Element): void {
                this.targets.delete(target);
            }
            public disconnect(): void {
                this.targets.clear();
            }
            public fire(): void {
                if (this.targets.size) {
                    this.callback([...this.targets].map((target) => ({ target })));
                }
            }
        }
        const resize = () => observers.forEach((observer) => observer.fire());
        const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

        beforeEach(() => {
            widths = { ...WIDTHS };
            drawn = false;
            scale = 1;
            measured = 0;
            observers.length = 0;
            vi.stubGlobal("ResizeObserver", FakeResizeObserver);
            const layoutWidth = (badge: HTMLElement) => {
                // A time is 39.2 px, 49.4 with its day in front, and at least the list's width it is given.
                if (badge.classList.contains("time")) {
                    const minimum = parseFloat(badge.closest<HTMLElement>(".rows")?.style.getPropertyValue("--time-width") ?? "") || 0;
                    return drawn ? Math.max(badge.querySelector(".day") ? 49.4 : 39.2, minimum) : 0;
                }
                if (!badge.classList.contains("badge")) {
                    return 0;
                }
                measured++;
                const minimum = parseFloat(badge.closest<HTMLElement>(".rows")?.style.getPropertyValue("--badge-width") ?? "") || 0;
                return drawn ? Math.max(widths[badge.textContent!.trim()] ?? 0, minimum) : 0;
            };
            vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (this: HTMLElement) {
                return Math.round(layoutWidth(this));
            });
            const computedStyle = window.getComputedStyle.bind(window);
            vi.spyOn(window, "getComputedStyle").mockImplementation((element, pseudo) => {
                if (!(element instanceof HTMLElement) || !(element.classList.contains("badge") || element.classList.contains("time"))) {
                    return computedStyle(element, pseudo);
                }
                const width = layoutWidth(element);
                return { width: width ? `${width}px` : "auto" } as CSSStyleDeclaration;
            });
            vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
                return { width: layoutWidth(this) * scale } as DOMRect;
            });
        });
        afterEach(() => {
            vi.restoreAllMocks();
            vi.unstubAllGlobals();
        });

        const haCardDraws = async () => {
            drawn = true;
            await nextFrame();
        };
        const badgeWidths = (root: ShadowRoot) =>
            [...root.querySelectorAll<HTMLElement>(".rows")].map((rows) => rows.style.getPropertyValue("--badge-width"));
        const flights = () => hass({ "sensor.kauppatori": [departure("a", 5, { line: "AY9411" }), departure("b", 6, { line: "SK9709" })] });

        it.each([
            [
                "the widest row badge, rounded up so they are all exactly as wide",
                { "sensor.kauppatori": ["AY9411", "AY907", "SK9709"] },
                1,
                ["59px"],
            ],
            ["each stop by its own rows", { "sensor.kauppatori": ["55", "16", "55"], "sensor.b": ["55", "550"] }, 1, ["30px", "38px"]],
            ["only the stops that have rows", { "sensor.kauppatori": [], "sensor.b": ["55", "550"] }, 1, ["38px"]],
            [
                "not a stop's next departure, even when it is the only one",
                { "sensor.kauppatori": ["AY9411"], "sensor.b": ["55", "550"] },
                1,
                ["38px"],
            ],
            [
                "its layout width when it is drawn scaled, as in a dialog opening",
                { "sensor.kauppatori": ["AY9411", "SK9709"] },
                0.8,
                ["59px"],
            ],
            ["nothing when the card measures nothing", { "sensor.kauppatori": ["X1", "X2"] }, 1, [""]],
        ])("%s", async (_, stops, drawnScale, expected) => {
            scale = drawnScale;
            const state = hass(
                Object.fromEntries(
                    Object.entries(stops).map(([id, lines]) => [
                        id,
                        lines.map((line, index) => departure(`${id}${index}`, 5 + index, { line })),
                    ]),
                ),
            );
            const root = (await card(state, { entities: Object.keys(stops) })).shadowRoot!;
            await haCardDraws();
            expect(badgeWidths(root)).toEqual(expected);
        });

        it("gives a stop's times the widest one's width, its day included, and no more without days", async () => {
            const state = hass({
                "sensor.kauppatori": [departure("a", 5), departure("b", 9), departure("c", 37.5 * 60)],
                "sensor.b": [departure("d", 5), departure("e", 9), departure("f", 12)],
            });
            const root = (await card(state, { entities: ["sensor.kauppatori", "sensor.b"] })).shadowRoot!;
            await haCardDraws();
            expect([...root.querySelectorAll<HTMLElement>(".rows")].map((rows) => rows.style.getPropertyValue("--time-width"))).toEqual([
                "50px",
                "40px",
            ]);
        });

        it("measures again from scratch on a render, so a stop's badges can also get narrower", async () => {
            const element = await card(flights(), {});
            await haCardDraws();
            widths.SK9709 = 40;
            element.requestUpdate();
            await element.updateComplete;
            await nextFrame();
            expect(badgeWidths(element.shadowRoot!)).toEqual(["40px"]);
        });

        it("measures again when the card is resized, without waiting for a render", async () => {
            const element = await card(flights(), {});
            await haCardDraws();
            // A line that wraps at its spaces gets narrower when the card does.
            widths.SK9709 = 40;
            resize();
            await nextFrame();
            expect(badgeWidths(element.shadowRoot!)).toEqual(["40px"]);
        });

        it("measures again as soon as a hidden card is shown", async () => {
            const element = await card(flights(), {});
            await haCardDraws();
            drawn = false;
            resize();
            await nextFrame();
            expect(badgeWidths(element.shadowRoot!)).toEqual([""]);
            drawn = true;
            resize();
            await nextFrame();
            expect(badgeWidths(element.shadowRoot!)).toEqual(["59px"]);
        });

        it("measures once a frame however many times it is asked", async () => {
            const element = await card(flights(), {});
            await haCardDraws();
            measured = 0;
            element.requestUpdate();
            await element.updateComplete;
            element.requestUpdate();
            await element.updateComplete;
            resize();
            await nextFrame();
            expect(measured).toBe(1);
        });

        it("stops watching its size when it leaves the page", async () => {
            const element = await card(flights(), {});
            await haCardDraws();
            expect(observers.some((observer) => observer.targets.size > 0)).toBe(true);
            element.remove();
            expect(observers.every((observer) => observer.targets.size === 0)).toBe(true);
        });

        it("drops a measurement still pending when it leaves the page", async () => {
            const element = await card(flights(), {});
            await haCardDraws();
            element.requestUpdate();
            await element.updateComplete;
            element.remove();
            widths.SK9709 = 40;
            await nextFrame();
            expect(badgeWidths(element.shadowRoot!)).toEqual(["59px"]);
        });

        it("watches its new size again when it comes back, with one watcher however often it leaves", async () => {
            const element = await card(flights(), {});
            await haCardDraws();
            for (let round = 0; round < 2; round++) {
                element.remove();
                document.body.append(element);
                await element.updateComplete;
                await nextFrame();
            }
            // One observer for the card's size and one for its fades, each for the card's whole life, not one per visit.
            expect(observers).toHaveLength(2);
            const haCard = element.shadowRoot!.querySelector("ha-card")!;
            expect(observers.filter((observer) => observer.targets.has(haCard))).toHaveLength(1);
        });

        it("doesn't start watching again from an update that was queued as it left", async () => {
            const element = await card(flights(), {});
            await haCardDraws();
            // Home Assistant can hand the card its state and take it off the page in the same call.
            element.requestUpdate();
            element.remove();
            await element.updateComplete;
            await nextFrame();
            expect(observers.every((observer) => observer.targets.size === 0)).toBe(true);
        });
    });

    it.each([
        ["train", "fi", "Raide"],
        ["plane", "fi", "Portti"],
        ["bus", "fi", "Laituri"],
        ["funicular", "fi", "Laituri"],
        ["train", "en", "Track"],
        ["plane", "en", "Gate"],
        ["bus", "en", "Platform"],
        ["ship", "en", "Berth"],
        ["ferry", "en", "Berth"],
        ["ship", "fi", "Laituri"],
    ])("shows a %s's platform as its number, named in %s at the end of the rows' divider", async (mode, language, label) => {
        const state = hass({
            "sensor.kauppatori": [departure("a", 11, { mode, platform: "3" }), departure("b", 26, { mode, platform: "3" })],
        });
        state.locale = { ...state.locale!, language };
        const root = (await card(state, {})).shadowRoot!;
        expect(text(root.querySelector(".next .platform"))).toBe("3");
        expect(text(root.querySelector(".row .platform"))).toBe("3");
        expect(text(root.querySelector(".rule"))).toBe(label);
    });

    it("names the rows' last column only when they have one, and all call it the same", async () => {
        const rule = async (rows: Departure[]) =>
            text((await card(hass({ "sensor.kauppatori": [departure("a", 5), ...rows] }), {})).shadowRoot!.querySelector(".rule"));
        expect(await rule([departure("b", 9)])).toBe("");
        expect(await rule([departure("b", 9, { mode: "train", platform: "1" }), departure("c", 12, { platform: "7" })])).toBe("");
        // A landing plane's is its area. A cancelled departure's platform isn't on its row.
        const area = hass({ "sensor.kauppatori": [departure("a", 5), departure("b", 9, { mode: "plane", platform: "2B" })] });
        area.states["sensor.kauppatori"]!.attributes.direction = "arrivals";
        const landing = (await card(area, {})).shadowRoot!;
        expect(text(landing.querySelector(".rule"))).toBe("Alue");
        expect(text(landing.querySelector(".row .platform"))).toBe("2B");
        expect(await rule([departure("b", 9, { platform: "7", cancelled: true })])).toBe("");
    });

    it("says now under a minute, and the clock an hour or more away", async () => {
        const element = await card(hass({ "sensor.kauppatori": [departure("a", 0.5)] }), {});
        expect(text(element.shadowRoot!.querySelector(".countdown"))).toBe("Nyt");

        const later = await card(hass({ "sensor.kauppatori": [departure("a", 75)] }), {});
        expect(text(later.shadowRoot!.querySelector(".countdown"))).toBe("18.07");

        const tuesday = await card(hass({ "sensor.kauppatori": [departure("a", 37.5 * 60), departure("b", 37.5 * 60 + 30)] }), {});
        expect(text(tuesday.shadowRoot!.querySelector(".countdown"))).toBe("ti 06.22");
        expect(text(tuesday.shadowRoot!.querySelector(".row .time"))).toBe("ti 06.52");
    });

    it("shows the mode's icon for a line with no name, cancelled or not", async () => {
        const element = await card(
            hass({
                "sensor.kauppatori": [
                    departure("a", 5, { line: "" }),
                    departure("b", 9, { line: " ", mode: "ferry" }),
                    departure("c", 12, { line: "", mode: "hovercraft", cancelled: true }),
                    departure("d", 14, { line: "", mode: "ship" }),
                ],
            }),
            {},
        );
        const icons = [...element.shadowRoot!.querySelectorAll(".badge .line ha-icon")].map((icon) => icon.getAttribute("icon"));
        expect(icons).toEqual(["mdi:bus", "mdi:ferry", "mdi:transit-connection-variant", "mdi:ship-wheel"]);
    });

    it("strikes a cancelled departure through, with its reason in its popup, or hides it", async () => {
        const list = [departure("a", 5), departure("x", 9, { mode: "train", line: "S 172", cancelled: true, notice: "Kalusto" })];
        const shown = await card(hass({ "sensor.kauppatori": list }), {});
        const row = shown.shadowRoot!.querySelector<HTMLElement>(".row.cancelled")!;
        expect(text(row)).toBe("Peruttu 17.01 S 172 Koskela");
        expect(text(row.querySelector(".time .struck"))).toBe("17.01");
        row.click();
        await shown.updateComplete;
        expect(text(shown.shadowRoot!.querySelector(".details"))).toBe(
            "S 172 Koskela Tila Peruttu, Kalusto Aikataulu 17.01 Digitransit, CC BY 4.0",
        );

        const later = await card(hass({ "sensor.kauppatori": [departure("a", 5), departure("y", 37.5 * 60, { cancelled: true })] }), {});
        const time = later.shadowRoot!.querySelector(".row.cancelled .time")!;
        expect([text(time.querySelector(".day")), text(time.querySelector(".struck"))], "only the clock, not its day").toEqual([
            "ti",
            "06.22",
        ]);
        expect(time.querySelector(".struck .day")).toBeNull();

        const hidden = await card(hass({ "sensor.kauppatori": list }), { show_cancelled: false });
        expect(hidden.shadowRoot!.querySelector(".row.cancelled")).toBeNull();
    });

    it("gives each stop a section with its own heading, and says what is wrong with one that has no departures", async () => {
        const state = hass({ "sensor.east": [departure("a", 3)], "sensor.west": "unavailable" });
        state.states["sensor.west"]!.attributes.friendly_name = "Länsi";
        const element = await card(state, {
            entities: [{ entity: "sensor.east", name: "Myllymäki", subtitle: "keskustaan päin" }, "sensor.west", "sensor.missing"],
        });
        const sections = [...element.shadowRoot!.querySelectorAll("section")];
        expect(sections.map((section) => text(section.querySelector(".heading")))).toEqual(["Myllymäki keskustaan päin", "Länsi", ""]);
        expect(text(sections[1].querySelector(".look-message-words"))).toBe("Lähtötiedot eivät ole juuri nyt saatavilla");
        expect(text(sections[2].querySelector(".look-message-words"))).toBe("Pysäkkianturia ei löydy");
        expect(sections.map((section) => [...section.querySelectorAll(".look-ids div")].map(text))).toEqual([[], [], ["sensor.missing"]]);
    });

    it("says in the middle what keeps the whole card from showing anything, with only the icon and the title over it", async () => {
        const state = hass({ "sensor.west": "unavailable", "sensor.east": "unavailable", "sensor.lamp": [] });
        state.states["sensor.lamp"]!.attributes = { friendly_name: "Lamppu" };
        const said = async (config: Partial<DeparturesCardConfig>) => {
            const root = (await card(state, config)).shadowRoot!;
            return [
                text(root.querySelector(".look-title")),
                root.querySelector(".look-middle > ha-icon")?.getAttribute("icon"),
                text(root.querySelector(".look-middle .look-message-words")),
                [...root.querySelectorAll(".look-ids div")].map(text).join(" "),
            ];
        };
        const away = ["mdi:cloud-off-outline", "Lähtötiedot eivät ole juuri nyt saatavilla", ""];
        const missing = "mdi:help-circle-outline";
        expect(await said({ entities: [{ entity: "sensor.west", name: "Länsi", subtitle: "keskustaan" }] })).toEqual(["Länsi", ...away]);
        expect(await said({ entities: ["sensor.west", "sensor.east"] })).toEqual(["Pysäkit", ...away]);
        expect(await said({ entities: ["sensor.gone"] })).toEqual(["Pysäkit", missing, "Pysäkkianturia ei löydy", "sensor.gone"]);
        expect(await said({ entities: ["sensor.gone", "sensor.gone2", "sensor.west"], layout: "compact" })).toEqual([
            "Pysäkit",
            missing,
            "2 pysäkkianturia ei löydy",
            "sensor.gone sensor.gone2",
        ]);
        expect(await said({ entities: ["sensor.lamp"] })).toEqual([
            "Lamppu",
            missing,
            "Valittu anturi ei ole pysäkkianturi",
            "sensor.lamp",
        ]);
        expect(await said({ entities: ["sensor.west"], layout: "line" })).toEqual(["", ...away]);
        const root = (await card(state, { entities: [{ entity: "sensor.west", subtitle: "keskustaan" }] })).shadowRoot!;
        expect(root.querySelector(".head-sub")).toBeNull();
    });

    it("shows the stop's notices in full under its name, behind a button at its end, or not at all", async () => {
        const state = hass({ "sensor.works": [departure("a", 5)], "sensor.kauppatori": [departure("b", 6)] });
        const shown = (await card(state, { entities: ["sensor.works"] })).shadowRoot!;
        expect([...shown.querySelectorAll(".stop-notice")].map(text)).toEqual(["Ratatyöt. Junat korvataan busseilla."]);
        expect(shown.querySelector(".notice-button")).toBeNull();

        const hidden = (await card(state, { entities: ["sensor.works"], notices: "hidden" })).shadowRoot!;
        expect(hidden.querySelector(".stop-notice, .notice-button")).toBeNull();

        // Behind a button: in the title row when the stop is the title, at the end of its heading in a panel, and only for
        // a stop that has notices.
        const button = (await card(state, { entities: ["sensor.works"], notices: "button" })).shadowRoot!;
        expect(button.querySelector(".stop-notice")).toBeNull();
        expect(button.querySelector(".look-header > .notice-button")?.getAttribute("aria-label")).toBe("Tiedotteet");
        const panels = (await card(state, { entities: ["sensor.kauppatori", "sensor.works"], notices: "button" })).shadowRoot!;
        expect([...panels.querySelectorAll("section")].map((section) => !!section.querySelector(".heading-row > .notice-button"))).toEqual([
            false,
            true,
        ]);
    });

    it("shows the stop's notices in full instead of behind a button where the browser has no popups to open them in", async () => {
        const { showPopover } = popovers;
        delete popovers.showPopover;
        try {
            const root = (await card(hass({ "sensor.works": [departure("a", 5)] }), { entities: ["sensor.works"], notices: "button" }))
                .shadowRoot!;
            expect(root.querySelector(".notice-button")).toBeNull();
            expect([...root.querySelectorAll(".stop-notice")].map(text)).toEqual(["Ratatyöt. Junat korvataan busseilla."]);
        } finally {
            popovers.showPopover = showPopover;
        }
    });

    it("opens a stop's notices from their button, in full with the data's source, and counts them when there are several", async () => {
        vi.useFakeTimers({ now: NOW, toFake: ["Date", "setTimeout"] });
        const state = hass({ "sensor.works": [departure("a", 5)] });
        state.states["sensor.works"]!.attributes.notices = ["Ratatyöt.", "Hissi rikki."];
        const element = await card(state, { entities: ["sensor.works"], notices: "button" });
        const button = element.shadowRoot!.querySelector<HTMLElement>(".notice-button")!;
        expect(text(button)).toBe("2");
        button.click();
        await element.updateComplete;
        const popup = element.shadowRoot!.querySelector<HTMLElement>(".details")!;
        expect(popup.hasAttribute("data-showing")).toBe(true);
        expect(text(popup.querySelector(".details-title"))).toBe("Kauppatori");
        expect([...popup.querySelectorAll(".notice-text")].map(text)).toEqual(["Ratatyöt.", "Hissi rikki."]);
        expect(text(popup.querySelector(".attribution"))).toBe("Digitransit, CC BY 4.0");
        // A notice that goes takes the popup with it, as a departure that leaves the list does.
        const without = hass({ "sensor.works": [departure("a", 5)] });
        without.states["sensor.works"]!.attributes.notices = [];
        element.hass = without;
        await element.updateComplete;
        expect(popup.hasAttribute("data-showing")).toBe(false);
    });

    it("shows its picker stub with no departures sensor as a hint", async () => {
        const stub = (customElements.get("departures-card") as unknown as typeof DeparturesCard).getStubConfig(hass({}));
        expect(stub).toEqual({ entities: [] });
        const element = await card(hass({}), stub as Partial<DeparturesCardConfig>);
        expect(text(element.shadowRoot!.querySelector(".look-middle .look-message-words"))).toBe(translate("fi", "common.no_entities"));
    });

    it("refuses a configuration with no usable stops", () => {
        const element = document.createElement("departures-card");
        expect(() => element.setConfig({ type: "custom:departures-card", entities: [""] })).toThrow();
        // Not a list nor a sensor: the card's own message, not a TypeError.
        const broken = { type: "custom:departures-card", entities: { entity: "sensor.kauppatori" } } as unknown as DeparturesCardConfig;
        expect(() => element.setConfig(broken)).toThrow(/departures sensor|pysäkkianturi/);
    });

    it("takes one sensor written without a list", async () => {
        const root = (await card(hass({ "sensor.kauppatori": [departure("a", 5)] }), { entities: "sensor.kauppatori" as never }))
            .shadowRoot!;
        expect(text(root.querySelector(".look-title"))).toBe("Kauppatori");
    });

    it("lays a departure out on two lines only when the destination is on a line of its own", async () => {
        const state = hass({ "sensor.kauppatori": [departure("a", 5)] });
        const layout = async (config: Partial<DeparturesCardConfig>) =>
            (await card(state, config)).shadowRoot!.querySelector("ha-card")!.classList.contains("two-lines");
        expect(await layout({})).toBe(false);
        expect(await layout({ destination: "same_line" })).toBe(false);
        expect(await layout({ destination: "own_line" })).toBe(true);
    });

    it("refuses an unknown place for the destination or way of showing notices, or a title that isn't text, each with its own error", () => {
        const element = document.createElement("departures-card");
        const config = (extra: Record<string, unknown>) =>
            ({ type: "custom:departures-card", entities: ["sensor.kauppatori"], ...extra }) as never;
        expect(() => element.setConfig(config({ destination: "full" }))).toThrow(
            translate(browserLanguage(), "common.invalid_destination"),
        );
        expect(() => element.setConfig(config({ notices: true }))).toThrow(translate(browserLanguage(), "common.invalid_notices"));
        expect(() => element.setConfig(config({ default_time_display: "actual" }))).toThrow(
            translate(browserLanguage(), "common.invalid_time_display"),
        );
        expect(() => element.setConfig(config({ title: 5 }))).toThrow(translate(browserLanguage(), "common.invalid_title"));
        expect(() => element.setConfig(config({ icon: 5 }))).toThrow(translate(browserLanguage(), "common.invalid_icon"));
        expect(() => element.setConfig(config({ icon_mode: "own" }))).toThrow(translate(browserLanguage(), "common.invalid_icon_mode"));
        // Left empty in YAML, each is its default.
        expect(() => element.setConfig(config({ destination: null, notices: null, icon_mode: null }))).not.toThrow();
    });

    it("names every option 3.0.0 took away that a configuration still has, the card's own after the shared ones", () => {
        const element = document.createElement("departures-card");
        const config = { type: "custom:departures-card", entities: ["sensor.kauppatori"] };
        expect(() =>
            element.setConfig({ ...config, show_notices: false, full_texts: true, max_height: 400, scroll_indicator: "fade" } as never),
        ).toThrow(
            translate(browserLanguage(), "common.removed_options").replace(
                "{options}",
                "max_height, scroll_indicator, full_texts, show_notices",
            ),
        );
    });

    it("takes a whole section by default and is never narrower, with its own rows when it has them", async () => {
        const state = hass({ "sensor.kauppatori": [departure("a", 5)] });
        expect((await card(state, {})).getGridOptions()).toEqual({ columns: 12, min_columns: 12, min_rows: 2 });
        expect((await card(state, { rows: 6 })).getGridOptions()).toEqual({ columns: 12, min_columns: 12, min_rows: 2, rows: 6 });
        // 400 px is 6.4 rows, which takes 7.
        expect((await card(state, { height: 400 })).getGridOptions()).toMatchObject({ rows: 7 });
    });

    // Every text the card can cut short carries its own text as a tooltip, in every state, so it shows in full when the
    // mouse is over it whenever it is cut: the title, the stop's name and subtitle, the next departure's destination and
    // the later departures' destinations. A departure's notice is in its popup, and the sign that tells of it carries it
    // as a tooltip too. A stop's notices are never cut.
    const kauppatori = { entity: "sensor.kauppatori", name: "Kauppatori", subtitle: "keskustaan" };
    const asema = { entity: "sensor.works", name: "Asema" };
    it.each<[string, Partial<DeparturesCardConfig>, string | undefined, "stated" | undefined, boolean, string, string | null]>([
        ["by its content", { entities: [kauppatori] }, undefined, undefined, false, "Kauppatori", "keskustaan"],
        ["held to a height", { entities: [kauppatori], height: 312 }, undefined, undefined, true, "Kauppatori", "keskustaan"],
        ["held to rows", { entities: [kauppatori], rows: 5 }, undefined, undefined, true, "Kauppatori", "keskustaan"],
        [
            "held by rows in a sections view",
            { entities: [kauppatori], grid_options: { rows: 8 } },
            "grid",
            undefined,
            true,
            "Kauppatori",
            "keskustaan",
        ],
        [
            "by the layout tab's rows outside a sections view",
            { entities: [kauppatori], grid_options: { rows: 8 } },
            undefined,
            undefined,
            false,
            "Kauppatori",
            "keskustaan",
        ],
        ["on two lines", { entities: [kauppatori], destination: "own_line" }, undefined, undefined, false, "Kauppatori", "keskustaan"],
        [
            "held, with no subtitle",
            { entities: [{ entity: "sensor.kauppatori", name: "Kauppatori" }], height: 312 },
            undefined,
            undefined,
            true,
            "Kauppatori",
            null,
        ],
        [
            "held, two stops in one list",
            { entities: [kauppatori, asema], combine: true, height: 312 },
            undefined,
            undefined,
            true,
            "Kauppatori, Asema",
            null,
        ],
        ["two stops in one list", { entities: [kauppatori, asema], combine: true }, undefined, undefined, false, "Kauppatori, Asema", null],
        [
            "two stops in one list that state their direction",
            { entities: [kauppatori, asema], combine: true },
            undefined,
            "stated",
            false,
            "Kauppatori, Asema",
            "Lähtevät",
        ],
    ])("shows its cut texts in full on hover, sized %s", async (_name, config, layout, sensors, held, name, subtitle) => {
        const state = hass({
            "sensor.kauppatori": [
                departure("a", 5, { notice: "Lähtee laiturilta 2" }),
                departure("c", 8, { cancelled: true, headsign: "Pasila" }),
                departure("d", 9, { arrived: true, notice: "Kiertotie" }),
            ],
            "sensor.works": [departure("b", 6)],
        });
        if (sensors === "stated") {
            for (const entity of Object.values(state.states)) entity!.attributes.direction = "departures";
        }
        state.states["sensor.kauppatori"]!.attributes.notices = ["Pysäkki siirretty"];
        const element = await card(state, { title: "Lähdöt", ...config }, layout);
        const root = element.shadowRoot!;
        expect(root.querySelector("ha-card")!.classList.contains("held")).toBe(held);
        expect(root.querySelector(".look-title")?.getAttribute("title")).toBe("Lähdöt");
        expect(root.querySelector(".next .headsign")?.getAttribute("title")).toBe("Koskela");
        const heading = root.querySelector(".heading")!;
        expect(heading.querySelector(".name")?.getAttribute("title")).toBe(name);
        expect(heading.querySelector(".subtitle")?.getAttribute("title") ?? null).toBe(subtitle);
        const titles = (selector: string) => [...root.querySelectorAll(selector)].map((element) => element.getAttribute("title"));
        const stopNotices = ["Pysäkki siirretty", ...(config.combine ? ["Ratatyöt. Junat korvataan busseilla."] : [])];
        expect([...root.querySelectorAll(".stop-notice")].map(text)).toEqual(stopNotices);
        expect(titles(".next .direction")).toEqual(["Lähtee laiturilta 2"]);
        expect(titles(".rows .direction")).toEqual(["Kiertotie"]);
        const destinations = titles(".rows .headsign");
        expect(destinations).toEqual([...(config.combine ? ["Koskela"] : []), "Pasila", "Koskela"]);
    });

    it("carries the stop's name and subtitle as tooltips when the stop is the title", async () => {
        const root = (await card(hass({ "sensor.kauppatori": [departure("a", 5)] }), { entities: [kauppatori], rows: 5 })).shadowRoot!;
        expect(root.querySelector(".look-title")?.getAttribute("title")).toBe("Kauppatori");
        expect(root.querySelector(".head-sub")?.getAttribute("title")).toBe("keskustaan");
    });

    it("brings its countdowns up to date when it comes back onto the page", async () => {
        const element = await card(hass({ "sensor.kauppatori": [departure("a", 10)] }), {});
        expect(text(element.shadowRoot!.querySelector(".countdown"))).toBe("10 min");
        element.remove();
        vi.setSystemTime(NOW + 6 * 60_000);
        document.body.append(element);
        await element.updateComplete;
        expect(text(element.shadowRoot!.querySelector(".countdown"))).toBe("4 min");
    });
});

describe("the card's height", () => {
    afterEach(() => {
        vi.restoreAllMocks();
        vi.useRealTimers();
        document.body.innerHTML = "";
    });

    it.each<[string, string | undefined, Partial<DeparturesCardConfig>, string]>([
        ["its content", undefined, {}, ""],
        ["its own rows", undefined, { rows: 5 }, "height: 312px"],
        ["a height in pixels", undefined, { height: 400 }, "height: 400px"],
        ["its own rows over a height", undefined, { rows: 5, height: 400 }, "height: 312px"],
        [
            "the layout tab's rows in a sections view, which the cell holds it to",
            "grid",
            { height: 400, grid_options: { rows: 6 } },
            "height: 100%",
        ],
        ["its content, with the layout tab's rows outside a sections view", undefined, { grid_options: { rows: 6 } }, ""],
        ["its content, with automatic rows in a sections view", "grid", { grid_options: { rows: "auto" } }, ""],
    ])("sizes itself by %s", async (_name, layout, extra, style) => {
        const element = await card(hass({ "sensor.kauppatori": [departure("a", 11)] }), extra, layout);
        const haCard = element.shadowRoot!.querySelector("ha-card")!;
        expect(haCard.getAttribute("style") ?? "").toBe(style);
        expect(haCard.classList.contains("held")).toBe(style !== "");
    });

    it("refuses fewer rows than its title and next departure take, or a height under theirs, each with its own error", () => {
        const element = document.createElement("departures-card");
        const config = (extra: Record<string, unknown>) =>
            ({ type: "custom:departures-card", entities: ["sensor.kauppatori"], ...extra }) as never;
        expect(() => element.setConfig(config({ rows: 1 }))).toThrow(
            translate(browserLanguage(), "common.invalid_rows").replace("{min}", "2"),
        );
        expect(() => element.setConfig(config({ rows: 2.5 }))).toThrow(/^Invalid rows\./);
        expect(() => element.setConfig(config({ height: 119 }))).toThrow(
            translate(browserLanguage(), "common.invalid_height").replace("{min}", "120"),
        );
        expect(() => element.setConfig(config({ rows: 2, height: 120 }))).not.toThrow();
        // Left empty in YAML, each is unset.
        expect(() => element.setConfig(config({ rows: null, height: null }))).not.toThrow();
        // The card's own count is checked first.
        expect(() => element.setConfig(config({ departures: 0, rows: 1 }))).toThrow(
            translate(browserLanguage(), "common.invalid_departures"),
        );
    });

    // In a masonry view's 50 px: held, its height; otherwise the title (32 + 40 for the padding and the gaps) and each
    // stop's heading (30), next departure (44, on two lines 68), divider (10) and later rows (32, on two lines 48), with 18
    // more for a panel.
    it.each<[string, Partial<DeparturesCardConfig>, number]>([
        ["held to rows", { rows: 5 }, 7],
        ["by its content with the layout tab's rows, which a masonry view doesn't use", { grid_options: { rows: 8 } }, 6],
        ["one stop", {}, 6],
        ["one stop on two lines", { destination: "own_line" }, 7],
        ["one stop, only its next departure", { departures: 1 }, 3],
        ["two stops in panels", { entities: ["sensor.kauppatori", "sensor.works"] }, 10],
        ["two stops in one list", { entities: ["sensor.kauppatori", "sensor.works"], combine: true }, 6],
        ["one sensor twice, two sections as drawn", { entities: ["sensor.kauppatori", "sensor.kauppatori"], combine: true }, 10],
        ["one stop with ten departures", { departures: 10 }, 9],
    ])("counts its size in a masonry view: %s", async (_name, extra, size) => {
        const element = await card(hass({ "sensor.kauppatori": [departure("a", 11)], "sensor.works": [departure("b", 12)] }), extra);
        expect(element.getCardSize()).toBe(size);
    });

    it("puts its header row over the stops, and each stop's heading, notices, next departure and later rows in that order", async () => {
        vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
        const state = hass({
            "sensor.kauppatori": [departure("a", 11), departure("b", 20)],
            "sensor.works": [departure("c", 12), departure("d", 25)],
        });
        const haCard = (await card(state, { entities: ["sensor.kauppatori", "sensor.works"], rows: 6 })).shadowRoot!.querySelector(
            "ha-card",
        )!;
        expect([...haCard.children].map((child) => child.className)).toEqual(["look-header", "stops look-scroll fades"]);
        const sections = [...haCard.querySelectorAll(".stops > section")];
        expect(sections.map((section) => [...section.children].map((child) => child.classList[0]))).toEqual([
            ["heading-row", "next", "rule", "rows"],
            ["heading-row", "stop-notice", "next", "rule", "rows"],
        ]);
    });

    it.each<[string, Partial<DeparturesCardConfig>, string, string[]]>([
        ["one stop's later departures run on, with its scrollbar", {}, ".rows", ["fades", "fade-bottom"]],
        [
            "one stop's later departures run on, with its scrollbar hidden",
            { hide_scrollbar: true },
            ".rows",
            ["fades", "scroll-hidden", "fade-bottom"],
        ],
        ["the panels run on", { entities: ["sensor.kauppatori", "sensor.works"] }, ".stops", ["fades", "fade-bottom"]],
    ])("fades the edge where %s", async (_name, extra, scroller, classes) => {
        vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
        const state = hass({
            "sensor.kauppatori": [departure("a", 11), departure("b", 20)],
            "sensor.works": [departure("c", 12), departure("d", 25)],
        });
        const element = await card(state, { rows: 3, ...extra });
        const part = element.shadowRoot!.querySelector<HTMLElement>(scroller)!;
        expect([...element.shadowRoot!.querySelectorAll(".look-scroll")]).toEqual([part]);
        Object.defineProperty(part, "scrollHeight", { value: 600, configurable: true });
        Object.defineProperty(part, "clientHeight", { value: 200, configurable: true });
        element.requestUpdate();
        await element.updateComplete;
        expect([...part.classList].filter((name) => !["stops", "rows", "look-scroll"].includes(name))).toEqual(classes);
    });

    // happy-dom lays nothing out, so the card's parts are where these say: the card from 0, its stops from 60 and as tall
    // as `tall`, under 16 px of padding and a 1 px border. The content then ends at 77 + tall.
    function laidOut(element: DeparturesCard, tall: number, scrolled = tall): HTMLElement {
        const haCard = element.shadowRoot!.querySelector<HTMLElement>("ha-card")!;
        haCard.getBoundingClientRect = () => ({ top: 0 }) as DOMRect;
        const stops = haCard.querySelector<HTMLElement>(":scope > .stops");
        if (stops) {
            stops.getBoundingClientRect = () => ({ top: 60, height: tall }) as DOMRect;
            Object.defineProperty(stops, "clientHeight", { value: Math.floor(tall), configurable: true });
            Object.defineProperty(stops, "scrollHeight", { value: scrolled, configurable: true });
        }
        vi.spyOn(window, "getComputedStyle").mockReturnValue({ paddingBottom: "16px", borderBottomWidth: "1px" } as CSSStyleDeclaration);
        return haCard;
    }
    const fill = (element: DeparturesCard) => (element as unknown as { fillRows(): void }).fillRows();

    it.each<[string, string | undefined, Partial<DeparturesCardConfig>, number, number | undefined, string]>([
        // 77 + 200 = 277 px, which takes 5 rows, 312 px.
        ["on the whole rows its content takes", "grid", {}, 200, undefined, "312px"],
        // Stops that scroll are as tall as their content.
        ["by the stops' whole content, when they scroll", "grid", {}, 100, 200, "312px"],
        ["not when held", "grid", { rows: 6 }, 200, undefined, ""],
    ])("ends %s", async (_name, layout, extra, tall, scrolled, minimum) => {
        const element = await card(hass({ "sensor.kauppatori": [departure("a", 11)] }), extra, layout);
        const haCard = laidOut(element, tall, scrolled);
        fill(element);
        expect(haCard.style.minHeight).toBe(minimum);
    });

    it("ends on a whole row with no stops to show, by its message", async () => {
        const element = await card(hass({}), { entities: [] }, "grid");
        const haCard = laidOut(element, 0);
        // The card is 117 px by its own content, which takes 2 rows.
        haCard.getBoundingClientRect = () => ({ height: 117 }) as DOMRect;
        fill(element);
        expect(haCard.style.minHeight).toBe("120px");
    });
});

describe("the editor", () => {
    it("writes a stop with nothing but its sensor as the entity id", () => {
        expect(compactSections([{ entity: "sensor.a" }, { entity: "sensor.b", name: "B", subtitle: "" }, { entity: "" }])).toEqual([
            "sensor.a",
            { entity: "sensor.b", name: "B" },
        ]);
    });

    it("shows an option left empty in YAML as its default, and a set one as it is", () => {
        const empty = { departures: null, destination: null, show_cancelled: null, notices: null, combine: null };
        const data = formData({ type: "custom:departures-card", entities: ["sensor.a"], ...empty } as never);
        expect([data.departures, data.destination, data.show_cancelled, data.notices, data.combine]).toEqual([
            4,
            "same_line",
            true,
            "shown",
            false,
        ]);
        const set = formData({
            type: "custom:departures-card",
            entities: ["sensor.a"],
            departures: 7,
            destination: "own_line",
            notices: "button",
            show_cancelled: false,
        });
        expect([set.departures, set.destination, set.notices, set.show_cancelled]).toEqual([7, "own_line", "button", false]);
    });

    it("takes one sensor written without a list, as the card does", () => {
        expect(formData({ type: "custom:departures-card", entities: "sensor.a" } as never).entities).toEqual([{ entity: "sensor.a" }]);
    });

    it("writes only what differs from the defaults, and the stops compacted", () => {
        const form = formData({ type: "custom:departures-card", entities: ["sensor.a"] });
        expect(configFromForm({ ...form, title: "", icon: "", entities: [{ entity: "sensor.a" }] } as never)).toEqual({
            type: "custom:departures-card",
            entities: ["sensor.a"],
        });
        const icon = (extra: object) => {
            const { icon_mode, icon } = configFromForm({ ...form, ...extra } as never);
            return [icon_mode, icon];
        };
        expect(icon({ icon_mode: "custom" }), "custom and empty is no icon").toEqual(["custom", undefined]);
        expect(icon({ icon_mode: "custom", icon: "mdi:bus" })).toEqual(["custom", "mdi:bus"]);
        expect(icon({ icon_mode: "auto", icon: "mdi:bus" })).toEqual([undefined, undefined]);
        expect(formData({ type: "custom:departures-card", entities: ["sensor.a"], icon: "mdi:bus" }).icon_mode).toBe("custom");
        expect(
            configFromForm({
                ...form,
                title: "Bussit",
                departures: 6,
                combine: true,
                destination: "same_line",
                notices: "button",
                show_cancelled: null,
                rows: 6,
                hide_scrollbar: true,
                entities: [{ entity: "sensor.a", name: "A", subtitle: "" }],
            } as never),
        ).toEqual({
            type: "custom:departures-card",
            title: "Bussit",
            departures: 6,
            combine: true,
            notices: "button",
            // The YAML-only options are kept as they are.
            rows: 6,
            hide_scrollbar: true,
            entities: [{ entity: "sensor.a", name: "A" }],
        });
    });
});

describe("the countdown", () => {
    afterEach(() => {
        vi.useRealTimers();
        document.body.innerHTML = "";
    });

    it("runs on between the sensor's updates, and stops when the card is removed", async () => {
        vi.useFakeTimers({ now: NOW, toFake: ["Date", "setInterval", "clearInterval"] });
        const element = await card(hass({ "sensor.kauppatori": [departure("a", 10)] }), {});
        const countdown = () => text(element.shadowRoot!.querySelector(".next .countdown"));
        expect(countdown()).toBe("10 min");
        await vi.advanceTimersByTimeAsync(60_000);
        await element.updateComplete;
        expect(countdown()).toBe("9 min");
        element.remove();
        expect(vi.getTimerCount()).toBe(0);
    });
});

describe("redrawing for a new hass", () => {
    afterEach(() => {
        vi.restoreAllMocks();
        document.body.innerHTML = "";
    });

    // Home Assistant hands the card every change in the house. Its own sensors, the language and the locale (the time
    // format and time zone with it) are what change what the card shows.
    it.each<[string, (state: HomeAssistant) => HomeAssistant, number]>([
        [
            "another entity's change",
            (state) => ({
                ...state,
                states: {
                    ...state.states,
                    "sensor.elsewhere": { entity_id: "sensor.elsewhere", state: "2", last_changed: "", attributes: {} },
                },
            }),
            0,
        ],
        ["a new language", (state) => ({ ...state, locale: { ...state.locale!, language: "en" }, language: "en" }), 1],
        ["a new locale alone, as a new time zone", (state) => ({ ...state, locale: { ...state.locale!, time_zone: "local" } }), 1],
        ["a new language in the older field alone", (state) => ({ ...state, language: "sv" }), 1],
    ])("redraws as it should for %s", async (_name, change, renders) => {
        const element = await card(hass({ "sensor.kauppatori": [departure("a", 5)] }), {});
        const render = vi.spyOn(element as unknown as { render(): unknown }, "render");
        element.hass = change(element.hass!);
        await element.updateComplete;
        expect(render).toHaveBeenCalledTimes(renders);
    });
});

describe("a departure's popup", () => {
    beforeEach(() => {
        vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    });

    afterEach(() => {
        vi.useRealTimers();
        document.body.innerHTML = "";
    });

    const flights = () => {
        const state = hass({
            "sensor.kauppatori": [
                departure("a", 4, { mode: "plane", line: "AY9411", headsign: "Oulu", platform: "34A", notice: "Portille" }),
                departure("b", 12, {
                    mode: "plane",
                    line: "SK9709",
                    headsign: "Tukholma",
                    platform: "13",
                    realtime: true,
                    scheduled: new Date(NOW + 2 * 60_000).toISOString(),
                }),
            ],
        });
        return state;
    };

    async function open(element: DeparturesCard, selector: string): Promise<HTMLElement> {
        element.shadowRoot!.querySelector<HTMLElement>(selector)!.click();
        await element.updateComplete;
        return element.shadowRoot!.querySelector<HTMLElement>(".details")!;
    }

    it("is empty until a departure is clicked", async () => {
        const element = await card(flights(), {});
        expect(text(element.shadowRoot!.querySelector(".details"))).toBe("");
    });

    it("tells of a notice with the icon in the accent colour, and says it in the popup in the same colour", async () => {
        const element = await card(flights(), {});
        expect(element.shadowRoot!.querySelector(".next .direction")!.classList.contains("noted")).toBe(true);
        expect(text(element.shadowRoot!.querySelector(".next"))).toBe("4 min AY9411 Oulu 34A");
        const popup = await open(element, ".next");
        expect(text(popup)).toBe("AY9411 Oulu Tila Portille Aikataulu 16.56 Portti 34A Digitransit, CC BY 4.0");
        expect(text(popup.querySelector("dd .noted"))).toBe("Portille");
    });

    it("shows a later departure's times with its delay coloured as on its row", async () => {
        const element = await card(flights(), {});
        expect(text(element.shadowRoot!.querySelector(".row"))).toBe("+10 min·13 17.04 SK9709 Tukholma");
        const popup = await open(element, ".row");
        expect(text(popup)).toBe("SK9709 Tukholma Aikataulu 16.54 Arvio 17.04 +10 min Portti 13 Digitransit, CC BY 4.0");
        expect(text(popup.querySelector(".late"))).toBe("+10 min");
    });

    it("shows a landed plane in green with its area", async () => {
        const state = hass({
            "sensor.kauppatori": [
                departure("a", 4),
                departure("b", 2, { mode: "plane", headsign: "Malaga", platform: "2B", arrived: true }),
            ],
        });
        state.states["sensor.kauppatori"]!.attributes.direction = "arrivals";
        const element = await card(state, {});
        const row = element.shadowRoot!.querySelector(".row.came-in")!;
        expect(text(row.querySelector(".platform"))).toBe("2B");
        const popup = await open(element, ".row.came-in");
        expect(text(popup.querySelector(".arrived"))).toBe("Maassa");
        expect(text(popup)).toBe("55 Malaga Tila Maassa Aikataulu 16.54 Alue 2B Digitransit, CC BY 4.0");
    });

    it("tones the arrow a bus gets in a list of both directions as a plane's icon", async () => {
        const state = hass({
            "sensor.kauppatori": [
                departure("a", 4),
                departure("b", 9, { notice: "Kiertotie" }),
                departure("c", 15, { cancelled: true, notice: "Lakko" }),
            ],
            "sensor.east": [departure("d", 2, { arrived: true }), departure("e", 12)],
        });
        state.states["sensor.east"]!.attributes.direction = "arrivals";
        const root = (await card(state, { entities: ["sensor.kauppatori", "sensor.east"], combine: true, departures: 6 })).shadowRoot!;
        const arrows = [...root.querySelectorAll(".row .direction")].map((icon) => `${icon.getAttribute("icon")} ${icon.className}`);
        expect(arrows).toEqual([
            "mdi:arrow-down-circle-outline direction landed",
            "mdi:arrow-up-circle-outline direction noted",
            "mdi:arrow-down-circle-outline direction ",
            "mdi:arrow-up-circle-outline direction ",
        ]);
    });

    it("puts the icon beside the badge on two lines, and in front of the destination on one", async () => {
        const buses = () => hass({ "sensor.kauppatori": [departure("a", 4), departure("b", 9, { notice: "Kiertotie" })] });
        const where = async (state: HomeAssistant, line: string, destination: "same_line" | "own_line") => {
            const icon = (await card(state, { destination })).shadowRoot!.querySelector(`${line} .direction`)!;
            return `${icon.getAttribute("icon")} in ${icon.closest(".headsign") ? "headsign" : icon.parentElement!.classList[0]}`;
        };
        expect(await where(flights(), ".next", "same_line")).toBe("mdi:airplane-takeoff in headsign");
        expect(await where(flights(), ".next", "own_line")).toBe("mdi:airplane-takeoff in meta");
        expect(await where(buses(), ".row", "same_line")).toBe("mdi:information-outline in headsign");
        expect(await where(buses(), ".row", "own_line")).toBe("mdi:information-outline in row");
    });

    it("gives a departure with a notice and no direction icon an info sign", async () => {
        const state = hass({ "sensor.kauppatori": [departure("a", 4), departure("b", 9, { notice: "Kiertotie" }), departure("c", 12)] });
        const icons = [...(await card(state, {})).shadowRoot!.querySelectorAll(".row")].map((row) =>
            row.querySelector(".direction")?.getAttribute("icon"),
        );
        expect(icons).toEqual(["mdi:information-outline", undefined]);
    });

    it("closes when its departure leaves the list", async () => {
        const element = await card(flights(), {});
        const popup = await open(element, ".row");
        expect(popup.hasAttribute("data-showing")).toBe(true);
        element.hass = hass({ "sensor.kauppatori": [departure("a", 4)] });
        await element.updateComplete;
        expect(popup.hasAttribute("data-showing")).toBe(false);
        await element.updateComplete;
        expect(text(popup)).toBe("");
    });

    it("closes from its own line, as a key press there does", async () => {
        const element = await card(flights(), {});
        const popup = await open(element, ".row");
        await open(element, ".row");
        expect(popup.hasAttribute("data-showing")).toBe(false);
        expect(text(popup)).toBe("");
    });

    it("doesn't open again from the click that closed it", async () => {
        const element = await card(flights(), {});
        const popup = await open(element, ".row");
        // A pointer closes the popup before its click arrives.
        popup.hidePopover();
        await open(element, ".row");
        expect(popup.hasAttribute("data-showing")).toBe(false);
        await new Promise((resolve) => setTimeout(resolve));
        await open(element, ".row");
        expect(popup.hasAttribute("data-showing")).toBe(true);
    });

    it("moves to another line without opening twice", async () => {
        const element = await card(flights(), {});
        await open(element, ".row");
        const popup = await open(element, ".next");
        expect(popup.hasAttribute("data-showing")).toBe(true);
        expect(text(popup)).toBe("AY9411 Oulu Tila Portille Aikataulu 16.56 Portti 34A Digitransit, CC BY 4.0");
    });

    // happy-dom lays nothing out, so the card is where `left` says and as wide as `width`, in a window 1024 px wide. The
    // popup is 32 px narrower than the card, at most 360 px, and at least 8 px from the window's edges.
    it.each([
        ["centred on the card", ".row", 100, 400, ["120px", "360px"]],
        ["centred on the card from its next departure", ".next", 100, 400, ["120px", "360px"]],
        ["32 px narrower than a narrow card", ".row", 100, 340, ["116px", "308px"]],
        ["kept on the screen at its left", ".row", -50, 400, ["8px", "360px"]],
        ["kept on the screen at its right", ".row", 900, 400, ["656px", "360px"]],
    ])("opens %s", async (_name, opener, left, width, expected) => {
        const element = await card(flights(), {});
        const root = element.shadowRoot!;
        root.querySelector<HTMLElement>("ha-card")!.getBoundingClientRect = () => ({ left, width, top: 0, bottom: 300 }) as DOMRect;
        for (const line of root.querySelectorAll<HTMLElement>(".next, .row")) {
            line.getBoundingClientRect = () => ({ left: left + 16, top: 100, bottom: 140 }) as DOMRect;
        }
        const popup = await open(element, opener);
        await new Promise((resolve) => setTimeout(resolve));
        expect([popup.style.left, popup.style.width]).toEqual(expected);
    });

    // An 820 px card from 0 with two panels side by side, the second from 422 and 388 px wide.
    it("opens centred on the panel its line is in, when the stops are side by side", async () => {
        const state = flights();
        state.states["sensor.works"] = { ...state.states["sensor.kauppatori"]!, entity_id: "sensor.works" };
        const element = await card(state, { entities: ["sensor.kauppatori", "sensor.works"] });
        const root = element.shadowRoot!;
        root.querySelector<HTMLElement>("ha-card")!.getBoundingClientRect = () => ({ left: 0, width: 820, top: 0, bottom: 300 }) as DOMRect;
        const panel = root.querySelectorAll<HTMLElement>("section.panel")[1]!;
        panel.getBoundingClientRect = () => ({ left: 422, width: 388, top: 0, bottom: 300 }) as DOMRect;
        panel.querySelector<HTMLElement>(".next")!.getBoundingClientRect = () => ({ left: 430, top: 100, bottom: 140 }) as DOMRect;
        const popup = await open(element, "section.panel:last-child .next");
        await new Promise((resolve) => setTimeout(resolve));
        // (388 - 360) / 2 = 14 px in from the panel's edge.
        expect([popup.style.left, popup.style.width]).toEqual(["436px", "360px"]);
    });

    it("opens with one click after the card has been off the page with its popup showing", async () => {
        const element = await card(flights(), {});
        const popup = await open(element, ".row");
        const parent = element.parentElement!;
        element.remove();
        // Taken off the page, the browser hides the popup without telling it.
        popup.removeAttribute("data-showing");
        parent.append(element);
        await element.updateComplete;
        await open(element, ".row");
        expect(popup.hasAttribute("data-showing")).toBe(true);
    });

    it("closes from its close button", async () => {
        const element = await card(flights(), {});
        const popup = await open(element, ".row");
        const close = popup.querySelector<HTMLElement>(".close")!;
        expect(close.getAttribute("aria-label")).toBe("Sulje");
        close.click();
        expect(popup.hasAttribute("data-showing")).toBe(false);
    });

    it("says that the large departure is on time, which a row leaves to its live icon", async () => {
        const live = (id: string, minutes: number) =>
            departure(id, minutes, { realtime: true, scheduled: new Date(NOW + minutes * 60_000).toISOString(), platform: "3" });
        const element = await card(hass({ "sensor.kauppatori": [live("a", 4), live("b", 9), departure("c", 12)] }), {});
        expect(text(element.shadowRoot!.querySelector(".next .meta"))).toBe("Aikataulussa·3");
        expect(text(element.shadowRoot!.querySelector(".row .end"))).toBe("3");
        const timetable = await card(hass({ "sensor.kauppatori": [departure("c", 12)] }), {});
        expect(timetable.shadowRoot!.querySelector(".next .on-time")).toBeNull();
    });

    it("closes when anything scrolls", async () => {
        const element = await card(flights(), {});
        const popup = await open(element, ".row");
        window.dispatchEvent(new Event("scroll"));
        expect(popup.hasAttribute("data-showing")).toBe(false);
    });

    it("isn't there without the Popover API, and a click does nothing", async () => {
        delete popovers.showPopover;
        delete popovers.hidePopover;
        const element = await card(flights(), {});
        expect(element.shadowRoot!.querySelector(".details")).toBeNull();
        element.shadowRoot!.querySelector<HTMLElement>(".row")!.click();
        await element.updateComplete;
        expect(element.shadowRoot!.querySelector(".details")).toBeNull();
    });
});

describe("the time displays", () => {
    beforeEach(() => {
        vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    });

    afterEach(() => {
        vi.useRealTimers();
        document.body.innerHTML = "";
    });

    // NOW is Sunday 16.52 in Helsinki.
    const state = () =>
        hass({
            "sensor.kauppatori": [
                departure("a", 4),
                departure("b", 25, { cancelled: true }),
                departure("c", 47),
                departure("d", 119),
                departure("e", 120),
                departure("f", 24 * 60),
            ],
        });
    const full = { departures: 6 };
    const times = (element: DeparturesCard) =>
        [...element.shadowRoot!.querySelectorAll(".countdown, .time, .c-count, .c-then, .l-count, .look-rest-long")].map(text);
    const tap = async (element: DeparturesCard, selector: string, index = 0) => {
        element.shadowRoot!.querySelectorAll<HTMLElement>(selector)[index].click();
        await element.updateComplete;
        return times(element);
    };

    const MIXED = ["4 min", "17.17", "17.39", "18.51", "18.52", "ma 16.52"];
    const RELATIVE = ["4 min", "17.17", "47 min", "1 h 59 min", "2 h", "ma 16.52"];
    const CLOCK = ["16.56", "17.17", "17.39", "18.51", "18.52", "ma 16.52"];

    it("shows the time left, the clock time or both, and a cancelled one's clock time in all", async () => {
        expect(times(await card(state(), full))).toEqual(MIXED);
        expect(times(await card(state(), { ...full, default_time_display: "mixed" }))).toEqual(MIXED);
        expect(times(await card(state(), { ...full, default_time_display: "relative" }))).toEqual(RELATIVE);
        expect(times(await card(state(), { ...full, default_time_display: "clock" }))).toEqual(CLOCK);
    });

    it("keeps the clock time of an arrival that has come in", async () => {
        const arrivals = hass({ "sensor.kauppatori": [departure("a", -6, { arrived: true }), departure("b", 9), departure("c", 30)] });
        arrivals.states["sensor.kauppatori"]!.attributes.direction = "arrivals";
        const element = await card(arrivals, { default_time_display: "relative" });
        expect(times(element)).toEqual(["9 min", "16.46", "30 min"]);
    });

    it("goes past an hour for the next departure only with the time left for all", async () => {
        const late = hass({ "sensor.kauppatori": [departure("a", 347)] });
        expect(times(await card(late, {}))).toEqual(["22.39"]);
        expect(times(await card(late, { default_time_display: "relative" }))).toEqual(["5 h 47 min"]);
    });

    it("switches from mixed to the opposite of the time tapped, and back with the next tap", async () => {
        const element = await card(state(), { ...full, tap_to_switch: true });
        expect(times(element)).toEqual(MIXED);
        expect(await tap(element, ".time.switches"), "a clock time").toEqual(RELATIVE);
        expect(await tap(element, ".countdown"), "whichever is tapped").toEqual(MIXED);
        expect(await tap(element, ".countdown"), "the time left").toEqual(CLOCK);
        expect(await tap(element, ".time.switches")).toEqual(MIXED);
        expect(element.shadowRoot!.querySelector(".details .details-title")).toBeNull();
    });

    it("goes back to the card's own times when its config changes", async () => {
        const element = await card(state(), { ...full, tap_to_switch: true });
        expect(await tap(element, ".countdown")).toEqual(CLOCK);
        element.setConfig({ type: "custom:departures-card", entities: ["sensor.kauppatori"], ...full, tap_to_switch: true });
        await element.updateComplete;
        expect(times(element)).toEqual(MIXED);
    });

    it("says now in lower case after then, and with a capital on its own", async () => {
        const both = () => hass({ "sensor.kauppatori": [departure("a", 0.2), departure("b", 0.5)] });
        const relative = (config: Partial<DeparturesCardConfig>) => card(both(), { default_time_display: "relative", ...config });
        expect(times(await relative({}))).toEqual(["Nyt", "Nyt"]);
        expect(times(await relative({ layout: "compact" }))).toEqual(["Nyt", "sitten nyt"]);
        expect(times(await relative({ layout: "line" }))).toEqual(["Nyt", "sitten nyt"]);
    });

    it("switches between the time left and the clock time for all, whatever the time tapped shows", async () => {
        const relative = await card(state(), { ...full, default_time_display: "relative", tap_to_switch: true });
        // A day away, so it shows its clock time already.
        expect(await tap(relative, ".time.switches", 3)).toEqual(CLOCK);
        expect(await tap(relative, ".time.switches", 3)).toEqual(RELATIVE);
        const clock = await card(state(), { ...full, default_time_display: "clock", tap_to_switch: true });
        expect(await tap(clock, ".countdown")).toEqual(RELATIVE);
        expect(await tap(clock, ".countdown")).toEqual(CLOCK);
    });

    it("switches in compact and in line", async () => {
        const compact = await card(state(), { layout: "compact", tap_to_switch: true });
        expect(times(compact)).toEqual(["4 min", "sitten 17.39"]);
        expect(await tap(compact, ".c-then")).toEqual(["4 min", "sitten 47 min"]);
        expect(await tap(compact, ".c-then")).toEqual(["4 min", "sitten 17.39"]);
        expect(await tap(compact, ".c-count")).toEqual(["16.56", "sitten 17.39"]);
        const line = await card(state(), { layout: "line", tap_to_switch: true });
        expect(times(line)).toEqual(["4 min", "sitten 17.39"]);
        expect(await tap(line, ".l-count")).toEqual(["16.56", "sitten 17.39"]);
        expect(await tap(line, ".l-count")).toEqual(["4 min", "sitten 17.39"]);
    });

    it("opens the popup from a time without the option, and with it from a time that doesn't switch and the rest of the line", async () => {
        const opens = async (config: Partial<DeparturesCardConfig>, selector: string) => {
            const element = await card(state(), { ...full, ...config });
            const before = times(element);
            expect(await tap(element, selector), selector).toEqual(before);
            return element.shadowRoot!.querySelector(".details .details-title") !== null;
        };
        expect(await opens({}, ".row:not(.cancelled) .time")).toBe(true);
        expect(await opens({}, ".countdown")).toBe(true);
        expect(await opens({ tap_to_switch: true }, ".row.cancelled .time")).toBe(true);
        expect(await opens({ tap_to_switch: true }, ".row:not(.cancelled) .headsign")).toBe(true);
        // A key press clicks the button itself.
        expect(await opens({ tap_to_switch: true }, ".next")).toBe(true);
    });
});

describe("the compact and line layouts", () => {
    beforeEach(() => {
        vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    });

    afterEach(() => {
        vi.useRealTimers();
        document.body.innerHTML = "";
    });

    const twoStops = {
        entities: [
            { entity: "sensor.kauppatori", name: "Koulukatu", subtitle: "Skinnarilaan" },
            { entity: "sensor.rautatieasema", name: "Skinnarila", subtitle: "keskustaan" },
        ],
    };
    const state = () =>
        hass({
            "sensor.kauppatori": [departure("a", 39, { headsign: "Skinnarila" }), departure("b", 99, { headsign: "Skinnarila" })],
            "sensor.rautatieasema": [departure("c", 9, { headsign: "Lappeenranta" }), departure("d", 69, { headsign: "Lappeenranta" })],
        });

    it("fixes its rows and columns by the layout, the config and nothing else", async () => {
        const grid = async (config: Partial<DeparturesCardConfig>) => (await card(state(), config)).getGridOptions();
        expect(await grid({ layout: "line" })).toEqual({ columns: 12, min_columns: 6, rows: 1, min_rows: 1, max_rows: 1 });
        expect(await grid({ layout: "compact" })).toEqual({ columns: 12, min_columns: 9, rows: 2, min_rows: 2, max_rows: 2 });
        expect(await grid({ layout: "compact", ...twoStops })).toMatchObject({ rows: 3, min_rows: 3, max_rows: 3 });
        expect(await grid({ layout: "compact", ...twoStops, combine: true })).toMatchObject({ rows: 2 });
        expect((await grid({})).min_columns).toBe(12);
    });

    it("shows each stop's next departure in compact, with the stop named under it and the next time under the countdown", async () => {
        const element = await card(state(), { layout: "compact", title: "Bussit", ...twoStops });
        const root = element.shadowRoot!;
        expect(root.querySelector("ha-card")!.getAttribute("style")).toBe("height:184px");
        const rows = [...root.querySelectorAll(".c-row")].map((row) => [
            text(row.querySelector(".c-dest")),
            text(row.querySelector(".c-sub")),
            text(row.querySelector(".c-count")),
            text(row.querySelector(".c-then")),
        ]);
        expect(rows).toEqual([
            [
                "Skinnarila",
                "Koulukatu · Skinnarilaan",
                "39 min",
                `sitten ${new Date(NOW + 99 * 60_000).toLocaleTimeString("fi", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Helsinki" })}`,
            ],
            [
                "Lappeenranta",
                "Skinnarila · keskustaan",
                "9 min",
                `sitten ${new Date(NOW + 69 * 60_000).toLocaleTimeString("fi", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Helsinki" })}`,
            ],
        ]);
    });

    it("doesn't name the stop again under a header that already does, and keeps a row for a stop that can't be shown", async () => {
        const one = await card(state(), { layout: "compact", entities: [{ entity: "sensor.kauppatori", subtitle: "keskustaan" }] });
        expect(text(one.shadowRoot!.querySelector(".look-title"))).toBe("Kauppatori");
        expect(text(one.shadowRoot!.querySelector(".head-sub"))).toBe("keskustaan");
        expect(one.shadowRoot!.querySelector(".c-sub")).toBeNull();
        const half = hass({ "sensor.kauppatori": [departure("a", 5)], "sensor.rautatieasema": "unavailable" });
        const entities = ["sensor.kauppatori", { entity: "sensor.rautatieasema", name: "Asema", subtitle: "itään" }];
        const row = (await card(half, { layout: "compact", entities })).shadowRoot!.querySelector(".c-row.c-msg")!;
        expect(text(row.querySelector(".look-message-words"))).toBe(translate("fi", "common.unavailable"));
        expect(text(row.querySelector(".c-sub")), "named, as the header doesn't").toBe("Asema · itään");
        expect(row.querySelector(".look-ids")).toBeNull();
    });

    it("shows the soonest departure in line, with the other stop's countdown at its end", async () => {
        const root = (await card(state(), { layout: "line", ...twoStops })).shadowRoot!;
        expect(text(root.querySelector(".look-line-main"))).toBe("Lappeenranta");
        expect(text(root.querySelector(".l-count"))).toBe("9 min");
        expect(text(root.querySelector(".look-rest-long"))).toBe("Skinnarila 39 min");
        expect(root.querySelector(".look-rest-item ha-icon")!.getAttribute("icon")).toBe("mdi:bus");
        expect(root.querySelector(".look-title")).toBeNull();
    });

    it("gives one stop's line the time after its next departure, and says why there is none", async () => {
        const root = (await card(state(), { layout: "line" })).shadowRoot!;
        expect(text(root.querySelector(".look-rest-long"))).toMatch(/^sitten \d\d\.\d\d$/);
        const empty = (await card(hass({ "sensor.kauppatori": [] }), { layout: "line" })).shadowRoot!;
        expect(text(empty.querySelector(".look-line-main"))).toBe(translate("fi", "common.no_departures"));
    });

    it("opens the departure's popup from a compact row and from the line", async () => {
        for (const layout of ["compact", "line"] as const) {
            const element = await card(state(), { layout, ...twoStops });
            const button = element.shadowRoot!.querySelector<HTMLElement>(layout === "line" ? ".l-row" : ".c-row")!;
            button.click();
            await element.updateComplete;
            expect(text(element.shadowRoot!.querySelector(".details .details-title .headsign"))).toBe(
                layout === "line" ? "Lappeenranta" : "Skinnarila",
            );
            document.body.innerHTML = "";
        }
    });

    it("says the line's rest in words while they fit, then as icons, then not at all", async () => {
        const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));
        let overflowing: string[] = [];
        const scrollWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "scrollWidth");
        Object.defineProperty(HTMLElement.prototype, "scrollWidth", {
            configurable: true,
            get(this: HTMLElement) {
                return overflowing.some((name) => this.classList.contains(name)) ? 500 : 0;
            },
        });
        try {
            const fit = async (config: Partial<DeparturesCardConfig>, overflow: string[]) => {
                overflowing = overflow;
                const element = await card(state(), { layout: "line", ...config });
                for (let frame = 0; frame < 3; frame++) {
                    await nextFrame();
                    await element.updateComplete;
                }
                const className = element.shadowRoot!.querySelector(".look-line")!.className;
                document.body.innerHTML = "";
                return className.match(/look-fit-\w+/)![0];
            };
            expect(await fit(twoStops, [])).toBe("look-fit-words");
            expect(await fit(twoStops, ["look-rest-long"])).toBe("look-fit-icons");
            expect(await fit(twoStops, ["look-rest-long", "look-rest-short"])).toBe("look-fit-none");
            // One stop's "then" has no icons to fall back on.
            expect(await fit({}, ["look-rest-long"])).toBe("look-fit-none");
        } finally {
            if (scrollWidth) {
                Object.defineProperty(HTMLElement.prototype, "scrollWidth", scrollWidth);
            }
        }
    });

    it("gives the time after the next departure from one that will leave, not a cancelled one", async () => {
        const element = await card(
            hass({ "sensor.kauppatori": [departure("a", 5), departure("b", 10, { cancelled: true }), departure("c", 20)] }),
            { layout: "compact" },
        );
        const clock = new Date(NOW + 20 * 60_000).toLocaleTimeString("fi", {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "Europe/Helsinki",
        });
        expect(text(element.shadowRoot!.querySelector(".c-then"))).toBe(`sitten ${clock}`);
    });

    it("gives its fixed height as the card size, and doesn't refuse a rows value it doesn't read", async () => {
        expect((await card(state(), { layout: "line" })).getCardSize()).toBe(2);
        expect((await card(state(), { layout: "compact", ...twoStops })).getCardSize()).toBe(4);
        expect(() =>
            document
                .createElement("departures-card")
                .setConfig({ type: "custom:departures-card", entities: ["sensor.a"], layout: "line", rows: 1 } as never),
        ).not.toThrow();
        expect(() =>
            document
                .createElement("departures-card")
                .setConfig({ type: "custom:departures-card", entities: ["sensor.a"], rows: 1 } as never),
        ).toThrow();
    });

    it("warns of a sensor that can't be shown while the others can, with why as its tooltip", async () => {
        const down = () => hass({ "sensor.kauppatori": [departure("a", 5), departure("b", 15)], "sensor.rautatieasema": "unavailable" });
        const why = `${translate("fi", "common.away_one")}\nsensor.rautatieasema`;
        const combined = (await card(down(), { layout: "compact", combine: true, ...twoStops })).shadowRoot!;
        expect(combined.querySelector(".c-row .c-alert")!.getAttribute("title")).toBe(why);
        document.body.innerHTML = "";
        const line = (await card(down(), { layout: "line", ...twoStops })).shadowRoot!;
        expect(line.querySelector(".look-rest-long > .look-rest-icon")!.getAttribute("title")).toBe(why);
        expect(line.querySelector(".look-rest-short > .look-rest-icon")).not.toBeNull();
        document.body.innerHTML = "";
        const fine = (await card(state(), { layout: "line", ...twoStops })).shadowRoot!;
        expect(fine.querySelector(".look-rest-long > .look-rest-icon")).toBeNull();
    });

    it("moves a single stop's subtitle under the destination only when the header row can't fit it", async () => {
        const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));
        const scrollWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "scrollWidth");
        Object.defineProperty(HTMLElement.prototype, "scrollWidth", {
            configurable: true,
            get(this: HTMLElement) {
                return this.classList.contains("look-title") ? 500 : 0;
            },
        });
        try {
            const element = await card(state(), { layout: "compact", entities: [{ entity: "sensor.kauppatori", subtitle: "keskustaan" }] });
            for (let frame = 0; frame < 3; frame++) {
                await nextFrame();
                await element.updateComplete;
            }
            expect(element.shadowRoot!.querySelector(".head-sub")).toBeNull();
            expect(text(element.shadowRoot!.querySelector(".c-sub"))).toBe("keskustaan");
        } finally {
            if (scrollWidth) {
                Object.defineProperty(HTMLElement.prototype, "scrollWidth", scrollWidth);
            }
        }
    });

    it("refuses an unknown layout", () => {
        const element = document.createElement("departures-card");
        expect(() => element.setConfig({ type: "custom:departures-card", entities: ["sensor.a"], layout: "overview" } as never)).toThrow(
            translate(browserLanguage(), "common.invalid_layout"),
        );
    });

    it("leaves the default layout out of the configuration", () => {
        const form = formData({ type: "custom:departures-card", entities: ["sensor.a"] });
        expect(form.layout).toBe("full");
        expect(configFromForm({ ...form, layout: "full" } as never)).not.toHaveProperty("layout");
        expect(configFromForm({ ...form, layout: "line" } as never)).toMatchObject({ layout: "line" });
    });
});
