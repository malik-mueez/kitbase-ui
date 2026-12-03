export { Button, type ButtonProps, type ButtonVariant, type ButtonSize } from "./components/Button";
export { Badge, type BadgeProps, type BadgeVariant } from "./components/Badge";
export { Card, type CardProps } from "./components/Card";
export { Input, type InputProps } from "./components/Input";
export { Alert, type AlertProps, type AlertVariant } from "./components/Alert";
export { Avatar, type AvatarProps } from "./components/Avatar";
export { Switch, type SwitchProps } from "./components/Switch";
export { Tabs, type TabsProps, type TabItem } from "./components/Tabs";
export { cn } from "./utils/cn";

// Signature components
export { SpotlightCard, type SpotlightCardProps } from "./components/SpotlightCard";
export { GlowButton, type GlowButtonProps } from "./components/GlowButton";
export { Magnetic, type MagneticProps } from "./components/Magnetic";
export { Marquee, type MarqueeProps } from "./components/Marquee";
export { ScrambleText, type ScrambleTextProps } from "./components/ScrambleText";

// Portfolio blocks
export { PortfolioHero, type PortfolioHeroProps } from "./blocks/PortfolioHero";
export { ProjectGrid, type ProjectGridProps, type Project } from "./blocks/ProjectGrid";
export { ExperienceTimeline, type ExperienceTimelineProps, type ExperienceItem } from "./blocks/ExperienceTimeline";
export { SkillsMarquee, type SkillsMarqueeProps } from "./blocks/SkillsMarquee";
export { ContactSection, type ContactSectionProps, type SocialLink } from "./blocks/ContactSection";
export { PortfolioPage, type PortfolioPageProps } from "./blocks/PortfolioPage";

// Dashboard kit
export { Icon, iconNames, renderIcon, type IconName, type IconProps } from "./dashboard/icons";
export { Sidebar, UserCard, Topbar, Breadcrumbs, Stepper, type SidebarProps, type SidebarVariant, type NavItem, type NavGroup, type TopbarProps, type Crumb, type Step, type StepperProps } from "./dashboard/Navigation";
export { StatCard, TrendBadge, AnimatedNumber, Widget, SectionHeader, PageHeader, StatusTag, QuickActions, ActivityFeed, ProgressList, EmptyState, Result, Descriptions, Accordion, type StatCardProps, type StatCardVariant, type TrendBadgeProps, type AnimatedNumberProps, type WidgetProps, type SectionHeaderProps, type StatusTagProps, type StatusTone, type QuickAction, type QuickActionsProps, type ActivityItem, type ActivityFeedProps, type ProgressListItem, type EmptyStateProps, type ResultProps, type DescriptionItem, type AccordionItem, type AccordionProps } from "./dashboard/Widgets";
export { LineChart, AreaChart, BarChart, DonutChart, Sparkline, ProgressRing, Heatmap, FunnelChart, CHART_COLORS, formatCompact, useWidth, type Datum, type ChartSeries, type LineChartProps, type BarChartProps, type DonutChartProps, type DonutDatum, type SparklineProps, type ProgressRingProps, type HeatmapProps, type FunnelChartProps, type FunnelStage } from "./dashboard/Charts";
export { DataTable, Pagination, type Column, type DataTableProps, type PaginationProps } from "./dashboard/DataTable";
export { SearchInput, Select, MultiSelect, SegmentedControl, StatusTabs, DateRangePicker, DATE_PRESETS, FilterChips, FilterBar, type Option, type SearchInputProps, type SelectProps, type MultiSelectProps, type SegmentedControlProps, type StatusTab, type StatusTabsProps, type DateRange, type DateRangePickerProps, type FilterChip, type FilterBarProps } from "./dashboard/Filters";
export { Skeleton, LoadingRegion, TextSkeleton, StatSkeleton, TableSkeleton, CardGridSkeleton, ListSkeleton, ChartSkeleton, Spinner, ProgressBar, TopLoader, LoadingOverlay, type SkeletonProps, type SpinnerProps, type SpinnerVariant, type ProgressBarProps } from "./dashboard/Loaders";
export { Popover, DropdownMenu, Tooltip, Modal, Drawer, ToastProvider, useToast, useDismiss, type PopoverProps, type MenuItem, type DropdownMenuProps, type TooltipProps, type ModalProps, type DrawerProps, type ToastOptions, type ToastVariant, type ToastProviderProps } from "./dashboard/Overlays";
export { Checkbox, RadioGroup, Textarea, NumberInput, Slider, Rating, FileDropzone, TagInput, PinInput, type CheckboxProps, type RadioGroupProps, type RadioOption, type TextareaProps, type NumberInputProps, type SliderProps, type RatingProps, type FileDropzoneProps, type TagInputProps, type PinInputProps } from "./dashboard/FormControls";
export { DashboardPage, type DashboardPageProps, type DashboardOrder } from "./blocks/DashboardPage";
export { useTheme, applyTheme, ThemeToggle, type ThemeMode, type ThemeToggleProps } from "./dashboard/Theme";
