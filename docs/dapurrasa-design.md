---
name: DapurRasa
colors:
  surface: '#fbf9f5'
  surface-dim: '#dbdad6'
  surface-bright: '#fbf9f5'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f5f3ef'
  surface-container: '#efeeea'
  surface-container-high: '#eae8e4'
  surface-container-highest: '#e4e2de'
  on-surface: '#1b1c1a'
  on-surface-variant: '#594238'
  inverse-surface: '#30312e'
  inverse-on-surface: '#f2f0ed'
  outline: '#8c7166'
  outline-variant: '#e0c0b2'
  surface-tint: '#a23f00'
  primary: '#9e3d00'
  on-primary: '#ffffff'
  primary-container: '#c64f00'
  on-primary-container: '#fffbff'
  inverse-primary: '#ffb595'
  secondary: '#865300'
  on-secondary: '#ffffff'
  secondary-container: '#fea520'
  on-secondary-container: '#694000'
  tertiary: '#006a35'
  on-tertiary: '#ffffff'
  tertiary-container: '#008645'
  on-tertiary-container: '#f6fff4'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdbcd'
  primary-fixed-dim: '#ffb595'
  on-primary-fixed: '#351000'
  on-primary-fixed-variant: '#7c2e00'
  secondary-fixed: '#ffddb9'
  secondary-fixed-dim: '#ffb961'
  on-secondary-fixed: '#2b1700'
  on-secondary-fixed-variant: '#663e00'
  tertiary-fixed: '#7efba4'
  tertiary-fixed-dim: '#61de8a'
  on-tertiary-fixed: '#00210c'
  on-tertiary-fixed-variant: '#005228'
  background: '#fbf9f5'
  on-background: '#1b1c1a'
  surface-variant: '#e4e2de'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 36px
    fontWeight: '800'
    lineHeight: 44px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '800'
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '700'
    lineHeight: 28px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 18px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 10px
    fontWeight: '700'
    lineHeight: 12px
    letterSpacing: 0.04em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-sm: 0.75rem
  margin: 1rem
  margin-lg: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
  space-2xl: 3rem
---

## Brand & Style
The design system establishes a warm, sensory, and culturally rooted visual language tailored for modern Indonesian gastronomy on mobile devices. It balances appetizing warmth with utilitarian e-commerce efficiency, evoking the hospitality of traditional home kitchens (*dapur*) with the speed and crispness of contemporary on-demand delivery apps.

### Target Audience & Emotional Intent
- **Audience:** Urban professionals, families, students, and food enthusiasts seeking genuine regional snacks, nostalgic home-cooked meals, and artisanal Indonesian beverages.
- **Atmosphere:** Comforting, mouth-watering, clean, and reliable. The interface must make food imagery take center stage while keeping cart interactions, merchant selection, and delivery tracking effortless.
- **Design Philosophy:** Tactile Modernism. Organic, soft geometry meets tactile micro-interactions (stamped discount tags, buoyant floating actions, and layered culinary surfaces) to convey authenticity and warmth without visual clutter.

## Colors
The palette draws direct inspiration from rich Indonesian spice blends, tropical refreshments, and natural ceramic kitchenware.

### Roles & Semantic Usage
- **Primary (Terracotta Orange - `#D35400`):** Core interactive focal points, primary action buttons ("Pesan Sekarang", "Tambah"), order milestones, and active navigational accents. Evokes fired clay cookware and rich rendang/bumbu tones.
- **Secondary (Appetizing Amber - `#F39C12`):** Highlights, star ratings, best-seller tags, and warning/attention callouts. Evokes turmeric, caramelized palm sugar (*gula aren*), and golden-fried snacks (*gorengan*).
- **Tertiary (Fresh Pandan Green - `#27AE60`):** Fresh badges, herbal cues, successful payment banners, and healthy/vegetarian categorizations. Anchors the crisp, cooling presence of traditional herbs and iced pandan drinks.
- **Neutral (Warm Ivory/Krem - `#FDFBF7`):** The primary canvas background, replacing sterile digital whites with a welcoming ceramic backdrop that makes food photography richer and less stark.
- **Supportive Neutrals:**
  - `Surface Alt`: `#F5EFEB` for secondary cards and category pills.
  - `Text Primary`: `#2C1E16` (Deep Tamarind) for maximum legibility without harsh black contrast.
  - `Text Secondary`: `#6E5D53` for supporting metadata, portion info, and timestamps.
  - `Outline Subtle`: `rgba(44, 30, 22, 0.08)` for airy structural definitions.

## Typography
`Plus Jakarta Sans` is selected across all roles. Its geometric construction, humanized terminals, and open counters provide exceptional legibility on compact handheld viewports while maintaining an optimistic, contemporary Indonesian identity.

### Structural Guidelines
- **Currency & Pricing:** Prices (e.g., `Rp 24.000`) should be styled with `headline-sm` or `label-lg` in `fontWeight: 700` using the primary or dark tamarind text color to anchor scanning behavior.
- **Menu Hierarchy:** Dish titles use `headline-sm` clamped to 2 lines max; seller metadata and distance indicators rely on `body-sm` in `Text Secondary`.
- **Badges & Microcopy:** `label-sm` utilizes uppercase tracking (`0.04em`) for compact promo tags like "PROMO 30%" and "TERLARIS".

