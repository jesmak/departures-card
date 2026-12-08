/**
 * The card's smaller layouts. `compact` is the header row and a row a stop with its next departure, `line` a single row
 * with the soonest departure. `full` is the card's own render.
 */
import { css } from "lit";

/** The narrowest each layout is in a sections view's columns. At 6 columns compact's destinations were a few letters. */
export const MIN_COLUMNS = { full: 12, compact: 9, line: 6 } as const;

/** A compact row: a 32 px badge beside two lines of text, and the countdown over the next time. */
const ROW_PX = 48;
const HEADER_PX = 32;
const HEADER_GAP_PX = 4;
const PADDING_PX = 16;
const BORDER_PX = 1;
const DIVIDER_PX = 1;

/**
 * The rows compact takes: the card's padding and border, its header row when it has one, and a row a stop with a
 * divider between two. Fixed by the config, never by the data, so a stop that can't be shown keeps its row.
 */
export function compactRows(stops: number, titled: boolean): number {
    const count = Math.max(1, stops);
    const need = 2 * BORDER_PX + 2 * PADDING_PX + (titled ? HEADER_PX + HEADER_GAP_PX : 0) + count * ROW_PX + (count - 1) * DIVIDER_PX;
    return Math.ceil((need + 8) / 64);
}

/** The height in pixels of whole rows of a sections view: 64 a row less the last gap's 8. */
export function rowsPx(rows: number): number {
    return rows * 64 - 8;
}

/** The index of the stop whose next departure leaves first, or -1 when none has one. */
export function soonest(nexts: Array<{ estimated: string } | undefined>): number {
    let best = -1;
    nexts.forEach((next, index) => {
        if (next && (best < 0 || Date.parse(next.estimated) < Date.parse(nexts[best]!.estimated))) {
            best = index;
        }
    });
    return best;
}

export const layoutStyles = /* @__PURE__ */ (() => css`
    /* compact: the header row, then a row a stop that fills its share of the card. */
    ha-card.compact {
        display: flex;
        flex-direction: column;
        box-sizing: border-box;
        overflow: hidden;
    }

    .compact .c-stops {
        flex: 1 1 auto;
        min-height: 0;
        display: flex;
        flex-direction: column;
    }

    .compact.titled .c-stops {
        margin-top: ${HEADER_GAP_PX}px;
    }

    .c-row {
        flex: 1 1 0;
        min-height: ${ROW_PX}px;
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
        position: relative;
        isolation: isolate;
        width: 100%;
        padding: 0;
        border: none;
        background: none;
        color: inherit;
        font: inherit;
        text-align: start;
        cursor: pointer;
    }

    .c-row + .c-row {
        border-top: ${DIVIDER_PX}px solid var(--divider-color);
    }

    .c-row::before {
        content: "";
        position: absolute;
        z-index: -1;
        inset: 2px -4px;
        border-radius: 8px;
    }

    @media (hover: hover) {
        button.c-row:hover::before {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }
    }

    .c-row:focus-visible {
        outline: none;
    }

    .c-row:focus-visible::before {
        outline: 2px solid var(--primary-color);
    }

    .c-what {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        flex-direction: column;
    }

    .c-dest,
    .c-sub,
    .c-then {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .c-dest {
        font-size: 16px;
        line-height: 20px;
        font-weight: 600;
    }

    .c-sub,
    .c-then {
        font-size: 12px;
        line-height: 16px;
        min-height: 16px;
        color: var(--secondary-text-color);
    }

    .c-when {
        flex: none;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
    }

    .c-count {
        font-size: 24px;
        line-height: 28px;
        font-weight: var(--ha-font-weight-bold, 700);
        white-space: nowrap;
        font-variant-numeric: proportional-nums;
    }

    .c-msg {
        cursor: default;
        font-size: 13px;
        color: var(--secondary-text-color);
    }

    /* A sensor that can't be shown while others can, in the warning colour. */
    .alert {
        flex: none;
        color: var(--warning-color, #ffa600);
    }

    .c-alert {
        --mdc-icon-size: 20px;
        align-self: center;
    }

    .l-alert {
        --mdc-icon-size: 16px;
        display: inline-flex;
        vertical-align: -3px;
        margin-inline-end: 6px;
    }

    .rest-short .l-alert {
        margin-inline-end: 0;
    }

    /* line: one row of a sections view, as package-tracker-card's. */
    ha-card.line {
        box-sizing: border-box;
        height: 56px;
        padding: 0;
        overflow: hidden;
    }

    .l-row {
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        height: 100%;
        box-sizing: border-box;
        padding: 12px;
        border: none;
        background: none;
        color: inherit;
        font: inherit;
        text-align: start;
        cursor: pointer;
        border-radius: inherit;
    }

    @media (hover: hover) {
        button.l-row:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }
    }

    .l-row:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: -2px;
    }

    .l-main {
        flex: 0 1 auto;
        min-width: 0;
        font-size: 16px;
        line-height: 24px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .l-main.l-msg {
        color: var(--secondary-text-color);
    }

    /* The countdown is what the line is for, so it is never cut. */
    .l-count {
        flex: none;
        margin-inline-start: -4px;
        font-size: 16px;
        line-height: 24px;
        font-weight: var(--ha-font-weight-bold, 700);
        white-space: nowrap;
    }

    /* The rest in words and as icons lie in one cell, the hidden one keeping its width, so the words can be measured
       for whether they fit whichever is shown. Its basis is 0, so the destination has the first claim on the room. */
    .l-rest {
        flex: 1 1 0;
        min-width: 0;
        display: grid;
        justify-items: end;
        font-size: 13px;
        line-height: 20px;
        color: var(--secondary-text-color);
    }

    .rest-long,
    .rest-short {
        grid-area: 1 / 1;
        max-width: 100%;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .rest-short {
        display: flex;
        gap: 10px;
        visibility: hidden;
    }

    .fit-icons .rest-long,
    .fit-none .rest-long {
        visibility: hidden;
    }

    .fit-icons .rest-short {
        visibility: visible;
    }

    .rest-item {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        --mdc-icon-size: 16px;
    }

    .rest-item ha-icon {
        display: flex;
    }
`)();
