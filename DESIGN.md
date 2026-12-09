# DESIGN.md — Visual Redesign of the Health Tracker

> **For Claude Code, read this first.**
> The app **already exists and fully works**: vitals tracking, blood test upload and manual entry, AI analysis, everything. The problem is only how it **looks**. It currently looks generic and "AI-generated".
>
> Your job is a **visual redesign only**. Make it look premium, calm and consistent by following this file.
> - **Do not** change how anything works.
> - **Do not** add or remove features.
> - **Do not** rewrite logic you weren't asked to touch.
>
> If a rule here would require a functional change, skip that rule and leave a `// DESIGN-TODO:` comment explaining why.

---

## 0. Scope and ground rules

### 0.1 You MAY change
- Colors, fonts, font sizes, font weights, line heights
- Spacing, padding, margins, gaps, layout of elements *within* a screen
- Border radius, borders, shadows, backgrounds
- Icons (swap to Lucide), and removing decorative images, emojis and illustrations
- Component styling: buttons, cards, inputs, chips, charts, nav, modals, sheets, toasts
- Loading, empty and error state *visuals* (skeletons instead of spinners, and so on)
- Hover, focus, pressed and disabled states; transitions and animation
- Static UI labels and microcopy, **only** to remove alarming or emoji-filled wording (see §2). Keep the meaning the same.
- Theme setup (CSS variables, Tailwind config, theme toggle styling)

### 0.2 You MUST NOT change
- Routes, URLs, page structure or navigation destinations
- API calls, server actions, database schema, data fetching, state management
- Auth, upload, file parsing/OCR, AI analysis logic, **AI prompts** or AI output content
- Form fields, validation logic, field names, or what gets submitted
- Calculations, units, conversions, thresholds, reference ranges
- i18n keys (you may *add* keys if you need new labels; never rename or delete existing ones)
- Package dependencies, except: adding fonts and `lucide-react` if they aren't already installed. Restyle the **existing** chart library and component library; don't swap them.
- Tests, except snapshot or visual tests that break because of styling. Update only those.

### 0.3 How to work
1. **Audit first.** Before you edit anything, list the screens and shared components, and note every pattern from §2 that you find. Put this in `REDESIGN_NOTES.md`.
2. **Tokens next.** Set up the color, type, spacing and radius tokens from §3–§5 in one place (CSS variables plus the theme or Tailwind config). Then build a `/dev/design` page (dev-only) that shows every token and component in both themes and both languages.
3. **Shared components third.** Restyle buttons, cards, inputs, chips, nav and charts **at the component level**, so screens update automatically.
4. **Then screen by screen**, in this order: Home dashboard → Blood test result detail → Upload and review → Vitals trends → everything else.
5. After each screen, run the app and check that it **still works exactly as before**: the same actions, the same data, no console errors. Then run the §16 checklist.
6. Replace hard-coded colors, sizes and arbitrary Tailwind values (`bg-[#…]`, `text-[15px]`) with tokens as you go.
7. Keep commits small: one per component or screen, so any change can be reverted easily.

If the existing layout of a screen is structurally fine, **restyle it in place**. Only rearrange elements within a screen when the §9 guidance clearly improves clarity, and never remove an element that does something.

---

## 1. Product and design direction

- **What it is:** A mobile-first PWA where people record vitals and upload blood test results, and an AI explains the results, points out potential health risks and summarizes trends.
- **Who it's for:** The general public. Users aren't medical experts, may feel anxious, and mostly use phones.
- **Languages:** English and Khmer (ខ្មែរ). Both are first-class.
- **Target feel:** **Dark and premium, with gold accents.** Calm, trustworthy and quiet, like the lounge of a private clinic. Not a crypto app, not a casino, not a hospital ER.

### Design principles (in priority order)
1. **Calm over alarming.** Never use fear to get attention.
2. **One thing at a time.** Each screen has one clear purpose and one primary action.
3. **Clarity over decoration.** If an element doesn't help the user understand or act, strip its decoration.
4. **Consistency is the luxury.** The premium feel comes from precise, repeated spacing, type and color, not from effects.
5. **Honest AI presentation.** AI output is presented as helpful explanation, never as a diagnosis.

---

## 2. Remove the "AI slop": hunt list

Search the codebase for each of these and remove or replace it. Any of these left in place after the redesign counts as a bug.

