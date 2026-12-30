// Base
export { Button, type ButtonProps, type ButtonVariant, type ButtonSize } from './components/Button';
export { Field, useField, type FieldProps } from './components/Field';
export { Input, type InputProps } from './components/Input';
export { Select, type SelectProps, type SelectOption } from './components/Select';
export { Checkbox, type CheckboxProps } from './components/Checkbox';
export { Switch, type SwitchProps } from './components/Switch';
export { Badge, type BadgeProps, type BadgeTone } from './components/Badge';
export { Spinner } from './components/Spinner';
export { VisuallyHidden } from './components/VisuallyHidden';
// Estrutura
export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, type CardProps } from './components/Card';
export { Dialog, DialogTrigger, DialogClose, DialogContent, type DialogContentProps } from './components/Dialog';
export { Tabs, TabsList, TabsTrigger, TabsContent } from './components/Tabs';
export { ToastProvider, useToast, type ToastOptions, type ToastTone } from './components/Toast';
export { Tooltip, TooltipProvider, type TooltipProps } from './components/Tooltip';
// Padrões dos apps (gráficos ficam em @williange/ui/charts)
export { StatCard, type StatCardProps, type StatDelta } from './components/StatCard';
export { TransactionTable, type TransactionTableProps, type Transaction } from './components/TransactionTable';
export { EmptyState, type EmptyStateProps } from './components/EmptyState';
// Formulários
export { Textarea, CurrencyInput, CheckboxGroup, RadioGroup, ToggleGroup, FilterChips, Slider, FileInput,
  type TextareaProps, type CurrencyInputProps, type CheckboxGroupProps, type ChoiceOption, type RadioGroupProps, type RadioOption,
  type ToggleGroupProps, type ToggleOption, type SliderProps, type FileInputProps } from './components/Forms';
export { DecimalInput, MoneyInput, QuantityStepper, type DecimalInputProps, type MoneyInputProps, type QuantityStepperProps } from './components/NumericInputs';
export { parseDecimalInput, validateDecimalValue, formatDecimal, stepDecimal, type DecimalValue, type DecimalOptions, type DecimalError, type DecimalValidation } from './lib/decimal';
// Retorno e estado
export { Alert, ProgressBar, StatusList, StatusItem, KeyValueList, Amount, Skeleton, Avatar, AvatarGroup,
  type AlertProps, type AlertTone, type ProgressBarProps, type ProgressTone, type ItemStatus, type StatusItemProps, type KeyValueItem, type KeyValueListProps,
  type AmountProps, type SkeletonProps, type AvatarProps, type AvatarGroupProps } from './components/Feedback';
// Navegação e estrutura
export { AppHeader, NavBar, Disclosure, Accordion, AccordionItem, TransactionList, TransactionListItem, CodeBlock, Steps, NumberGrid, SourceList,
  type AppHeaderProps, type NavBarProps, type NavItem, type DisclosureProps, type AccordionItemProps, type TransactionListItemProps, type CodeBlockProps,
  type StepsProps, type StepItem, type NumberGridProps, type GridItemStatus, type SourceListProps, type SourceItem } from './components/Layout';
// Dados, tempo e mídia
export { ShareBar, BarList, EditableTable, TicketCard, Countdown, useCountdown, formatClock, daysUntil, SpeechPlayer, ColorModeToggle, useColorMode, colorModeScript,
  type ShareBarProps, type ShareItem, type BarListProps, type BarListItem, type EditableTableProps, type EditableColumn, type EditableCellEditorContext, type TicketCardProps,
  type CountdownProps, type UseCountdown, type SpeechPlayerProps, type ColorMode, type ColorModeToggleProps } from './components/Data';
// 0.3: layout de site/painel, dados e fotos
export { Sidebar, MobileNav, AppShell, Hero, BottomTabs,
  type BottomTabsProps, type BottomTab, type SidebarProps, type SidebarSection, type MobileNavProps, type AppShellProps, type HeroProps } from './components/Shell';
export { Gauge, ResponsiveTable, type GaugeProps, type GaugeBand, type GaugeTone, type ResponsiveTableProps, type RTColumn } from './components/Metrics';
export { Timeline, PhotoGrid, MasonryGallery, AppTile, WeatherIcon, weatherFromWmo, weatherFromHA, WEATHER_LABEL,
  type TimelineProps, type TimelineItem, type Photo, type PhotoGridProps, type MasonryGalleryProps, type AppTileProps, type AppStatus,
  type WeatherIconProps, type WeatherKind } from './components/Media';
// Utilidades
export { parseBRL, formatCentsInput } from './lib/money';
export { cn } from './lib/cn';
export { formatBRL, formatSignedBRL, formatNumber, formatPercent, formatDay } from './lib/format';
export * as icons from './lib/icons';
