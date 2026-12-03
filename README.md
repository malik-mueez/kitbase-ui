# My UI — Component library & style guide

Our own React UI kit for the sales portal and future apps: an antd/Material-style set of components with our own code, colours and look. The playground doubles as the style guide; the same components publish to npm.

## Features
- **Live preview** inside an iframe, so Tailwind breakpoints (`sm:`, `md:`, `lg:`) respond for real
- **Responsive viewports**: Mobile (375px), Tablet (768px), Desktop
- **Light / Dark / System** theme for the playground (saved, follows the OS on System); the preview follows it and can be overridden with its own Light/Dark switch
- **Props controls** for every component (variants, sizes, text, booleans)
- **Tailwind customization**: add any classes — merged safely with `tailwind-merge`
- **CSS theme tokens**: `--ui-primary`, `--ui-radius` and `--ui-font-display` apply to every component; start from a preset (Brand, Ocean, Sunset, Mono) and copy the generated `theme.css`
- **Copy code**: `Example.jsx`, typed `Example.tsx`, or the full component source (shadcn-style copy-paste)

## What's inside
| Group | Components |
|---|---|
| **Foundations** | Colours, type scale and spacing page · `ConfigProvider` (theme tokens) · `Typography` (`Title`, `Text`, `Paragraph`, `Link`) |
| **Layout** | `Flex`, `Space`, `Row` / `Col` (24-column responsive grid), `Divider` |
| **Dashboard** | `DashboardPage` (full admin page), `Sidebar` (light, dark, navy, brand, floating, glass · collapsible rail · nested items · badges), `UserCard`, `Topbar`, `StatCard` (5 variants, count-up, sparkline, goal bar), `TrendBadge`, `AnimatedNumber`, `Widget`, `PageHeader`, `SectionHeader`, `StatusTag`, `QuickActions`, `ActivityFeed`, `ProgressList` |
| **Charts** (pure SVG) | `LineChart`, `AreaChart`, `BarChart` (grouped / stacked / horizontal), `DonutChart` (donut / pie / gauge), `Sparkline`, `ProgressRing`, `Heatmap`, `FunnelChart` — tooltips, legend toggles, draw-in animation |
| **Data** | `DataTable` (search, sort, pagination, row selection + bulk actions, column toggle, sticky header, density, cards on narrow screens, loading & empty states), `Pagination`, `List` + `ListItem`, `Descriptions`, `Accordion`, `EmptyState`, `Result` |
| **Filters** | `FilterBar` (folds filters into a button when narrow), `SearchInput` (⌘K, debounce), `Select`, `MultiSelect`, `SegmentedControl`, `StatusTabs`, `DateRangePicker`, `FilterChips` |
| **Loaders** | `Skeleton`, `StatSkeleton`, `TableSkeleton`, `CardGridSkeleton`, `ListSkeleton`, `ChartSkeleton`, `TextSkeleton`, `Spinner` (ring, dots, bars, pulse, orbit), `ProgressBar`, `TopLoader`, `LoadingOverlay` |
| **Overlays** | `Modal`, `Drawer`, `DropdownMenu`, `Popover`, `Popconfirm`, `Tooltip`, `ToastProvider` + `useToast`, `message` (no provider needed) |
| **Forms** | `Form` + `FormItem` + `useForm` (rules, errors, async submit), `DatePicker`, `TimePicker`, `Checkbox`, `RadioGroup` (list / buttons / cards), `Textarea`, `NumberInput`, `Slider`, `Rating`, `FileDropzone`, `TagInput`, `PinInput` |
| **Navigation** | `Breadcrumbs`, `Stepper` (horizontal / vertical / compact / dots) |
| **Theme** | `ThemeToggle` (icon or light/system/dark), `useTheme`, `applyTheme` |
| **Icons** | `Icon` — built-in stroke icon set; every `icon` prop also accepts your own node |
| **Basics** | `Button`, `Badge`, `Tag`, `Image`, `Card`, `Input`, `Alert`, `Avatar`, `Switch`, `Tabs` |
| **antd names** | `Steps`, `Empty`, `Collapse`, `Spin`, `Progress`, `Dropdown`, `Segmented`, `InputNumber`, `Upload` are exported as aliases, so code moving from antd keeps familiar names |

All motion respects `prefers-reduced-motion`. No runtime dependencies beyond `clsx` and `tailwind-merge` — charts, icons and overlays are built in.

## Quick start
```bash
npm install
npm run dev          # playground at http://localhost:5173
```

## Use your own name
```bash
npm run rename -- "Ali UI"            # package name becomes "ali-ui"
npm run rename -- "Ali UI" @ali/ui    # or choose a scoped package name
```
This updates `brand.config.ts` (playground name + import statements) and `package.json`.

## Project structure
```
src/lib/                 ← the library (this is what gets published)
  components/*.tsx       basics, typography, layout, form, pickers, list, tag, image, message
  blocks/*.tsx           full dashboard page
  dashboard/*.tsx        dashboard kit: navigation, widgets, charts, table, filters, loaders, overlays, form controls, icons
  utils/cn.ts            class merging helper
  theme.css              design tokens (CSS variables + dark variant)
  index.ts               public exports
src/playground/          ← the playground website
  registry.tsx           component demos, controls and code generators
  kitRegistry.tsx        style-guide entries for foundations, layout, form, pickers…
  dashboardData.ts       sample nav, KPIs, orders, chart data for the dashboard demos
  dashboardRegistry.tsx  demos, controls and code generators for the dashboard kit
  App.tsx                UI shell
brand.config.ts          your name / package name
```

## Making designs feel your own
1. **Keep status colours fixed.** Success, warning and danger mean the same thing in every brand; only `--ui-primary` changes.
2. **Express identity through tokens, not hard-coded colors.** Add new variables to `src/lib/theme.css` (e.g. `--ui-surface`, `--ui-font-body`) and reference them in classes like `bg-[var(--ui-surface)]`.
3. **Ship presets.** Add an entry to `THEME_PRESETS` in `src/playground/App.tsx` — each one is a distinct personality from the same components.
4. **Prefer our components over raw antd.** When the sales portal needs something new, add it here first, then use it there.
5. **Always support reduced motion and keyboard focus.** It's what separates a library from a demo.

## Add a new component
1. Create `src/lib/components/MyThing.tsx` (or `src/lib/blocks/` for a full section)
2. Export it from `src/lib/index.ts`
3. Add an entry in `src/playground/registry.tsx` (controls + `render` + `code`)

## Publish to npm
```bash
npm run build:lib     # outputs dist/ (ESM + CJS + .d.ts + styles.css)
npm login
npm publish           # use --access public for scoped names like @ali/ui
```
Check the name is free first: `npm view <name>` should return a 404.

### Consumers use it like this
```tsx
import "ali-ui/styles.css";          // skip if the app runs Tailwind v4 and scans the package
import { Button } from "ali-ui";

<Button variant="outline">Hello</Button>
```
Dark mode: add `class="dark"` to `<html>` — or let the kit do it:
```tsx
import { ThemeToggle, useTheme } from "ali-ui";
<ThemeToggle variant="segmented" />          // light / system / dark, saved in localStorage
const { mode, resolved, setMode, toggle } = useTheme();
```
To avoid a flash of the wrong theme, copy the one-line `<script>` from the top of `src/lib/dashboard/Theme.tsx` into your `<head>`.
Theme: override `--ui-primary` / `--ui-radius` in CSS.

## Deploy the playground
```bash
npm run build        # outputs playground-dist/ — host on Vercel, Netlify or GitHub Pages
```
