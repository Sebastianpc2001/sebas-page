# Design System — Sebastian Peñaherrera personal site

## Product Context
- **What this is:** A one-page (soon two-page) personal credibility site for a biotechnology engineer and entrepreneur.
- **Who it's for:** Researchers, funders, collaborators, and press looking Sebastian up.
- **Space/industry:** Personal sites for scientist-founders / researcher-builders.
- **Project type:** Editorial marketing/bio site, static HTML/CSS/JS, no framework.
- **Memorable-thing anchor:** "Scientist who builds" — moves fluidly between research rigor and founding companies. Every section (Now/Research/Scientific Background/Publications/Building/Recognition) should read as evidence of that duality, not just a list of credentials.

## Aesthetic Direction
- **Direction:** Instrument-panel editorial. Near-black ground, serif/sans type pairing, one accent color used with intent (interactive elements + focus states), restrained but real motion.
- **Decoration level:** Minimal — typography and the scroll-driven focus system carry the design. No illustration, no imagery beyond a single headshot.
- **Mood:** Precise and quietly confident — reads like calibrated instrumentation, not a marketing page.
- **Reference sites:** dhrumil.ca (structure/spacing precedent), patrickcollison.com (restraint precedent), brittanychiang.com (dark-mode precedent), jakeknapp.com (credibility-bio precedent).

## Typography
- **Display/Hero:** Fraunces (opsz variable axis, weight 600) — name, section labels, nav brand. Signals published/considered authority.
- **Body:** Source Sans 3 (400 body copy, 500 intro paragraph) — long-form prose, highly readable at this line length.
- **UI/Labels:** Source Sans 3 500, uppercase, 0.02em tracking — nav links, section labels.
- **Data/Tables:** n/a currently. If added, IBM Plex Mono with tabular-nums.
- **Code:** IBM Plex Mono — used narrowly today for the footer clock digits only (a small "instrument readout" touch).
- **Loading:** Google Fonts (`Fraunces:wght@400..700`, `Source Sans 3:wght@400;500;600`, `IBM Plex Mono:wght@400;500`).
- **Scale:** intro 23px/1.6 · body 18px/1.75 · label 15px uppercase · caption 15px · name 26px.

## Color
- **Approach:** Restrained — one accent, everything else neutral.
- **Primary/Accent:** `#DE271A` (the original site's red, deliberately conserved) — nav CTA, section labels, links, scroll-rail fill/dot, footer pulse, spotlight highlight tint.
- **Background:** `#0A0A0A` — near-black, kept from the prior design for brand continuity.
- **Surface:** `#131313` — headshot placeholder, dropdown panel.
- **Text:** `#F2EDE4` warm ivory (primary), `#8A8478` muted warm gray (labels/captions/dimmed states).
- **Accent-dim:** `#4A0E08` — link underline color, dimmed scroll-rail track.
- **Dark mode:** This site is dark-only by design (no light mode toggle) — the near-black ground is the brand, not a theme option.

## Spacing
- **Base unit:** 8px.
- **Density:** Comfortable-to-spacious — generous line-height (1.75–1.9) for long-form reading.
- **Scale:** xs(8) sm(16) md(24) lg(40) xl(64).
- **Max content width:** 680px reading column, centered.

## Layout
- **Approach:** Minimal index. Fixed top bar (name left, `Vm` readout right), a full-height hero with one large Fraunces 300 sentence (key phrase in red italic), then numbered entries (01 Now … 07 Contact) on a 200px mono-label column + 600px body grid, separated by hairlines. No nav links, dropdowns or buttons. Collapses to one column under 760px.
- **Lists:** Recognition and Contact are two-column rows (item left, mono note right; stacked on mobile).
- **Border radius:** none.

## Motion
- **Approach:** Transform/opacity only, honors `prefers-reduced-motion` (static flat membrane, no reveal, no spikes).
- **Signature — "Resting potential":** the bar's bottom edge is a canvas membrane trace. At rest it drifts with sub-pixel noise; the part left of scroll progress is ivory, the rest faint. Entering a section, hovering a label or link, or clicking the bar fires an action potential (rise, overshoot, undershoot, recovery) that propagates left→right at ~1.15px/ms in red. The `Vm` readout probes the voltage under it (−70 rest, up to +40, −80 undershoot) and holds its peak ~260ms in red.
- **Hero:** words arrive one by one (800ms ease-out, 40ms stagger). Entries fade up once on enter. Current entry's label turns red.

## Second Page — "Personal" (planned, not yet built)
- Same nav/type system, blue accent (`#3D7EE8`) instead of red, background shifts to `#0A0F16`.
- Content: hobbies/outside-work interests (reading, training, photography — placeholders pending real content from Sebastian).
- Transition: clicking "Personal" in the nav triggers a 3D cube-rotate transition (`perspective` + `rotateY`, ~600–800ms) between the red professional page and the blue personal page.
- Status: designed in Paper mockup (frame "Desktop — Personal (Blue Theme)"), not yet implemented in code.

## Decisions Log
| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-09-03 | Kept near-black background, single-column reading layout | Continuity with existing brand; category convention for credibility-first personal sites |
| 2026-09-03 | Rejected amber "dashboard" accent in favor of conserving original red `#DE271A` | User explicitly asked to keep the red after seeing the amber variant |
| 2026-09-03 | Added nav, dropdown, contact button, scroll rail | User requested a "bigger change" with more structure and interactivity than the original one-pager |
| 2026-09-03 | Refined scroll-clarity from whole-paragraph opacity to a ~10-word moving spotlight | User feedback: too much text was at full clarity at once; capped the focus window at ~10 words |
| 2026-09-03 | Deferred the blue "Personal" page + cube-transition to a follow-up build | User chose to ship the professional/red page first, personal page next |
| 2026-12-18 | Replaced section dimming + spotlight with one-time reveal, transform-driven rail, animated dropdown, nav scrolled/current states; removed Personal link | User said motion looked bad; dimming made most text faded and rail lagged. Personal page hidden until it has real content |
| 2026-12-18 | Adopted minimal "Resting potential" design: membrane trace + Vm readout, index rows, no nav | User asked for a more creative, minimalist take; bioelectricity is the current research focus, so the one signature element is literally a membrane potential |