**Generic AI look**
- ❌ Purple, violet, indigo or blue-to-pink gradients; rainbow or "AI shimmer" gradients; gradient text
- ❌ Glassmorphism and `backdrop-blur` on cards (the only exception is the bottom nav, §7)
- ❌ Sparkle ✨, robot, brain or magic-wand icons for AI features
- ❌ Emojis anywhere in the UI chrome (labels, buttons, headings, empty states, toasts)
- ❌ Glowing or neon borders, animated gradient borders, `box-shadow` glows, particle or blob backgrounds
- ❌ Stock illustrations, 3D blobs, doctor clip art, heart-with-heartbeat-line graphics
- ❌ Default library styling: unstyled shadcn/MUI/Chakra look, default Recharts colors, default blue focus outlines
- ❌ Inter-in-default-gray-on-white "template" look; `slate`/`gray` Tailwind palettes used directly
- ❌ Large rounded "hero" headers with marketing taglines inside the logged-in app

**Clutter**
- ❌ More than **one** primary (gold) button per screen. Demote the others to secondary or ghost.
- ❌ Badges, pills and counters that don't need action
- ❌ More than **3 cards** above the fold on the home screen
- ❌ Every metric on one screen at equal weight. Establish hierarchy instead (see §9).
- ❌ Decorative dividers, background patterns, ornaments, redundant icons next to every label

**Inconsistency**
- ❌ Hard-coded hex colors, pixel font sizes and arbitrary spacing in components
- ❌ Mixed radii (e.g. 6px here, 10px there, 20px elsewhere). Use only §5.3.
- ❌ Mixed icon libraries. Use **Lucide** only.
- ❌ Centered body text, except in empty states and one-line confirmations
- ❌ Different card or button styles for the same purpose on different screens

**Alarming UX**
- ❌ Bright red backgrounds or text; flashing, pulsing or shaking health values
- ❌ Static UI words like "dangerous", "alarming", "critical!", "warning!" (reword calmly, keeping the same meaning)
- ❌ Exclamation marks in health-related UI labels
- ❌ Full-screen or blocking modals for abnormal results

---

## 3. Color system

Dark theme by default: a warm near-black with gold accents. Gold is the **brand and action** color and is **never** used to show health status.

Define all colors as CSS custom properties in the global stylesheet, map them in the theme or Tailwind config under semantic names (`bg-surface-1`, `text-secondary`, `text-gold`), and use only those names in components.

### 3.1 Dark theme (default)

| Token | Value | Use |
|---|---|---|
| `--bg` | `#0E0D0B` | App background (warm black, not pure black) |
| `--surface-1` | `#16140F` | Cards, sheets |
| `--surface-2` | `#1E1B15` | Inputs, raised elements inside cards, hover |
| `--surface-3` | `#272319` | Pressed states, selected rows, range-bar track |
| `--border` | `#2E2920` | Hairline borders (1px) |
| `--border-strong` | `#3D372B` | Input borders |
| `--text-primary` | `#F3EEE3` | Headings, values, body |
| `--text-secondary` | `#A8A091` | Labels, helper text |
| `--text-tertiary` | `#6F685C` | Timestamps, disabled text, axis labels |
| `--gold` | `#C9A24A` | Primary buttons, active nav, focus ring, key highlight |
| `--gold-hover` | `#D9B865` | Hover and pressed state of gold elements |
| `--gold-muted` | `#8A7034` | Secondary gold: icons, AI card accent border, second chart line |
| `--gold-subtle` | `rgba(201,162,74,0.10)` | Tint behind gold elements, such as a selected chip |
| `--on-gold` | `#0E0D0B` | Text and icons placed on gold |

### 3.2 Light theme (optional, user toggle)

The light theme is cream and gold, for daytime use and for printed or exported reports. If the app has no theme toggle yet, add one in settings or the profile screen. This is the only allowed addition.

| Token | Value |
|---|---|
| `--bg` | `#FAF7F0` |
| `--surface-1` | `#FFFFFF` |
| `--surface-2` | `#F3EEE3` |
| `--surface-3` | `#E9E2D3` |
| `--border` | `#E4DCCB` |
| `--border-strong` | `#CFC4AE` |
| `--text-primary` | `#1C1A16` |
| `--text-secondary` | `#5E574B` |
| `--text-tertiary` | `#8D8576` |
| `--gold` | `#7A5E1C` (darker, so it passes contrast on cream) |
| `--gold-hover` | `#664E15` |
| `--gold-muted` | `#A88A45` |
| `--gold-subtle` | `rgba(122,94,28,0.08)` |
| `--on-gold` | `#FFFFFF` |

