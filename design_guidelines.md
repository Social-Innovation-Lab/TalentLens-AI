# TalentLens Design Guidelines

## Design Approach
**System:** Hybrid approach inspired by Linear's sophistication + Stripe's restraint + modern SaaS dashboard patterns. Premium HR/recruitment aesthetic with data visualization focus.

## Typography System
- **Primary Font:** Inter or Work Sans via Google Fonts CDN
- **Headings:** Font weights 600-700, sizes from text-4xl (hero) down to text-lg (section headers)
- **Body:** Font weight 400-500, text-base to text-sm
- **Data Labels:** Monospace font (JetBrains Mono) for metrics/numbers, font weight 500
- **Hierarchy:** Generous line-height (1.6 for body, 1.2 for headings)

## Layout & Spacing System
**Tailwind Units:** Consistently use 4, 6, 8, 12, 16, 20, 24 for spacing primitives
- Component padding: p-6 to p-8
- Section spacing: py-16 to py-24
- Card margins: gap-6 to gap-8
- Container max-width: max-w-7xl with mx-auto

## Core Components

### Navigation
- Sticky sidebar (w-64) with glassmorphism effect (backdrop-blur-xl)
- Logo at top, navigation items with icons (Heroicons)
- Active state indicators with subtle left border accent
- User profile section at bottom with avatar + dropdown

### Dashboard Layout
- Grid-based: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 for metric cards
- Asymmetric layouts: Mix 2-column and 3-column sections
- Full-width data tables with sticky headers
- Chart containers: aspect-video or aspect-square

### Card System
**Base Cards:** rounded-xl with backdrop-blur treatment, subtle border (border-white/10), padding p-6
**Data Cards:** Include icon/metric/label/change indicator in vertical stack
**Candidate Cards:** Horizontal layout with avatar-info-status-actions
**Chart Cards:** Larger p-8, include header with title + time period selector

### Data Visualization
- **Chart Library Reference:** Integrate with Recharts or Chart.js
- **Chart Types:** Line charts (trend data), bar charts (comparisons), donut charts (percentages), radial progress for KPIs
- **Layout:** Charts fill card width, min-height of h-64 to h-80
- **Labels:** Outside positioning, clear legends with colored indicators

### Form Elements
- Input fields: h-12, rounded-lg, backdrop-blur with transparent background
- Labels: text-sm font-medium, mb-2
- Validation states with inline icons (Heroicons check/exclamation)
- Multi-select dropdowns with checkboxes and search

### Interactive Elements
**Primary Buttons:** px-6 py-3, rounded-lg, font-medium with gradient treatment
**Secondary Buttons:** Outlined variant with backdrop-blur on hero images
**Icon Buttons:** w-10 h-10, rounded-lg for table actions
**Badges:** rounded-full px-3 py-1 for status indicators (Active/Pending/Closed)

## Page-Specific Layouts

### Landing Page (5-6 Sections)
1. **Hero:** Full viewport (min-h-screen), large hero image with gradient overlay, centered headline (text-5xl to text-6xl), subheadline, primary CTA + secondary link, floating glassmorphic stats cards
2. **Features Grid:** 3-column (lg:grid-cols-3), icon-title-description cards with hover lift effect
3. **Platform Preview:** Large dashboard screenshot in perspective mockup, side annotations
4. **Analytics Showcase:** 2-column split - data visualization preview left, benefit list right
5. **Social Proof:** Testimonial cards in 2-column masonry layout with company logos
6. **CTA Section:** Full-width with gradient background, centered content, newsletter signup + CTA

### Dashboard
- **Stats Overview:** 4-column metric cards (applicants/interviews/offers/time-to-hire)
- **Main Content:** 2/3 width chart section + 1/3 recent activity sidebar
- **Data Table:** Full-width candidate pipeline with filter bar above
- **Bottom Grid:** 2-column for scheduled interviews + team performance

### Candidate Profile
- **Header:** Glassmorphic card with avatar (w-24 h-24), name/role, status badges, action buttons
- **Content Tabs:** Horizontal nav (Overview/Resume/Interview/Notes)
- **Two Column:** Left - detailed info sections, Right - timeline + activity feed
- **Skill Tags:** Pill-shaped with rounded-full, inline-flex with gap-2

## Visual Treatments
- **Glassmorphism:** backdrop-blur-xl with semi-transparent backgrounds on overlays and cards
- **Gradients:** Apply to hero overlays, CTA buttons, accent borders (use via background-image)
- **Shadows:** Subtle elevation - shadow-lg for cards, shadow-2xl for modals
- **Borders:** border border-white/10 for dark mode separation

## Animation Guidelines
**Minimal & Purposeful:**
- Card hover: Subtle lift (translate-y-1) + shadow increase
- Button hover: Slight scale (scale-105)
- Page transitions: Fade in content on load
- Chart animations: Stagger data entry on initial render
- **No:** Scroll-triggered animations, excessive motion

## Images
**Hero Image:** Full-bleed professional office/collaboration scene with modern aesthetic. Apply gradient overlay (dark to transparent) for text readability. Place glassmorphic buttons with backdrop-blur-md over image.

**Dashboard Screenshots:** Include 2-3 mockup images showing platform in use - perspective angles with subtle shadows

**Team/Testimonial Photos:** Circular avatars (rounded-full), 48px-64px diameter

**Icons:** Heroicons (outline style for navigation, solid for emphasis)

## Accessibility
- Maintain WCAG AA contrast ratios (especially critical in dark mode)
- All interactive elements min-height h-11
- Focus states with ring-2 ring-offset-2
- Alt text for all images and icons