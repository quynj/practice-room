---
name: 题间 / 个人刷题室
description: Browser-based question-bank practice in a warm, legible instrument-bench interface.
colors:
  paper: "#f3f1e9"
  card: "#fcfbf6"
  panel: "#eae8df"
  ink: "#29271f"
  muted: "#6d6a61"
  line: "#e0ddd4"
  line-strong: "#c6c1b5"
  accent-ochre: "#896300"
  signal-yellow: "#f2bb0b"
  action-text: "#f7f4e9"
  dark-paper: "#171714"
  dark-card: "#22221c"
  dark-panel: "#2c2b24"
  dark-ink: "#f1eee4"
  dark-muted: "#b7b2a5"
  dark-line: "#3e3b33"
  dark-line-strong: "#5b5648"
  dark-accent: "#efc451"
  dark-marker: "#f1c448"
  dark-action-text: "#211f19"
typography:
  display:
    fontFamily: "Newsreader, 'Iowan Old Style', 'Palatino Linotype', Georgia, serif"
    fontSize: "clamp(42px, 5vw, 65px)"
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: "-.035em"
  title:
    fontFamily: "Newsreader, 'Iowan Old Style', 'Palatino Linotype', Georgia, serif"
    fontSize: "17px"
    fontWeight: 500
    lineHeight: 1.35
  body:
    fontFamily: "'Avenir Next', 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif"
  field:
    fontFamily: "'Avenir Next', 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif"
    fontSize: "12px"
  control:
    fontFamily: "'Avenir Next', 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif"
    fontSize: "10px"
  mono:
    fontFamily: "'DM Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
rounded:
  control: "12px"
  surface: "16px"
  circle: "50%"
spacing:
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.action-text}"
    typography: "{typography.control}"
    rounded: "{rounded.control}"
    padding: "0 13px"
  button-primary-dark:
    backgroundColor: "{colors.dark-marker}"
    textColor: "{colors.dark-action-text}"
    typography: "{typography.control}"
    rounded: "{rounded.control}"
    padding: "0 13px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.control}"
    padding: "0 13px"
  text-field:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.field}"
    rounded: "{rounded.control}"
    padding: "8px 10px"
  category-chip:
    backgroundColor: "transparent"
    textColor: "{colors.muted}"
    typography: "{typography.control}"
    rounded: "{rounded.control}"
    padding: "0 9px"
  page-selector:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 8px"
  page-selector-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.action-text}"
    rounded: "{rounded.control}"
    padding: "0 8px"
  page-selector-active-dark:
    backgroundColor: "{colors.dark-marker}"
    textColor: "{colors.dark-action-text}"
    rounded: "{rounded.control}"
    padding: "0 8px"
  bank-card:
    textColor: "{colors.ink}"
    rounded: "{rounded.surface}"
    padding: "17px 17px 13px"
  nav-next:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.action-text}"
    typography: "{typography.control}"
    rounded: "{rounded.control}"
    padding: "0 10px"
    height: "36px"
  theme-toggle:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.control}"
    padding: "0 10px"
---

# Design System: 题间 / 个人刷题室

## Overview

**Creative North Star: "The Instrument Bench"**

题间 presents study as careful work at a measured instrument bench: question content and meaningful progress stay ahead of ornament. Warm paper, quiet borders, charcoal ink, and a restrained amber marker give the interface a technical character without making it feel clinical.

A bookish serif gives headings and question text a clear reading voice; sans-serif controls keep the work easy to scan, while mono remains attached to code and literal technical values. Light and dark themes each use warm, layered surfaces. The dark theme keeps its own charcoal palette and uses amber for its high-priority action state rather than mechanically inverting every color.

**Key Characteristics:**
- Warm ivory surfaces, charcoal text, and quiet, warm dividers.
- A small yellow marker supplies emphasis; theme-specific action fills remain legible.
- A serif reading hierarchy pairs with clear sans-serif controls and readable labels.
- Rounded controls and cards sit on tonal layers with restrained, stateful shadows.
- Progress states remain distinct and explicitly labelled.

## Colors

Warm neutrals carry the page; amber is a signal, while semantic feedback colors remain separate from the brand accent.

### Primary
- **Signal Yellow** (`signal-yellow`): The light-theme selection cue, short question-card rule, and text selection. Keep it precise rather than using it as a general page wash.
- **Ochre Accent** (`accent-ochre`): Supporting light-theme accent for small markers and emphasis text.
- **Evening Amber** (`dark-marker`): In dark mode, the same amber family marks selection and supplies the primary action fill; pair it with the dark action text token.

### Neutral
- **Warm Paper** (`paper`), **Chalk Card** (`card`), and **Bench Panel** (`panel`): The page canvas, card surfaces, and inset surface layer.
- **Charcoal Ink** (`ink`) and **Quiet Ink** (`muted`): Main reading text and secondary labels in light mode.
- **Warm Divider** (`line`) and **Strong Divider** (`line-strong`): Fine boundaries and higher-contrast control edges.
- **Soft Ivory Text** (`dark-ink`) and **Muted Ivory** (`dark-muted`): Primary and secondary dark-theme text.
- **Night Paper**, **Night Card**, and **Night Panel** (`dark-paper`, `dark-card`, `dark-panel`): Warm charcoal layers for the dark theme.
- **Night Dividers** (`dark-line`, `dark-line-strong`): Dark-theme borders; do not replace them with cool gray.
- **Action Text** (`action-text`, `dark-action-text`): Text chosen for contrast on the light and dark primary-action fills.