## Layout & Spacing
A fluid 4-column layout model tailored specifically for mobile viewports (360px–430px wide), scaling gracefully up to an 8-column layout on foldable devices and tablets.

### Layout Rhythm
- **Outer Frame:** Mobile screens employ a fixed horizontal margin of `1rem` (`16px`) from device edges, expanding to `1.5rem` (`24px`) on tablets.
- **Card Gaps:** Horizontal food carousels and 2-column food grids adhere to a strict `0.75rem` (`12px`) gutter, ensuring maximum imagery footprint while maintaining tap clearance.
- **Bottom Safe-Zone:** Always preserve `5rem` (`80px`) of blank bottom space above the viewport edge to prevent overlap with the persistent navigation bar and cart summaries.

## Elevation & Depth
Depth mimics ambient sunlight on artisanal tableware, using warm-tinted soft shadows rather than cold grays to retain warmth and appetite appeal.

### Elevation Hierarchy
- **Level 0 (Flat/Base):** Canvas surface `#FDFBF7`. Used for overall screen containers, nested option panels, and tab wells.
- **Level 1 (Card & Tile Rest):** Pure white background (`#FFFFFF`) with a warm, low-opacity shadow:
  `box-shadow: 0px 4px 16px rgba(44, 30, 22, 0.05)`. Used for dish cards, vendor cards, and search inputs.
- **Level 2 (Interactive Floating Elements):**
  `box-shadow: 0px 8px 24px rgba(211, 84, 0, 0.12)`. Applied to sticky cart floating bars, category active states, and bottom navigation.
- **Level 3 (Modals & Bottom Sheets):**
  `box-shadow: 0px -8px 32px rgba(44, 30, 22, 0.16)`. Applied to food option modifiers and checkout drawers sliding up from the screen bottom.

## Shapes
A rounded shape language (`roundedness: 2`) gives the interface an approachable, handheld warmth, balancing soft curves with efficient mobile tap targets.

### Radius System
- **Base Components (Inputs, Buttons, Cards):** `0.5rem` (`8px`) to `1rem` (`16px`).
- **Surface Cards & Sheets:** Product cards use `1rem` (`16px`) corners, while bottom modal sheets adopt `1.5rem` (`24px`) along top edges.
- **Pills & Toggles:** Category filters, discount badges, and quantity incrementers rely on fully rounded pill profiles (`9999px`) to emphasize tap accessibility.

## Components

### 1. Food Cards
- **Grid Layout (2-Column):** White background container with `1rem` radius. Features a top 1:1 aspect ratio rounded image, followed by a title in `headline-sm`, subtitle/vendor in `body-sm`, price in primary terracotta, and an ambient `+` quick-add button nestled in the lower right.
- **Horizontal Row (Search & Reorder):** 80x80px rounded culinary image thumbnail on the left, item details and price in the center, and quantity stepper on the far right.

### 2. Promo & Discount Badges
- **Style:** Compact pill shaped tags positioned at the top left of product cards or alongside menu titles.
- **Visuals:** Secondary amber (`#F39C12`) or terracotta background with pure white typography (`label-sm`). Optional dashed inner border or serrated ticket cutout motif for high-value vouchers (*Kupon Diskon*).

### 3. Buttons & Actions
- **Primary ("Pesan / Tambah"):** Filled Terracotta (`#D35400`), white bold text, `1rem` height (minimum 48px tap target), subtle drop shadow (`rgba(211, 84, 0, 0.2)`).
- **Secondary / Ghost:** Soft cream background (`#F5EFEB`) with dark tamarind text, used for dietary filter toggles and customization options.
- **Quantity Steppers:** Pill-shaped capsules containing `-`, count, and `+` with a minimum touch area of 36x36px per action.

### 4. Chips & Category Filters
- **Idle State:** Background `#FFFFFF`, outline `rgba(44, 30, 22, 0.08)`, text in `Text Secondary`.
- **Selected State:** Background `#D35400`, text `#FFFFFF`, accompanied by an organic micro-shadow. Designed for scrolling horizontal categories: *Makanan Ringan*, *Minuman Segar*, *Lauk Pauk*, *Aneka Sambal*.

### 5. Form Inputs & Search
- **Search Bar:** Pill-shaped white surface, ambient shadow, prefixed by a magnifying glass icon and contextual placeholder ("Cari bakwan, es kopyor, ayam geprek...").
- **Special Request / Notes Field:** Bordered with `rgba(44, 30, 22, 0.12)`, corner radius `0.5rem`, placeholder in `Text Secondary`.

### 6. Bottom Navigation Bar
- **Architecture:** Floating dock suspended `0.75rem` above the screen bottom, surrounded by `1rem` horizontal padding.
- **Surface:** Translucent pure white (`rgba(255, 255, 255, 0.94)`) with `backdrop-filter: blur(16px)` and Level 2 elevation.
- **Items:** 4 primary destinations: *Beranda* (Home), *Eksplor* (Snacks & Drinks), *Pesanan* (Orders), *Akun* (Profile). Active icon displays filled terracotta with a warm dot marker underneath; inactive items display muted tamarind (`#6E5D53`).

### 7. Floating Sticky Cart Bar
- Appears smoothly over bottom navigation whenever items are in cart.
- Displays total items, dynamic thumbnail stack of food, total price, and "Bayar" action, rendered in dark tamarind or terracotta to command immediate attention without obscuring content.