- Dark is the default. Store the user's choice and apply it before the first paint, so the screen doesn't flash.
- Both themes must pass WCAG AA. Check every text and background pair.

### 3.3 Status palette (health results only)

These colors are muted on purpose. A status is **always** shown with all three of color, icon and label. Map the app's **existing** status values (whatever the code currently calls them) onto these. Don't change how status is calculated.

| Status | Token | Dark | Light | Icon (Lucide) | Label EN / KM |
|---|---|---|---|---|---|
| In range | `--status-normal` | `#7FB89A` | `#2F7A55` | `circle-check` | "In range" / "ក្នុងកម្រិតធម្មតា" |
| Borderline | `--status-borderline` | `#D9925A` | `#A3561F` | `circle-alert` | "Borderline" / "ជិតហួសកម្រិត" |
| Out of range | `--status-out` | `#E07A72` | `#B23B33` | `circle-arrow-up` / `circle-arrow-down` | "Above range" / "Below range" (KM: "លើសកម្រិត" / "ក្រោមកម្រិត") |
| Urgent (if the app already flags this) | `--status-out` + §8.3 pattern | | | `phone` | "Talk to a doctor soon" |
| No reference range | `--text-tertiary` | | | `circle-dashed` | "No reference range" |

Each status also gets a `-subtle` tint (10% opacity in dark, 8% in light) for chip backgrounds and range-bar zones.

> If existing i18n strings for statuses already exist, keep them and only restyle. The Khmer labels above are suggestions for review by a native speaker.

**Rule:** Many abnormal values must not turn a screen coral. Status color appears only on chips, icons and range-bar markers. Cards stay neutral.

---

## 4. Typography

### 4.1 Fonts

| Role | Latin | Khmer |
|---|---|---|
| UI and body | **Inter** (variable) | **Kantumruy Pro** (variable) |
| Numbers | Inter, `font-variant-numeric: tabular-nums` | Same. Lab values always use Western digits |

- Stack: `font-family: "Inter", "Kantumruy Pro", system-ui, sans-serif;`. Khmer characters fall through to Kantumruy Pro.
- Load with `font-display: swap` (through `next/font` if the app uses Next.js, otherwise self-host).
- Remove every other font currently in use.

### 4.2 Type scale (the only sizes allowed)

| Token | Size / line-height (EN) | Weight | Use |
|---|---|---|---|
| `text-display` | 40 / 44 | 600 | One hero number per screen at most |
| `text-h1` | 28 / 34 | 600 | Screen titles |
| `text-h2` | 22 / 28 | 600 | Section titles, tile values |
| `text-h3` | 18 / 24 | 600 | Card titles |
| `text-body` | 16 / 24 | 400 | Body, AI explanations |
| `text-body-strong` | 16 / 24 | 500 | Emphasis inside body text |
| `text-label` | 14 / 20 | 500 | Form labels, chips, buttons |
| `text-caption` | 13 / 18 | 400 | Timestamps, units, helper text |
| `text-micro` | 12 / 16 | 500 | Chart axis labels only |

- Inputs and body text are never under 16px on mobile, so iOS doesn't zoom.
- Use `-0.01em` letter-spacing on h1 and display (Latin only). Use 0 everywhere else.
- No ALL CAPS beyond two words, and never for Khmer.
- Units sit in `text-caption`, `--text-secondary`, right after the value: **5.8** mmol/L.

### 4.3 Khmer rules
- When `lang="km"`: **line-height × 1.25** on all tokens, and **+1px** on sizes of 14px and below.
- No fixed heights on anything containing text. Buttons, chips, tabs and nav items must grow.
- No single-line ellipsis on Khmer. Allow two lines.
- Use `word-break: normal; overflow-wrap: anywhere;` on Khmer text blocks.
- Letter-spacing is always 0.
- Check every redesigned screen in Khmer.

---

## 5. Spacing, layout, radius, elevation

### 5.1 Spacing scale (4px base)
`0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64`. Nothing else.

