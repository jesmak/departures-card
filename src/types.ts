import type { LovelaceCardConfig } from "./hass";
import type { SizeConfig } from "./list-size";

/** One section of the card: a departures sensor, and how its heading reads. */
export interface SectionConfig {
    entity: string;
    /** Replaces the stop's own name. Both sides of a street usually share one. */
    name?: string;
    /** A second, quieter part of the heading, such as the direction: "towards the centre". */
    subtitle?: string;
}

export const ICON_MODES = ["auto", "custom"] as const;
type IconMode = (typeof ICON_MODES)[number];

export function iconModeOf(config: Pick<DeparturesCardConfig, "icon_mode" | "icon">): IconMode {
    return config.icon_mode ?? (config.icon ? "custom" : "auto");
}

export interface DeparturesCardConfig extends LovelaceCardConfig, SizeConfig {
    /** Departures sensors, each a section of its own: an entity id, or one with its heading. */
    entities: Array<string | SectionConfig>;
    /** The card's title. Left empty, the stop's name for one stop or one list, otherwise a word for stops. A space is none. */
    title?: string;
    /** `auto` is the soonest departure's mode, `custom` the one in `icon`, or none without one. An `icon` without a mode is `custom`. */
    icon_mode?: IconMode | null;
    icon?: string;
    /** How many departures each section shows: the next one large and the rest below it. */
    departures?: number;
    /** Cancelled departures stay in the list, struck through, unless this is false. */
    show_cancelled?: boolean;
    /** Which times the card shows until one is tapped. */
    default_time_display?: TimeDisplay;
    /** A tap on a time switches the card's times between the time left and the clock time. */
    tap_to_switch?: boolean;
    /** The stop's notices, such as track works: in full under its name, behind a button at its end, or not at all. */
    notices?: NoticeMode;
    /** The whole card, its stops' next departures a row each, or a single row with the soonest departure. */
    layout?: Layout;
    /** A departure on one line, its destination cut short when it doesn't fit, or on two with its destination under the rest. */
    destination?: Destination;
    /** All the sensors as one list by time instead of a section each, such as an airport's departures and arrivals. */
    combine?: boolean;
    /** Hides the stops' scrollbar in a card held to a height. They still fade at the edge where they run on. */
    hide_scrollbar?: boolean;
}

export const LAYOUTS = ["full", "compact", "line"] as const;
export type Layout = (typeof LAYOUTS)[number];

export const DESTINATIONS = ["same_line", "own_line"] as const;
type Destination = (typeof DESTINATIONS)[number];

export const NOTICE_MODES = ["shown", "button", "hidden"] as const;
export type NoticeMode = (typeof NOTICE_MODES)[number];

/** `mixed` is the time left for the next departure and the clock time for the later ones. */
export const TIME_DISPLAYS = ["mixed", "relative", "clock"] as const;
export type TimeDisplay = (typeof TIME_DISPLAYS)[number];

/** Which way a sensor's list goes. A sensor that doesn't say is departures. */
export type Direction = "departures" | "arrivals";

/** One departure, as docs/departures-format.md describes it. */
export interface Departure {
    id: string;
    line: string;
    mode: string;
    headsign?: string | null;
    scheduled: string;
    estimated: string;
    realtime?: boolean | null;
    delay?: number | null;
    platform?: string | null;
    cancelled?: boolean | null;
    /** An arrival that has come in. */
    arrived?: boolean | null;
    notice?: string | null;
    color?: string | null;
}

/** A departure as the card shows it: with the direction of the sensor it came from, and a key unique in the card. */
export interface ShownDeparture extends Departure {
    direction: Direction;
    key: string;
}