**The Marker Rule.** Yellow is a deliberate signal, not texture. In light mode it marks state and short accents; in dark mode the shipped primary action also uses the amber fill.

## Typography

- **Display Font:** The serif stack in `typography.display`.
- **Body Font:** The system sans stack in `typography.body`.
- **Mono Font:** The platform mono stack in `typography.mono`, reserved for code and literal technical metadata.

**Character:** The serif is measured and bookish rather than ornamental. Sans-serif carries instructions, controls, and content labels; mono stays attached to actual code or technical values rather than becoming page decoration.

### Hierarchy
- **Display** (`typography.display`): The main library heading, with a smaller library-specific variant.
- **Headline** (500, `clamp(18px, 2.2vw, 25px)`, line-height 1.75): Question text that needs sustained reading.
- **Title** (`typography.title`): Bank names, dialog titles, and section headings scale with their context.
- **Body** (regular, generally 11–14px in authored copy): Descriptions, instructions, answer text, and supporting content; keep line length and line-height comfortable.
- **Interface Labels:** Use the body/control face for clear field names, filters, and actions; keep state and next steps explicit rather than reducing them to decorative microtype.

**The Readable Label Rule.** Labels organize information; they are not decoration. Preserve their contrast and legibility, especially beside question state and next actions.

## Layout

The main frame tops out at 1320px and narrows with the viewport. The bank catalog uses three columns on wide screens, two by 900px, and one by 680px; practice workspaces also stack at the narrow breakpoint. At compact widths, filters and toolbar actions wrap or scroll horizontally instead of compressing their labels. The smallest layout reduces the outer gutter while retaining the 320px minimum page width.

Spacing uses a small recurring rhythm rather than arbitrary gaps. Keep question content primary, allow bank names and labels to wrap where needed, and preserve clear separation between control groups and study content.

## Elevation & Depth

Depth is hybrid: warm tonal changes distinguish paper, card, and panel surfaces, while soft shadows clarify card hover, active work areas, and modal layers. Resting surfaces stay calm; lift is brief and restrained, not a permanent floating-card effect. The dark theme keeps the same layered logic on charcoal rather than turning into a flat black canvas.

### Shadow Vocabulary
- **Bank-card hover** (`0 8px 20px rgba(53,49,37,.055)`): A subtle hover lift for catalog cards.
- **Question surface** (`0 9px 28px rgba(53,49,37,.045)`): Low ambient separation for the active question.
- **Progress dialog** (`0 24px 80px rgba(24,31,26,.24)`): Deeper separation for an open modal.
- **Exam setup dialog** (`0 26px 90px rgba(24,31,26,.28)`): The strongest overlay shadow, reserved for setup.

**The Layer-First Rule.** Use surface tone to establish resting hierarchy; reserve stronger shadows for hover or overlays.

## Shapes

Controls use the `rounded.control` radius and larger cards and dialogs use `rounded.surface`. Fine borders remain visible around fields, chips, and panels; circular geometry is limited to marks and status indicators. The overall silhouette is softened but still orderly, with short marker rules and restrained edge accents rather than decorative geometry.

## Components

### Buttons
Buttons are compact, confident controls with labels that remain easy to scan.
- **Shape:** Use the control radius.
- **Primary:** Light mode uses charcoal fill and soft ivory text; dark mode uses the amber fill with dark text. The dark action is an explicit theme state in the shipped code.
- **Hover / Focus:** Hover deepens the primary fill or strengthens the outline. Use the defined visible focus treatment on components that declare it; disabled controls visibly recede.
- **Secondary:** Transparent fill, clear border, and charcoal text; keep the same compact control shape.

### Chips
Category filters are quiet outline controls. Hover strengthens the border and text; selection adds a restrained neutral wash, a drawn check cue, and an underline. Counts remain secondary to the category label.

### Cards / Containers
Bank and question cards use the larger surface radius and warm card layers. Bank cards retain a fine border and modest padding; question cards use more room for reading. A selected bank receives a short amber top marker. Shadows follow the hover and overlay roles in Elevation & Depth.

### Inputs / Fields
Search and response fields use a light surface, visible warm border, and the control radius. Focus changes the border and adds a soft three-pixel wash; the caret follows the theme accent. Labels stay adjacent and explicit.

### Navigation
Previous and next question controls share the compact rounded control language. The next action uses the primary fill; the neighboring navigation control remains outlined. The current catalog page adds an underline to its selected fill, so selection is not color-only.

### Theme Toggle
The theme control is a labelled button with an explicit pressed state and authored inline SVG sun/moon icons. Interface icons use a 24-unit viewBox, currentColor stroke, rounded caps and joins, and the compact 14–16px sizes evidenced in the controls. Its border, fill, and focus outline follow the active theme; the theme change also updates the browser's theme color.

## Do's and Don'ts

### Do:
- **Do** keep the light theme warm and paper-like, and the dark theme layered in charcoal with softened ivory text.
- **Do** use the yellow marker for meaningful emphasis; retain the dark-theme amber primary action as implemented.
- **Do** pair progress and feedback states with labels or symbols, not color alone.
- **Do** preserve the serif reading hierarchy, clear sans-serif controls, and readable content labels.

### Don't:
- **Don't** reintroduce paper grain; the shipped surface is clean and texture-free.
- **Don't** add fake gauges, waveforms, or invented instrument readings.
- **Don't** treat dark mode as a literal color inversion or replace its warm charcoal layers with cool blue-black.
- **Don't** reuse the amber brand marker as a substitute for distinct semantic answer states.