- Screen side padding: **20px** on mobile, **32px** on tablet and up
- Gap between stacked cards: **12px**
- Padding inside cards: **20px**
- Gap between sections: **32px**
- Gap between a label and its value: **4px**

### 5.2 Layout
- Design at **390px** width, and check at 360px and 430px.
- Max content width is **560px**, centered on larger screens. It's a phone-shaped app on desktop, not a stretched dashboard. On ≥1024px, trend charts may use two columns.
- Respect safe areas: `env(safe-area-inset-bottom)` on the bottom nav and sticky buttons.
- Touch targets are at least **44×44px**.

### 5.3 Radius (only these)
| Token | Value | Use |
|---|---|---|
| `radius-sm` | 8px | Chips, tooltips |
| `radius-md` | 12px | Buttons, inputs, list rows |
| `radius-lg` | 16px | Cards |
| `radius-xl` | 24px | Bottom sheets and modals (top corners on mobile) |
| `radius-full` | 9999px | Avatars, toggles, dots |

### 5.4 Elevation
- **Dark:** no drop shadows or glows. Show depth with surface steps plus a 1px `--border`.
- **Light:** one shadow only, `0 1px 2px rgba(28,26,22,0.06), 0 4px 12px rgba(28,26,22,0.04)`.
- Scrim behind modals and sheets: `rgba(0,0,0,0.6)` in dark, `rgba(28,26,22,0.3)` in light.

---

## 6. Iconography and imagery

- **Lucide** only, stroke width **1.5**, **20px** (24px in the bottom nav). Replace every existing icon with its closest Lucide match.
- Default icon color is `--text-secondary`. Use `--gold` only for the active nav item or inside a primary button.
- The AI mark is a small, plain gold circle outline (or the app logo) next to a text label like "AI summary". No sparkles or robots.
- Remove decorative photos and illustrations. Empty states may use one line icon at 40px in `--text-tertiary`.

---

## 7. Components (restyle the existing ones)

Restyle the app's **existing** shared components to match this section. Keep their props, behavior and event handlers unchanged.

### Buttons
| Variant | Style | Rule |
|---|---|---|
| Primary | `--gold` bg, `--on-gold` text, `radius-md`, height 48px, full width on mobile | **Max one per screen** |
| Secondary | Transparent, 1px `--border-strong`, `--text-primary` | Alternative actions |
| Ghost | No border, `--text-secondary` → `--text-primary` on hover | Tertiary actions, Cancel |
| Destructive | Ghost style with `--status-out` text | Keep any existing confirm step |

States: hover (`--gold-hover`), pressed (scale 0.98, 100ms), disabled (40% opacity), loading (a spinner replaces the label and the width stays fixed). The focus ring is 2px `--gold` with a 2px offset on every interactive element.

### Cards
- `--surface-1`, 1px `--border`, `radius-lg`, 20px padding.
- Order inside: optional eyebrow (`text-caption`) → title (`text-h3`) → content → optional footer link ("View details →").
- No gradients, no glows, no colored backgrounds.

### Value tile (vitals)
```
Blood pressure            ← text-label, text-secondary
128/84 mmHg               ← text-h2 tabular + unit in text-caption
● Borderline · 2h ago     ← status chip + timestamp (text-caption)
```

### Status chip
`radius-sm`, min-height 24px, status `-subtle` background, a 14px status-colored icon and a `text-label` label.

### Range bar (the signature component)
If the app shows lab markers with ranges in any form (progress bars, gauges, colored numbers), restyle them as this:
- Track: 6px tall, `radius-full`, `--surface-3`.
- Reference range zone: a `--status-normal-subtle` segment, with low and high tick labels below it (`text-micro`, `--text-tertiary`).
- The user's value: a 12px circle marker in the status color with a 2px `--bg` outline, and the value above it in `text-label`.
- Off-scale values: pin the marker to the edge and add a small arrow.
- `aria-label`, for example: "LDL 3.9 mmol/L. Reference range below 3.0. Above range."
- Use the existing data for value and range. Don't compute new ranges.

### Inputs
- Height 48px, `--surface-2`, 1px `--border-strong`, `radius-md`, 16px text.
- Visible label above the field. If a field only has a placeholder, add a label with the same text.
- Errors: `text-caption` plus an icon under the field, in `--status-out`. Keep the existing messages, and only soften alarming wording.

