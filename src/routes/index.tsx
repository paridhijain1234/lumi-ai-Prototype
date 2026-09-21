import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useLocation } from "@tanstack/react-router";
import {
  Activity,
  BarChart3,
  Bell,
  Box,
  ChevronDown,
  CircleHelp,
  Download,
  FileBarChart,
  LayoutDashboard,
  Menu,
  PackageSearch,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  Radio,
  RefreshCcw,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserRound,
  Users,
  Wifi,
  X,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Store = Database["public"]["Tables"]["stores"]["Row"];
type Device = Database["public"]["Tables"]["devices"]["Row"];
type Staff = Database["public"]["Tables"]["staff"]["Row"];
type InventoryItem = Database["public"]["Tables"]["inventory"]["Row"];
type EventRow = Database["public"]["Tables"]["events"]["Row"];
type Recommendation = Database["public"]["Tables"]["recommendations"]["Row"];
type Forecast = Database["public"]["Tables"]["demand_forecasts"]["Row"];

const STORE_ID = "00000000-0000-0000-0000-000000000001";
const HOME_COPY = { title: "Good morning, Manager", description: "Here's what's happening across your store today." };
type CreateEvent = (type: string, priority: string, description: string, action: string, deviceId?: string) => Promise<void>;

const navItems = [
  { label: "Overview", icon: LayoutDashboard, path: "/" },
  { label: "Live Intelligence", icon: Radio, path: "/intelligence" },
  { label: "Inventory & Demand", icon: PackageSearch, path: "/inventory" },
  { label: "Devices & Staff", icon: Wifi, path: "/devices" },
  { label: "Insights & Reports", icon: FileBarChart, path: "/reports" },
  { label: "Settings", icon: Settings, path: "/settings" },
] as const;

const pageCopy: Record<string, { title: string; description: string }> = {
  "/": HOME_COPY,
  "/intelligence": { title: "Live Intelligence", description: "Review simulated operational events and act on priority signals." },
  "/inventory": { title: "Inventory & Demand", description: "Monitor stock health and review transparent demo forecasts." },
  "/devices": { title: "Devices & Staff", description: "Manage Lumi Pins, assignments, and simulation states." },
  "/reports": { title: "Insights & Reports", description: "Explore store trends and export operational summaries." },
  "/settings": { title: "Settings & Privacy", description: "Configure store preferences, demo behavior, and data controls." },
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Lumi AI · Retail Intelligence Dashboard" },
      { name: "description", content: "Monitor store activity, inventory health, device connectivity, and transparent demo recommendations." },
      { property: "og:title", content: "Lumi AI · Retail Intelligence Dashboard" },
      { property: "og:description", content: "Monitor store activity, inventory health, device connectivity, and transparent demo recommendations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LumiApp,
});

export function LumiApp() {
  const location = useLocation();
  const [store, setStore] = useState<Store | null>(null);
  const [devices, setDevices] = useState<Device[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [events, setEvents] = useState<EventRow[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [forecasts, setForecasts] = useState<Forecast[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<EventRow | null>(null);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [inventorySearch, setInventorySearch] = useState("");
  const [inventoryCategory, setInventoryCategory] = useState("All");
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);

  const refreshData = async () => {
    setLoading(true);
    const [storeResult, deviceResult, staffResult, inventoryResult, eventResult, recommendationResult, forecastResult] = await Promise.all([
      supabase.from("stores").select("*").eq("id", STORE_ID).single(),
      supabase.from("devices").select("*").eq("store_id", STORE_ID).order("device_code"),
      supabase.from("staff").select("*").eq("store_id", STORE_ID).order("name"),
      supabase.from("inventory").select("*").eq("store_id", STORE_ID).order("product_name"),
      supabase.from("events").select("*").eq("store_id", STORE_ID).order("occurred_at", { ascending: false }),
      supabase.from("recommendations").select("*").eq("store_id", STORE_ID).order("created_at", { ascending: false }),
      supabase.from("demand_forecasts").select("*").eq("store_id", STORE_ID).order("forecast_date"),
    ]);
    const error = [storeResult, deviceResult, staffResult, inventoryResult, eventResult, recommendationResult, forecastResult].find((result) => result.error)?.error;
    if (error) toast.error(`Couldn't refresh demo data: ${error.message}`);
    setStore(storeResult.data);
    setDevices(deviceResult.data ?? []);
    setStaff(staffResult.data ?? []);
    setInventory(inventoryResult.data ?? []);
    setEvents(eventResult.data ?? []);
    setRecommendations(recommendationResult.data ?? []);
    setForecasts(forecastResult.data ?? []);
    setLoading(false);
  };

  useEffect(() => { void refreshData(); }, []);

  const activePath = location.pathname in pageCopy ? location.pathname : "/";
  const copy = pageCopy[activePath] ?? HOME_COPY;
  const activeDevices = devices.filter((device) => device.status === "Online").length;
  const lowStock = inventory.filter((item) => item.current_stock <= item.reorder_threshold).length;
  const outOfStock = inventory.filter((item) => item.current_stock === 0).length;
  const activeAlerts = events.filter((event) => event.status !== "Resolved").length;
  const queueNeedsAttention = events.some((event) => event.event_type === "Queue" && event.status !== "Resolved");

  const runDeviceAction = async (device: Device, action: string) => {
    const patch: Database["public"]["Tables"]["devices"]["Update"] = action === "offline"
      ? { status: "Offline", connectivity_status: "Disconnected", device_state: "Offline", last_sync_at: new Date().toISOString() }
      : action === "charging"
        ? { status: "Online", connectivity_status: "Connected", device_state: "Charging", battery_level: Math.min(device.battery_level + 5, 100), last_sync_at: new Date().toISOString() }
        : { status: "Online", connectivity_status: "Connected", device_state: action === "recording" ? "Recording" : "Synced", last_sync_at: new Date().toISOString() };
    const result = await supabase.from("devices").update(patch).eq("id", device.id);
    if (result.error) { toast.error(result.error.message); return; }
    if (action === "offline") {
      await createEvent("Other", "High", `${device.device_code} changed to offline in Demo Mode.`, "Check device placement and reconnect Wi-Fi.", device.id);
    }
    toast.success(`${device.device_code} updated in Demo Mode`);
    await refreshData();
    setSelectedDevice((current) => current ? { ...current, ...patch } as Device : null);
  };

  const createEvent = async (type: string, priority: string, description: string, action: string, deviceId?: string) => {
    const result = await supabase.from("events").insert({ store_id: STORE_ID, device_id: deviceId ?? devices[0]?.id ?? null, event_type: type, priority, description, suggested_action: action, status: "New", is_simulated: true, source: "demo" }).select().single();
    if (result.error || !result.data) { toast.error(result.error?.message ?? "Couldn't create event"); return; }
    await supabase.from("recommendations").insert({ store_id: STORE_ID, event_id: result.data.id, recommendation_type: type === "Inventory" ? "Restock" : `${type} review`, description: action, status: "Open" });
    toast.success("Simulated event created");
    await refreshData();
  };

  const updateEventStatus = async (event: EventRow, status: string) => {
    const result = await supabase.from("events").update({ status, resolved_at: status === "Resolved" ? new Date().toISOString() : null }).eq("id", event.id);
    if (result.error) { toast.error(result.error.message); return; }
    toast.success(`Event marked ${status.toLowerCase()}`);
    setSelectedEvent((current) => current ? { ...current, status } : null);
    await refreshData();
  };

  const resetDemo = async () => {
    const result = await supabase.from("events").update({ status: "New", resolved_at: null }).eq("store_id", STORE_ID).eq("is_simulated", true);
    if (result.error) toast.error(result.error.message);
    else { toast.success("Demo event states reset"); await refreshData(); }
  };

  const exportCsv = (name: string, rows: Record<string, unknown>[]) => {
    const headers = Object.keys(rows[0] ?? {});
    const csv = [headers.join(","), ...rows.map((row) => headers.map((header) => JSON.stringify(row[header] ?? "")).join(","))].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = name; anchor.click(); URL.revokeObjectURL(url);
    toast.success(`${name} downloaded`);
  };

  const renderPage = () => {
    if (loading) return <LoadingState />;
    if (activePath === "/intelligence") return <IntelligencePage events={events} devices={devices} selectedEvent={selectedEvent} setSelectedEvent={setSelectedEvent} updateEventStatus={updateEventStatus} createEvent={createEvent} />;
    if (activePath === "/inventory") return <InventoryPage inventory={inventory} forecasts={forecasts} search={inventorySearch} setSearch={setInventorySearch} category={inventoryCategory} setCategory={setInventoryCategory} refreshData={refreshData} />;
    if (activePath === "/devices") return <DevicesPage devices={devices} staff={staff} selectedDevice={selectedDevice} setSelectedDevice={setSelectedDevice} runDeviceAction={runDeviceAction} />;
    if (activePath === "/reports") return <ReportsPage events={events} inventory={inventory} devices={devices} exportCsv={exportCsv} />;
    if (activePath === "/settings") return <SettingsPage store={store} resetDemo={resetDemo} />;
    return <OverviewPage devices={devices} inventory={inventory} events={events} recommendations={recommendations} activeDevices={activeDevices} lowStock={lowStock} activeAlerts={activeAlerts} queueNeedsAttention={queueNeedsAttention} createEvent={createEvent} setSelectedEvent={setSelectedEvent} />;
  };

  return (
    <div className="min-h-screen bg-lumi-sky/60 text-lumi-ink">
      <div className="flex min-h-screen">
        <button aria-label="Close navigation" className={`fixed inset-0 z-30 bg-lumi-navy/20 lg:hidden ${sidebarOpen ? "block" : "hidden"}`} onClick={() => setSidebarOpen(false)} />
        <aside className={`fixed inset-y-0 left-0 z-40 flex w-60 shrink-0 flex-col bg-lumi-navy p-4 shadow-xl transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} ${sidebarCollapsed ? "lg:w-[78px]" : ""}`}>
          <div className={`mb-6 flex items-center gap-2 px-1 ${sidebarCollapsed ? "lg:justify-center" : ""}`}>
            <div className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-lumi-teal ring-1 ring-white/20"><span className="font-semibold text-primary-foreground">L</span></div>
            {!sidebarCollapsed && <span className="text-[15px] font-semibold tracking-tight text-primary-foreground">Lumi <span className="text-lumi-teal">AI</span></span>}
            <button aria-label="Close navigation" className="ml-auto text-primary-foreground/70 lg:hidden" onClick={() => setSidebarOpen(false)}><X className="size-4" /></button>
          </div>
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => { const Icon = item.icon; const active = activePath === item.path; return <Link key={item.path} to={item.path} onClick={() => setSidebarOpen(false)} className={`flex items-center gap-3 rounded-[10px] px-3 py-2 text-sm font-medium transition-colors ${active ? "bg-lumi-teal text-primary-foreground" : "text-primary-foreground/70 hover:bg-primary-foreground/10"}`}><Icon className="size-4 shrink-0" />{!sidebarCollapsed && item.label}</Link>; })}
          </nav>
          {!sidebarCollapsed && <div className="mt-6 rounded-[12px] bg-primary-foreground/10 p-3 ring-1 ring-primary-foreground/15"><p className="text-[11px] font-medium uppercase tracking-wide text-lumi-amber">Demo Mode</p><p className="mt-1 text-xs text-primary-foreground/70">Simulated device & sample data</p></div>}
          <button aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"} className="mt-auto hidden rounded-lg p-2 text-primary-foreground/60 hover:bg-primary-foreground/10 lg:block" onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}>{sidebarCollapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}</button>
        </aside>
        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex items-center justify-between gap-4 bg-primary-foreground/70 px-4 py-3 shadow-sm backdrop-blur-xl lg:px-6">
            <div className="flex min-w-0 items-center gap-3"><button aria-label="Open navigation" className="grid size-9 shrink-0 place-items-center rounded-[10px] text-lumi-navy hover:bg-lumi-sky lg:hidden" onClick={() => setSidebarOpen(true)}><Menu className="size-5" /></button><div className="min-w-0"><h1 className="truncate text-[15px] font-semibold">{copy.title}</h1><p className="hidden truncate text-sm text-lumi-muted sm:block">{copy.description}</p></div></div>
            <div className="flex shrink-0 items-center gap-2"><div className="hidden items-center gap-2 rounded-full bg-primary-foreground/80 px-3 py-1.5 text-sm shadow-sm ring-1 ring-black/5 md:inline-flex"><span className="size-2 rounded-full bg-lumi-good" />{store?.name ?? "Northside Store"} · Online</div><button aria-label="Notifications" className="grid size-9 place-items-center rounded-[10px] bg-primary-foreground/80 text-lumi-muted shadow-sm ring-1 ring-black/5"><Bell className="size-4" /></button><button aria-label="User profile" className="grid size-9 place-items-center rounded-full bg-lumi-orange text-lumi-navy shadow-sm ring-1 ring-black/5"><UserRound className="size-4" /></button></div>
          </header>
          <div className="space-y-6 p-4 lg:p-6">{renderPage()}</div>
        </main>
      </div>
    </div>
  );
}

function LoadingState() { return <div className="grid min-h-[70vh] place-items-center"><div className="flex items-center gap-3 rounded-xl bg-primary-foreground/75 px-5 py-4 text-sm text-lumi-muted shadow-sm"><RefreshCcw className="size-4 animate-spin text-lumi-teal" /> Loading Lumi demo data…</div></div>; }

function PageTitle({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description: string; action?: React.ReactNode }) { return <div className="flex flex-wrap items-end justify-between gap-3"><div>{eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lumi-teal">{eyebrow}</p>}<h2 className="mt-1 text-2xl font-semibold tracking-tight text-lumi-navy">{title}</h2><p className="mt-1 text-sm text-lumi-muted">{description}</p></div>{action}</div>; }

function Panel({ children, className = "" }: { children: React.ReactNode; className?: string }) { return <section className={`rounded-[14px] bg-primary-foreground/70 p-5 shadow-sm ring-1 ring-black/5 backdrop-blur-md ${className}`}>{children}</section>; }

function OverviewPage({ devices, inventory, events, recommendations, activeDevices, lowStock, activeAlerts, queueNeedsAttention, createEvent, setSelectedEvent }: { devices: Device[]; inventory: InventoryItem[]; events: EventRow[]; recommendations: Recommendation[]; activeDevices: number; lowStock: number; activeAlerts: number; queueNeedsAttention: boolean; createEvent: CreateEvent; setSelectedEvent: (event: EventRow) => void }) {
  const [range, setRange] = useState("Today");
  const [simulatorOpen, setSimulatorOpen] = useState(false);
  const simulatedEventOptions: Array<[string, string, string, string]> = [["Inventory", "Critical", "Low stock signal created from the virtual Lumi Pin.", "Review replenishment quantity."], ["Queue", "High", "Queue attention signal created — simulated reading.", "Review queue and open a register if needed."], ["Staff", "Medium", "Customer assistance request created in Demo Mode.", "Route the nearest available associate."]];
  const chart = range === "Today" ? [60, 85, 45, 70, 95, 55, 75] : range === "7 Days" ? [45, 68, 52, 78, 62, 88, 72] : [42, 58, 74, 66, 86, 72, 92];
  const health = devices.filter((device) => device.status === "Online").length;
  return <>
     <PageTitle title="Good morning, Manager" description="Here's what's happening across your store today." action={<div className="flex gap-1 rounded-md bg-primary-foreground p-1 shadow-sm ring-1 ring-black/5">{["Today", "7 Days", "30 Days"].map((item) => <button key={item} onClick={() => setRange(item)} className={`rounded-md px-3 py-1.5 text-xs font-medium ${range === item ? "bg-lumi-teal text-primary-foreground" : "text-lumi-muted hover:bg-lumi-sky"}`}>{item}</button>)}</div>} />
    <section className="grid grid-cols-2 gap-4 xl:grid-cols-4"><Kpi label="Active Lumi Devices" value={`${activeDevices}/${devices.length}`} note={`${devices.filter((device) => device.device_state === "Charging").length} charging`} tone="good" /><Kpi label="Low Stock Items" value={String(lowStock)} note="Below reorder threshold" tone="warn" /><Kpi label="Queue Status" value={queueNeedsAttention ? "Attention" : "Normal"} note="Simulated reading" tone="warn" /><Kpi label="Active Alerts" value={String(activeAlerts)} note={`${events.filter((event) => event.status === "Acknowledged").length} acknowledged`} tone="crit" /></section>
     <div className="grid gap-6 lg:grid-cols-3"><div className="space-y-6 lg:col-span-2"><Panel><div className="flex items-center justify-between"><div><h3 className="text-sm font-semibold text-lumi-navy">Live Store Activity</h3><p className="mt-1 text-xs text-lumi-muted">Demo event volume by time window</p></div><div className="flex gap-3 text-xs text-lumi-muted"><span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-lumi-teal" />Inventory</span><span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-lumi-amber" />Queue</span><span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-lumi-sky ring-1 ring-black/10" />Assistance</span></div></div><div className="mt-6 flex h-40 items-end gap-2">{chart.map((height, index) => <div key={index} className={`flex-1 rounded-t-md ${index % 3 === 1 ? "bg-lumi-amber/80" : index % 3 === 2 ? "bg-lumi-sky ring-1 ring-black/5" : "bg-lumi-teal/80"}`} style={{ height: `${height}%` }} />)}</div><div className="mt-3 flex justify-between text-[11px] text-lumi-muted"><span>08:00</span><span>10:00</span><span>12:00</span><span>14:00</span><span>16:00</span></div></Panel><Panel><div className="flex items-center justify-between"><h3 className="text-sm font-semibold text-lumi-navy">AI Priority Insights <span className="ml-1 text-[10px] font-normal text-lumi-muted">transparent demo engine</span></h3><Link to="/intelligence" className="text-xs font-medium text-lumi-teal hover:underline">View all</Link></div><div className="mt-3 divide-y divide-black/5">{recommendations.slice(0, 3).map((recommendation) => { const event = events.find((item) => item.id === recommendation.event_id); return <div key={recommendation.id} className="py-3"><div className="flex items-center justify-between"><span className={`text-xs font-medium ${event?.priority === "Critical" ? "text-lumi-crit" : event?.priority === "High" ? "text-lumi-warn" : "text-lumi-teal"}`}>{event?.priority ?? "Info"} · {recommendation.recommendation_type}</span><span className="text-xs text-lumi-muted">{formatTime(recommendation.created_at)}</span></div><p className="mt-1 text-sm">{recommendation.description}</p>{event && <button onClick={() => setSelectedEvent(event)} className="mt-2 rounded-[10px] bg-lumi-teal px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-lumi-teal/90">Review</button>}</div>; })}</div></Panel></div><aside className="space-y-6"><Panel><div className="flex items-center justify-between"><h3 className="text-sm font-semibold text-lumi-navy">Virtual Lumi Pin</h3><span className="text-[10px] font-medium uppercase tracking-wide text-lumi-warn">Simulation</span></div><div className="mx-auto mt-4 w-32 rounded-[26px] bg-lumi-sky/70 p-3 ring-1 ring-black/5"><div className="grid h-24 place-items-center rounded-[18px] bg-lumi-navy ring-1 ring-white/10"><span className="lumi-led size-3 rounded-full bg-lumi-teal" /></div><div className="mt-2 flex items-center justify-between px-1"><span className="text-[10px] text-lumi-muted">Battery {devices[0]?.battery_level ?? 0}%</span><span className="text-[10px] text-lumi-muted">Wi-Fi {devices[0]?.connectivity_status === "Connected" ? "on" : "off"}</span></div></div><p className="mt-3 text-center text-xs text-lumi-muted">State: <span className="font-medium text-lumi-teal">{devices[0]?.device_state ?? "Synced"}</span></p><button onClick={() => setSimulatorOpen((open) => !open)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-[10px] bg-lumi-navy px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-lumi-navy/90"><Play className="size-3" />Simulate Event</button>{simulatorOpen && <div className="mt-3 grid gap-2">{simulatedEventOptions.map(([type, priority, description, action]) => <button key={type} onClick={() => { void createEvent(type, priority, description, action); setSimulatorOpen(false); }} className="rounded-lg border border-lumi-line bg-primary-foreground px-3 py-2 text-left text-xs hover:bg-lumi-sky"><span className="font-semibold text-lumi-navy">{type}</span><span className="ml-2 text-lumi-muted">Create simulated event</span></button>)}</div>}</Panel><Panel><h3 className="text-sm font-semibold text-lumi-navy">Store Health</h3><dl className="mt-3 space-y-3 text-sm"><HealthRow label="Connectivity" value={`${health} online`} tone="good" /><HealthRow label="Last sync" value="1 min ago" /><HealthRow label="Unresolved" value={`${activeAlerts} alerts`} tone="crit" /><HealthRow label="Data freshness" value="Live · demo" tone="good" /></dl></Panel><Panel><h3 className="text-sm font-semibold text-lumi-navy">Inventory Signal</h3><div className="mt-3 space-y-2">{inventory.filter((item) => item.current_stock <= item.reorder_threshold).slice(0, 2).map((item) => <div key={item.id} className="flex items-center gap-2 rounded-[10px] bg-lumi-orange px-3 py-2 text-xs font-medium"><span className="size-2 rounded-full bg-lumi-crit" />{item.product_name} · {item.current_stock} left</div>)}</div></Panel></aside></div>
  </>;
}

function Kpi({ label, value, note, tone }: { label: string; value: string; note: string; tone: "good" | "warn" | "crit" }) { return <div className="rounded-[14px] bg-primary-foreground/70 p-4 shadow-sm ring-1 ring-black/5 backdrop-blur-md"><p className="text-sm text-lumi-muted">{label}</p><p className={`mt-2 text-2xl font-semibold leading-none ${tone === "good" ? "text-lumi-navy" : tone === "warn" ? "text-lumi-warn" : "text-lumi-crit"}`}>{value}</p><p className={`mt-2 text-xs ${tone === "good" ? "text-lumi-good" : "text-lumi-muted"}`}>{note}</p></div>; }
function HealthRow({ label, value, tone }: { label: string; value: string; tone?: "good" | "crit" }) { return <div className="flex justify-between"><dt className="text-lumi-muted">{label}</dt><dd className={tone === "good" ? "font-medium text-lumi-good" : tone === "crit" ? "font-medium text-lumi-crit" : "text-lumi-ink"}>{value}</dd></div>; }

function IntelligencePage({ events, devices, selectedEvent, setSelectedEvent, updateEventStatus, createEvent }: { events: EventRow[]; devices: Device[]; selectedEvent: EventRow | null; setSelectedEvent: (event: EventRow | null) => void; updateEventStatus: (event: EventRow, status: string) => Promise<void>; createEvent: (type: string, priority: string, description: string, action: string, deviceId?: string) => Promise<void> }) {
  const [typeFilter, setTypeFilter] = useState("All"); const [statusFilter, setStatusFilter] = useState("All");
  const filtered = events.filter((event) => (typeFilter === "All" || event.event_type === typeFilter) && (statusFilter === "All" || event.status === statusFilter));
  return <><PageTitle eyebrow="Operational stream" title="Live Intelligence" description="Every item is clearly labeled as simulated until a hardware source is connected." action={<div className="relative"><button onClick={() => createEvent("Inventory", "High", "Demo low stock event generated from the control panel.", "Review replenishment quantity.")} className="flex items-center gap-2 rounded-[10px] bg-lumi-teal px-3 py-2 text-xs font-medium text-primary-foreground"><Zap className="size-3" /> Generate demo event</button></div>} /><div className="flex flex-wrap gap-2">{["All", "Inventory", "Queue", "Staff", "Other"].map((filter) => <button key={filter} onClick={() => setTypeFilter(filter)} className={`rounded-full px-3 py-1.5 text-xs font-medium ring-1 ring-black/5 ${typeFilter === filter ? "bg-lumi-navy text-primary-foreground" : "bg-primary-foreground text-lumi-muted"}`}>{filter}</button>)}<span className="mx-1 h-6 w-px bg-lumi-line" />{["All", "New", "Acknowledged", "Resolved"].map((filter) => <button key={filter} onClick={() => setStatusFilter(filter)} className={`rounded-full px-3 py-1.5 text-xs font-medium ring-1 ring-black/5 ${statusFilter === filter ? "bg-lumi-teal text-primary-foreground" : "bg-primary-foreground text-lumi-muted"}`}>{filter}</button>)}</div><div className="grid gap-6 lg:grid-cols-[1fr_340px]"><Panel className="overflow-hidden p-0"><div className="grid grid-cols-[1fr_100px_90px_95px] gap-3 border-b border-lumi-line px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-lumi-muted"><span>Event</span><span>Priority</span><span>Status</span><span>Time</span></div>{filtered.map((event) => <button key={event.id} onClick={() => setSelectedEvent(event)} className={`grid w-full grid-cols-[1fr_100px_90px_95px] gap-3 border-b border-lumi-line px-5 py-4 text-left hover:bg-lumi-sky/70 ${selectedEvent?.id === event.id ? "bg-lumi-sky" : ""}`}><span className="min-w-0"><span className="flex items-center gap-2 text-sm font-semibold"><span className={`size-2 shrink-0 rounded-full ${event.priority === "Critical" ? "bg-lumi-crit" : event.priority === "High" ? "bg-lumi-warn" : "bg-lumi-teal"}`} />{event.description}</span><span className="mt-1 block truncate text-xs text-lumi-muted">{event.event_type} · {devices.find((device) => device.id === event.device_id)?.device_code ?? "System"} · {event.is_simulated ? "Simulated" : "Hardware"}</span></span><span className="text-xs font-medium text-lumi-muted">{event.priority}</span><span className="text-xs font-medium text-lumi-muted">{event.status}</span><span className="text-xs text-lumi-muted">{formatTime(event.occurred_at)}</span></button>)}{filtered.length === 0 && <div className="p-10 text-center text-sm text-lumi-muted">No events match these filters.</div>}</Panel><Panel className="h-fit">{selectedEvent ? <div><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-lumi-teal">Event detail</p><h3 className="mt-1 text-lg font-semibold text-lumi-navy">{selectedEvent.event_type} signal</h3></div><button aria-label="Close event detail" onClick={() => setSelectedEvent(null)} className="text-lumi-muted hover:text-lumi-navy"><X className="size-4" /></button></div><p className="mt-4 text-sm">{selectedEvent.description}</p><div className="mt-4 rounded-lg bg-lumi-sky p-3 text-xs text-lumi-muted"><span className="font-semibold text-lumi-navy">Suggested action:</span> {selectedEvent.suggested_action}</div><dl className="mt-4 space-y-3 text-sm"><HealthRow label="Priority" value={selectedEvent.priority} /><HealthRow label="Status" value={selectedEvent.status} /><HealthRow label="Occurred" value={new Date(selectedEvent.occurred_at).toLocaleString()} /><HealthRow label="Source" value={selectedEvent.is_simulated ? "Demo Mode" : "Hardware"} /></dl><div className="mt-5 flex flex-wrap gap-2">{selectedEvent.status !== "Acknowledged" && selectedEvent.status !== "Resolved" && <button onClick={() => void updateEventStatus(selectedEvent, "Acknowledged")} className="rounded-[10px] bg-lumi-teal px-3 py-2 text-xs font-medium text-primary-foreground">Acknowledge</button>}{selectedEvent.status !== "Resolved" && <button onClick={() => void updateEventStatus(selectedEvent, "Resolved")} className="rounded-[10px] border border-lumi-line bg-primary-foreground px-3 py-2 text-xs font-medium text-lumi-navy">Resolve</button>}{selectedEvent.status === "Resolved" && <button onClick={() => void updateEventStatus(selectedEvent, "New")} className="rounded-[10px] border border-lumi-line bg-primary-foreground px-3 py-2 text-xs font-medium text-lumi-navy">Reopen</button>}</div></div> : <div className="py-10 text-center"><CircleHelp className="mx-auto size-7 text-lumi-teal" /><p className="mt-3 text-sm font-medium text-lumi-navy">Select an event</p><p className="mt-1 text-xs text-lumi-muted">Review details and update its status.</p></div>}</Panel></div></>;
}

function InventoryPage({ inventory, forecasts, search, setSearch, category, setCategory, refreshData }: { inventory: InventoryItem[]; forecasts: Forecast[]; search: string; setSearch: (value: string) => void; category: string; setCategory: (value: string) => void; refreshData: () => Promise<void> }) { const categories = ["All", ...Array.from(new Set(inventory.map((item) => item.category)))]; const filtered = inventory.filter((item) => item.product_name.toLowerCase().includes(search.toLowerCase()) && (category === "All" || item.category === category)); return <><PageTitle eyebrow="Stock health" title="Inventory & Demand" description="Demo forecast lines are transparent rule-based signals, not validated predictions." action={<span className="rounded-full bg-lumi-orange px-3 py-1.5 text-xs font-medium text-lumi-ink">Demo Forecast · Sample Data</span>} /><div className="grid grid-cols-2 gap-4 xl:grid-cols-4"><Kpi label="Total Products" value={String(inventory.length)} note="In this store" tone="good" /><Kpi label="Low Stock Items" value={String(inventory.filter((item) => item.current_stock <= item.reorder_threshold).length)} note="Threshold comparison" tone="warn" /><Kpi label="Out of Stock" value={String(inventory.filter((item) => item.current_stock === 0).length)} note="Immediate review" tone="crit" /><Kpi label="Replenishment" value={String(inventory.filter((item) => item.current_stock <= item.reorder_threshold).length)} note="Transparent demo rule" tone="warn" /></div><Panel><div className="flex flex-wrap gap-3"><div className="relative min-w-[240px] flex-1"><PackageSearch className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-lumi-muted" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products or SKU" className="h-10 w-full rounded-[10px] border border-lumi-line bg-primary-foreground pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-lumi-teal/30" /></div><select value={category} onChange={(event) => setCategory(event.target.value)} className="h-10 rounded-[10px] border border-lumi-line bg-primary-foreground px-3 text-sm text-lumi-ink outline-none"><option value="All">All categories</option>{categories.slice(1).map((item) => <option key={item}>{item}</option>)}</select><button onClick={() => void refreshData()} className="grid size-10 place-items-center rounded-[10px] border border-lumi-line bg-primary-foreground text-lumi-muted" aria-label="Refresh inventory"><RefreshCcw className="size-4" /></button></div><div className="mt-5 overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="border-b border-lumi-line text-xs uppercase tracking-wide text-lumi-muted"><tr><th className="pb-3">Product</th><th className="pb-3">Category</th><th className="pb-3">Stock</th><th className="pb-3">Threshold</th><th className="pb-3">Daily demand</th><th className="pb-3">Status</th><th className="pb-3">Suggested action</th></tr></thead><tbody>{filtered.map((item) => { const status = item.current_stock === 0 ? "Out of stock" : item.current_stock <= item.reorder_threshold ? "Low stock" : "Healthy"; return <tr key={item.id} className="border-b border-lumi-line last:border-0"><td className="py-3"><div className="font-medium text-lumi-navy">{item.product_name}</div><div className="text-xs text-lumi-muted">SKU {item.sku}</div></td><td className="py-3 text-lumi-muted">{item.category}</td><td className="py-3 font-semibold">{item.current_stock}</td><td className="py-3 text-lumi-muted">{item.reorder_threshold}</td><td className="py-3 text-lumi-muted">{item.average_daily_demand}/day</td><td className="py-3"><span className={`rounded-full px-2 py-1 text-xs font-medium ${status === "Healthy" ? "bg-lumi-sky text-lumi-good" : status === "Out of stock" ? "bg-lumi-crit/10 text-lumi-crit" : "bg-lumi-orange text-lumi-ink"}`}>{status}</span></td><td className="py-3 text-xs text-lumi-muted">{status === "Healthy" ? "Monitor" : `Review ${Math.max(item.reorder_threshold * 2 - item.current_stock, 0)} units`}</td></tr>; })}</tbody></table></div></Panel><Panel><div className="flex items-center justify-between"><div><h3 className="text-sm font-semibold text-lumi-navy">Demand Forecasting</h3><p className="mt-1 text-xs text-lumi-muted">Historical demand compared with the demo rule forecast.</p></div><span className="rounded-full bg-lumi-sky px-3 py-1.5 text-xs font-medium text-lumi-teal">Transparent rule-based demo</span></div><div className="mt-6 flex h-40 items-end gap-2">{forecasts.map((item) => <div key={item.id} className="flex flex-1 items-end gap-1" title={`${item.forecast_date}: ${item.forecast_quantity} forecast`}><div className="w-1/2 rounded-t bg-lumi-sky ring-1 ring-black/5" style={{ height: `${Math.min(Number(item.historical_quantity) * 2.2, 100)}%` }} /><div className="w-1/2 rounded-t bg-lumi-teal" style={{ height: `${Math.min(Number(item.forecast_quantity) * 2.2, 100)}%` }} /></div>)}</div></Panel></>; }

function DevicesPage({ devices, staff, selectedDevice, setSelectedDevice, runDeviceAction }: { devices: Device[]; staff: Staff[]; selectedDevice: Device | null; setSelectedDevice: (device: Device | null) => void; runDeviceAction: (device: Device, action: string) => Promise<void> }) { const deviceActions: Array<[string, string]> = [["online", "Simulate online"], ["offline", "Simulate offline"], ["charging", "Start charging"], ["recording", "Record state"]]; return <><PageTitle eyebrow="Connected hardware" title="Devices & Staff" description="All device readings shown here are simulated for the hackathon prototype." action={<span className="rounded-full bg-lumi-orange px-3 py-1.5 text-xs font-medium">Demo Mode · no physical connection</span>} /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{devices.map((device) => { const person = staff.find((member) => member.id === device.assigned_staff_id); return <button key={device.id} onClick={() => setSelectedDevice(device)} className={`rounded-[14px] bg-primary-foreground/70 p-4 text-left shadow-sm ring-1 ring-black/5 hover:ring-lumi-teal/40 ${selectedDevice?.id === device.id ? "ring-2 ring-lumi-teal" : ""}`}><div className="flex items-center justify-between"><span className="text-sm font-semibold text-lumi-navy">{device.device_code}</span><span className={`size-2 rounded-full ${device.status === "Online" ? "bg-lumi-good" : "bg-lumi-crit"}`} /></div><p className="mt-2 text-xs text-lumi-muted">{person?.name ?? "Unassigned"}</p><div className="mt-4 space-y-2 text-xs"><HealthRow label="Status" value={device.status} tone={device.status === "Online" ? "good" : "crit"} /><HealthRow label="Battery" value={`${device.battery_level}%`} /><HealthRow label="State" value={device.device_state} /></div></button>; })}</div><div className="grid gap-6 lg:grid-cols-[1fr_360px]"><Panel><div className="flex items-center justify-between"><div><h3 className="text-sm font-semibold text-lumi-navy">Staff assignments</h3><p className="mt-1 text-xs text-lumi-muted">Minimum necessary staff data for demo operations.</p></div><Users className="size-5 text-lumi-teal" /></div><div className="mt-4 divide-y divide-lumi-line">{staff.map((member) => <div key={member.id} className="flex items-center justify-between py-3"><div><div className="text-sm font-medium text-lumi-navy">{member.name}</div><div className="text-xs text-lumi-muted">{member.role} · {member.email}</div></div><span className={`rounded-full px-2 py-1 text-xs ${member.status === "Active" ? "bg-lumi-sky text-lumi-good" : "bg-lumi-line text-lumi-muted"}`}>{member.status}</span></div>)}</div></Panel><Panel>{selectedDevice ? <div><div className="flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-wide text-lumi-teal">Device controls</p><h3 className="mt-1 text-lg font-semibold text-lumi-navy">{selectedDevice.device_code}</h3></div><button aria-label="Close device detail" onClick={() => setSelectedDevice(null)}><X className="size-4 text-lumi-muted" /></button></div><p className="mt-3 text-xs text-lumi-muted">Assigned to {staff.find((member) => member.id === selectedDevice.assigned_staff_id)?.name ?? "no associate"}. Simulation controls update the backend record.</p><div className="mt-5 grid grid-cols-2 gap-2">{deviceActions.map(([action, label]) => <button key={action} onClick={() => void runDeviceAction(selectedDevice, action)} className="rounded-[10px] border border-lumi-line bg-primary-foreground px-3 py-2 text-xs font-medium text-lumi-navy hover:bg-lumi-sky">{label}</button>)}</div><div className="mt-5 rounded-lg bg-lumi-sky p-3 text-xs text-lumi-muted"><div className="flex justify-between"><span>Wi-Fi</span><span className="font-medium text-lumi-navy">{selectedDevice.connectivity_status}</span></div><div className="mt-2 flex justify-between"><span>Firmware</span><span className="font-medium text-lumi-navy">{selectedDevice.firmware_version}</span></div><div className="mt-2 flex justify-between"><span>Last sync</span><span className="font-medium text-lumi-navy">{formatTime(selectedDevice.last_sync_at)}</span></div></div></div> : <div className="py-12 text-center"><Wifi className="mx-auto size-7 text-lumi-teal" /><p className="mt-3 text-sm font-medium text-lumi-navy">Select a Lumi Pin</p><p className="mt-1 text-xs text-lumi-muted">Open a card to control its simulated state.</p></div>}</Panel></div></>; }

function ReportsPage({ events, inventory, devices, exportCsv }: { events: EventRow[]; inventory: InventoryItem[]; devices: Device[]; exportCsv: (name: string, rows: Record<string, unknown>[]) => void }) { const summary = [{ label: "Total events", value: events.length, icon: Activity }, { label: "Acknowledged", value: events.filter((event) => event.status === "Acknowledged").length, icon: ShieldCheck }, { label: "Resolved", value: events.filter((event) => event.status === "Resolved").length, icon: Zap }, { label: "Low stock alerts", value: inventory.filter((item) => item.current_stock <= item.reorder_threshold).length, icon: Box }]; const reportExports: Array<{ label: string; filename: string; rows: Record<string, unknown>[] }> = [{ label: "Event history", filename: "lumi-event-history.csv", rows: events.map((event) => ({ event_type: event.event_type, priority: event.priority, status: event.status, description: event.description, occurred_at: event.occurred_at })) }, { label: "Inventory", filename: "lumi-inventory.csv", rows: inventory.map((item) => ({ product: item.product_name, sku: item.sku, category: item.category, current_stock: item.current_stock, reorder_threshold: item.reorder_threshold })) }, { label: "Device status", filename: "lumi-device-status.csv", rows: devices.map((device) => ({ device_code: device.device_code, status: device.status, battery_level: device.battery_level, connectivity: device.connectivity_status, last_sync: device.last_sync_at })) }]; return <><PageTitle eyebrow="Decision support" title="Insights & Reports" description="Export the same demo records powering the dashboard." /><div className="grid grid-cols-2 gap-4 xl:grid-cols-4">{summary.map((item) => { const Icon = item.icon; return <div key={item.label} className="rounded-[14px] bg-primary-foreground/70 p-4 shadow-sm ring-1 ring-black/5"><Icon className="size-4 text-lumi-teal" /><p className="mt-3 text-sm text-lumi-muted">{item.label}</p><p className="mt-1 text-2xl font-semibold text-lumi-navy">{item.value}</p></div>; })}</div><div className="grid gap-6 lg:grid-cols-2"><Panel><h3 className="text-sm font-semibold text-lumi-navy">Store trends</h3><div className="mt-6 flex h-48 items-end gap-3">{[34, 42, 55, 44, 66, 58, 82, 74, 88, 61, 79, 92].map((height, index) => <div key={index} className={`flex-1 rounded-t-md ${index % 3 === 1 ? "bg-lumi-amber/80" : "bg-lumi-teal/80"}`} style={{ height: `${height}%` }} />)}</div><div className="mt-3 flex justify-between text-xs text-lumi-muted"><span>Mon</span><span>Wed</span><span>Fri</span><span>Sun</span></div></Panel><Panel><h3 className="text-sm font-semibold text-lumi-navy">Export reports</h3><p className="mt-1 text-xs text-lumi-muted">CSV files are generated from the connected demo database.</p><div className="mt-5 grid gap-3">{reportExports.map(({ label, filename, rows }) => <button key={filename} onClick={() => exportCsv(filename, rows)} className="flex items-center justify-between rounded-[10px] border border-lumi-line bg-primary-foreground px-3 py-3 text-left text-sm hover:bg-lumi-sky"><span className="font-medium text-lumi-navy">{label}</span><Download className="size-4 text-lumi-teal" /></button>)}</div></Panel></div></>; }

function SettingsPage({ store, resetDemo }: { store: Store | null; resetDemo: () => Promise<void> }) { const [demo, setDemo] = useState(true); const [retention, setRetention] = useState("30 days"); return <><PageTitle eyebrow="Control center" title="Settings & Privacy" description="Keep the demo boundary explicit and configure how store data is presented." /><div className="grid gap-6 lg:grid-cols-2"><Panel><div className="flex items-center gap-3"><SlidersHorizontal className="size-5 text-lumi-teal" /><div><h3 className="text-sm font-semibold text-lumi-navy">Store settings</h3><p className="text-xs text-lumi-muted">{store?.name} · {store?.store_code}</p></div></div><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="grid gap-1 text-xs font-medium text-lumi-muted">Store name<input defaultValue={store?.name} className="h-10 rounded-[10px] border border-lumi-line bg-primary-foreground px-3 text-sm text-lumi-ink" /></label><label className="grid gap-1 text-xs font-medium text-lumi-muted">Operating hours<input defaultValue={store?.operating_hours} className="h-10 rounded-[10px] border border-lumi-line bg-primary-foreground px-3 text-sm text-lumi-ink" /></label><label className="grid gap-1 text-xs font-medium text-lumi-muted sm:col-span-2">Location<input defaultValue={store?.location} className="h-10 rounded-[10px] border border-lumi-line bg-primary-foreground px-3 text-sm text-lumi-ink" /></label></div></Panel><Panel><div className="flex items-center gap-3"><ShieldCheck className="size-5 text-lumi-teal" /><div><h3 className="text-sm font-semibold text-lumi-navy">Privacy & data controls</h3><p className="text-xs text-lumi-muted">Raw audio is not collected in this browser demo.</p></div></div><div className="mt-5 space-y-4"><label className="flex items-center justify-between gap-4 rounded-lg bg-lumi-sky px-3 py-3 text-sm"><span><span className="block font-medium text-lumi-navy">Demo Mode</span><span className="text-xs text-lumi-muted">Simulated device & sample data</span></span><input type="checkbox" checked={demo} onChange={(event) => setDemo(event.target.checked)} className="size-4 accent-lumi-teal" /></label><label className="flex items-center justify-between gap-4 text-sm"><span className="text-lumi-muted">Event data visibility</span><select className="rounded-[10px] border border-lumi-line bg-primary-foreground px-3 py-2" defaultValue="manager"><option value="manager">Managers only</option><option value="store">Store team</option></select></label><label className="flex items-center justify-between gap-4 text-sm"><span className="text-lumi-muted">Retention window</span><select value={retention} onChange={(event) => setRetention(event.target.value)} className="rounded-[10px] border border-lumi-line bg-primary-foreground px-3 py-2"><option>7 days</option><option>30 days</option><option>90 days</option></select></label><button onClick={() => void resetDemo()} className="flex items-center gap-2 rounded-[10px] border border-lumi-line bg-primary-foreground px-3 py-2 text-sm font-medium text-lumi-navy hover:bg-lumi-sky"><RefreshCcw className="size-4" /> Reset demo event states</button></div></Panel></div></>; }

function formatTime(value: string) { return new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); }