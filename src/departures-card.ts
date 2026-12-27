/**
 * A dashboard card for the next departures from stops, railway stations and airports, from any sensor that
 * writes the departures format (docs/departures-format.md).
 *
 * Each sensor is a stop: its next departure large, with a countdown, and the ones after it as rows. One stop, or all of
 * them as one list by time, has its name as the card's title. Two stops or more are panels, side by side when the card
 * is wide enough for two and one above the other otherwise.
 */
import { LitElement, css, html, nothing } from "lit";
import type { CSSResultGroup, PropertyValues, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";

import { CARD_VERSION, DEFAULT_DEPARTURES, MODE_ICONS, TICK_MS } from "./const";
import {
    badgeColors,
    clock,
    dayLabel,
    delayMinutes,
    departuresSensors,
    isDeparturesSensor,
    minutesUntil,
    sectionsOf,
    shownDepartures,
    statedDirection,
    stopNotices,
    visibleDepartures,
} from "./departures";
import "./editor";
import { ScrollFade, fadeStyles } from "./fade";
import type { HassEntity, HomeAssistant } from "./hass";
import { cardSize, filledHeights, gridRows, heightStyle, removedOptions, rowsHeight, validHeight, validRows, wholeRows } from "./list-size";
import { MIN_COLUMNS, compactRows, layoutStyles, rowsPx, soonest } from "./layouts";
import { idsInfo, lineRest, lookHeader, lookLine, lookMessage, lookScroll, markBar, measureLine, nothingToShow, problem } from "./look";
import type { LineFit, LinePart } from "./look";
import { browserLanguage, translate } from "./localize/localize";
import { DEFAULT_TIME_DISPLAYS, DESTINATIONS, ICON_MODES, LAYOUTS, NOTICE_MODES, iconModeOf } from "./types";
import type { Departure, DeparturesCardConfig, Layout, NoticeMode, SectionConfig, ShownDeparture } from "./types";

/**
 * The least rows the card can be held to: its title and the next departure, at the narrowest its columns give, with the
 * rest scrolling under them.
 */
const MIN_ROWS = 2;

/** Under this width of card its padding is 12 px, as the look's. */
const NARROW_PX = 400;

/** Room for a measure read in fractions of a pixel, smaller than the 1/64 px a browser lays out in. */
const SLACK_PX = 0.01;

const px = (value: string) => parseFloat(value) || 0;

/** Whether the browser has the Popover API, which a departure's popup needs. */
function hasPopovers(): boolean {
    return "showPopover" in HTMLElement.prototype;
}

/** Where a departure leaves from or an arrival is met, when its line shows it: not for a cancelled one. */
function shownPlatform(departure: ShownDeparture): string | undefined {
    return departure.cancelled ? undefined : departure.platform || undefined;
}

/** An arrow up for leaving and down for coming in, for a mode with no icons of its own: no icon shows a train or a ship
 * arriving. One shape both ways, so a column of them stays straight, as a pair of mirrored shapes doesn't. */
const DOORS = { departing: "mdi:arrow-up-circle-outline", arriving: "mdi:arrow-down-circle-outline" };

/** The icons that show which way a departure goes, for the modes that always show it. */
const DIRECTION_ICONS: Record<string, { departing: string; arriving: string }> = {
    plane: { departing: "mdi:airplane-takeoff", arriving: "mdi:airplane-landing" },
    train: DOORS,
};

/** The card's own options that 3.0.0 took away: full_texts for `destination`, show_notices for `notices`. */
const OWN_REMOVED_OPTIONS = ["full_texts", "show_notices"];

/** Before what the card says when a stop has nothing coming. */
const NOTHING_ICON = "mdi:timetable";

/** Why a sensor can't be shown: there is none, it isn't a departures sensor, or it has no data right now. */
type Reason = "missing" | "wrong" | "unavailable";

const REASONS: Reason[] = ["missing", "wrong", "unavailable"];

/** The icon before why a stop can't be shown, as the shared problems have them. */
const REASON_ICONS: Record<Reason, string> = {
    missing: "mdi:help-circle-outline",
    wrong: "mdi:help-circle-outline",
    unavailable: "mdi:cloud-off-outline",
};

/** Sensors that can't be shown for the same reason. */
interface Trouble {
    reason: Reason;
    ids: string[];
}

/**
 * A stop as the card draws it: what heads it, the sensor its notices' popup is known by, its notices, its departures
 * with the sensor that keys them and where each came from, the sensors that can't be shown, whether that is all of them,
 * and its whole body for `full`, drawn only when asked, as a drawn departure is kept for its popup. One without a name
 * has no heading.
 */
interface Stop {
    name: string;
    subtitle: string;
    entity: string;
    notices: string[];
    attribution?: string;
    departures: ShownDeparture[];
    keyEntity: string;
    attributionFor: (departure: ShownDeparture) => string | undefined;
    troubles: Trouble[];
    broken: boolean;
    arrivals: boolean;
    body: () => TemplateResult | TemplateResult[];
}

/** A stop's notices behind its button, for their popup. */
interface NoticeSet {
    name: string;
    notices: string[];
    attribution?: string;
}

/** A departure drawn, for its popup: the departure, and the attribution of the sensor it came from. */
interface Shown {
    departure: ShownDeparture;
    attribution?: string;
}

console.info(
    `%c  DEPARTURES-CARD \n%c  ${CARD_VERSION}    `,
    "color: orange; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray",
);

interface CardRegistration {
    type: string;
    name: string;
    description: string;
    documentationURL?: string;
    preview?: boolean;
}

const registry = window as unknown as { customCards?: CardRegistration[] };
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
    type: "departures-card",
    name: translate(browserLanguage(), "common.name"),
    description: translate(browserLanguage(), "common.description"),
    documentationURL: "https://github.com/jesmak/departures-card",
    preview: true,
});

