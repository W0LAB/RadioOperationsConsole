import { useRef, useState } from "react";
import { TABS, type Activity, type Tab } from "../types";
import { TAB_ICONS } from "../tabIcons";
import { activityRow, recordText } from "../activityList";
import { isOngoing } from "../activityTypes";
import { useMinuteClock } from "../hooks/useMinuteClock";
import { useAprsFeed } from "../aprsFeed";
import ActivityTypeIcon from "./ActivityTypeIcon";
import { ChevronDown, ChevronUp, ChevronsLeft, ChevronsRight, ListChecks } from "lucide-react";

/**
 * Tabs that show the focused activity, grouped in the side bar under it
 * (UX-031); choosing an activity in the rail from any other tab goes to
 * Operations.
 */
const ACTIVITY_TABS: Tab[] = ["Operations", "Check-ins", "Spotter Reports"];

/** The side bar's width: dragged between these, double-click for the default (UX-033). */
export const RAIL_DEFAULT = 320;
export const RAIL_MIN = 180;
export const RAIL_MAX = 480;
const RAIL_STEP = 20;
const WIDTH_KEY = "roc-nav-rail-width";
const COLLAPSED_KEY = "roc-nav-rail-collapsed";
/** Collapsed to its icons (UX-035). */
export const RAIL_COLLAPSED = 52;

const clampWidth = (w: number) => Math.round(Math.min(RAIL_MAX, Math.max(RAIL_MIN, w)));

/** The width set on this computer, or the default. */
function loadWidth(): number {
  try {
    const w = parseFloat(localStorage.getItem(WIDTH_KEY) ?? "");
    return Number.isFinite(w) ? clampWidth(w) : RAIL_DEFAULT;
  } catch {
    return RAIL_DEFAULT;
  }
}

function saveWidth(w: number) {
  try {
    localStorage.setItem(WIDTH_KEY, String(w));
  } catch {
    // Still applies for this session.
  }
}

function loadCollapsed(): boolean {
  try {
    return localStorage.getItem(COLLAPSED_KEY) === "1";
  } catch {
    return false;
  }
}

function saveCollapsed(collapsed: boolean) {
  try {
    localStorage.setItem(COLLAPSED_KEY, collapsed ? "1" : "0");
  } catch {
    // Still applies for this session.
  }
}

/**
 * What the rail lists under Operations: the nets open now (latest started
 * first), and the focused activity if it isn't one of them.
 */
export function railActivities(activities: Activity[], selectedId: string | null): Activity[] {
  const open = activities
    .filter((a) => a.state === "active" && !isOngoing(a.activity_type))
    .sort((x, y) => y.opened_at.localeCompare(x.opened_at));
  const selected = activities.find((a) => a.id === selectedId);
  return selected && !open.includes(selected) ? [...open, selected] : open;
}

interface NavRailProps {
  current: Tab;
  onSelect: (tab: Tab) => void;
  /** What a tab is called for the focused activity, where it differs from its name. */
  labels?: Partial<Record<Tab, string>>;
  activities: Activity[];
  selectedActivityId: string | null;
  onSelectActivity: (id: string) => void;
  /** The full Activities list is showing in place of the Operations tab. */
  activityListOpen: boolean;
  onOpenActivityList: () => void;
  onNewActivity: () => void;
}

/**
 * The tabs down the left side: "All activities" at the top for the full list
 * (search, coming up, closed), then the tabs, with the nets open now under
 * Operations so they're in sight and a click away from any tab. It can
 * collapse to its icons, each named on hovering, for more room.
 */
