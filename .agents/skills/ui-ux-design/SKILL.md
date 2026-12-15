---
name: ui-ux-design
description: Design and review goAlong user journeys, wireframes, visual direction, and interaction specifications before implementation. Use for UI/UX design deliverables and design critiques; use frontend-designer for application screen or component changes.
---

# UI/UX design

Turn a product goal into a reviewable design for goAlong's shared Android, iOS, and web experience. This skill produces design decisions and artifacts; it does not itself authorize application changes.

## Approach

1. Read the relevant journey and section 21 of `PRODUCT_SPEC.md`. Inspect the current screens, design tokens, and any existing design artifacts so the proposal reflects the actual product.
2. Identify the user, task, entry point, primary action, success condition, and likely failure or recovery paths. Make privacy and role boundaries visible where they affect the flow.
3. Choose the smallest useful artifact for the request: a flow, wireframe, annotated screen, component specification, or visual direction. Show phone and wider web behavior when both matter; account for native platform conventions.
4. Specify content hierarchy, navigation, interaction feedback, and loading, empty, error, offline, and permission states that affect decisions. Use real product language and label concepts or placeholder content clearly.
5. Check contrast, scalable text, touch targets, keyboard and screen-reader paths, reduced motion, and a text alternative for map-only information. Review the design against the spec and current implementation; record material decisions or open questions.

## Handoff

Give implementers the states, layout behavior, component variants, copy, and acceptance checks needed to build the design. Use `frontend-designer` and `expo-developer` when changing application UI, and `product-architect` when the design changes product behavior or cross-layer contracts. Follow the repository's `qa-engineer` gate for completed application changes.

Do not present a mockup as a working integration or claim device or accessibility verification that was not performed.