### Bottom navigation (if the app has one)
- Height 64px plus the safe area, `--surface-1` at 85% opacity, `backdrop-blur(16px)`, 1px top `--border`. This is the only blur allowed.
- Always show icon plus label. Active is `--gold`; inactive is `--text-tertiary`.
- Keep the existing tabs and destinations. Don't add, remove or reorder them.
- If there's a floating action button, restyle it to match: `--gold`, a 56px circle with no glow. Keep it working the same way.

### Modals and bottom sheets
- `--surface-1`, `radius-xl`, a drag handle on mobile sheets, and the scrim from §5.4.

### AI output card
- `--surface-1` with a **2px left border in `--gold-muted`**. That's the only difference from other cards.
- Eyebrow: the AI mark plus "AI summary" (`text-caption`, `--text-secondary`).
- Render the existing AI text with good typography: `text-body`, paragraphs spaced 12px, headings in `text-h3`, lists with 8px gaps, and bold kept as `text-body-strong`. Limit line length to about 65 characters on larger screens.
- If the AI output is long on a summary card, clamp it to about 3 lines with a "Read more" toggle (a visual collapse only; the content stays the same).
- If a disclaimer already exists, style it as `text-caption`, `--text-tertiary` at the bottom of the card. If none exists, add this line as static UI text: "AI-generated. Not a diagnosis. Share with your doctor."

### Loading, empty and error states
- **Loading:** replace bare spinners with skeletons in `--surface-2` that match the final layout, pulsing opacity 0.5→1→0.5 over 1.6s. For AI analysis waits, keep any existing progress messages and style them as `text-body`, `--text-secondary`.
- **Empty:** one line icon, one `text-h3` sentence, one helper sentence, and the existing action button.
- **Error:** a neutral card with an icon, a calm message and the existing retry action. No red backgrounds.

### Toasts
`--surface-2`, 1px `--border`, `radius-md`, bottom of the screen above the nav, with an icon in the status or gold color. No emojis.

---

## 8. Presenting health and AI content

> AI prompts and AI output content are **out of scope**. This section only covers how existing content is shown.

### 8.1 Hierarchy for a blood test result
Where the existing data allows it, order and group visually:
1. Overview text at the top (if the AI output includes one)
2. Out-of-range markers, then borderline, then in range. Use the existing status field, and sort only for display.
3. In-range markers may be visually collapsed into a "Looking good (12)" section that can be expanded.

### 8.2 Value display
Always show value + unit + status chip together. Show the reference range when the data contains one.

### 8.3 Urgent values (only if the app already flags them)
- Show them as a pinned card at the top, with a `phone` icon, a 2px `--status-out` left border, and a neutral surface.
- No red fill, no flashing, no blocking modal.
- Keep the existing text, and soften only exclamation marks or ALL CAPS.

### 8.4 Static UI wording
Where labels are alarming, reword them calmly with the same meaning. Examples:
- "⚠️ DANGER: High Cholesterol!" → "Above range"
- "Warning!" → "Worth discussing with your doctor"
- "AI Magic Analysis ✨" → "AI summary"

Update both the English and Khmer locale files.

---

## 9. Screen guidance

Restyle each screen in place. Use the guidance below to set **visual hierarchy**. Rearrange elements only within the screen, and keep every existing element that does something.

### 9.1 Home dashboard (do first)
**Goal:** the user understands how they're doing in 5 seconds.
- **Top:** greeting or title in `text-h2`, date in `text-caption`. Remove marketing-style hero banners or gradient headers.
- **First card:** the AI summary or health overview (if present), styled as the AI output card. It's the only large card.
- **Next:** latest vitals as a 2-column grid of value tiles (up to 4 visible). Any extra tiles go below or behind an existing "see all" link.
- **Then:** the latest blood test as one compact card: date, lab, status counts with icons, "View results →".
- **Primary action:** only one gold button on the screen (whichever action is most important today, such as "Log a reading" or "Upload report"). Demote the others to secondary.
- Reduce visual weight on anything else. Keep it, but in a quieter style lower on the page.

### 9.2 Blood test result detail
- Header: date and lab in `text-caption`, title in `text-h1`.
- Markers as list rows: name, value plus unit, status chip, range bar. Use the existing tap or expand behavior.
- Group by category if the data has categories, with collapsible `text-h3` headers.
- Any existing share or export action is a secondary button. Exported or printed views use the light theme tokens.

