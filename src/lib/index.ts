export { Button, type ButtonProps, type ButtonVariant, type ButtonSize } from "./components/Button";
export { Badge, type BadgeProps, type BadgeVariant } from "./components/Badge";
export { Card, type CardProps } from "./components/Card";
export { Input, type InputProps } from "./components/Input";
export { Alert, type AlertProps, type AlertVariant } from "./components/Alert";
export { Avatar, type AvatarProps } from "./components/Avatar";
export { Switch, type SwitchProps } from "./components/Switch";
export { Tabs, type TabsProps, type TabItem } from "./components/Tabs";
export { cn } from "./utils/cn";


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
export { AdminShell, DashboardTemplate, dashboardTemplates, type AdminShellProps, type AdminLayout, type DashboardTemplateProps, type DashboardTemplateName } from "./blocks/Dashboards";
export { AuthPage, StatusPage, PricingPage, ProfilePage, InvoicePage, FaqPage, TeamPage, TimelinePage, type AuthPageProps, type AuthMode, type AuthLayout, type StatusPageProps, type StatusKind, type Plan, type PricingPageProps, type ProfilePageProps, type InvoicePageProps, type FaqPageProps, type TeamPageProps, type TimelinePageProps } from "./blocks/Pages";
export { useTheme, applyTheme, ThemeToggle, type ThemeMode, type ThemeToggleProps } from "./dashboard/Theme";

// Foundations
export { ConfigProvider, type ConfigProviderProps, type ThemeTokens } from "./components/ConfigProvider";
export { Typography, Title, Text, Paragraph, Link, type TitleProps, type TextProps, type ParagraphProps, type LinkProps, type TextTone } from "./components/Typography";
export { Flex, Space, Row, Col, Divider, type FlexProps, type SpaceProps, type RowProps, type ColProps, type DividerProps } from "./components/Layout";

// Data entry & display
export { Form, FormItem, useForm, useFormContext, type FormProps, type FormItemProps, type FormInstance, type FieldControl, type Rule } from "./components/Form";
export { DatePicker, TimePicker, type DatePickerProps, type TimePickerProps } from "./components/DatePicker";
export { Tag, type TagProps, type TagColor } from "./components/Tag";
export { Image, type ImageProps } from "./components/Image";
export { List, ListItem, type ListProps, type ListItemProps } from "./components/List";

// Feedback
export { Popconfirm, type PopconfirmProps } from "./components/Popconfirm";
export { message } from "./components/message";

// antd-style aliases, so code moving over from antd keeps familiar names
export { Stepper as Steps } from "./dashboard/Navigation";
export { PortalSidebar, type PortalSidebarProps, type PortalSidebarVariant, type PortalSidebarActive, type PortalNavGroup } from "./dashboard/PortalSidebar";
export { EmptyState as Empty, Accordion as Collapse } from "./dashboard/Widgets";
export { Spinner as Spin, ProgressBar as Progress } from "./dashboard/Loaders";
export { DropdownMenu as Dropdown } from "./dashboard/Overlays";
export { SegmentedControl as Segmented } from "./dashboard/Filters";
export { NumberInput as InputNumber, FileDropzone as Upload } from "./dashboard/FormControls";

// Unique: creative interactions and motion
export { ScrollRoot, useScrollProgress, useScrollVar, useInView, usePointerVars } from "./fx/motion";
export { FxButton, buttonEffects, type FxButtonProps, type ButtonEffect, type FxTone } from "./fx/Buttons";
export { FxToggle, toggleEffects, type FxToggleProps, type ToggleEffect } from "./fx/Toggles";
export { FxText, CountUp, textEffects, type FxTextProps, type TextEffect } from "./fx/Text";
export { FxCard, FxBackground, cardEffects, backgroundVariants, type FxCardProps, type FxBackgroundProps, type CardEffect, type BackgroundVariant } from "./fx/Cards";
export { Reveal, Parallax, Marquee, ScrollProgressBar, ScrollTextReveal, HorizontalScroll, StickyStack, ZoomReveal, revealEffects, type RevealProps, type RevealEffect } from "./fx/Scroll";
export { AuthShowcase, FxShowcaseGrid, type AuthShowcaseProps, type AuthDesign, type AuthPalette } from "./fx/AuthCards";

// Landing pages
export { LandingTheme, LandingNav, LandingHero, LogoCloud, StatementSection, FeatureBento, StickyFeatures, HorizontalShowcase, StackedCards, StatsBand, TestimonialWall, CtaReveal, LandingFooter, type LandingThemeName, type HeroVariant, type LandingNavProps, type LandingHeroProps, type LogoCloudProps, type StatementSectionProps, type FeatureBentoProps, type StickyFeaturesProps, type HorizontalShowcaseProps, type StackedCardsProps, type StatsBandProps, type TestimonialWallProps, type CtaRevealProps, type LandingFooterProps } from "./landing/Sections";
export { LandingPage, landingKinds, PortfolioHero, ProjectGrid, ServicesList, ProductGrid, MarketHero, CategoryGrid, ListingGrid, type LandingPageProps, type LandingKind, type ProjectGridProps, type ServicesListProps, type ProductGridProps, type MarketHeroProps, type CategoryGridProps, type ListingGridProps, type PortfolioHeroProps } from "./landing/Kinds";
export { ThemeCustomizer, adminPresets, defaultAdminSettings, type ThemeCustomizerProps, type AdminSettings, type AdminPreset, type AdminPresetName } from "./blocks/Customizer";

// Apps
export { CalendarApp, ChatApp, KanbanApp, EmailApp, FileManager, SettingsPage, NotificationsCenter, InvoiceBuilder, type CalendarAppProps, type CalendarEvent, type AppScreenProps } from "./blocks/Apps";

// Advanced components
export { CommandPalette, Lightbox, Tour, CookieBanner, RichTextEditor, MegaMenu, type CommandPaletteProps, type CommandItem, type LightboxProps, type LightboxImage, type TourProps, type TourStep, type CookieBannerProps, type RichTextEditorProps, type MegaMenuProps, type MegaMenuItem, type MegaMenuLink } from "./components/Advanced";

// Data grid
export { DataGrid, type DataGridProps, type GridColumn } from "./components/DataGrid";

// AI chat kit
export { AiChat, ChatBubble, PromptInput, Markdown, StreamingText, ThinkingIndicator, ToolCallCard, type AiChatProps, type AiMessage, type PromptInputProps } from "./blocks/AiChat";

// antd parity: data entry, display and navigation
export { AutoComplete, Cascader, ColorPicker, Mentions, Transfer, Tree, TreeSelect, type AutoCompleteProps, type CascaderOption, type CascaderProps, type ColorPickerProps, type MentionsProps, type TransferItem, type TransferProps, type TreeNode, type TreeProps, type TreeSelectProps } from "./components/DataEntry";
export { Calendar, Carousel, QRCode, encodeQR, Statistic, Countdown, Timeline, Watermark, Masonry, Splitter, Anchor, Menu, FloatButton, Affix, notification, Layout, type CalendarProps, type CarouselProps, type QRCodeProps, type StatisticProps, type CountdownProps, type TimelineItem, type TimelineProps, type WatermarkProps, type MasonryProps, type SplitterProps, type AnchorItem, type AnchorProps, type MenuNode, type MenuProps, type FloatButtonProps, type FloatButtonGroupProps, type AffixProps, type NotificationArgs, type SiderProps } from "./components/Display";
