/**
 * The card's visual editor, one column: the layout, the title, the stops with their headings, how many departures each
 * shows, where the destination goes, cancelled ones, notices and whether the stops are one list, each where the layout
 * reads it. Its `rows`, `height` and `hide_scrollbar` are
 * set in YAML only, as a sections view's layout tab sets the card's height, as on the other list cards.
 */
import { LitElement, css, html, nothing } from "lit";
import type { CSSResultGroup, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { DEFAULT_DEPARTURES } from "./const";
import { departuresSensors, sectionsOf } from "./departures";
import type { HomeAssistant } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import { DESTINATIONS, LAYOUTS, NOTICE_MODES } from "./types";
import type { DeparturesCardConfig, Layout, SectionConfig } from "./types";

interface SchemaEntry {
    name: string;
}

const DEFAULTS: Record<string, unknown> = {
    layout: "full",
    departures: DEFAULT_DEPARTURES,
    show_cancelled: true,
    notices: "shown",
    destination: "same_line",
    combine: false,
};

/**
 * Full's own options. Compact and line show only each stop's next departure, never a cancelled one, so these stay in
 * the configuration, unread.
 */
const FULL_ONLY = ["departures", "destination", "show_cancelled", "notices"];

/**
 * The layout, the title and the stops. A field inside the object selector takes its helper from `description`, as
 * ha-form's computeHelper doesn't reach it. `line` has no header, so no title.
 */
function stopsSchema(hass: HomeAssistant, text: (key: string) => string, layout: Layout) {
    return [
        {
            name: "layout",
            required: true,
            selector: { select: { mode: "dropdown", options: LAYOUTS.map((value) => ({ value, label: text(`editor.layout_${value}`) })) } },
        },
        ...(layout === "line" ? [] : [{ name: "title", selector: { text: {} } }]),
        { name: "icon", selector: { icon: {} } },
        {
            name: "entities",
            required: true,
            selector: {
                object: {
                    multiple: true,
                    label_field: "entity",
                    description_field: "subtitle",
                    fields: {
                        entity: {
                            label: text("editor.entity"),
                            required: true,
                            selector: { entity: { include_entities: departuresSensors(hass) } },
                        },
                        name: { label: text("editor.name"), description: text("editor.name_helper"), selector: { text: {} } },
                        subtitle: { label: text("editor.subtitle"), description: text("editor.subtitle_helper"), selector: { text: {} } },
                    },
                },
            },
        },
    ];
}

/** The options the layout reads. */
function optionsSchema(text: (key: string) => string, layout: Layout) {
    const schema = [
        { name: "departures", selector: { number: { min: 1, max: 20, step: 1, mode: "box" } } },
        {
            name: "destination",
            selector: {
                select: { mode: "dropdown", options: DESTINATIONS.map((value) => ({ value, label: text(`editor.destination_${value}`) })) },
            },
        },
        { name: "show_cancelled", selector: { boolean: {} } },
        {
            name: "notices",
            selector: {
                select: { mode: "dropdown", options: NOTICE_MODES.map((value) => ({ value, label: text(`editor.notices_${value}`) })) },
            },
        },
        { name: "combine", selector: { boolean: {} } },
    ];
    return layout === "full" ? schema : schema.filter((entry) => !FULL_ONLY.includes(entry.name));
}

/**
 * The form's values: the config over the defaults, every stop as an object. An option left empty in YAML is null, and
 * shows its default, as the card uses it. One sensor may be written without a list around it, as the card takes it.
 */
export function formData(config: DeparturesCardConfig): Record<string, unknown> {
    const set = Object.fromEntries(Object.entries(config).filter(([, value]) => value != null));
    const entities: unknown = typeof config.entities === "string" ? [config.entities] : config.entities;
    return { ...DEFAULTS, ...set, entities: sectionsOf(entities as DeparturesCardConfig["entities"]) };
}

/** A stop with nothing but its sensor is written as the plain entity id, so the configuration stays short. */
export function compactSections(sections: SectionConfig[]): Array<string | SectionConfig> {
    return sectionsOf(sections).map((section) => {
        const entry: SectionConfig = { entity: section.entity };
        if (section.name) {
            entry.name = section.name;
        }
        if (section.subtitle) {
            entry.subtitle = section.subtitle;
        }
        return entry.name || entry.subtitle ? entry : entry.entity;
    });
}

/** The form's values as the card's configuration, with the stops compacted and empty values and defaults left out. */
export function configFromForm(value: DeparturesCardConfig): DeparturesCardConfig {
    const config: DeparturesCardConfig = { ...value };
    config.entities = compactSections((config.entities ?? []) as SectionConfig[]);
    for (const key of ["title", "icon"] as const) {
        if (!config[key]) {
            delete config[key];
        }
    }
    // The defaults are shown in the form but left out of the configuration.
    for (const [key, defaultValue] of Object.entries(DEFAULTS)) {
        if (config[key] === defaultValue || config[key] === undefined || config[key] === null || config[key] === "") {
            delete config[key];
        }
    }
    return config;
}

@customElement("departures-card-editor")
class DeparturesCardEditor extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: DeparturesCardConfig = { type: "custom:departures-card", entities: [] };

    public setConfig(config: DeparturesCardConfig): void {
        this.config = { ...config };
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) {
            return nothing;
        }
        // The form edits every stop as an object; plain entity ids are expanded for it.
        const data = formData(this.config);
        // Two forms, so that the stops' helper, which Home Assistant's list of objects doesn't show, sits under the stops.
        return html`
            <ha-form
                .hass=${this.hass}
                .data=${data}
                .schema=${stopsSchema(this.hass, (key) => this.text(key), data.layout as Layout)}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) => (["title", "layout"].includes(entry.name) ? this.helper(entry.name) : undefined)}
                @value-changed=${this.valueChanged}
            ></ha-form>
            <p class="helper">${this.text("editor.entities_helper")}</p>
            <ha-form
                .hass=${this.hass}
                .data=${data}
                .schema=${optionsSchema((key) => this.text(key), data.layout as Layout)}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) => this.helper(entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>
        `;
    }

    static get styles(): CSSResultGroup {
        return css`
            .helper {
                margin: 8px 0 16px;
                padding: 0 16px;
                font-size: 12px;
                line-height: 1.4;
                color: var(--secondary-text-color);
            }
        `;
    }

    private valueChanged(event: CustomEvent<{ value: DeparturesCardConfig }>): void {
        const config = configFromForm(event.detail.value);
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
    }

    private text(key: string): string {
        return translate(this.language(), key);
    }

    private helper(name: string): string | undefined {
        const key = `editor.${name}_helper`;
        const helper = translate(this.language(), key);
        return helper === key ? undefined : helper;
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "departures-card-editor": DeparturesCardEditor;
    }
}
