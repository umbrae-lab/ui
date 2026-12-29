## Added

- Added the `@umbrae-lab/ui-native` React Native component library aligned with Umi UI's Glacier Cerulean design language and Tailwind CSS v4 (Uniwind) tokens, including 35 components across basic, form, layout, navigation, feedback, and overlay categories plus `UmiNativeProvider`, `Portal`, relative positioning, and pressable feedback primitives.
- Added a Web / Native platform switcher, React Native guide, and 35 interactive previews inside a 19.5:9 iPhone frame with source inspection to the docs site.
- Added a quick copy-page-link icon button beside document headings.
- Updated the release workflow to build and publish `@umbrae-lab/ui` and `@umbrae-lab/ui-native` in lockstep to npm.

## Improved

- Pinned a compact Web / Native switcher directly beneath the sidebar brand logo and simplified the homepage header navigation, hero subtitle, and primary actions.
- Polished page descriptions and aligned English titles with Chinese subtitles along the text baseline across component pages and overview cards.
- Aligned Native `Toast` styling, circular SVG countdown ring, collapsed card-deck stacking, and tap-to-expand pause behavior with the Web implementation.

## Fixed

- Eliminated inner text shift on focus across Native form controls (`Input`, `TextArea`, `SearchField`, `InputOTP`, `Field`, and `Select`) using constant border widths and a non-layout `FocusRing` overlay.
- Fixed React context bridging across `Portal` boundaries and pointer/gesture routing for Native overlays (`Dialog`, `BottomSheet`, `Popover`, `Menu`, and `Select`).
- Kept theme and design specification routes under the `/native` prefix when browsing in Native mode.