@customElement("departures-card")
export class DeparturesCard extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    /** Set by the dashboard: "grid" in a sections view. */
    @property({ attribute: false }) public layout?: string;
    @state() private config?: DeparturesCardConfig;
    /** Under 400 px of card, which gives it the look's narrower padding. */
    @state() private narrow = false;
    /** How `line` says the rest: in words while they fit, as icons with their countdowns, or not at all. */
    @state() private lineFit: LineFit = { rest: "words", label: true };
    /** Compact's subtitle under the destination, as the header row can't fit it beside a long name. */
    @state() private subBelow = false;
    /** Departure times the user has switched away from the configured default. */
    @state() private toggledTimes = new Set<string>();

    /** The departure whose details are open in the popup, by its key. */
    @state() private open?: string;

    /** The departures drawn, by their keys, for the popup. */
    private readonly shown = new Map<string, Shown>();
    /** The stops' notices behind their buttons, by their popups' keys. */
    private readonly noticeSets = new Map<string, NoticeSet>();
    /** The departure whose popup the click under way has just closed, so the same click doesn't open it again. */
    private dismissed?: string;
    private readonly hideDetails = (): void => this.renderRoot.querySelector<HTMLElement>(".details")?.hidePopover();
    private ticker?: ReturnType<typeof setInterval>;
    // A new width may fit compact's subtitle in the header again, so it goes back there to be measured.
    private readonly resizes = new ResizeObserver(() => {
        this.subBelow = false;
        this.measureSoon();
    });
    private frame?: number;

    constructor() {
        super();
        // Fades the edges of what scrolls, through the card's own lifecycle: the panels, or one stop's later departures.
        new ScrollFade(
            this,
            () => this.renderRoot.querySelectorAll<HTMLElement>(".look-scroll"),
            () => this.config?.hide_scrollbar === true,
        );
    }

    public static getConfigElement(): HTMLElement {
        return document.createElement("departures-card-editor");
    }

    /** Offers the first departures sensor there is when the card is added from the picker. */
    public static getStubConfig(hass?: HomeAssistant): Record<string, unknown> {
        return { entities: hass ? departuresSensors(hass).slice(0, 1) : [] };
    }

    public setConfig(config: DeparturesCardConfig): void {
        // One sensor may be written without a list around it.
        const entities: unknown = typeof config?.entities === "string" ? [config.entities] : config?.entities;
        // An empty list is the picker's stub when there is no departures sensor yet, and the card says so.
        if (!config || !Array.isArray(entities) || (entities.length > 0 && sectionsOf(entities).length === 0)) {
            throw new Error(translate(browserLanguage(), "common.invalid_configuration"));
        }
        if (config.title != null && typeof config.title !== "string") {
            throw new Error(translate(browserLanguage(), "common.invalid_title"));
        }
        if (config.icon != null && typeof config.icon !== "string") {
            throw new Error(translate(browserLanguage(), "common.invalid_icon"));
        }
        if (config.icon_mode != null && !ICON_MODES.includes(config.icon_mode)) {
            throw new Error(translate(browserLanguage(), "common.invalid_icon_mode"));
        }
        if (config.default_time_display != null && !DEFAULT_TIME_DISPLAYS.includes(config.default_time_display)) {
            throw new Error(translate(browserLanguage(), "common.invalid_time_display"));
        }
        // An empty `departures:` in YAML is null, the default as a missing one is.
        if (config.departures != null && !(Number.isInteger(config.departures) && config.departures >= 1)) {
            throw new Error(translate(browserLanguage(), "common.invalid_departures"));
        }
        // The card's own options gone in 3.0.0, for destination and notices, after the list cards' shared ones.
        const removed = [...removedOptions(config), ...OWN_REMOVED_OPTIONS.filter((name) => name in config)];
        if (removed.length > 0) {
            throw new Error(translate(browserLanguage(), "common.removed_options").replace("{options}", removed.join(", ")));
        }
        if (config.layout != null && !LAYOUTS.includes(config.layout)) {
            throw new Error(translate(browserLanguage(), "common.invalid_layout"));
        }
        if (config.destination != null && !DESTINATIONS.includes(config.destination)) {
            throw new Error(translate(browserLanguage(), "common.invalid_destination"));
        }
        if (config.notices != null && !NOTICE_MODES.includes(config.notices)) {
            throw new Error(translate(browserLanguage(), "common.invalid_notices"));
        }
        // Compact and line have heights of their own and don't read these, so a value left for going back isn't refused.
        const full = (config.layout ?? "full") === "full";
        if (full && !validRows(config, MIN_ROWS)) {
            throw new Error(translate(browserLanguage(), "common.invalid_rows").replace("{min}", String(MIN_ROWS)));
        }
        if (full && !validHeight(config, MIN_ROWS)) {
            throw new Error(translate(browserLanguage(), "common.invalid_height").replace("{min}", String(rowsHeight(MIN_ROWS))));
        }
        this.toggledTimes = new Set();
        this.config = { ...config, entities };
    }

    /** One list only from two different sensors or more: one sensor given twice has nothing to merge. */
    private get combines(): boolean {
        return !!this.config?.combine && new Set(sectionsOf(this.config.entities).map((section) => section.entity)).size > 1;
    }

    /** Two stops or more, each in a panel of its own. */
    private get panels(): boolean {
        return !this.combines && sectionsOf(this.config?.entities).length > 1;
    }

    /** Behind a button only where a popup can show them, as without the Popover API the button could open nothing. */
    private get noticeMode(): NoticeMode {
        const mode = this.config?.notices ?? "shown";
        return mode === "button" && !hasPopovers() ? "shown" : mode;
    }

    /**
     * In a masonry view's units of 50 px. Held, the height it is held to; otherwise the title, and each stop's heading,
     * next departure and later rows, with what a panel adds.
     */
    public getCardSize(): number {
        if (!this.config) {
            return 1;
        }
        const layout = this.layoutOf();
        if (layout !== "full") {
            return Math.ceil((layout === "line" ? 56 : rowsPx(this.compactRowsOf())) / 50);
        }
        if (heightStyle(this.config, this.layout) !== "") {
            return cardSize(this.config);
        }
        const rows = this.config.departures ?? DEFAULT_DEPARTURES;
        const stops = this.combines ? 1 : Math.max(1, sectionsOf(this.config.entities).length);
        const two = this.config.destination === "own_line";
        const stop = 30 + (two ? 68 : 44) + (rows > 1 ? 10 + (two ? 48 : 32) * (rows - 1) : 0) + (this.panels ? 18 : 0);
        return Math.ceil((32 + 40 + stops * stop) / 50);
    }

    /**
     * In a sections view `full` takes a whole section and is never narrower: a departure keeps to one line, and narrower
     * than a section a flight's number, delay and gate leave its destination no room. With no rows or height of its own
     * it follows its content, which the layout tab calls automatic. Compact and line have fixed rows and narrower minimums.
     */
    public getGridOptions(): Record<string, unknown> {
        const layout = this.layoutOf();
        if (layout !== "full") {
            const fixed = layout === "line" ? 1 : this.compactRowsOf();
            return { columns: 12, min_columns: MIN_COLUMNS[layout], rows: fixed, min_rows: fixed, max_rows: fixed };
        }
        const rows = gridRows(this.config ?? {});
        return { columns: 12, min_columns: MIN_COLUMNS.full, min_rows: MIN_ROWS, ...(rows === undefined ? {} : { rows }) };
    }

    /** The countdowns run on between the sensor's updates, so the card redraws itself while it is on the page. */
    public connectedCallback(): void {
        super.connectedCallback();
        // Back on the page, such as from another view, its countdowns are as old as when it left.
        this.requestUpdate();
        this.ticker = setInterval(() => this.requestUpdate(), TICK_MS);
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        clearInterval(this.ticker);
        this.resizes.disconnect();
        cancelAnimationFrame(this.frame ?? 0);
        window.removeEventListener("scroll", this.hideDetails, true);
        // Taken off the page, a showing popup is hidden without a toggle event, so back on it the first click would only
        // close what is already closed.
        this.open = undefined;
        this.dismissed = undefined;
    }

    protected updated(): void {
        // An update already queued still runs after the card has left the page, and must not start watching again.
        if (!this.isConnected) {
            return;
        }
        const card = this.renderRoot.querySelector("ha-card");
        if (card) {
            this.resizes.observe(card);
        }
        this.measureSoon();
        // A departure that has left the list takes its popup with it.
        if (this.open && !this.shown.has(this.open) && !this.noticeSets.has(this.open)) {
            this.hideDetails();
        }
    }

    /**
     * Measured after every render and every change in the card's size, on the next frame and once however often it is
     * asked. ha-card draws the slot the content sits in only after this card's update, and until then nothing in it has
     * a size. A hidden card measures nothing, and measures again when it is shown, as its size changes.
     */
    private measureSoon(): void {
        cancelAnimationFrame(this.frame ?? 0);
        this.frame = requestAnimationFrame(() => {
            markBar(this, this.renderRoot.querySelector<HTMLElement>(".look-scroll"));
            const width = this.renderRoot.querySelector<HTMLElement>("ha-card")?.offsetWidth ?? 0;
            if (width > 0 && width < NARROW_PX !== this.narrow) {
                this.narrow = !this.narrow;
                return;
            }
            if (this.fitLine() || this.fitHeader()) {
                return;
            }
            this.alignBadges();
            this.alignEnds();
            this.fillRows();
        });
    }

    /**
     * Following its content in a sections view, the card ends on a whole row, so the cards under it stay on the rows. The
     * room that leaves is under the stops. Held, by rows or a height, it is that tall and its stops scroll.
     */
    private fillRows(): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        const stops = card?.querySelector<HTMLElement>(":scope > .stops");
        if (!card) {
            return;
        }
        if (this.layout !== "grid" || heightStyle(this.config ?? {}, this.layout) !== "" || this.layoutOf() !== "full") {
            card.style.minHeight = "";
            return;
        }
        if (!stops) {
            // A problem fills the card, so the card is measured without the height it was given the last time.
            card.style.minHeight = "";
            card.style.minHeight = `${wholeRows(card.getBoundingClientRect().height - SLACK_PX)}px`;
            return;
        }
        const box = card.getBoundingClientRect();
        const style = getComputedStyle(card);
        const listBox = stops.getBoundingClientRect();
        // A scroll height is a whole number, so stops that show all of their content are measured by their box.
        const tall = stops.scrollHeight > stops.clientHeight ? stops.scrollHeight : listBox.height;
        const rest = listBox.top - box.top + px(style.paddingBottom) + px(style.borderBottomWidth) - SLACK_PX;
        card.style.minHeight = `${filledHeights(rest, tall, Infinity).card}px`;
    }

    /**
     * A stop's later departures get times and badges as wide as its widest, so their lines and destinations line up:
     * a time with its day in front is wider than one without, and line names such as AY907 and SK9709 differ in width.
     * Measured afresh each time, so the columns can also get narrower.
     */
    private alignBadges(): void {
        // Compact's rows are one column too, so their destinations start together.
        for (const rows of this.renderRoot.querySelectorAll<HTMLElement>(".rows, .c-stops")) {
            for (const [part, property] of [
                [".time, .time-toggle", "--time-width"],
                [".badge", "--badge-width"],
            ]) {
                rows.style.removeProperty(property);
                // The layout width, not the drawn one, which a dialog opening with a scale animation would shrink. With its
                // fractions and rounded up, so every one gets exactly the widest one's width.
                const widths = [...rows.querySelectorAll<HTMLElement>(part)].map((each) => parseFloat(getComputedStyle(each).width) || 0);
                const widest = Math.ceil(Math.max(0, ...widths));
                if (widest > 0) {
                    rows.style.setProperty(property, `${widest}px`);
                }
            }
        }
    }

    /**
     * The next departure's countdown and the rows' last column, each pulled out past its box by the room the font leaves
     * after its last character, so its last stroke ends at the card's edge. At 32 px a 1 leaves 3 px, which shows
     * against the edge, and no CSS trims text from the side.
     */
    private alignEnds(): void {
        const context = document.createElement("canvas").getContext("2d");
        for (const end of this.renderRoot.querySelectorAll<HTMLElement>(".next .countdown, .row .end, .c-count")) {
            end.style.removeProperty("margin-inline-end");
            const walker = document.createTreeWalker(end, NodeFilter.SHOW_TEXT);
            let last: Text | undefined;
            for (let node = walker.nextNode(); node; node = walker.nextNode()) {
                if (node.textContent?.trim()) {
                    last = node as Text;
                }
            }
            const text = last?.textContent?.trimEnd() ?? "";
            if (!context || !last?.parentElement || !text) {
                continue;
            }
            const range = document.createRange();
            range.setStart(last, text.length - 1);
            range.setEnd(last, text.length);
            const style = getComputedStyle(last.parentElement);
            context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
            const room = range.getBoundingClientRect().width - context.measureText(text.slice(-1)).actualBoundingBoxRight;
            if (room > 0) {
                end.style.marginInlineEnd = `${-room}px`;
            }
        }
    }

    protected shouldUpdate(changed: PropertyValues): boolean {
        const previous = changed.get("hass") as HomeAssistant | undefined;
        // The layout decides whether the card is held to a height, so it redraws the card whatever else arrives with it.
        if (changed.size > 1 || !this.config || !changed.has("hass") || !previous) {
            return true;
        }
        // Home Assistant hands the card every state change in the house; only its own sensors, the language and the locale
        // (the time zone with it) matter.
        return (
            previous.locale !== this.hass?.locale ||
            previous.language !== this.hass?.language ||
            sectionsOf(this.config.entities).some(({ entity }) => previous.states[entity] !== this.hass?.states[entity])
        );
    }

    /**
     * The title the card shows: its own, nothing for one of spaces, and when left empty the stop's name for one stop or
     * one list, which then has no heading of its own, or a word for stops, as for one whose sensor isn't there to name it.
     */
    private titleOf(stops: Stop[]): { title?: string; stop?: Stop } {
        const title = this.config?.title;
        if (typeof title === "string" && title !== "") {
            return title.trim() ? { title } : {};
        }
        if (title === "") {
            return {};
        }
        return stops.length === 1 && stops[0].name ? { stop: stops[0] } : { title: this.text("common.stops") };
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass || !this.config) {
            return nothing;
        }
        const sections = sectionsOf(this.config.entities);
        this.shown.clear();
        this.noticeSets.clear();
        const stops =
            sections.length === 0 ? [] : this.combines ? [this.combined(sections)] : sections.map((section) => this.section(section));
        const { title, stop } = this.titleOf(stops);
        const layout = this.layoutOf();
        const trouble = this.wholeTrouble(stops, layout === "line");
        if (layout === "line") {
            return html`${trouble ? html`<ha-card class="line look-line">${trouble}</ha-card>` : this.renderLine(stops)}${this.details()}`;
        }
        const icon = this.headerIcon(this.soonestOf(stops));
        // An icon keeps its header without a title.
        const header = !stop && (title || icon !== nothing) ? (title ?? "") : undefined;
        const headerRow = stop
            ? html`<div class="look-header">
                  ${icon}
                  <div class="head-text">
                      <span class="look-title" title=${stop.name}>${stop.name}</span>
                      ${
                          !trouble && stop.subtitle && (layout === "full" || !this.subBelow)
                              ? html`<span class="head-sub" title=${stop.subtitle}>${stop.subtitle}</span>`
                              : nothing
                      }
                  </div>
                  ${layout === "full" ? this.noticeButton(stop) : nothing}
              </div>`
            : header !== undefined
              ? html`<div class="look-header">${icon}<span class="look-title" title=${header}>${header}</span></div>`
              : nothing;
        const titled = headerRow !== nothing;
        if (layout === "compact") {
            return html`
                <ha-card
                    class="compact ${this.narrow ? "narrow" : ""} ${titled ? "titled" : ""}"
                    style="height:${rowsPx(this.compactRowsOf())}px"
                >
                    ${headerRow} ${trouble ?? html`<div class="c-stops">${stops.map((each) => this.compactRow(each, each === stop))}</div>`}
                </ha-card>
                ${this.details()}
            `;
        }
        const classes = [
            heightStyle(this.config, this.layout) ? "held" : "follows",
            this.config.destination === "own_line" && "two-lines",
            this.narrow && "narrow",
            this.panels && "panels",
            titled && "titled",
            stop && "stop-title",
        ]
            .filter(Boolean)
            .join(" ");
        return html`
            <ha-card class=${classes} style=${heightStyle(this.config, this.layout)}>
                ${headerRow}
                ${
                    trouble ??
                    html`<div class="stops ${this.panels ? "look-scroll" : ""}">
                        ${stops.map(
                            (each) =>
                                html`<section class=${this.panels ? "panel" : ""}>
                                    ${each === stop || !each.name ? nothing : this.heading(each)} ${each.body()}
                                </section>`,
                        )}
                    </div>`
                }
            </ha-card>
            ${this.details()}
        `;
    }

    /**
     * What keeps the whole card from showing anything: no stops yet, or none that can be shown. Stops that can't be shown
     * for different reasons are told of by the reason that takes a change in the card's settings.
     */
    private wholeTrouble(stops: Stop[], beside: boolean): TemplateResult | undefined {
        if (stops.length === 0) {
            return problem("setup", this.text("common.no_entities"), { beside });
        }
        if (!stops.every((stop) => stop.broken)) {
            return undefined;
        }
        const [{ reason, ids }] = this.byReason(stops.flatMap((stop) => stop.troubles));
        return reason === "unavailable"
            ? problem("unavailable", this.text("common.unavailable"), { beside })
            : problem("missing", this.troubleText({ reason, ids }), { ids, beside });
    }

    /** The troubles with one for each reason, each sensor once. */
    private byReason(troubles: Trouble[]): Trouble[] {
        return REASONS.map((reason) => ({
            reason,
            ids: [...new Set(troubles.filter((trouble) => trouble.reason === reason).flatMap((trouble) => trouble.ids))],
        })).filter(({ ids }) => ids.length > 0);
    }

    private section(section: SectionConfig): Stop {
        const entity = this.hass?.states[section.entity];
        const direction = statedDirection(entity);
        // A sensor that says its direction gets it as its subtitle, as an airport's two boards would otherwise read alike.
        const subtitle = section.subtitle || (direction ? this.text(`common.${direction}`) : "");
        const arrivals = direction === "arrivals";
        const stop = {
            name: this.stopName(section),
            subtitle,
            entity: section.entity,
            notices: [],
            keyEntity: section.entity,
            arrivals,
            departures: [],
            attributionFor: () => undefined,
        };
        const reason = this.reasonFor(entity);
        if (reason || !entity) {
            const trouble: Trouble = { reason: reason ?? "missing", ids: [section.entity] };
            return {
                ...stop,
                troubles: [trouble],
                broken: true,
                body: () => this.troubleLine(trouble, this.stopTrouble(trouble), this.stopIds(stop.name, trouble)),
            };
        }
        const attribution = this.attributionOf(entity);
        const notices = this.noticesOf([entity]);
        const departures = shownDepartures(section.entity, entity, false);
        return {
            ...stop,
            notices,
            attribution,
            departures,
            attributionFor: () => attribution,
            troubles: [],
            broken: false,
            body: () => this.list([entity], notices, departures, () => attribution, arrivals),
        };
    }

    /** A stop's notices, each once, unless they are hidden. */
    private noticesOf(entities: HassEntity[]): string[] {
        return this.config?.notices === "hidden" ? [] : [...new Set(entities.flatMap((entity) => stopNotices(entity.attributes.notices)))];
    }

    /**
     * Every sensor as one list by time, each once however often it is listed. It is named by the stops it shows once
     * each, and their direction when they all state the same one; the sections' own subtitles belong to sections. Sensors
     * that can't be shown are counted on a line over the list, one for each reason. Rows say which way they go only when
     * both directions are in the list.
     */
    private combined(sections: SectionConfig[]): Stop {
        const unique = sections.filter((section, index) => sections.findIndex((other) => other.entity === section.entity) === index);
        const shown: Array<{ section: SectionConfig; entity: HassEntity }> = [];
        const found: Trouble[] = [];
        for (const section of unique) {
            const entity = this.hass?.states[section.entity];
            const reason = this.reasonFor(entity);
            if (entity && !reason) {
                shown.push({ section, entity });
            } else {
                found.push({ reason: reason ?? "missing", ids: [section.entity] });
            }
        }
        const troubles = this.byReason(found);
        const entities = shown.map(({ entity }) => entity);
        const directions = new Set(entities.map((entity) => statedDirection(entity)));
        const [direction] = directions;
        const subtitle = directions.size === 1 && direction ? this.text(`common.${direction}`) : "";
        const names = [
            ...new Set(
                (shown.length ? shown.map(({ section }) => section) : unique).map((section) => this.stopName(section)).filter(Boolean),
            ),
        ];
        const first = (shown[0]?.section ?? unique[0]).entity;
        const arrivals = directions.size === 1 && direction === "arrivals";
        const stop = {
            name: names.join(", "),
            subtitle,
            entity: first,
            notices: [],
            keyEntity: first,
            arrivals,
            troubles,
            broken: !shown.length,
        };
        if (!shown.length) {
            // Every stop is this one, so the card says what is wrong in their place.
            return { ...stop, departures: [], attributionFor: () => undefined, body: () => [] };
        }
        const attributions = new Map<string, string | undefined>();
        const departures = shown.flatMap(({ section, entity }) => {
            const list = shownDepartures(section.entity, entity, true);
            list.forEach((departure) => attributions.set(departure.key, this.attributionOf(entity)));
            return list;
        });
        const both = new Set(departures.map((departure) => departure.direction)).size > 1;
        const notices = this.noticesOf(entities);
        const attribution = [...new Set(entities.map((entity) => this.attributionOf(entity)).filter(Boolean))].join(" · ") || undefined;
        return {
            ...stop,
            notices,
            attribution,
            departures,
            attributionFor: (departure) => attributions.get(departure.key),
            body: () => [
                ...troubles.map((trouble) => this.troubleLine(trouble, this.troubleText(trouble))),
                this.list(entities, notices, departures, (departure) => attributions.get(departure.key), arrivals, both),
            ],
        };
    }

    private attributionOf(entity: HassEntity): string | undefined {
        const attribution = entity.attributes.attribution;
        return typeof attribution === "string" && attribution.trim() ? attribution : undefined;
    }

    /** A stop's name: the section's own, the stop's, the sensor's, or none when there is no sensor to name it. */
    private stopName(section: SectionConfig): string {
        const state = this.hass?.states[section.entity];
        return (
            section.name ||
            (state?.attributes.stop_name as string | undefined) ||
            (state && this.hass?.formatEntityName?.(state, [{ type: "device" }, { type: "entity" }])) ||
            (state?.attributes.friendly_name as string | undefined) ||
            ""
        );
    }

    /** The departure that leaves first of all the stops, whose mode is the automatic icon. */
    private soonestOf(stops: Stop[]): ShownDeparture | undefined {
        const nexts = stops.map((stop) => visibleDepartures(stop.departures, Date.now(), 1, true).next);
        return nexts[soonest(nexts)];
    }

    /**
     * The icon before the title, in the header row whenever there is one, and alone in it when the card has no title. The
     * line has the same. Its picture is the next departure's mode unless the user has chosen one, or none.
     */
    private headerIcon(next?: ShownDeparture): TemplateResult | typeof nothing {
        const config = this.config;
        const icon = config && iconModeOf(config) === "custom" ? config.icon : ((next && MODE_ICONS[next.mode]) ?? MODE_ICONS.other);
        return icon ? html`<span class="look-disc"><ha-icon icon=${icon}></ha-icon></span>` : nothing;
    }

    /** A stop's heading, which names it and opens nothing: the first line of its panel, or under the card's own title. */
    private heading(stop: Stop): TemplateResult {
        return html`
            <div class="heading-row">
                <div class="heading">
                    <span class="name" title=${stop.name}>${stop.name}</span>
                    ${stop.subtitle ? html`<span class="subtitle" title=${stop.subtitle}>${stop.subtitle}</span>` : nothing}
                </div>
                ${this.noticeButton(stop)}
            </div>
        `;
    }

    /**
     * With `notices: button`, a stop's notices behind a button at the end of its heading, which opens them in a popup as a
     * departure's line opens its own. It takes no room of its own, so a notice coming or going never moves the departures.
     */
    private noticeButton(stop: Stop): TemplateResult | typeof nothing {
        if (this.noticeMode !== "button" || !stop.notices.length) {
            return nothing;
        }
        const key = `notices#${stop.entity}`;
        this.noticeSets.set(key, { name: stop.name, notices: stop.notices, attribution: stop.attribution });
        const label = this.text("common.notices");
        return html`<button
            class="notice-button"
            title=${label}
            aria-label=${label}
            @click=${(event: Event) => this.showDetails(key, event.currentTarget as HTMLElement)}
        >
            <ha-icon icon="mdi:alert-outline"></ha-icon>${stop.notices.length > 1 ? html`<span>${stop.notices.length}</span>` : nothing}
        </button>`;
    }

    /** Why a sensor can't be shown, or nothing when it can. */
    private reasonFor(entity: HassEntity | undefined): Reason | undefined {
        if (!entity) {
            return "missing";
        }
        return entity.state === "unavailable" ? "unavailable" : isDeparturesSensor(entity) ? undefined : "wrong";
    }

    /** What is wrong with sensors, which are counted as the title doesn't name them. Their IDs are behind its info button. */
    private troubleText({ reason, ids }: Trouble): string {
        return ids.length === 1
            ? this.text(`common.${reason === "unavailable" ? "away" : reason}_one`)
            : this.text(`common.${reason === "unavailable" ? "away" : reason}`, { n: String(ids.length) });
    }

    /** The same for a stop that is already named, whose departures are then what isn't available. */
    private stopTrouble(trouble: Trouble): string {
        return trouble.reason === "unavailable" ? this.text("common.unavailable") : this.troubleText(trouble);
    }

    /** The IDs told of for one stop: none when it has its name and only lacks its data, as there is nothing to look up. */
    private stopIds(name: string, { reason, ids }: Trouble): string[] {
        return name && reason === "unavailable" ? [] : ids;
    }

    private troubleLine({ reason, ids }: Trouble, text: string, shownIds = ids): TemplateResult {
        return html`<div class="look-message">
            <ha-icon icon=${REASON_ICONS[reason]}></ha-icon>
            <div class="look-message-text">
                <span class="look-message-words">${text}</span> ${shownIds.length ? idsInfo(shownIds) : nothing}
            </div>
        </div>`;
    }

    /**
     * A stop's notices, its next departure large and the rest as rows. `mixed` is a list of both directions, where every
     * departure shows which way it goes.
     */
    private list(
        entities: HassEntity[],
        notices: string[],
        departures: ShownDeparture[],
        attribution: (departure: ShownDeparture) => string | undefined,
        arrivals: boolean,
        mixed = false,
    ): TemplateResult {
        // Behind a button they are in the heading instead.
        const shownNotices = this.noticeMode === "button" ? [] : notices;
        const { next, rest } = visibleDepartures(
            departures,
            Date.now(),
            this.config?.departures ?? DEFAULT_DEPARTURES,
            this.config?.show_cancelled !== false,
        );
        // Ids are unique within a sensor only, and two stops on a route list the same trip. The key names the first
        // sensor shown, so an open popup closes when that sensor drops out.
        const keyOf = (departure: ShownDeparture) => `${entities[0].entity_id}#${departure.key}`;
        for (const departure of next ? [next, ...rest] : rest) {
            this.shown.set(keyOf(departure), { departure, attribution: attribution(departure) });
        }
        // What the rows' last column is, when they all call it the same: a gate, a track.
        const labels = new Set(rest.filter(shownPlatform).map((departure) => this.platformLabel(departure)));
        return html`
            ${shownNotices.map(
                (notice) => html`<div class="stop-notice"><ha-icon icon="mdi:alert-outline"></ha-icon><span>${notice}</span></div>`,
            )}
            ${next ? this.next(next, keyOf(next), mixed) : nothing}
            ${
                rest.length
                    ? html`<div class="rule">${labels.size === 1 ? html`<span>${[...labels][0]}</span>` : nothing}</div>
                          <div class="rows ${this.panels ? "" : "look-scroll"}">
                              ${repeat(
                                  rest,
                                  (departure) => departure.key,
                                  (departure) => this.row(departure, keyOf(departure), mixed),
                              )}
                          </div>`
                    : nothing
            }
            ${
                !next && !rest.length
                    ? nothingToShow(NOTHING_ICON, this.text(arrivals ? "common.no_arrivals" : "common.no_departures"))
                    : nothing
            }
        `;
    }

    /**
     * The next departure: what, where to, and how soon, with its delay and gate under its destination. The rest is in
     * its popup, as a later departure's is.
     */
    private next(departure: ShownDeparture, key: string, mixed: boolean): TemplateResult {
        const countdown = this.countdown(departure);
        const beside = this.config?.destination === "own_line";
        return html`
            <button class="next" @click=${(event: Event) => this.showDetails(key, event.currentTarget as HTMLElement)}>
                <span class="countdown">${countdown}</span>
                ${this.badge(departure, "large")}
                <span class="next-text">
                    <span class="headsign" title=${departure.headsign ?? nothing}
                        >${this.destination(departure, true, mixed, !beside)}</span
                    >
                    <span class="meta"
                        >${beside ? this.statusIcon(departure, true, mixed) : nothing}${this.live(departure)}${this.end(departure, true)}</span
                    >
                </span>
            </button>
        `;
    }

    /**
     * A later departure's time, line and destination, and at its end how late it is and where it leaves from. Its time
     * button switches between the configured default and the other mode. One that has come in is dimmed.
     */
    private row(departure: ShownDeparture, key: string, mixed: boolean): TemplateResult {
        const cancelled = !!departure.cancelled;
        const arrived = !cancelled && !!departure.arrived;
        const beside = this.config?.destination === "own_line";
        const details = html`
            ${this.end(departure)} ${this.badge(departure, "small")} ${beside ? this.statusIcon(departure, mixed, mixed) : nothing}
            <span class="headsign" title=${departure.headsign ?? nothing}>${this.destination(departure, mixed, mixed, !beside)}</span>
        `;
        if (!cancelled) {
            return html`
                <div class="row toggling-time ${arrived ? "came-in" : ""}">
                    ${this.timeToggle(departure, key)}
                    <button class="row-details" @click=${(event: Event) => this.showDetails(key, event.currentTarget as HTMLElement)}>
                        ${details}
                    </button>
                </div>
            `;
        }
        return html`
            <button
                class="row ${cancelled ? "cancelled" : ""} ${arrived ? "came-in" : ""}"
                @click=${(event: Event) => this.showDetails(key, event.currentTarget as HTMLElement)}
            >
                ${this.end(departure)}
                <span class="time">${cancelled ? this.when(departure.scheduled, true) : this.when(departure.estimated)}</span>
                ${details}
            </button>
        `;
    }

    /** Switch one departure between its localized relative time and its estimated clock time. */
    private toggleTime(key: string): void {
        const toggledTimes = new Set(this.toggledTimes);
        if (toggledTimes.has(key)) {
            toggledTimes.delete(key);
        } else {
            toggledTimes.add(key);
        }
        this.toggledTimes = toggledTimes;
    }

    /** A departure's current time and an accessible action to switch between relative and clock time. */
    private timeToggle(departure: ShownDeparture, key: string, className = "time-toggle"): TemplateResult {
        const defaultClock = this.config?.default_time_display !== "relative";
        const showingClock = this.toggledTimes.has(key) ? !defaultClock : defaultClock;
        const time = showingClock ? this.when(departure.estimated) : this.relativeTime(departure.estimated);
        const action = this.text(showingClock ? "common.show_relative_time" : "common.show_clock_time");
        const classes = className === "time-toggle" ? className : `${className} time-toggle`;
        return html`<button class=${classes} title=${action} aria-label=${`${time}; ${action}`} @click=${() => this.toggleTime(key)}>
            ${time}
        </button>`;
    }

    /**
     * What ends a departure's line: that it is cancelled, or its delay and its gate or track, the numbers without their
     * words. The large departure also says that it is on time, where a row has only its live icon's place to say it in.
     */
    private end(departure: ShownDeparture, large = false): TemplateResult | typeof nothing {
        if (departure.cancelled) {
            return html`<span class="end"><span class="alert">${this.text("common.cancelled")}</span></span>`;
        }
        const minutes = delayMinutes(departure);
        const delay =
            large && departure.realtime && minutes === 0
                ? html`<span class="on-time">${this.text("common.on_time")}</span>`
                : this.delay(minutes);
        const platform = shownPlatform(departure);
        if (delay === nothing && !platform) {
            return nothing;
        }
        return html`<span class="end"
            >${delay}${delay !== nothing && platform ? html`<span class="separator">·</span>` : nothing}${
                platform ? html`<span class="platform">${platform}</span>` : nothing
            }</span
        >`;
    }

    /**
     * A destination with its icon, which stays with its first word when the text wraps. On two lines the icon is beside
     * the badge on the line above instead, so `icon` is false there.
     */
    private destination(departure: ShownDeparture, direction: boolean, mixed = false, icon = true): TemplateResult {
        const [first, ...rest] = (departure.headsign ?? "").split(" ");
        return html`<span class="first">${icon ? this.statusIcon(departure, direction, mixed) : nothing}${first}</span
            >${rest.length ? ` ${rest.join(" ")}` : ""}`;
    }

    /**
     * Which way a departure goes, in front of its destination or origin: a plane takes off or lands, a train leaves or
     * comes in by its arrow. Buses and the rest say it only in a list of both directions (`mixed`), by the arrow too.
     * The icon also tells of what is in the popup: in the info colour for a departure with a notice, in green for one
     * that has come in. A departure with a notice and no direction icon gets an info sign instead.
     */
    private statusIcon(departure: ShownDeparture, direction: boolean, mixed: boolean): TemplateResult | typeof nothing {
        const icons = direction ? (DIRECTION_ICONS[departure.mode] ?? (mixed ? DOORS : undefined)) : undefined;
        const tone = departure.cancelled ? "" : departure.notice ? "noted" : departure.arrived ? "landed" : "";
        if (icons) {
            const arriving = departure.direction === "arrivals";
            return html`<ha-icon
                class="direction ${tone}"
                icon=${arriving ? icons.arriving : icons.departing}
                title=${this.text(arriving ? "common.arriving" : "common.departing")}
            ></ha-icon>`;
        }
        return tone === "noted"
            ? html`<ha-icon class="direction noted" icon="mdi:information-outline" title=${departure.notice ?? ""}></ha-icon>`
            : nothing;
    }

    /**
     * Everything about a departure, in the popup its line opens: what it says in words, its times, where it leaves from,
     * and where the data comes from.
     */
    private details(): TemplateResult | typeof nothing {
        if (!hasPopovers()) {
            return nothing;
        }
        const shown = this.open ? this.shown.get(this.open) : undefined;
        const notices = this.open ? this.noticeSets.get(this.open) : undefined;
        return html`<div class="details" popover="auto" @beforetoggle=${this.detailsToggled}>
            ${shown ? this.detailsOf(shown) : notices ? this.noticesPopup(notices) : nothing}
        </div>`;
    }

    /** A stop's notices in full, opened from its heading's button. */
    private noticesPopup({ name, notices, attribution }: NoticeSet): TemplateResult {
        return html`
            <div class="details-title">
                <ha-icon class="notice-icon" icon="mdi:alert-outline"></ha-icon>
                <span class="headsign">${name}</span>
                <button class="close" title=${this.text("common.close")} aria-label=${this.text("common.close")} @click=${this.hideDetails}>
                    <ha-icon icon="mdi:close"></ha-icon>
                </button>
            </div>
            ${notices.map((notice) => html`<p class="notice-text">${notice}</p>`)}
            ${attribution ? html`<div class="attribution">${attribution}</div>` : nothing}
        `;
    }

    private detailsOf({ departure, attribution }: Shown): TemplateResult {
        const cancelled = !!departure.cancelled;
        const landed = !cancelled && !!departure.arrived;
        const words: TemplateResult[] = [];
        if (cancelled) {
            words.push(html`<span class="alert">${this.text("common.cancelled")}</span>`);
        }
        if (landed) {
            words.push(html`<span class="arrived">${this.text(departure.mode === "plane" ? "common.landed" : "common.arrived")}</span>`);
        }
        if (departure.notice) {
            words.push(html`<span class=${cancelled ? "alert" : "noted"}>${departure.notice}</span>`);
        }
        return html`
            <div class="details-title">
                ${this.badge(departure, "small")} <span class="headsign">${this.destination(departure, true)}</span>
                <button class="close" title=${this.text("common.close")} aria-label=${this.text("common.close")} @click=${this.hideDetails}>
                    <ha-icon icon="mdi:close"></ha-icon>
                </button>
            </div>
            <dl>
                ${
                    words.length
                        ? html`<dt>${this.text("common.status")}</dt>
                              <dd>${words.map((word, index) => html`${index ? ", " : nothing}${word}`)}</dd>`
                        : nothing
                }
                <dt>${this.text("common.scheduled")}</dt>
                <dd>${this.when(departure.scheduled)}</dd>
                ${
                    !cancelled && departure.realtime
                        ? html`<dt>${this.text("common.estimated")}</dt>
                              <dd>${this.live(departure)} ${this.when(departure.estimated)} ${this.delay(delayMinutes(departure))}</dd>`
                        : nothing
                }
                ${
                    !cancelled && departure.platform
                        ? html`<dt>${this.platformLabel(departure)}</dt>
                              <dd>${departure.platform}</dd>`
                        : nothing
                }
            </dl>
            ${attribution ? html`<div class="attribution">${attribution}</div>` : nothing}
        `;
    }

    /**
     * Opens a departure's popup under its line, or over it when there is no room under. It is in the top layer, so a
     * card held to a height doesn't clip it and nothing in the card moves. Without the Popover API there is no popup.
     */
    private async showDetails(key: string, line: HTMLElement): Promise<void> {
        if (!hasPopovers() || this.dismissed === key) {
            return;
        }
        // From the keyboard nothing has closed the popup before the click, as a pointer does.
        if (this.open === key) {
            this.hideDetails();
            return;
        }
        const showing = this.open !== undefined;
        this.open = key;
        await this.updateComplete;
        const popup = this.renderRoot.querySelector<HTMLElement>(".details");
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (!popup || !card) {
            return;
        }
        if (!showing) {
            popup.showPopover();
        }
        const margin = 8;
        const at = line.getBoundingClientRect();
        const box = card.getBoundingClientRect();
        const width = Math.min(box.width - 32, 360);
        popup.style.width = `${width}px`;
        // Centred on the panel it was opened from, or on the card without panels, and kept on the screen.
        const side = (this.panels && line.closest("section.panel")?.getBoundingClientRect()) || box;
        const left = side.left + (side.width - width) / 2;
        popup.style.left = `${Math.max(margin, Math.min(left, window.innerWidth - width - margin))}px`;
        const height = popup.offsetHeight;
        const under = at.bottom + 4;
        popup.style.top = `${under + height > window.innerHeight - margin ? Math.max(margin, at.top - height - 4) : under}px`;
        // It stays where it was opened, so it closes when anything scrolls from under it.
        window.addEventListener("scroll", this.hideDetails, { capture: true, passive: true });
    }

    /**
     * A click outside closes the popup before the click itself arrives. One on the popup's own line would open it
     * again, so that line is remembered until the click is over.
     */
    private readonly detailsToggled = (event: Event): void => {
        if ((event as ToggleEvent).newState !== "closed") {
            return;
        }
        window.removeEventListener("scroll", this.hideDetails, true);
        this.dismissed = this.open;
        this.open = undefined;
        setTimeout(() => (this.dismissed = undefined));
    };

    private layoutOf(): Layout {
        return this.config?.layout ?? "full";
    }

    /** The rows compact is fixed to: a row a stop, one for a list of them all, under the header row when there is one. */
    private compactRowsOf(): number {
        const config = this.config;
        if (!config) {
            return compactRows(1, true);
        }
        const title = config.title;
        const titled = !(typeof title === "string" && !title.trim()) || iconModeOf(config) === "auto" || !!config.icon;
        return compactRows(this.combines ? 1 : sectionsOf(config.entities).length, titled);
    }

    /** A stop's next departure and the one after it, the next kept for its popup. */
    private picked(stop: Stop): { next?: ShownDeparture; then?: ShownDeparture; key?: string } {
        const { next, rest } = visibleDepartures(stop.departures, Date.now(), 4, this.config?.show_cancelled !== false);
        if (!next) {
            return {};
        }
        const key = `${stop.keyEntity}#${next.key}`;
        this.shown.set(key, { departure: next, attribution: stop.attributionFor(next) });
        const then = rest.find(
            (departure) => !departure.cancelled && !departure.arrived && Date.parse(departure.estimated) >= Date.parse(next.estimated),
        );
        return { next, then, key };
    }

    /**
     * A compact row with no departure: why the stop can't be shown, or that nothing is coming, with the stop's name under
     * it where the header doesn't have it.
     */
    private emptyRow(stop: Stop, sub: string): TemplateResult {
        const [trouble] = stop.broken ? stop.troubles : [];
        const ids = trouble ? this.stopIds(stop.name, trouble) : [];
        const text = trouble ? this.stopTrouble(trouble) : this.text(stop.arrivals ? "common.no_arrivals" : "common.no_departures");
        return html`<div class="c-row c-msg">
            <ha-icon icon=${trouble ? REASON_ICONS[trouble.reason] : NOTHING_ICON}></ha-icon>
            <div class="c-what">
                <div class="look-message look-beside">
                    <div class="look-message-text">
                        <span class="look-message-words" title=${text}>${text}</span>
                        ${ids.length ? idsInfo(ids) : nothing}
                    </div>
                </div>
                ${sub ? html`<span class="c-sub" title=${sub}>${sub}</span>` : nothing}
            </div>
            ${stop.broken ? nothing : this.alert(stop.troubles)}
        </div>`;
    }

    /**
     * A compact row: the next departure's badge, its destination with the stop's name and subtitle under it, and its
     * countdown with the next time under it. The stop is named only where the header doesn't already.
     */
    private compactRow(stop: Stop, named: boolean): TemplateResult {
        const { next, then, key } = this.picked(stop);
        // Under a header that names the stop, its subtitle is here only when the header can't fit it beside the name.
        const sub = named ? (this.subBelow ? stop.subtitle : "") : [stop.name, stop.subtitle].filter(Boolean).join(" · ");
        if (!next || !key) {
            return this.emptyRow(stop, sub);
        }
        const details = html`
            ${this.badge(next, "large")}
            <span class="c-what">
                <span class="c-dest" title=${next.headsign ?? nothing}>${next.headsign ?? ""}</span>
                ${sub ? html`<span class="c-sub" title=${sub}>${sub}</span>` : nothing}
            </span>
            ${this.alert(stop.troubles)}
        `;
        const thenKey = then ? `${stop.keyEntity}#${then.key}` : undefined;
        return html`
            <div class="c-row">
                <button class="c-row-details" @click=${(event: Event) => this.showDetails(key, event.currentTarget as HTMLElement)}>
                    ${details}
                </button>
                <span class="c-when">
                    ${this.timeToggle(next, key, "c-count")}
                    <span class="c-then">
                        ${then ? html`${this.text("common.then")} ${this.timeToggle(then, thenKey!, "c-then-time")}` : nothing}
                    </span>
                </span>
            </div>
        `;
    }

    /**
     * `line`: one row, the soonest departure's destination and its countdown, with the other stops' countdowns at its
     * end while they fit, or for one stop the time after it. A tap opens the soonest departure's popup.
     */
    private renderLine(stops: Stop[]): TemplateResult {
        const picks = stops.map((stop) => this.picked(stop));
        const first = soonest(picks.map((pick) => pick.next));
        const fit = `look-fit-${this.lineFit.rest}`;
        // Every sensor that can't be shown, whether its stop has nothing else or it is one of a combined list.
        const troubles = this.byReason(stops.flatMap((stop) => stop.troubles));
        const alerts: LinePart[] = troubles.map((trouble) => ({ icon: REASON_ICONS[trouble.reason], title: this.troubleTitle(trouble) }));
        const { next, then, key } = first < 0 ? {} : picks[first];
        if (!next || !key) {
            const text = this.text(stops.every((stop) => stop.arrivals) ? "common.no_arrivals" : "common.no_departures");
            return html`<ha-card class="line">
                <div class="l-row look-line ${fit}">
                    ${this.headerIcon()}<span class="look-line-main l-msg" title=${text}>${text}</span> ${lineRest(alerts, this.lineFit)}
                </div>
            </ha-card>`;
        }
        const others = picks.filter((pick, index) => index !== first && pick.next).map((pick) => pick.next!);
        const parts: LinePart[] = others.length
            ? others.map((other) => ({
                  long: `${other.headsign ?? ""} ${this.countdownText(other)}`.trim(),
                  short: this.countdownText(other),
                  icon: MODE_ICONS[other.mode] ?? MODE_ICONS.other,
              }))
            : then
              ? [{ long: `${this.text("common.then")} ${this.countdownText(then)}` }]
              : [];
        const details = html`
            ${this.headerIcon(next)}
            <span class="look-line-main" title=${next.headsign ?? nothing}>${next.headsign ?? ""}</span>
        `;
        const rest = lineRest([...alerts, ...parts], this.lineFit);
        return html`<ha-card class="line">
            <div class="l-row look-line ${fit}">
                <button class="l-row-details" @click=${(event: Event) => this.showDetails(key, event.currentTarget as HTMLElement)}>
                    ${details}
                </button>
                ${this.timeToggle(next, key, "l-count")} ${rest}
            </div>
        </ha-card>`;
    }

    /**
     * Moves compact's subtitle under the destination when the header row cuts it or the stop's name beside it. True
     * when it moved, as the next render measures again.
     */
    private fitHeader(): boolean {
        if (this.layoutOf() !== "compact" || this.subBelow) {
            return false;
        }
        const cut = (part: HTMLElement | null) => !!part && part.scrollWidth > part.clientWidth + SLACK_PX;
        const sub = this.renderRoot.querySelector<HTMLElement>(".look-header .head-sub");
        if (sub && (cut(sub) || cut(this.renderRoot.querySelector<HTMLElement>(".look-header .look-title")))) {
            this.subBelow = true;
            return true;
        }
        return false;
    }

    /** Measures the line, as `measureLine()` says. True when its fit changed, as the next render measures again. */
    private fitLine(): boolean {
        if (this.layoutOf() !== "line") {
            return false;
        }
        const fit = measureLine(this.renderRoot, this.lineFit);
        if (fit.rest !== this.lineFit.rest || fit.label !== this.lineFit.label) {
            this.lineFit = fit;
            return true;
        }
        return false;
    }

    /** In a compact row that shows the list's other sensors, an icon for the ones that can't be shown. */
    private alert(troubles: Trouble[]): TemplateResult | typeof nothing {
        if (!troubles.length) {
            return nothing;
        }
        const why = troubles.map((trouble) => this.troubleTitle(trouble)).join("\n");
        return html`<ha-icon class="c-alert" icon=${REASON_ICONS[troubles[0].reason]} title=${why} aria-label=${why}></ha-icon>`;
    }

    /** The tooltip of an icon that tells of sensors that can't be shown, which has no room for the info button. */
    private troubleTitle(trouble: Trouble): string {
        return `${this.troubleText(trouble)}\n${trouble.ids.join(", ")}`;
    }

    /** How soon a departure leaves: "now", minutes under an hour, otherwise its clock time with its day when not today. */
    private countdown(departure: ShownDeparture): TemplateResult | string {
        if (this.config?.default_time_display === "relative") {
            return this.relativeTime(departure.estimated);
        }
        const minutes = minutesUntil(departure.estimated, Date.now());
        return minutes === null
            ? this.when(departure.estimated)
            : minutes < 1
              ? this.text("common.now")
              : html`${minutes}<span class="unit"> ${this.text("common.min")}</span>`;
    }

    private countdownText(departure: ShownDeparture): string {
        if (this.config?.default_time_display === "relative") {
            return this.relativeTime(departure.estimated);
        }
        const minutes = minutesUntil(departure.estimated, Date.now());
        return minutes === null
            ? this.whenText(departure.estimated)
            : minutes < 1
              ? this.text("common.now")
              : `${minutes} ${this.text("common.min")}`;
    }

    /** A localized, concise time relative to now, using the largest useful unit. */
    private relativeTime(time: string): string {
        const seconds = (Date.parse(time) - Date.now()) / 1000;
        if (!Number.isFinite(seconds)) {
            return this.whenText(time);
        }
        if (Math.abs(seconds) < 60) {
            return this.text("common.now");
        }

        const absoluteSeconds = Math.abs(seconds);
        const unit = absoluteSeconds < 60 * 60 ? "minute" : absoluteSeconds < 24 * 60 * 60 ? "hour" : "day";
        const divisor = unit === "minute" ? 60 : unit === "hour" ? 60 * 60 : 24 * 60 * 60;
        return new Intl.RelativeTimeFormat(this.language(), { numeric: "auto", style: "narrow" }).format(
            Math.trunc(seconds / divisor),
            unit,
        );
    }

    private whenText(time: string): string {
        const day = dayLabel(time, Date.now(), this.language(), this.timeZone());
        return `${day ? `${day} ` : ""}${this.clock(time)}`;
    }

    /** A cancelled departure's badge is an outline in the theme's own text colour, which every theme makes readable. */
    private badge(departure: Departure, size: "large" | "small"): TemplateResult {
        if (departure.cancelled) {
            return html`<span class="badge ${size} cancelled">${this.lineName(departure)}</span>`;
        }
        const colors = badgeColors(departure);
        return html`<span class="badge ${size}" style="background:${colors.background};color:${colors.text}"
            >${this.lineName(departure)}</span
        >`;
    }

    /** A line with no name of its own, such as a rural route known only by its stops, shows its mode's icon. */
    private lineName(departure: Departure): TemplateResult {
        const line = departure.line.trim();
        if (line) {
            return html`<span class="line">${line}</span>`;
        }
        return html`<span class="line icon"><ha-icon icon=${MODE_ICONS[departure.mode] ?? MODE_ICONS.other}></ha-icon></span>`;
    }

    private live(departure: Departure): TemplateResult | typeof nothing {
        return departure.realtime
            ? html`<ha-icon class="live" icon="mdi:access-point" title="${this.text("common.realtime")}"></ha-icon>`
            : nothing;
    }

    private delay(minutes: number): TemplateResult | typeof nothing {
        if (minutes === 0) {
            return nothing;
        }
        return html`<span class="${minutes > 0 ? "late" : "early"}"
            >${minutes > 0 ? "+" : "−"}${Math.abs(minutes)} ${this.text("common.min")}</span
        >`;
    }

    /** A train leaves from a track, a plane from a gate, a ship from a berth, everything else from a platform. A landing plane is met in an area. */
    private platformLabel(departure: ShownDeparture): string {
        const labels: Record<string, string> = {
            train: "common.track",
            plane: departure.direction === "arrivals" ? "common.area" : "common.gate",
            ferry: "common.berth",
            ship: "common.berth",
        };
        return this.text(labels[departure.mode] ?? "common.platform");
    }

    /**
     * A clock time, with its day in front when it isn't today: "ma 06.15". A cancelled one has only its time struck
     * through, as one line over the day's smaller text and the time's would bend at the step between them.
     */
    private when(time: string, struck = false): TemplateResult {
        const day = dayLabel(time, Date.now(), this.language(), this.timeZone());
        const clock = struck ? html`<span class="struck">${this.clock(time)}</span>` : this.clock(time);
        return html`${day ? html`<span class="day">${day}</span> ` : nothing}${clock}`;
    }

    private timeZone(): string | undefined {
        return this.hass?.locale?.time_zone === "server" ? this.hass.config?.time_zone : undefined;
    }

    private clock(time: string): string {
        return clock(time, this.language(), this.timeZone());
    }

    /** A text in the viewer's language, with `{name}` in it replaced, so a translation can put the value where it reads right. */
    private text(key: string, values: Record<string, string> = {}): string {
        return translate(this.language(), key).replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match);
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    static get styles(): CSSResultGroup {
        return [
            lookHeader,
            lookScroll,
            lookLine,
            lookMessage,
            layoutStyles,
            css`
                /* The card is the container its stops measure, so two sit side by side by the card's own width. */
                ha-card {
                    /* ha-card's own transition covers every property, so a change of its height would animate. */
                    transition: none;
                    box-sizing: border-box;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    padding: 16px;
                    container-type: inline-size;
                    font-variant-numeric: tabular-nums;
                }

                ha-card.narrow {
                    padding: 12px;
                    --look-pad: 12px;
                }

                /* The scrollbar is 1 px out of the padding's middle, so it stays off a row's lit area. */
                .narrow .look-scroll {
                    --look-before-bar: 5px;
                }

                /* The stop's name and subtitle as the title fill the header row but for the notice button at its end. */
                .head-text {
                    flex: 1 1 auto;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    min-width: 0;
                }

                /* A stop's heading in a panel, with the notice button at the far end. */
                .heading-row {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    min-width: 0;
                }

                .heading-row > .heading {
                    flex: 0 1 auto;
                }

                /*
                 * A stop's notices behind a button, in the warning colour of a notice shown in full. 20 px high, as the
                 * heading's line, so a notice coming or going never moves anything, and with the count when there are
                 * several.
                 */
                .notice-button {
                    --mdc-icon-size: 16px;
                    flex: none;
                    display: inline-flex;
                    align-items: center;
                    gap: 2px;
                    height: 20px;
                    margin-inline-start: auto;
                    padding: 0 6px;
                    border: none;
                    border-radius: 10px;
                    background: color-mix(in srgb, var(--warning-color, #ffa600) 16%, transparent);
                    color: var(--warning-color, #ffa600);
                    font: inherit;
                    font-size: 12px;
                    font-weight: var(--ha-font-weight-bold, 700);
                    line-height: 16px;
                    cursor: pointer;
                }

                .notice-button ha-icon {
                    display: flex;
                }

                @media (hover: hover) {
                    .notice-button:hover {
                        background: color-mix(in srgb, var(--warning-color, #ffa600) 28%, transparent);
                    }
                }

                .notice-button:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                }

                .head-sub {
                    flex: 0 1 auto;
                    min-width: 0;
                    font-size: 13px;
                    line-height: 18px;
                    color: var(--secondary-text-color);
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                /*
                 * The stops, which scroll as one under the title while the card is held. A lit line reaches 4 px past its
                 * text at its start, into the card's padding, and the scroller with it, as it clips at its sides too.
                 */
                .stops {
                    flex: 0 1 auto;
                    min-height: 0;
                    display: grid;
                    grid-template-columns: minmax(0, 1fr);
                    align-content: start;
                    /* Room inside the scroller for the light around a line at its start and top, which it would cut off. */
                    margin-inline-start: -4px;
                    padding-inline-start: 4px;
                    margin-top: -4px;
                    padding-top: 4px;
                    /* A line's end reaches into the end padding by its last character's room, which would scroll sideways. */
                    overflow-x: hidden;
                }

                /* Held, the stops take the room the title leaves, from nothing, so their content never makes the card taller. */
                .held > .stops {
                    flex: 1 1 0;
                }

                .titled:not(.stop-title) > .stops {
                    margin-top: 4px;
                }

                /* Panels start 4 px under the title row, as its icon fills the row, and a panel's next departure 4 px under
                   its heading, which its light stays 2 px off. A panel then takes 32 px more than a stop under its name as
                   the title, so the card ends on a sections view's row every two departures. */
                .titled.panels > .stops {
                    margin-top: 0;
                }

                .panels section > .heading-row + .next {
                    margin-top: 4px;
                }

                /* Two stops or more are panels, 10 px apart, side by side once the card is 620 px wide. */
                .panels .stops {
                    gap: 10px;
                }

                @container (min-width: 586px) {
                    .panels .stops:has(.panel + .panel) {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }
                }

                /*
                 * A panel's padding leaves a lit line 4 px from its sides and bottom, and its name as much room under it,
                 * down to the next departure's lit area, as above it.
                 */
                .panel {
                    padding: 6px 8px 2px;
                    border-radius: 10px;
                    background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                }

                .panel > .next:last-child,
                .panel > .look-message:last-child {
                    margin-bottom: 4px;
                }

                .heading {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: baseline;
                    align-self: start;
                    gap: 0 8px;
                    min-width: 0;
                    max-width: 100%;
                    line-height: 20px;
                }

                section {
                    display: flex;
                    flex-direction: column;
                    min-width: 0;
                }

                .name {
                    font-size: 14px;
                    font-weight: var(--ha-font-weight-medium, 500);
                    overflow-wrap: anywhere;
                }

                .panel .name {
                    font-weight: 600;
                }

                /* A secondary text, cut short. Its tooltip has it in full. */
                /* On a line 2 px shorter than the name's, so on the name's baseline it stays inside the name's line in any
                   font. On the same 20 px, Roboto put it 1 px lower, which made the heading 21 px and cost a card its rows. */
                .subtitle {
                    color: var(--secondary-text-color);
                    min-width: 0;
                    font-size: 13px;
                    line-height: 18px;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                /* Why a stop has nothing to show, where its next departure would be, 8 px under its name. */
                section > .look-message {
                    margin-top: 8px;
                }

                /* Alone in its panel, as the stop has no name, it is in the panel's middle. */
                .panel > .look-message:only-child {
                    margin-block: 4px 8px;
                }

                /* A departure's line is a button that opens its popup. */
                .next,
                .row {
                    width: 100%;
                    border: none;
                    background: none;
                    color: inherit;
                    font: inherit;
                    text-align: start;
                    cursor: pointer;
                }

                .row-details,
                .time-toggle {
                    margin: 0;
                    padding: 0;
                    border: 0;
                    border-radius: 0;
                    background: none;
                    color: inherit;
                    font: inherit;
                    text-align: start;
                    cursor: pointer;
                }

                /* Under the pointer a line is lit with the same 4 px around its text on every side, so the light reaches into
                   the card's padding at the sides, and stops 2 px short of the row above and below, clear of the divider's
                   label. Keyboard focus rings the same shape. */
                .next,
                .row {
                    position: relative;
                    isolation: isolate;
                }

                :is(.next, .row)::before {
                    content: "";
                    position: absolute;
                    z-index: -1;
                    inset: 2px -4px;
                    border-radius: 8px;
                }

                /* 2 px above and below the next departure, so its light stays off the title row, and 4 px at its sides as a
                   later row's. */
                .next::before {
                    inset: -2px -4px;
                }

                /* One stop scrolls only its later departures, and its notices and next departure stay over them. The rows
                   take the room those leave, and reach 4 px past a line's start for its lit area, as the panels do. */
                .held > .stops:not(.look-scroll) {
                    grid-template-rows: minmax(0, 1fr);
                    overflow: visible;
                }

                .held > .stops:not(.look-scroll) > section {
                    display: flex;
                    flex-direction: column;
                    min-height: 0;
                }

                .held > .stops:not(.look-scroll) > section > * {
                    flex: none;
                }

                .held > .stops:not(.look-scroll) .rows {
                    flex: 1 1 0;
                    min-height: 0;
                }

                .rows.look-scroll {
                    margin-inline-start: -4px;
                    padding-inline-start: 4px;
                    overflow-x: hidden;
                }

                /* The bar spans the rows' content: under the rows' 1 px padding and a row's own 6 px, and a row's 6 px short
                   of the end. */
                .rows.look-scroll::-webkit-scrollbar-track {
                    margin-block: 7px 6px;
                }

                .two-lines .rows.look-scroll::-webkit-scrollbar-track {
                    margin-block: 6px 5px;
                }

                /* The stops reach 4 px up into the title row for the next departure's lit area, so the bar starts where
                   their content does, level with a panel's top edge. */
                .stops::-webkit-scrollbar-track {
                    margin-top: 4px;
                }

                @media (hover: hover) {
                    :is(.next, .row):hover::before {
                        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    }
                }

                :is(.next, .row):focus-visible {
                    outline: none;
                }

                :is(.next, .row):focus-visible::before,
                .row:has(> .time-toggle:focus-visible, > .row-details:focus-visible)::before {
                    outline: 2px solid var(--primary-color);
                    outline-offset: -2px;
                }

                /* The next departure is always 40 px: its destination is cut short rather than moved to a line of its own, so
                   the card's height never comes from what a departure says. As tall with nothing under its destination,
                   which is then centred, so its height doesn't follow its data. */
                .next {
                    display: flex;
                    align-items: center;
                    gap: 14px;
                    min-height: 40px;
                    margin-top: 14px;
                    padding: 0;
                }

                /* Under the stop's name as the title, the title row's own room under its text stands for most of the gap. The
                   rest keeps the next departure's lit area 2 px off the title row and its icon. */
                .stops > section:first-child > .next:first-child {
                    margin-top: 4px;
                }

                /* The narrow card's padding is 4 px less at the top and the bottom, which would leave those 8 px under the
                   last row, as the rows end on a sections view's row every two departures. Half of them go under the title.
                   Departures on two lines are 48 px, so their room under the last row changes with the height. */
                .narrow.stop-title:not(.two-lines) > .stops > section:first-child > .next:first-child {
                    margin-top: 8px;
                }

                /* A lone value at the card's edge has its figures in their own widths, as a 1 in a digit's full width
                   leaves its room at the edge. The times keep the card's equal widths, so they stack in their column. */
                .next .countdown {
                    order: 1;
                    font-variant-numeric: proportional-nums;
                }

                .row .end {
                    font-variant-numeric: proportional-nums;
                }

                .next-text {
                    flex: 1;
                    min-width: 0;
                }

                .next .headsign {
                    display: block;
                    font-size: 18px;
                    font-weight: var(--ha-font-weight-medium, 500);
                    line-height: 22px;
                }

                :is(.next, .row) .headsign {
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .first {
                    white-space: nowrap;
                }

                .meta {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    line-height: 18px;
                }

                /* A line's end: how late it is and where it leaves from, never cut. Its own line height, so its two sizes of
                   text on one baseline are no taller than the line they end. */
                .end {
                    flex: none;
                    display: flex;
                    align-items: baseline;
                    gap: 5px;
                    font-size: 12px;
                    line-height: 16px;
                    white-space: nowrap;
                }

                .meta .end {
                    font-size: 13px;
                    line-height: 18px;
                }

                .end .platform {
                    font-size: 13px;
                    font-weight: var(--ha-font-weight-medium, 500);
                }

                .separator {
                    color: var(--secondary-text-color);
                }

                /*
                 * On two lines a departure's destination has a line of its own under the rest, the width of the card, so
                 * every departure is as tall as the next whatever its destination says. The next one's line, its delay and
                 * gate, and its countdown are on top, with its destination large under them; a later one's time, line and
                 * end are on top, with its destination small and quiet under its line.
                 */
                .two-lines .next {
                    display: grid;
                    grid-template-columns: auto minmax(0, 1fr) auto;
                    grid-template-areas: "badge meta countdown" "headsign headsign headsign";
                    align-items: center;
                    gap: 4px 14px;
                    min-height: 64px;
                }

                .two-lines .next-text {
                    display: contents;
                }

                .two-lines .next .badge {
                    grid-area: badge;
                }

                .two-lines .next .meta {
                    grid-area: meta;
                    min-width: 0;
                }

                .two-lines .next .countdown {
                    grid-area: countdown;
                }

                .two-lines .next .headsign {
                    grid-area: headsign;
                }

                /* Beside the badge, on the line it shares, rather than in front of the destination under it. Centred as the
                   line's other parts are, so without the lift that centres it on a text's capitals. */
                .two-lines .next .meta .direction,
                .two-lines .row > .direction {
                    top: 0;
                    margin: 0;
                }

                .two-lines .row > .direction {
                    grid-area: icon;
                    align-self: center;
                }

                .two-lines .row {
                    display: grid;
                    grid-template-columns: auto auto minmax(0, 1fr) auto auto;
                    grid-template-areas: "time badge icon end relative" ". headsign headsign headsign headsign";
                    gap: 0 10px;
                    padding: 5px 0;
                }

                .two-lines .row .time {
                    grid-area: time;
                }

                .two-lines .row .badge {
                    grid-area: badge;
                    justify-self: start;
                }

                .two-lines .row .end {
                    grid-area: end;
                    align-self: center;
                }

                .two-lines .row .relative-time {
                    grid-area: relative;
                    align-self: center;
                }

                .two-lines .row .headsign {
                    grid-area: headsign;
                    font-size: 13px;
                    line-height: 18px;
                    color: var(--secondary-text-color);
                }

                .two-lines .row.toggling-time {
                    grid-template-columns: auto minmax(0, 1fr);
                    grid-template-areas: "time details";
                    gap: 0 10px;
                    padding: 5px 0;
                }

                .two-lines .row.toggling-time .time-toggle {
                    grid-area: time;
                    align-self: center;
                }

                .two-lines .row.toggling-time .row-details {
                    grid-area: details;
                    width: 100%;
                    display: grid;
                    grid-template-columns: auto minmax(0, 1fr) auto;
                    grid-template-areas: "badge icon end" "headsign headsign headsign";
                    gap: 0 10px;
                    align-items: center;
                }

                .two-lines .row.toggling-time .row-details > .badge {
                    grid-area: badge;
                    justify-self: start;
                }

                .two-lines .row.toggling-time .row-details > .direction {
                    grid-area: icon;
                    align-self: center;
                }

                .two-lines .row.toggling-time .row-details > .end {
                    grid-area: end;
                    align-self: center;
                }

                .two-lines .row.toggling-time .row-details > .headsign {
                    grid-area: headsign;
                    font-size: 13px;
                    line-height: 18px;
                    color: var(--secondary-text-color);
                }

                .countdown {
                    flex: none;
                    font-size: 32px;
                    font-weight: var(--ha-font-weight-bold, 700);
                    line-height: 1.1;
                    white-space: nowrap;
                }

                /* Its own line height, so the smaller text doesn't make the countdown's line taller. */
                .unit {
                    line-height: 1;
                    font-size: 16px;
                    font-weight: var(--ha-font-weight-medium, 500);
                }

                /* A line known by a long name rather than a number wraps inside its badge at its spaces. A word never splits:
                   the badge is at least as wide as its longest word, as a flight number cut in two reads as another flight. */
                .badge {
                    flex: none;
                    box-sizing: border-box;
                    min-width: min-content;
                    max-width: 40cqw;
                    text-align: center;
                    font-weight: var(--ha-font-weight-bold, 700);
                    overflow-wrap: break-word;
                }

                .badge .line {
                    display: inline-block;
                    min-width: 24px;
                }

                /* As tall as a line of the badge's text and centred in it, so a badge with an icon is the same height as the
                   ones with a number, the large one's line being taller than the icon. A line box around the icon, its own on
                   the baseline or ha-icon's around the inline svg, would add room for descenders. */
                .badge .line.icon {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    height: 1lh;
                    vertical-align: top;
                }

                .badge .line ha-icon {
                    display: flex;
                    --mdc-icon-size: 18px;
                }

                /* A number centred by its capitals rather than by the font's line box, which leaves room for descenders under
                   it. Trimmed to the capitals, the padding puts back exactly the room trimmed, so the badge keeps its height, and
                   the top is rounded down to a whole pixel, so every badge's number rounds the same way. Without text-box the
                   padding would only add to the line, so it waits for support. On the badge's baseline the trimmed number would
                   sit lower in the badge's own line, which would grow by it, so it hangs from the top as the icon does. */
                @supports (text-box: trim-both cap alphabetic) {
                    .badge .line:not(.icon) {
                        vertical-align: top;
                        text-box: trim-both cap alphabetic;
                        padding-top: round(down, (1lh - 1cap) / 2, 1px);
                        padding-bottom: calc(1lh - 1cap - round(down, (1lh - 1cap) / 2, 1px));
                    }
                }

                .badge.large {
                    padding: 4px 9px;
                    border-radius: 9px;
                    font-size: 17px;
                    line-height: 24px;
                }

                .badge.small {
                    padding: 1px 6px;
                    border-radius: 8px;
                    font-size: 13px;
                    line-height: 18px;
                }

                .rows .badge.small,
                .c-stops .badge {
                    min-width: var(--badge-width, min-content);
                }

                /* The divider over the later departures stops short of the card's edge when their last column has a name,
                   such as Gate or Track, which ends its line. */
                .rule {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    height: 1px;
                    margin-top: 8px;
                    font-size: 11px;
                    line-height: 1;
                    color: var(--secondary-text-color);
                }

                /* Centred between the next departure's lit area and the first row's, which the line itself is not. */
                .rule > span {
                    position: relative;
                    top: -1px;
                }

                .rule::before {
                    content: "";
                    flex: 1;
                    height: 1px;
                    background: var(--divider-color);
                }

                /* The next departure, the divider and this padding take 53 px, and with the stop's name as the title, the
                   card's padding and its title row it ends on a sections view's row every two departures, at any width. */
                .rows {
                    padding-top: 1px;
                }

                /* A later departure is one line, 32 px, with its destination taking the room left and cut short when it is
                   longer. On two lines it is 48 px. */
                .row {
                    box-sizing: border-box;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    min-height: 32px;
                    padding: 6px 0;
                    font-size: 14px;
                    line-height: 20px;
                }

                .row .end {
                    order: 1;
                }

                .row .relative-time {
                    order: 2;
                    flex: none;
                    color: var(--secondary-text-color);
                    font-size: 12px;
                    font-weight: var(--ha-font-weight-bold, 700);
                    line-height: 16px;
                    text-align: end;
                    white-space: nowrap;
                }

                /* As wide as the widest time in its list, its day included, which alignBadges measures, so the widest starts at
                   the card's edge as the next departure's badge does. Ending at the column's end, so every time is as far from
                   its line and the clock times line up, with a day standing out in front. */
                .time,
                .time-toggle {
                    flex: none;
                    min-width: var(--time-width, 0);
                    text-align: end;
                    font-weight: var(--ha-font-weight-bold, 700);
                    white-space: nowrap;
                    font-variant-numeric: proportional-nums;
                }

                .row-details {
                    flex: 1 1 auto;
                    min-width: 0;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }

                /* The day in front of a time that isn't today: quieter than the time, but there. Its own line height, so the
                   smaller text doesn't make its row taller. */
                .day {
                    line-height: 1;
                    font-size: 11px;
                    font-weight: var(--ha-font-weight-medium, 500);
                    color: var(--secondary-text-color);
                }

                .row .headsign {
                    flex: 1 1 auto;
                    min-width: 0;
                }

                /* A departure's popup, in the top layer over the page, placed by showDetails. */
                .details {
                    box-sizing: border-box;
                    inset: auto;
                    margin: 0;
                    padding: 12px 14px;
                    border: 1px solid var(--divider-color);
                    border-radius: 12px;
                    /* The card's colour over the page's, as a theme's card may be see-through and the popup lies over rows. */
                    background:
                        linear-gradient(var(--ha-card-background, var(--card-background-color, #fff)) 0 0),
                        var(--primary-background-color, #fff);
                    color: var(--primary-text-color);
                    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
                    font-size: 13px;
                    line-height: 20px;
                    font-variant-numeric: tabular-nums;
                }

                .details-title {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    margin-bottom: 6px;
                    font-size: 14px;
                    font-weight: var(--ha-font-weight-medium, 500);
                }

                .details-title .headsign {
                    flex: 1;
                    min-width: 0;
                    overflow-wrap: break-word;
                }

                /* A round icon button, standing out of the popup's padding by as much as its disc is larger than its icon. */
                .close {
                    --mdc-icon-size: 20px;
                    flex: none;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 32px;
                    height: 32px;
                    margin: -6px -6px -6px 0;
                    padding: 0;
                    border: 0;
                    border-radius: 50%;
                    background: none;
                    color: var(--secondary-text-color);
                    cursor: pointer;
                }

                .close ha-icon {
                    display: flex;
                }

                @media (hover: hover) {
                    .close:hover {
                        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                        color: var(--primary-text-color);
                    }
                }

                .close:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                }

                .details dl {
                    display: grid;
                    grid-template-columns: auto minmax(0, 1fr);
                    gap: 0 12px;
                    margin: 0;
                }

                .details dt {
                    color: var(--secondary-text-color);
                }

                .details dd {
                    margin: 0;
                    overflow-wrap: break-word;
                }

                .details .live {
                    vertical-align: -2px;
                }

                /* Where the data comes from, as its terms ask, under what it says. */
                .notice-icon {
                    --mdc-icon-size: 18px;
                    display: flex;
                    flex: none;
                    color: var(--warning-color, #ffa600);
                }

                .notice-text {
                    margin: 0 0 6px;
                    font-size: 13px;
                    line-height: 18px;
                    overflow-wrap: anywhere;
                }

                .details .attribution {
                    margin-top: 8px;
                    font-size: 11px;
                    line-height: 15px;
                    color: var(--secondary-text-color);
                    overflow-wrap: anywhere;
                }

                .late,
                .early,
                .on-time {
                    white-space: nowrap;
                }

                .on-time {
                    color: var(--success-color, #43a047);
                }

                .row.cancelled .headsign,
                .row.cancelled .time,
                .row.came-in .headsign,
                .row.came-in .time,
                .row.came-in .time-toggle {
                    color: var(--secondary-text-color);
                }

                /* A cancelled line's badge is a ring in the theme's own text colours, readable on any card, light or dark. */
                .badge.cancelled {
                    background: none;
                    color: var(--secondary-text-color);
                    box-shadow: inset 0 0 0 2px var(--secondary-text-color);
                }

                .row.came-in .badge {
                    opacity: 0.55;
                }

                /* One that has come in is good news, not a problem, so not in a notice's red. */
                .arrived {
                    color: var(--success-color, #43a047);
                    font-weight: var(--ha-font-weight-medium, 500);
                }

                /* A direction icon is a size larger than the text around it, so its arrow reads at a glance. Centred on the
                   capitals by the font's own measure, which in a row is also the badge's and the row's centre: middle puts
                   it on the lowercase letters, and the offset lifts it by half the difference. With 2 px of it above and
                   below left out of the line, a row with one is as tall as one without, on two lines too. */
                .direction {
                    --mdc-icon-size: 17px;
                    position: relative;
                    top: calc(0.5ex - 0.5cap);
                    width: 17px;
                    height: 17px;
                    display: inline-flex;
                    vertical-align: middle;
                    margin-block: -2px;
                    margin-inline-end: 4px;
                    color: var(--secondary-text-color);
                }

                /* A departure with a notice in its popup is information, not a choice, so not in the primary colour. */
                .direction.noted,
                .noted {
                    color: var(--info-color, #039be5);
                }

                .noted {
                    font-weight: var(--ha-font-weight-medium, 500);
                }

                .direction.landed {
                    color: var(--success-color, #43a047);
                }

                /* MDI leaves a margin inside an icon's box, at this size about a pixel more than the text or icon under it
                   has, so the icon starts a pixel early and its drawing lines up with the line under it. */
                .next .direction {
                    margin-inline-start: -1px;
                    --mdc-icon-size: 21px;
                    width: 21px;
                    height: 21px;
                }

                .struck {
                    text-decoration: line-through;
                }

                .live {
                    --mdc-icon-size: 14px;
                    width: 14px;
                    height: 14px;
                    display: inline-flex;
                    color: var(--success-color, #43a047);
                }

                .late {
                    color: var(--warning-color, #ffa600);
                    font-weight: var(--ha-font-weight-medium, 500);
                }

                .early {
                    color: var(--success-color, #43a047);
                    font-weight: var(--ha-font-weight-medium, 500);
                }

                .alert {
                    color: var(--error-color, #db4437);
                    font-weight: var(--ha-font-weight-medium, 500);
                }

                /* A notice for the whole stop, such as track works, is shown whole, however many lines it takes: it is what
                   a rider most needs to read. */
                .stop-notice {
                    display: flex;
                    align-items: flex-start;
                    gap: 6px;
                    margin-top: 4px;
                    padding: 4px 8px;
                    border-radius: 8px;
                    font-size: 13px;
                    line-height: 20px;
                    color: var(--primary-text-color);
                    background: color-mix(in srgb, var(--warning-color, #ffa600) 12%, transparent);
                }

                .stop-notice span {
                    min-width: 0;
                    overflow-wrap: anywhere;
                }

                /* A flex box, as the inline-flex ha-svg-icon inside it would otherwise sit on a 20 px line of its own and
                   drop 2.5 px. The margin centres the triangle on the capitals, which sit 1 px above the line's middle. */
                .stop-notice ha-icon {
                    --mdc-icon-size: 16px;
                    display: flex;
                    flex: none;
                    width: 16px;
                    height: 16px;
                    margin-top: 1px;
                    color: var(--warning-color, #ffa600);
                }

                /* Held, the stops' headings keep to one line too, cut short when they don't fit, so the least rows hold. */
                .held .heading {
                    flex-wrap: nowrap;
                }

                .held .name {
                    min-width: 0;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
            `,
            fadeStyles,
        ];
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "departures-card": DeparturesCard;
    }
}
