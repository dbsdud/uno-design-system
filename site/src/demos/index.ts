import type { ComponentType } from "react";
import * as data from "./data";
import * as fields from "./fields";
import * as screens from "./screens";
import * as inputs from "./inputs";
import * as layout from "./layout";
import * as intro from "./intro";
import * as motion from "./motion";
import * as overlays from "./overlays";
import * as parts from "./parts";
import * as reactions from "./reactions";
import * as status from "./status";
import * as waiting from "./waiting";

/** 복사해 쓰는 부품(components/). 움직임 줄이기를 스스로 지켜야 한다 */
export const copyable: Record<string, ComponentType> = {
  button: parts.Buttons,
  select: inputs.Select,
  slider: inputs.Slider,
  chip: inputs.Chips,
  "date-picker": inputs.Dates,
  "date-range-picker": inputs.Ranges,
  "suggested-input": inputs.Suggested,
  "text-field": parts.Fields,
  modal: parts.Modals,
  "bottom-sheet": parts.Sheets,
  "dropdown-menu": parts.Menus,
  tabs: parts.TabsDemo,
  toast: parts.Toasts,
  skeleton: parts.Skeletons,
  "empty-state": parts.Empty,
  card: parts.Cards,
};

/** 사전 항목 id와 시연. 빠진 항목은 bun run check가 잡는다 */
export const demos: Record<string, ComponentType> = {
  ...copyable,
  "button-loading": parts.Loading,

  checkbox: inputs.Checkboxes,
  radio: inputs.Radios,
  rating: inputs.Rating,
  "segmented-control": inputs.Segmented,
  "search-field": inputs.SearchField,
  stepper: inputs.Stepper,
  switch: inputs.Switches,

  combobox: fields.Combobox,
  textarea: fields.TextArea,
  "file-upload": fields.FileUpload,
  "social-login": fields.SocialLogin,

  "copy-button": reactions.Copy,
  "like-button": reactions.Like,
  "double-tap-like": reactions.DoubleTap,
  bookmark: reactions.Bookmark,
  "wishlist-button": reactions.Wishlist,

  banner: overlays.Banner,
  drawer: overlays.Drawer,
  "floating-panel": overlays.FloatingPanel,
  popover: overlays.Popover,
  snackbar: overlays.Snackbar,
  tooltip: overlays.Tooltips,

  table: data.Table,
  "line-chart": data.LineChart,
  "bar-chart": data.BarChart,
  "radar-chart": data.RadarChart,

  "bottom-tab-bar": screens.TabBar,
  "sticky-header": screens.StickyHeader,
  "floating-button": screens.FloatingButton,
  "bottom-action": screens.BottomAction,
  "coach-mark": screens.CoachMark,
  onboarding: screens.Onboarding,
  breadcrumb: intro.Breadcrumb,
  hero: intro.Hero,
  carousel: intro.Carousel,
  "bento-grid": intro.Bento,
  "typing-effect": intro.TypingEffect,
  avatar: layout.Avatar,
  link: layout.Link,
  pagination: layout.Pagination,
  sidebar: layout.Sidebar,
  disclosure: layout.Disclosure,
  list: layout.List,
  "infinite-scroll": layout.InfiniteScroll,
  "pull-to-refresh": layout.PullToRefresh,
  "page-indicator": layout.PageIndicator,
  "step-indicator": layout.StepIndicator,
  "scroll-progress": layout.ScrollProgress,

  "notification-badge": status.NotificationBadge,
  dot: status.Dot,
  "live-badge": status.LiveBadge,
  pulse: status.Pulse,
  tag: status.Tag,
  ticker: status.Ticker,

  spinner: waiting.Spinner,
  "dot-loading": waiting.DotLoading,
  "typing-indicator": waiting.Typing,
  shimmer: waiting.Shimmer,
  "progress-bar": waiting.ProgressBar,
  "indeterminate-progress": waiting.Indeterminate,
  "circular-progress": waiting.Circular,

  anticipation: motion.Anticipation,
  "check-draw": motion.CheckDraw,
  confetti: motion.Confetti,
  fade: motion.Fade,
  scale: motion.Scale,
  slide: motion.Slide,
  "list-reorder": motion.ListReorder,
  morph: motion.Morph,
  "press-feedback": motion.PressFeedback,
  "rolling-number": motion.RollingNumber,
  shake: motion.Shake,
  "shared-element": motion.SharedElement,
  spring: motion.Spring,
  stagger: motion.Stagger,
  "tab-indicator": parts.TabsDemo,
};
