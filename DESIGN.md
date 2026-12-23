---
name: "Nalesh Kumar B portfolio"
description: "A portrait-led portfolio with project case studies and a charcoal and blue palette."
colors:
  bg: "#08090b"
  bg-raised: "#0d0f12"
  bg-elevated: "#121519"
  line: "#252b35"
  line-strong: "#37404f"
  text: "#eceef2"
  text-muted: "#acb5c5"
  text-dim: "#939ead"
  input: "#626e80"
  action: "#3567dc"
  action-hover: "#2859cd"
  accent: "#5b8cff"
  accent-soft: "#8fb0ff"
  accent-dim: "#1e2b4d"
  accent-surface: "#101827"
  hero-field: "#101d37"
  error: "#fca5a5"
  white: "#ffffff"
typography:
  display:
    fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif'
    fontSize: "clamp(2.7rem, 5vw, 4.65rem)"
    fontWeight: 680
    lineHeight: 1.03
    letterSpacing: "-0.04em"
  headline:
    fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif'
    fontSize: "clamp(1.95rem, 3.3vw, 3rem)"
    fontWeight: 650
    lineHeight: 1.12
    letterSpacing: "-0.025em"
  body:
    fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif'
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  mono:
    fontFamily: '"JetBrains Mono", ui-monospace, monospace'
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.55
rounded:
  xs: "4px"
  sm: "6px"
  md: "8px"
  lg: "14px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "{colors.white}"
    rounded: "{rounded.md}"
    padding: "0 20px"
  button-primary-hover:
    backgroundColor: "{colors.action-hover}"
  button-secondary:
    backgroundColor: "color-mix(in oklab, #0d0f12 65%, transparent)"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "0 20px"
  button-ghost:
    textColor: "{colors.text-muted}"
    rounded: "{rounded.md}"
    padding: "0 20px"
  input:
    backgroundColor: "{colors.bg-elevated}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "12px 14px"
  technology-tag:
    backgroundColor: "{colors.bg-raised}"
    textColor: "{colors.text-muted}"
    rounded: "{rounded.xs}"
    padding: "4px 10px"
  project-card:
    backgroundColor: "{colors.bg-raised}"
    textColor: "{colors.text}"
    rounded: "{rounded.lg}"
    padding: "clamp(1.15rem, 2.45vw, 1.85rem)"
  primary-navigation:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.text-muted}"
  core-disclosure:
    backgroundColor: "{colors.bg-raised}"
    textColor: "{colors.accent-soft}"
    rounded: "{rounded.lg}"
---

# Nalesh Kumar B portfolio

## Overview

**Creative North Star: "A portrait-led developer portfolio"**

The opening introduces Nalesh alongside his portrait. It links directly to his projects, résumé and contact details. The projects grid leads into professional experience, skills and background before the contact section.

**Key Characteristics:**

- Inset portrait beside a left-aligned introduction.
- Charcoal surfaces with blue actions and focus states.
- Project cards and ruled lists for experience and education.

## Colors

The default combines charcoal surfaces, gray-blue text and blue actions. The alternate light theme uses cool gray-blue surfaces and darker blue links. Both palettes use the same typography, hierarchy and spacing. The header theme preference persists across visits.

### Primary

Blue fills the primary action, highlights links and selected controls, and outlines keyboard focus. Tinted surfaces frame icons and distinguish active controls.

### Neutral

The page, raised panels and elevated fields use a stepped neutral palette. Text uses three levels for headings and values, supporting prose, and metadata. Input borders provide a stronger edge than rules between sections and records. Contact validation uses a dedicated error color.

## Typography

Inter carries headings, prose, navigation and actions. The name uses the display size and section headings use the headline size. Supporting copy stays at 65 characters per line where the section header constrains it. JetBrains Mono marks dates, tags and form labels. Dates use tabular numerals.

## Layout

The page caps at 1120px with fluid gutters. At 64rem the fixed header changes between inline navigation with an 80px height and a disclosure menu with a 68px height. Below 48rem the hero, projects and contact sections stack. At the 40rem Tailwind breakpoint the contact action switches from full width to intrinsic width, and case study spacing and metric columns increase. Below 36rem skills and the case study introduction stack, and experience and education metadata move below their headings. Below 22rem the header résumé link displays its icon and retains its accessible name.

## Elevation & Depth

Surface colors and one-pixel borders distinguish sections, cards and fields. A muted blue radial gradient backs the portrait, and a tonal gradient leads into the contact section. The case study dialog dims the page with a translucent backdrop.

## Shapes

Technology tags use a 4px radius, the brand tile uses 6px, and buttons, inputs and small icon tiles use 8px. Cards, the portrait outer frame and dialogs use 14px. The portrait inset clips at 8px.

## Components

- **Actions.** The primary button uses a blue fill, the secondary button uses a bordered tonal surface, and the ghost button uses muted text. Shared sizes use 44px or 48px minimum height. The main keyboard focus outline is 2px with a 3px offset.
- **Navigation.** The current link uses a blue underline in the inline layout and a tinted background in the disclosure menu. Desktop keyboard focus follows the brand, section links and header actions. The mobile menu fades in as its opacity increases. Escape closes the menu and returns focus to its toggle.
- **Project cards.** The title precedes the domain label in the card and case study. The card border and surface tint respond to hover and keyboard focus. The case study button extends its hit area and focus ring across the card. Project details open in a native dialog and return focus to the triggering button.
- **Contact fields.** Recessed fields place mono labels above inputs, with field-specific errors below. The primary action opens a draft in the visitor's email app.
- **Portrait and engineering core.** The portrait gently enters on first load. Reduced motion disables that entrance, smooth scrolling and the optional 3D renderer. About houses the engineering core inside a disclosure so initial navigation uses no WebGL.

## Image sources

- `public/profile.webp` is the existing portfolio photograph supplied in the project.
- `public/core.webp` is a still of the existing Three.js assembly authored in `src/components/core`.
- `public/social.jpg` is a 1200 × 630 browser capture of the redesigned hero using the existing portrait.
- `public/touch.png` is the existing raster app icon.
