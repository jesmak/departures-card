# Departures card

Home Assistant dashboard card for the next departures from stops, railway stations and airports, from any sensor in
the departures format.

[![GitHub Release][releases-shield]][releases] [![GitHub Release Date][release-date-shield]][releases] [![Downloads][downloads-shield]][releases] [![Marketplace][marketplace-shield]][marketplace] [![License][license-shield]](LICENSE)

<p>
<img src="https://raw.githubusercontent.com/jesmak/departures-card/main/docs/images/one-stop-light.png#gh-light-mode-only" width="400" alt="A bus stop, the next bus large with its countdown and delay, and three trams and buses after it">
<img src="https://raw.githubusercontent.com/jesmak/departures-card/main/docs/images/one-stop-dark.png#gh-dark-mode-only" width="400" alt="A bus stop, the next bus large with its countdown and delay, and three trams and buses after it">
<img src="https://raw.githubusercontent.com/jesmak/departures-card/main/docs/images/station-light.png#gh-light-mode-only" width="400" alt="A railway station with a track works notice, the next train large with its track, and a cancelled train among the ones after it">
<img src="https://raw.githubusercontent.com/jesmak/departures-card/main/docs/images/station-dark.png#gh-dark-mode-only" width="400" alt="A railway station with a track works notice, the next train large with its track, and a cancelled train among the ones after it">
</p>

## What is it?

A custom card that shows when the next bus, tram, train or flight leaves, or the next train or flight comes in. Each stop is a
section of its own, with the next departure large, its line, destination and a countdown, and the ones after it as rows
below. Several stops fit in one card, such as both sides of a street or an airport's departures and arrivals. They sit
side by side when the card is wide enough, or make one list by time.

<img src="https://raw.githubusercontent.com/jesmak/departures-card/main/docs/images/two-stops-light.png#gh-light-mode-only" width="810" alt="A bus stop and a railway station side by side in one card, each with its next departure large and the following ones below">
<img src="https://raw.githubusercontent.com/jesmak/departures-card/main/docs/images/two-stops-dark.png#gh-dark-mode-only" width="810" alt="A bus stop and a railway station side by side in one card, each with its next departure large and the following ones below">

The card reads sensors in the [departures format](docs/departures-format.md), so it works with any integration that
writes it:

- [Digitransit Live](https://github.com/jesmak/digitransit_live): bus, tram and metro stops anywhere in Finland.
- [Digitraffic Live](https://github.com/jesmak/digitraffic_live): departures and arrivals at Finnish railway stations,
  the departures optionally only the trains that stop at another station later, such as Helsinki → Tampere.
- [Finavia Flights](https://github.com/jesmak/finavia_flights): departures and arrivals at Finavia's airports in
  Finland.

Integrations that write the format carry the GitHub topic
[`departures-card-source`](https://github.com/topics/departures-card-source), so that's where to look for more. If
you make one, give its repository the topic too. A template entity can write the format as well.

## Installation

### With the Marketplace

1. Open Settings › Marketplace and search for Departures card
2. Open it and choose Install
3. Refresh your browser

### Manual

1. Take `dist/departures-card.js` from the source code of the [latest release][releases] and copy it to the
   `config/www` folder of your Home Assistant installation
2. In Home Assistant settings, open dashboards, click the three dots at the top right and open resources
3. Add a new resource with the path `/local/departures-card.js` and type JavaScript
4. Refresh your browser

## Options

Every option can be set in the card's visual editor, except the three [set in YAML only](#options-set-in-yaml-only).

| Name                   | Type    | Description                                                                                                                                                                                                                                                                    | Default                                   |
| ---------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------- |
| `type`                 | string  | `custom:departures-card`                                                                                                                                                                                                                                                       | required                                  |
| `entities`             | list    | Departures sensors, each shown as a section or all as one list with `combine`, as an entity id or one with its heading                                                                                                                                                         | required                                  |
| `layout`               | string  | `full`, `compact` or `line` ([Layouts](#layouts))                                                                                                                                                                                                                              | `full`                                    |
| `title`                | string  | The card's title. Left out, the stop's name for one stop or one list, with its subtitle beside it, and "Stops" in the viewer's language for two stops or more. A title of its own puts the stop's heading under it. Set to a space, or empty (`""`) in YAML, the card has none |                                           |
| `icon_mode`            | string  | `auto` is the vehicle type of the departure that leaves first. `custom` is `icon`, and no icon without one. On a card without a title the icon stands alone in the header                                                                                                      | `custom` with an `icon`, otherwise `auto` |
| `icon`                 | string  | An icon of your own, such as `mdi:bus`, with `icon_mode: custom`                                                                                                                                                                                                               |                                           |
| `departures`           | number  | How many departures each stop shows, or the whole list with `combine`, the large one, cancelled ones and up to two arrivals that are over included                                                                                                                             | `4`                                       |
| `destination`          | string  | Where a departure's destination goes. `same_line` keeps the departure to one line, its destination cut short when it doesn't fit. `own_line` puts the destination on a line of its own under the rest, the width of the card ([Sizes](#sizes))                                 | `same_line`                               |
| `show_cancelled`       | boolean | Show cancelled departures, struck through                                                                                                                                                                                                                                      | `true`                                    |
| `notices`              | string  | How the stop's own notices, such as track works, are shown. `shown` puts each in full under the stop's name, `button` puts them behind a button at the end of its name, which opens them in a popup, and `hidden` leaves them out                                              | `shown`                                   |
| `combine`              | boolean | Show every stop's departures and arrivals as one list by time, not a section each                                                                                                                                                                                              | `false`                                   |
| `default_time_display` | string  | Which times the card shows. `mixed` is the time left for the next departure and the clock time for the later ones, `relative` the time left for all of them and `clock` the clock time for all of them ([What it shows](#what-it-shows))                                       | `mixed`                                   |
| `tap_to_switch`        | boolean | Switch the times between the time left and the clock time by tapping one. The next tap goes back to `default_time_display`                                                                                                                                                     | `false`                                   |

Each item of `entities` is an entity id, or an object with these keys:

| Name       | Type   | Description                                                                          |
| ---------- | ------ | ------------------------------------------------------------------------------------ |
| `entity`   | string | The departures sensor                                                                |
| `name`     | string | Replaces the stop's own name. Both sides of a street usually share one               |
| `subtitle` | string | A quieter second part of the heading, such as the direction. Not used with `combine` |

### Options set in YAML only

These are for a dashboard fitted by hand, such as a wall display. The visual editor leaves them as they are.

| Name             | Type    | Description                                                                                                                                                                                    | Default |
| ---------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `rows`           | number  | Holds the card to this many rows of a sections view, 2 or more, where there is no layout tab to do it, such as a masonry or panel view or a stack. Rows set in the layout tab are used instead |         |
| `height`         | number  | Holds the card to this many pixels instead, 120 or more, for a dashboard fitted by the pixel. `rows` is used instead when both are set                                                         |         |
| `hide_scrollbar` | boolean | Hides the stops' scrollbar when they scroll. They still fade at the edge where they run on                                                                                                     | `false` |

## What it shows

- **How soon it leaves:** for the next departure "now" under a minute, minutes under an hour, and the clock time after
  that. The later ones have their clock time. A time that isn't today has its weekday in front ("Mon 06:15"), and one a
  week or more away its date. The countdown runs on between the sensor's updates, and a departure more than a minute
  gone is hidden.
- **The time left or the clock time for all of them:** with `default_time_display: relative` the later departures have
  the time left too, and it goes on past an hour ("1 h 59 min"), up to a day. With `clock` the next departure has its
  clock time as well. A cancelled departure and an arrival that has come in always have their clock time.
- **Switching with a tap:** with `tap_to_switch: true` a tap on a time switches every time on the card, and the next
  tap switches them back. In `mixed`, which has both, they all become the opposite of the one tapped. A tap anywhere
  else on the line still opens the popup, as does the keyboard.
- **Live times:** the large departure has a live icon when it is tracked in real time, and says "On time" when its
  estimate is its timetable time. A departure that is late or early shows its estimate, with the difference in minutes
  at the end of its line.
- **Details in a popup:** a departure's line shows only what matters at a glance. Clicking it opens a popup with the
  rest, which is its timetable time and estimate, its track or gate by name, its notice in full, and whether it is
  cancelled or has come in, in the same colours as on the card. Its last line names where the data comes from, as the
  sensor's attribution says. With stops side by side it opens over the stop its line is in. Its close button, a click on the same line, a click elsewhere or Esc closes it.
- **The line's colour**, when the integration gives one, otherwise a colour by vehicle type.
- **The vehicle type's icon** in the badge of a line that has no number or name of its own, such as a rural bus
  route known only by its stops.
- **Track, platform, gate or berth:** a train's track, a plane's gate, a ship's or ferry's berth, or another vehicle's
  platform, when the stop has them, as its number at the end of the line. What the number is, such as Track or Gate,
  is said once, at the end of the divider above the later departures. An arriving plane's is its area, such as
  a baggage hall.
- **Cancellations:** a cancelled departure stays in the list, greyed with its time struck through, and says so at the
  end of its line. The reason is in its popup when the integration gives one. It is counted in the number of departures, so the list is as long whatever is cancelled. It is
  never the large one, which is always the next departure you can actually take, even when a run of cancellations
  comes before it.
- **Arrivals:** a sensor that lists arrivals is headed "Arrivals", and one that says it lists departures "Departures".
  An arrival stays for half an hour after its time, and one that has come in shows when, dimmed, with its delay. A plane
  or train that has come in has a green icon, and its popup says it has landed or arrived. The latest two that are over, come in or cancelled and past their time, are
  listed after the large one within the number of departures, so the list is as long whatever has come in. The large
  one is the next arrival still to come.
- **Which way it goes:** a plane's or a train's large departure or arrival has an icon in front of its destination or
  origin, a plane's takeoff or landing and a train's arrow up for leaving or down for coming in. In one list of both
  directions (`combine`), every departure and arrival has one, so they can be told apart. Buses, ships and the rest get
  the arrows there too. With `destination: own_line` the icon is beside the line's badge instead, as the destination has a
  line of its own.
- **Notices:** a notice about the departure itself, such as "Passengers are directed to train S 106", is in its popup.
  Its line tells of it with its direction icon in the theme's info colour, or with an info sign where it has no such
  icon. The stop's own notices, such as track works with buses replacing trains, are each shown in full under its name,
  however many lines they take. With `notices: button` they are behind a button in the warning colour at the end of
  the stop's name, with their count when there are several, which opens them in a popup. The button takes no room of
  its own, so a notice coming or going doesn't move the departures.

<img src="https://raw.githubusercontent.com/jesmak/departures-card/main/docs/images/stop-with-notices-light.png#gh-light-mode-only" width="510" alt="A bus stop with its own notice under its name, and an info sign in front of the destination of the next departure and of a later one, which have a notice in their popups">
<img src="https://raw.githubusercontent.com/jesmak/departures-card/main/docs/images/stop-with-notices-dark.png#gh-dark-mode-only" width="510" alt="A bus stop with its own notice under its name, and an info sign in front of the destination of the next departure and of a later one, which have a notice in their popups">

<img src="https://raw.githubusercontent.com/jesmak/departures-card/main/docs/images/airport-light.png#gh-light-mode-only" width="510" alt="An airport's departures and arrivals as one list, each flight with a takeoff or landing icon, the next departure large, two landed flights dimmed with green icons, each flight's gate or arrival area at the end of its line, and a cancelled flight with an outlined badge">
<img src="https://raw.githubusercontent.com/jesmak/departures-card/main/docs/images/airport-dark.png#gh-dark-mode-only" width="510" alt="An airport's departures and arrivals as one list, each flight with a takeoff or landing icon, the next departure large, two landed flights dimmed with green icons, each flight's gate or arrival area at the end of its line, and a cancelled flight with an outlined badge">

A stop's name, as the card's title or in its heading, only names it and opens nothing. With `combine` the name is
every stop the list shows, once each, with their direction when they all have the same one. Two stops or more
are each in a panel of their own.

A stop that can't be shown says why in its panel. With `combine`, a line over the list says how many sensors aren't
found or have no data right now. The IDs of the sensors are behind the line's info button. When no stop can be shown, the
card says so in its middle.

## Layouts

`layout` chooses how much the card shows. `full`, the default, is everything above. The others show only each stop's
next departure, for a dashboard with little room or one looked at from a distance. They follow `combine` as `full`
does. As they never show a cancelled departure, they leave `departures`, `destination`, `show_cancelled` and `notices`
out of the editor. Those left in the YAML are not read. Each has a fixed height that comes from its stops, never from
what they show, so the cards under it stay where they are, and `rows` and `height` are not read either.

<p>
<img src="https://raw.githubusercontent.com/jesmak/departures-card/main/docs/images/compact-light.png#gh-light-mode-only" width="410" alt="The compact layout, two stops a row each, with the next departure's line, destination and countdown, the stop's name under the destination and the time after it under the countdown">
<img src="https://raw.githubusercontent.com/jesmak/departures-card/main/docs/images/compact-dark.png#gh-dark-mode-only" width="410" alt="The compact layout, two stops a row each, with the next departure's line, destination and countdown, the stop's name under the destination and the time after it under the countdown">
</p>

**`compact`** has the title row, unless the title is a space and there is no icon, then a row for each stop with its next departure's line, destination and countdown.
Under the destination is the stop's name and subtitle, where the title row doesn't already name the stop, and under the
countdown the time of the departure after it. With `combine` it is one row with the next departure of them all. A stop
that can't be shown keeps its row, which says why. It needs nine columns of a sections view at least.

<p>
<img src="https://raw.githubusercontent.com/jesmak/departures-card/main/docs/images/line-light.png#gh-light-mode-only" width="410" alt="The line layout, one row with the soonest departure's destination and countdown, and the other stop's destination and countdown at its end">
<img src="https://raw.githubusercontent.com/jesmak/departures-card/main/docs/images/line-dark.png#gh-dark-mode-only" width="410" alt="The line layout, one row with the soonest departure's destination and countdown, and the other stop's destination and countdown at its end">
</p>

**`line`** is always one row, with no title. It has the same icon as the other layouts. It shows the departure that leaves first of all the stops, its destination
and its countdown, which is never cut. The other stops' next departures are at its end while they fit, or for one stop
the time of the departure after it. Where the words don't fit, the other stops become their mode's icon and countdown,
and on the narrowest card they are left out. It needs six columns at least.

In both, a tap on a departure opens its popup, as in `full`. With `tap_to_switch: true` a tap on `compact`'s times or
`line`'s large time switches the times instead.

## Sizes

In a sections view the card takes a whole section with `layout: full` and can't be made narrower, 320 px at its least. Below 400 px its
padding is smaller. Two stops sit side by side once the card is 620 px wide. With `combine` they are one list at any
width. A line known by a long name rather than a number wraps inside its badge. Times, delays, tracks, platforms and
gates are never cut.

A departure's height never comes from what it says, so the card's height comes from how many departures it shows. With
`destination: same_line` a departure is one line, and a destination that doesn't fit beside the rest is cut short. With
`destination: own_line` the destination has a line of its own under the rest, the width of the card, so a long name fits on
a narrow card, at the cost of half again as much height. Only a destination longer than the whole card is cut there. A
destination cut short shows in full when the mouse is over it, and a departure's popup has it in full.

The title and the subtitle keep to one line, cut short with an ellipsis when they are longer, with the whole text as a
tooltip. A stop's name in its heading wraps rather than being cut, unless the card is held. The stop's notices are
always shown in full.

<img src="https://raw.githubusercontent.com/jesmak/departures-card/main/docs/images/narrow-light.png#gh-light-mode-only" width="330" alt="A bus stop on a card at its narrowest, a whole section of 320 px, with every departure on one line">
<img src="https://raw.githubusercontent.com/jesmak/departures-card/main/docs/images/narrow-dark.png#gh-dark-mode-only" width="330" alt="A bus stop on a card at its narrowest, a whole section of 320 px, with every departure on one line">
<img src="https://raw.githubusercontent.com/jesmak/departures-card/main/docs/images/narrow-two-lines-light.png#gh-light-mode-only" width="330" alt="The same bus stop with destination own_line, each destination on a line of its own under the departure's time and line">
<img src="https://raw.githubusercontent.com/jesmak/departures-card/main/docs/images/narrow-two-lines-dark.png#gh-dark-mode-only" width="330" alt="The same bus stop with destination own_line, each destination on a line of its own under the departure's time and line">

The card's height follows its content, as long as nothing holds it, and in a sections view it always ends on a whole
row.

The card is held to a height by rows set in the layout tab of a sections view, two at least, or by `rows` where there is
no layout tab. Then it is that tall whatever it shows. Its title row stays where it is, and two stops or more scroll
under it as one list, fading at the edge where they run on. With one stop, or with `combine`, the next departure stays
too, and the later ones scroll under it. Two rows fit the title and one stop's next departure, for a small
"next bus" card. Outside a sections view a row is 56 pixels with 8 pixels between two, so two rows are 120 pixels.
Held, a stop's name keeps to one line too, cut short with an ellipsis.

## Colours

The vehicle types' colours can be changed in a theme:

| Variable                   | Default   |
| -------------------------- | --------- |
| `--departures-bus-color`   | `#0b6aa2` |
| `--departures-tram-color`  | `#00845a` |
| `--departures-metro-color` | `#d9480f` |
| `--departures-train-color` | `#1b7a3e` |
| `--departures-ferry-color` | `#00639a` |
| `--departures-ship-color`  | `#0b7285` |
| `--departures-plane-color` | `#6741d9` |
| `--departures-other-color` | `#5f6b76` |

## Examples

### One stop

```yaml
type: custom:departures-card
entities:
  - sensor.kauppatori_h0453
```

### Both sides of a street

```yaml
type: custom:departures-card
title: Next buses
departures: 5
entities:
  - entity: sensor.mannerheimintie_h1234
    name: Mannerheimintie
    subtitle: towards the centre
  - entity: sensor.mannerheimintie_h1235
    name: Mannerheimintie
    subtitle: away from the centre
```

### Trains both ways between two cities

Two Digitraffic Live station departure sensors, one in each direction with the other city as its "stops at" station.

```yaml
type: custom:departures-card
entities:
  - entity: sensor.trains_helsinki_tampere
    subtitle: to Tampere
  - entity: sensor.trains_tampere_helsinki
    subtitle: to Helsinki
```

### An airport both ways in one list

Finavia Flights' departures and arrivals sensors for one airport, merged by time, each flight marked with whether it
leaves or lands.

```yaml
type: custom:departures-card
combine: true
departures: 10
entities:
  - sensor.helsinki
  - sensor.helsinki_arrivals
```

## Upgrading from 2.x

A card with `height_mode`, `max_height`, `row_step`, `scroll_indicator`, `full_texts` or `show_notices` shows an error
that names them until they are removed.

- **`height_mode: fixed` with `height`** keeps its `height`, from 120 pixels up, once `height_mode` is removed. Rows in
  the layout tab of a sections view, or `rows` elsewhere, do the same in whole rows, where a row is 64 pixels less the
  last one's 8. A card that had `height: 440` is as tall with `rows: 7`.
- **`height_mode: max` with `max_height`** has nothing in its place. The card follows its content, or is held to rows
  or a height.
- **`row_step`** has nothing in its place. The card ends on whole rows.
- **`scroll_indicator: fade`** becomes `hide_scrollbar: true`. The other two values have nothing in their place, as the
  stops now always fade their edge and show their scrollbar.
- **`full_texts: true`** becomes `destination: own_line`, which puts every destination on a line of its own. The stop's
  notices no longer need it, as they are always shown in full.
- **`show_notices: false`** becomes `notices: hidden`.

Four things look different:

- One stop, or one list with `combine`, has its name as the card's title when the card has no title of its own, and two
  stops or more are titled "Stops". Set the title to a space for none, as before.
- The title has an icon before it, the vehicle type of the departure that leaves first. Set `icon_mode: custom` without
  an `icon` for none. The icon keeps the header on a card whose title is a space.
- A card held to a height scrolls two stops or more as one list under the title, rather than each stop's later
  departures on their own.
- Where the data comes from has moved from the bottom of the card to the last line of a departure's popup.

## Upgrading from 1.x

Nothing needs changing in the card's configuration. Three things look different:

- A card set narrower than a whole section in a sections view is widened to one, as the card's least width is now 12
  columns.
- A departure's notice, the word for one that has landed or arrived and its timetable time have moved from its line
  to its popup.
- A card held to a height can be given fewer rows than before, as a departure no longer needs room for a second line.

## Data

The departures come from the sensors the card is given. The card itself fetches nothing.

The [departures format](docs/departures-format.md) describes the sensor the card reads, with its attributes,
each departure's fields, how the card shows them, and the rules for sources. An integration that writes it gets the card
for free, and the format is meant to stay stable. New optional fields are added without changing its version.

## Translating

The card's texts are in `src/localize/languages/`, one JSON file per language, named by its language code, such as
`en.json` and `fi.json`. To add a language, copy `en.json` to the new language's code, such as `sv.json`, and translate
the values. A file may name a region, such as `pt-br.json`. It is used for `pt-BR`, falling back to a file for the
language alone (`pt.json`), and then to English. Nothing else needs changing. The card finds the file by itself and
uses it when Home Assistant is set to that language. A text left out falls back to English. Names, destinations and
notices come from the integrations, in the language they were set up with.

## Development

Requires Node 22.13 or newer.

```
npm install
npm run check
```

`npm run check` typechecks, lints, checks formatting, runs the tests and builds `dist/departures-card.js`, which is
the file the Marketplace installs and is committed to the repository.

| Path                        | What it contains                                           |
| --------------------------- | ---------------------------------------------------------- |
| `src/departures-card.ts`    | The card itself                                            |
| `src/editor.ts`             | The visual editor                                          |
| `src/departures.ts`         | Reading the sensors, and the times, days and colours shown |
| `src/list-size.ts`          | The card's height in a sections view's rows, and held      |
| `src/look.ts`               | The header row and scrolling look the cards share          |
| `src/fade.ts`               | The fades at the edges of a scrolling list                 |
| `src/localize/languages/`   | The card's texts, one JSON file per language               |
| `docs/departures-format.md` | The format the card reads                                  |
| `docs/screenshots.json`     | The made-up data the README's screenshots are taken from   |
| `tests/`                    | Tests, run with vitest                                     |

## Contributing

Pull requests are welcome. Open them against the `dev` branch, where the work for the next release is collected.
`main` holds the latest release and moves only when a new one is made, so this README always describes the released
version.

## Support

Hey dude! Help me out for a couple of :beers: or a :coffee:!

<a href="https://www.buymeacoffee.com/jesmak"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-black.png" height="40" alt="Buy me a coffee"></a>

## License

MIT, see [LICENSE](LICENSE).

[releases-shield]: https://img.shields.io/github/release/jesmak/departures-card.svg?style=for-the-badge
[release-date-shield]: https://img.shields.io/github/release-date/jesmak/departures-card?style=for-the-badge
[releases]: https://github.com/jesmak/departures-card/releases
[downloads-shield]: https://img.shields.io/github/downloads/jesmak/departures-card/total.svg?style=for-the-badge
[marketplace-shield]: https://img.shields.io/badge/Marketplace-Default-green.svg?style=for-the-badge
[marketplace]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=jesmak&repository=departures-card&category=plugin
[license-shield]: https://img.shields.io/github/license/jesmak/departures-card.svg?style=for-the-badge