export default function NavRail({
  current,
  onSelect,
  labels = {},
  activities,
  selectedActivityId,
  onSelectActivity,
  activityListOpen,
  onOpenActivityList,
  onNewActivity,
}: NavRailProps) {
  // Ticks each minute, so a net turns amber when its time comes.
  const now = useMinuteClock();
  const listed = railActivities(activities, selectedActivityId);
  // A feed running while another tab is open is marked on its tab (APRSIS-033).
  const aprsLive = useAprsFeed().streaming;
  const [width, setWidth] = useState(loadWidth);
  const [collapsed, setCollapsed] = useState(loadCollapsed);
  const toggleCollapsed = () => {
    setCollapsed(!collapsed);
    saveCollapsed(!collapsed);
  };
  // Collapsed, a button shows only its icon, so it's named on hovering and to screen readers.
  const named = (label: string) => (collapsed ? { title: label, "aria-label": label } : {});
  // Where a drag of the edge started: the pointer's x and the width then.
  const drag = useRef<{ x: number; width: number } | null>(null);
  const resize = (w: number) => {
    const next = clampWidth(w);
    setWidth(next);
    saveWidth(next);
  };

  // The other open nets, behind Switch on the activity card (UX-031).
  const [switching, setSwitching] = useState(false);
  const focused = activities.find((a) => a.id === selectedActivityId) ?? null;
  const others = listed.filter((a) => a !== focused);
  const chooseActivity = (id: string) => {
    setSwitching(false);
    onSelectActivity(id);
    if (!ACTIVITY_TABS.includes(current)) onSelect("Operations");
    // Back from the full list to the activity itself.
    else if (activityListOpen) onSelect(current);
  };

  function tab(t: Tab) {
    const Icon = TAB_ICONS[t];
    const selected = t === current && !(t === "Operations" && activityListOpen);
    const live = t === "APRS" && aprsLive;
    const name = (labels[t] ?? t) + (live ? " — feed live" : "");
    return (
      <li key={t}>
        <button
          className={"tab-button" + (selected ? " selected" : "")}
          aria-current={selected ? "page" : undefined}
          onClick={() => onSelect(t)}
          {...named(name)}
          {...(live && !collapsed ? { title: "APRS-IS feed is live" } : {})}
        >
          <Icon className="tab-icon" />
          <span className="tab-label">{labels[t] ?? t}</span>
          {live && <span className="aprs-live-dot nav-live-dot" aria-hidden />}
        </button>
      </li>
    );
  }

  /** An activity's state and count of records, small: "Open · 14 check-ins". */
  function detail(a: Activity) {
    const { state, tone } = activityRow(a, now);
    const count = a.record_count > 0 ? recordText(a) : "";
    return (
      <span className="activity-row-detail">
        <span className={`activity-state-${tone}`}>{state}</span>
        {count && ` · ${count}`}
      </span>
    );
  }

  function activityItem(a: Activity) {
    return (
      <li key={a.id}>
        <button className="activity-row" title={a.title} onClick={() => chooseActivity(a.id)}>
          <span className="activity-row-line">
            <ActivityTypeIcon type={a.activity_type} />
            <span className="activity-row-title">{a.title}</span>
          </span>
          {detail(a)}
        </button>
      </li>
    );
  }

  /**
   * The card's head: the focused activity, which the tabs below it show,
   * and Switch for the other nets open now. With none focused, it offers
   * the full list.
   */
  function activityHead() {
    const anyOpen = others.some((a) => a.state === "active");
    if (!focused) {
      return (
        <div className="nav-card-head">
          <button className="nav-card-focus" onClick={onOpenActivityList} {...named("Choose an activity")}>
            <ListChecks className="tab-icon" />
            <span className="nav-card-text">
              <span className="nav-card-none">No activity chosen</span>
              <span className="activity-row-detail">Choose one…</span>
            </span>
          </button>
          {switchButton(anyOpen)}
        </div>
      );
    }
    return (
      <div className="nav-card-head">
        <button
          className="nav-card-focus"
          title={collapsed ? focused.title : undefined}
          aria-label={`${focused.title}, the activity these tabs show`}
          aria-current={ACTIVITY_TABS.includes(current) && !activityListOpen ? "true" : undefined}
          onClick={() => onSelect("Operations")}
        >
          <ActivityTypeIcon type={focused.activity_type} />
          <span className="nav-card-text">
            <span className="activity-row-title">{focused.title}</span>
            {detail(focused)}
          </span>
        </button>
        {switchButton(anyOpen)}
      </div>
    );
  }

  function switchButton(anyOpen: boolean) {
    if (collapsed || others.length === 0) return null;
    const Chevron = switching ? ChevronUp : ChevronDown;
    return (
      <button
        className="nav-card-switch"
        aria-expanded={switching}
        aria-label={`Switch activity (${others.length} other${others.length === 1 ? "" : "s"})`}
        title={`${others.length} other activit${others.length === 1 ? "y" : "ies"}${anyOpen ? ", open now" : ""}`}
        onClick={() => setSwitching(!switching)}
      >
        {anyOpen && <span className="nav-card-open-dot" aria-hidden />}
        {others.length}
        <Chevron aria-hidden />
      </button>
    );
  }

  return (
    <div
      className={"nav-rail-wrap" + (collapsed ? " collapsed" : "")}
      style={{ width: collapsed ? RAIL_COLLAPSED : width }}
    >
      <nav className="nav-rail" aria-label="Tabs">
        <ul className="nav-tabs">
          {/* Not a tab, so Ctrl+1 stays Operations. */}
          <li className="nav-all-activities">
            <button
              className={"tab-button" + (activityListOpen ? " selected" : "")}
              aria-current={activityListOpen ? "page" : undefined}
              onClick={onOpenActivityList}
              {...named("All activities")}
            >
              <ListChecks className="tab-icon" />
              <span className="tab-label">All activities</span>
            </button>
            <button className="nav-new-activity" onClick={onNewActivity} title="New activity" aria-label="New activity">
              +<span className="nav-new-label"> New</span>
            </button>
          </li>
          <li className="nav-activity-card">
            <div role="group" aria-label={focused ? `Activity: ${focused.title}` : "Activity"}>
              {activityHead()}
              {switching && !collapsed && others.length > 0 && (
                <ul className="activity-list nav-activities" aria-label="Open activities">
                  {others.map((a) => activityItem(a))}
                </ul>
              )}
              <ul className="nav-card-tabs">{TABS.filter((t) => ACTIVITY_TABS.includes(t)).map(tab)}</ul>
            </div>
          </li>
          {TABS.filter((t) => !ACTIVITY_TABS.includes(t)).map(tab)}
        </ul>
        <button
          className="nav-rail-collapse"
          onClick={toggleCollapsed}
          aria-label={collapsed ? "Expand side bar" : "Collapse side bar"}
          title={collapsed ? "Expand side bar" : "Collapse side bar"}
        >
          {collapsed ? <ChevronsRight aria-hidden /> : <ChevronsLeft aria-hidden />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </nav>
      {!collapsed && (
        <div
          className="nav-rail-resizer"
          role="separator"
          aria-orientation="vertical"
          aria-label="Side bar width"
          aria-valuenow={width}
          aria-valuemin={RAIL_MIN}
          aria-valuemax={RAIL_MAX}
          tabIndex={0}
          title="Drag to resize; double-click for the default"
          onPointerDown={(e) => {
            e.preventDefault();
            e.currentTarget.setPointerCapture?.(e.pointerId);
            drag.current = { x: e.clientX, width };
          }}
          onPointerMove={(e) => {
            if (drag.current) setWidth(clampWidth(drag.current.width + e.clientX - drag.current.x));
          }}
          onPointerUp={(e) => {
            if (!drag.current) return;
            resize(drag.current.width + e.clientX - drag.current.x);
            drag.current = null;
          }}
          onDoubleClick={() => resize(RAIL_DEFAULT)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              resize(width + (e.key === "ArrowRight" ? RAIL_STEP : -RAIL_STEP));
            } else if (e.key === "Home" || e.key === "End") {
              e.preventDefault();
              resize(e.key === "End" ? RAIL_MAX : RAIL_MIN);
            }
          }}
        />
      )}
    </div>
  );
}