### 9.3 Upload and review
- Upload choices are clear cards or buttons with Lucide icons (`camera`, `file-up`, `keyboard`).
- Processing: a skeleton plus the existing progress text.
- Review list: editable rows in input style. If the app marks uncertain values, highlight them with a `--status-borderline` border and an icon.
- One gold confirm button.

### 9.4 Vitals trends
- Restyle the existing charts per §10. Keep the existing time-range controls, restyled as a segmented control: `--surface-2` track, `--surface-3` selected pill with `--text-primary`.

### 9.5 Everything else (auth, onboarding, settings, profile)
- Apply tokens and components. Auth screens: a centered logo, a single column, one gold button, and no background gradients or illustrations.

---

## 10. Charts (restyle the existing library)

- The user's data line is `--gold` with a 2px stroke. Points show only on hover or tap, plus the latest point.
- If reference range data exists, show it as a horizontal band in `--status-normal-subtle`.
- Gridlines: horizontal only, 1px `--border`, at most 4. No vertical gridlines, no chart border, no background fill.
- Axis labels in `text-micro`, `--text-tertiary`, with 3–5 round-number ticks.
- Two-series charts (such as blood pressure): `--gold` and `--gold-muted`, with a small legend.
- Tooltip: `--surface-2`, `radius-sm`, value + unit + date + status.
- Remove 3D effects, gradient area fills, drop shadows on lines and default library colors. If the app uses gauges or donut "scores", restyle them flat in tokens. Don't remove them.
- With fewer than 3 points, the existing chart may stay. Just make sure it doesn't look broken (no lone dot floating in empty space; show the value in a tile above it).

---

## 11. Motion

- Durations: **150ms** (hover, press), **200ms** (fades), **300ms** (sheets, page transitions).
- Easing: `cubic-bezier(0.2, 0, 0, 1)` for enter, `cubic-bezier(0.4, 0, 1, 1)` for exit.
- Allowed: fades, 8–16px slides, sheet slide-ups, chart lines drawing once (≤400ms).
- Remove: bouncing, parallax, count-up numbers on health values, confetti, looping and pulsing glows.
- Respect `prefers-reduced-motion`.

---

## 12. Accessibility

- WCAG 2.2 AA in both themes and both languages.
- Status is never shown by color alone.
- Charts and range bars have `aria-label` or text alternatives.
- Text must scale to 200% without clipping.
- Visible gold focus ring everywhere, with no `outline: none` unless it's replaced.
- Use semantic elements. Don't turn existing `<button>`s into `<div>`s while restyling.

---

## 13. Implementation notes

- Use the **existing stack**. Put tokens in the global CSS as variables, and map them in `tailwind.config` (or the theme file) as semantic names. Ban arbitrary values in new or touched code.
- If a component library is in use (such as shadcn/ui), restyle it through its theme variables and component files. Don't replace it.
- PWA manifest: update `theme_color` and `background_color` to `#0E0D0B` and the icons to gold-on-black. Don't change other manifest fields.
- Dev-only `/dev/design` page: every token, every component and every status, in dark/light × EN/KM. Use it to review the look before restyling screens.

---

## 14. Copy (visual-only changes)

- Use sentence case for static UI labels.
- Remove emojis from all static strings in both locale files.
- Don't change the meaning of any string. Don't rename i18n keys.

---

## 15. Before and after record

In `REDESIGN_NOTES.md`, record for each screen:
- What AI-slop patterns were removed
- What was restyled
- Any `DESIGN-TODO` items that need a functional change (for the owner to decide later)

---

## 16. Definition of done (every screen)

- [ ] **Functionality unchanged:** same actions, same data, same routes, no new console errors
- [ ] Nothing from the §2 hunt list remains
- [ ] Only tokens used: no raw hex, off-scale font sizes, spacing or radii in touched code
- [ ] Works at 360, 390 and 430px, and desktop centered at 560px
- [ ] Checked in **Khmer**: no clipped glyphs, no broken truncation, elements grow
- [ ] Checked in **dark** and **light** themes
- [ ] At most one primary gold button
- [ ] Every status shows color + icon + label
- [ ] Loading, empty and error states restyled
- [ ] AA contrast, visible focus ring, keyboard works
- [ ] Reduced-motion mode respected
