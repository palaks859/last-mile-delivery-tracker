import { useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Screen =
  | "overview"
  | "order-create"
  | "rate-cards"
  | "zone-manager"
  | "dispatch"
  | "tracking"
  | "reschedule"
  | "agent-mobile";

// ─── Color helpers ────────────────────────────────────────────────────────────

const statusColor: Record<string, string> = {
  Delivered: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  "In Transit": "bg-sky-500/15 text-sky-600 dark:text-sky-400",
  Dispatched: "bg-violet-500/15 text-violet-600 dark:text-violet-400",
  Failed: "bg-red-500/15 text-red-500",
  Pending: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  Rescheduled: "bg-orange-500/15 text-orange-600 dark:text-orange-400",
  Active: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  Idle: "bg-slate-400/15 text-slate-500",
  Offline: "bg-red-500/15 text-red-500",
};

function Badge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-medium ${statusColor[status] ?? "bg-muted text-muted-foreground"}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {status}
    </span>
  );
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const orders = [
  { id: "LM-8821", customer: "Priya Mehta", address: "14B Koramangala 4th Block, Bangalore", zone: "South", agent: "Rajan K.", status: "In Transit", eta: "14:32", value: "₹1,240" },
  { id: "LM-8820", customer: "Arjun Sharma", address: "22 MG Road, Indiranagar, Bangalore", zone: "East", agent: "Sneha D.", status: "Delivered", eta: "Delivered", value: "₹3,890" },
  { id: "LM-8819", customer: "Liu Wei", address: "7 Whitefield Main Rd, Bangalore", zone: "East", agent: "Karan M.", status: "Failed", eta: "—", value: "₹580" },
  { id: "LM-8818", customer: "Anita Rao", address: "101 Cunningham Rd, Bangalore", zone: "Central", agent: "Pradeep S.", status: "Dispatched", eta: "15:10", value: "₹2,100" },
  { id: "LM-8817", customer: "Marcus Johnson", address: "83 Residency Rd, Bangalore", zone: "Central", agent: "Divya P.", status: "Pending", eta: "16:00", value: "₹760" },
  { id: "LM-8816", customer: "Fatima Al-Hassan", address: "5 Electronic City Phase 2", zone: "South", agent: "Unassigned", status: "Pending", eta: "—", value: "₹4,400" },
];

const agents = [
  { id: "AG-01", name: "Rajan K.", phone: "+91 98200 11234", zone: "South", deliveries: 8, capacity: 12, status: "Active", lat: 12.934, lng: 77.614 },
  { id: "AG-02", name: "Sneha D.", phone: "+91 98200 22345", zone: "East", deliveries: 11, capacity: 12, status: "Active", lat: 12.971, lng: 77.641 },
  { id: "AG-03", name: "Karan M.", phone: "+91 98200 33456", zone: "East", deliveries: 6, capacity: 12, status: "Idle", lat: 12.967, lng: 77.750 },
  { id: "AG-04", name: "Pradeep S.", phone: "+91 98200 44567", zone: "Central", deliveries: 9, capacity: 12, status: "Active", lat: 12.982, lng: 77.607 },
  { id: "AG-05", name: "Divya P.", phone: "+91 98200 55678", zone: "Central", deliveries: 3, capacity: 12, status: "Active", lat: 12.990, lng: 77.596 },
  { id: "AG-06", name: "Vikram T.", phone: "+91 98200 66789", zone: "North", deliveries: 0, capacity: 12, status: "Offline", lat: 13.040, lng: 77.597 },
];

const ratecards = [
  { id: "RC-001", name: "Standard Express", zone: "All Zones", weight: "0–1 kg", base: "₹45", perKg: "₹12", surcharge: "₹0", active: true },
  { id: "RC-002", name: "Heavy Cargo", zone: "All Zones", weight: "1–10 kg", base: "₹90", perKg: "₹18", surcharge: "₹15", active: true },
  { id: "RC-003", name: "Oversized", zone: "South, East", weight: "10–25 kg", base: "₹180", perKg: "₹22", surcharge: "₹40", active: true },
  { id: "RC-004", name: "Same Day Premium", zone: "Central", weight: "0–5 kg", base: "₹120", perKg: "₹25", surcharge: "₹60", active: true },
  { id: "RC-005", name: "Economy 3-Day", zone: "All Zones", weight: "0–2 kg", base: "₹28", perKg: "₹8", surcharge: "₹0", active: false },
];

const zones = [
  { id: "Z-01", name: "Central", color: "#00C49A", agents: 2, orders: 24, coverage: "MG Road, Residency, Brigade Rd", status: "Active" },
  { id: "Z-02", name: "South", color: "#7C3AED", agents: 2, orders: 18, coverage: "Koramangala, Jayanagar, BTM Layout", status: "Active" },
  { id: "Z-03", name: "East", color: "#0EA5E9", agents: 2, orders: 31, coverage: "Whitefield, Indiranagar, Marathahalli", status: "Active" },
  { id: "Z-04", name: "North", color: "#F59E0B", agents: 1, orders: 9, coverage: "Hebbal, Yelahanka, Banaswadi", status: "Active" },
  { id: "Z-05", name: "West", color: "#EF4444", agents: 0, orders: 0, coverage: "Rajajinagar, Vijayanagar", status: "Inactive" },
];

const timeline = [
  { time: "08:02", label: "Order Created", detail: "Order LM-8821 placed by Priya Mehta via web portal", icon: "📦", done: true },
  { time: "08:15", label: "Payment Confirmed", detail: "₹1,240 via UPI — Ref #UPI99234", icon: "✅", done: true },
  { time: "09:30", label: "Pickup Scheduled", detail: "Assigned to Rajan K. (AG-01) for pickup at Koramangala hub", icon: "🗓️", done: true },
  { time: "10:45", label: "Picked Up", detail: "Package scanned at Koramangala hub. Weight confirmed: 0.8 kg", icon: "📍", done: true },
  { time: "11:10", label: "In Transit", detail: "Rajan K. departed hub. ETA 14:32", icon: "🚚", done: true },
  { time: "14:32", label: "Out for Delivery", detail: "3rd stop on route. Customer notified via SMS", icon: "🛵", done: false, active: true },
  { time: "~15:00", label: "Delivery Attempt", detail: "Awaiting delivery confirmation", icon: "🏠", done: false },
  { time: "~15:10", label: "Delivered / Failed", detail: "Proof of delivery or reschedule action required", icon: "📸", done: false },
];

const failedOrders = [
  { id: "LM-8819", customer: "Liu Wei", address: "7 Whitefield Main Rd", attempts: 2, reason: "Customer not home", lastAttempt: "Today 11:45", value: "₹580" },
  { id: "LM-8810", customer: "Rohan Verma", address: "45 JP Nagar 5th Phase", attempts: 1, reason: "Wrong address", lastAttempt: "Yesterday 15:20", value: "₹2,200" },
  { id: "LM-8804", customer: "Amira Ndiaye", address: "12 Sarjapur Road", attempts: 3, reason: "Gate locked / no access", lastAttempt: "22 Aug 09:00", value: "₹340" },
];

// ─── Map component (SVG-based placeholder) ────────────────────────────────────

function CityMap({ agents: showAgents = false }: { agents?: boolean }) {
  return (
    <div className="relative w-full h-full bg-[#0d1b2e] dark:bg-[#060d18] rounded overflow-hidden">
      {/* Grid overlay */}
      <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e3a5f" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>
      {/* Roads */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 600 400" xmlns="http://www.w3.org/2000/svg">
        {/* Major roads */}
        <line x1="0" y1="200" x2="600" y2="200" stroke="#1e3a5f" strokeWidth="3" />
        <line x1="300" y1="0" x2="300" y2="400" stroke="#1e3a5f" strokeWidth="3" />
        <line x1="0" y1="100" x2="600" y2="300" stroke="#162f4a" strokeWidth="2" />
        <line x1="0" y1="320" x2="400" y2="60" stroke="#162f4a" strokeWidth="2" />
        {/* Minor roads */}
        <line x1="150" y1="0" x2="150" y2="400" stroke="#112540" strokeWidth="1" />
        <line x1="450" y1="0" x2="450" y2="400" stroke="#112540" strokeWidth="1" />
        <line x1="0" y1="130" x2="600" y2="130" stroke="#112540" strokeWidth="1" />
        <line x1="0" y1="270" x2="600" y2="270" stroke="#112540" strokeWidth="1" />
        {/* Zone overlays */}
        <rect x="120" y="100" width="180" height="120" fill="#00C49A" fillOpacity="0.08" stroke="#00C49A" strokeOpacity="0.3" strokeWidth="1" />
        <rect x="0" y="200" width="200" height="180" fill="#7C3AED" fillOpacity="0.08" stroke="#7C3AED" strokeOpacity="0.3" strokeWidth="1" />
        <rect x="340" y="80" width="260" height="180" fill="#0EA5E9" fillOpacity="0.08" stroke="#0EA5E9" strokeOpacity="0.3" strokeWidth="1" />
        <rect x="100" y="0" width="300" height="100" fill="#F59E0B" fillOpacity="0.08" stroke="#F59E0B" strokeOpacity="0.3" strokeWidth="1" />
        {/* Zone labels */}
        <text x="200" y="160" fill="#00C49A" fontSize="11" fontFamily="JetBrains Mono, monospace" opacity="0.7">CENTRAL</text>
        <text x="20" y="300" fill="#7C3AED" fontSize="11" fontFamily="JetBrains Mono, monospace" opacity="0.7">SOUTH</text>
        <text x="370" y="150" fill="#0EA5E9" fontSize="11" fontFamily="JetBrains Mono, monospace" opacity="0.7">EAST</text>
        <text x="200" y="60" fill="#F59E0B" fontSize="11" fontFamily="JetBrains Mono, monospace" opacity="0.7">NORTH</text>
        {/* Delivery dots */}
        <circle cx="210" cy="145" r="4" fill="#00C49A" opacity="0.9" />
        <circle cx="185" cy="170" r="4" fill="#00C49A" opacity="0.9" />
        <circle cx="95" cy="285" r="4" fill="#7C3AED" opacity="0.9" />
        <circle cx="140" cy="310" r="4" fill="#EF4444" opacity="0.9" />
        <circle cx="430" cy="130" r="4" fill="#0EA5E9" opacity="0.9" />
        <circle cx="500" cy="160" r="4" fill="#0EA5E9" opacity="0.9" />
        <circle cx="390" cy="110" r="4" fill="#0EA5E9" opacity="0.9" />
        {showAgents && (
          <>
            {/* Agent pins */}
            <g>
              <circle cx="200" cy="155" r="8" fill="#00D4AA" opacity="0.2" />
              <circle cx="200" cy="155" r="5" fill="#00D4AA" />
              <text x="208" y="152" fill="#00D4AA" fontSize="9" fontFamily="JetBrains Mono, monospace">AG-04</text>
            </g>
            <g>
              <circle cx="175" cy="175" r="8" fill="#00D4AA" opacity="0.2" />
              <circle cx="175" cy="175" r="5" fill="#00D4AA" />
              <text x="183" y="172" fill="#00D4AA" fontSize="9" fontFamily="JetBrains Mono, monospace">AG-05</text>
            </g>
            <g>
              <circle cx="210" cy="148" r="8" fill="#7C3AED" opacity="0.2" />
              <circle cx="95" cy="290" r="5" fill="#00D4AA" />
              <text x="103" y="287" fill="#00D4AA" fontSize="9" fontFamily="JetBrains Mono, monospace">AG-01</text>
            </g>
            <g>
              <circle cx="430" cy="130" r="8" fill="#00D4AA" opacity="0.2" />
              <circle cx="430" cy="130" r="5" fill="#00D4AA" />
              <text x="438" y="127" fill="#00D4AA" fontSize="9" fontFamily="JetBrains Mono, monospace">AG-02</text>
            </g>
            <g>
              <circle cx="500" cy="165" r="8" fill="#F59E0B" opacity="0.2" />
              <circle cx="500" cy="165" r="5" fill="#6B7280" />
              <text x="508" y="162" fill="#6B7280" fontSize="9" fontFamily="JetBrains Mono, monospace">AG-03</text>
            </g>
          </>
        )}
        {/* Current route highlight */}
        <polyline points="95,290 150,260 200,200 185,170 210,145" stroke="#00D4AA" strokeWidth="2" fill="none" strokeDasharray="5,3" opacity="0.6" />
      </svg>
      {/* Scale bar */}
      <div className="absolute bottom-3 right-3 flex items-center gap-2 text-[10px] font-mono text-slate-500">
        <div className="w-12 h-0.5 bg-slate-600" />
        <span>2 km</span>
      </div>
      {/* Compass */}
      <div className="absolute top-3 right-3 text-slate-600 text-xs font-mono">N↑</div>
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

const navItems: { id: Screen; label: string; icon: string; group: string }[] = [
  { id: "overview", label: "Overview", icon: "⬡", group: "Operations" },
  { id: "dispatch", label: "Dispatch Map", icon: "◎", group: "Operations" },
  { id: "order-create", label: "New Order", icon: "+", group: "Orders" },
  { id: "tracking", label: "Order Tracking", icon: "◈", group: "Orders" },
  { id: "reschedule", label: "Failed / Reschedule", icon: "⚠", group: "Orders" },
  { id: "rate-cards", label: "Rate Cards", icon: "≡", group: "Config" },
  { id: "zone-manager", label: "Zone Manager", icon: "◻", group: "Config" },
  { id: "agent-mobile", label: "Agent Mobile View", icon: "◑", group: "Tools" },
];

function Sidebar({
  active,
  onNavigate,
  dark,
  onToggleDark,
}: {
  active: Screen;
  onNavigate: (s: Screen) => void;
  dark: boolean;
  onToggleDark: () => void;
}) {
  const groups = [...new Set(navItems.map((n) => n.group))];
  return (
    <aside className="w-56 shrink-0 flex flex-col border-r border-[var(--border)] bg-[var(--card)] h-full">
      {/* Logo */}
      <div className="px-5 py-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded bg-[var(--primary)] flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white">
              <path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm13.5-9l1.96 2.5H17V9.5h2.5zm-1.5 9c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" />
            </svg>
          </div>
          <div>
            <div className="text-[13px] font-semibold text-[var(--foreground)] tracking-tight">LastMile Pro</div>
            <div className="text-[10px] font-mono text-[var(--muted-foreground)]">Control Tower</div>
          </div>
        </div>
      </div>
      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {groups.map((group) => (
          <div key={group} className="mb-3">
            <div className="px-3 py-1 text-[10px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-widest">
              {group}
            </div>
            {navItems
              .filter((n) => n.group === group)
              .map((item) => (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-[13px] transition-all mb-0.5 ${
                    active === item.id
                      ? "bg-[var(--primary)] text-white font-medium"
                      : "text-[var(--secondary-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
                  }`}
                >
                  <span className="w-4 text-center font-mono text-[12px]">{item.icon}</span>
                  {item.label}
                </button>
              ))}
          </div>
        ))}
      </nav>
      {/* Footer */}
      <div className="p-3 border-t border-[var(--border)] flex items-center justify-between">
        <div className="flex items-center gap-2 text-[12px] text-[var(--muted-foreground)]">
          <div className="w-6 h-6 rounded-full bg-[var(--primary)] flex items-center justify-center text-white text-[10px] font-semibold">A</div>
          <span>Admin</span>
        </div>
        <button
          onClick={onToggleDark}
          className="w-7 h-7 rounded flex items-center justify-center hover:bg-[var(--muted)] text-[var(--muted-foreground)] transition-colors"
          title="Toggle dark mode"
        >
          {dark ? "☀" : "◐"}
        </button>
      </div>
    </aside>
  );
}

// ─── Screen: Overview ────────────────────────────────────────────────────────

function OverviewScreen({ onNavigate }: { onNavigate: (s: Screen) => void }) {
  const kpis = [
    { label: "Total Orders Today", value: "124", delta: "+8 vs yesterday", color: "text-[var(--primary)]" },
    { label: "On-Time Delivery", value: "91.2%", delta: "+1.4% vs yesterday", color: "text-emerald-500" },
    { label: "Failed Deliveries", value: "7", delta: "-2 vs yesterday", color: "text-red-500" },
    { label: "Active Agents", value: "18/23", delta: "5 offline", color: "text-sky-500" },
    { label: "Avg. Delivery Time", value: "38 min", delta: "-3 min vs yesterday", color: "text-violet-500" },
    { label: "Revenue Today", value: "₹1.84L", delta: "+12% vs yesterday", color: "text-amber-500" },
  ];

  return (
    <div className="flex flex-col h-full overflow-auto p-5 gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[var(--foreground)]">Operations Overview</h1>
          <p className="text-[13px] text-[var(--muted-foreground)] font-mono mt-0.5">Saturday, 23 Aug 2026 · Bangalore Region</p>
        </div>
        <div className="flex gap-2">
          <button className="px-3 py-1.5 text-[12px] font-medium border border-[var(--border)] rounded hover:bg-[var(--muted)] transition-colors text-[var(--foreground)]">
            Export CSV
          </button>
          <button
            onClick={() => onNavigate("order-create")}
            className="px-3 py-1.5 text-[12px] font-medium bg-[var(--primary)] text-white rounded hover:opacity-90 transition-opacity"
          >
            + New Order
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-3 lg:grid-cols-6">
        {kpis.map((k) => (
          <div key={k.label} className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-4">
            <div className="text-[11px] text-[var(--muted-foreground)] font-mono mb-1">{k.label}</div>
            <div className={`text-2xl font-bold ${k.color} leading-none mb-1`}>{k.value}</div>
            <div className="text-[11px] text-[var(--muted-foreground)]">{k.delta}</div>
          </div>
        ))}
      </div>

      {/* Map + alerts row */}
      <div className="grid grid-cols-3 gap-4 h-64">
        <div className="col-span-2 rounded-lg overflow-hidden border border-[var(--border)]">
          <CityMap agents />
        </div>
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-4 flex flex-col gap-3">
          <div className="text-[11px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-wide">Active Alerts</div>
          {[
            { msg: "3 orders unassigned in South zone", level: "warn" },
            { msg: "AG-03 — idle 45 min in East zone", level: "warn" },
            { msg: "LM-8804 — 3rd failed attempt", level: "error" },
            { msg: "Rate card RC-005 expires today", level: "info" },
          ].map((a, i) => (
            <div
              key={i}
              className={`flex items-start gap-2 p-2.5 rounded text-[12px] ${
                a.level === "error"
                  ? "bg-red-500/10 text-red-500"
                  : a.level === "warn"
                  ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  : "bg-sky-500/10 text-sky-600 dark:text-sky-400"
              }`}
            >
              <span className="mt-0.5">{a.level === "error" ? "⚠" : a.level === "warn" ? "!" : "i"}</span>
              <span>{a.msg}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Orders table */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg overflow-hidden flex-1">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
          <span className="text-[13px] font-semibold text-[var(--foreground)]">Recent Orders</span>
          <div className="flex gap-2">
            <input
              className="px-3 py-1 text-[12px] rounded border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
              placeholder="Search orders…"
            />
            <select className="px-2 py-1 text-[12px] rounded border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] focus:outline-none">
              <option>All Zones</option>
              {zones.map((z) => <option key={z.id}>{z.name}</option>)}
            </select>
          </div>
        </div>
        <table className="w-full text-[12px]">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--muted)]">
              {["Order ID", "Customer", "Address", "Zone", "Agent", "ETA", "Value", "Status"].map((h) => (
                <th key={h} className="text-left px-4 py-2.5 font-mono font-medium text-[var(--muted-foreground)] whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.map((o, i) => (
              <tr key={o.id} className={`border-b border-[var(--border)] hover:bg-[var(--muted)] transition-colors ${i % 2 === 0 ? "" : "bg-[var(--muted)]/40"}`}>
                <td className="px-4 py-2.5 font-mono text-[var(--primary)] font-medium">{o.id}</td>
                <td className="px-4 py-2.5 text-[var(--foreground)]">{o.customer}</td>
                <td className="px-4 py-2.5 text-[var(--muted-foreground)] max-w-[180px] truncate">{o.address}</td>
                <td className="px-4 py-2.5 text-[var(--foreground)]">{o.zone}</td>
                <td className="px-4 py-2.5 text-[var(--foreground)]">{o.agent}</td>
                <td className="px-4 py-2.5 font-mono text-[var(--foreground)]">{o.eta}</td>
                <td className="px-4 py-2.5 font-mono text-[var(--foreground)]">{o.value}</td>
                <td className="px-4 py-2.5">
                  <Badge status={o.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Screen: Order Creation Wizard ───────────────────────────────────────────

function OrderCreateScreen({ onNavigate }: { onNavigate: (s: Screen) => void }) {
  const [step, setStep] = useState(1);
  const steps = ["Recipient", "Pickup", "Delivery", "Rate & Review", "Confirm"];
  const [form, setForm] = useState({
    customerName: "", phone: "", email: "",
    pickupAddress: "", pickupHub: "Koramangala Hub",
    deliveryAddress: "", zone: "Central", landmark: "",
    rateCard: "RC-001", notes: "",
  });

  const update = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="flex flex-col h-full overflow-auto p-5">
      <div className="mb-6">
        <button onClick={() => onNavigate("overview")} className="text-[12px] text-[var(--muted-foreground)] hover:text-[var(--foreground)] mb-2 flex items-center gap-1">
          ← Back to Overview
        </button>
        <h1 className="text-xl font-semibold text-[var(--foreground)]">New Order</h1>
        <p className="text-[13px] text-[var(--muted-foreground)] mt-0.5">Create a last-mile delivery order</p>
      </div>

      {/* Step indicators */}
      <div className="flex items-center gap-0 mb-8">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center">
            <button
              onClick={() => i + 1 < step && setStep(i + 1)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded text-[12px] font-medium transition-all ${
                i + 1 === step
                  ? "bg-[var(--primary)] text-white"
                  : i + 1 < step
                  ? "text-[var(--primary)] cursor-pointer"
                  : "text-[var(--muted-foreground)] cursor-default"
              }`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-mono ${
                i + 1 === step ? "bg-white/20" : i + 1 < step ? "bg-[var(--primary)]/20" : "bg-[var(--muted)]"
              }`}>
                {i + 1 < step ? "✓" : i + 1}
              </span>
              {s}
            </button>
            {i < steps.length - 1 && <div className={`h-px w-6 ${i + 1 < step ? "bg-[var(--primary)]" : "bg-[var(--border)]"}`} />}
          </div>
        ))}
      </div>

      <div className="max-w-xl">
        {/* Step 1 */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-[14px] font-semibold text-[var(--foreground)]">Recipient Information</h2>
            {[
              { label: "Customer Name", key: "customerName", placeholder: "e.g. Priya Mehta" },
              { label: "Phone Number", key: "phone", placeholder: "+91 98XXX XXXXX" },
              { label: "Email", key: "email", placeholder: "customer@email.com" },
            ].map(({ label, key, placeholder }) => (
              <div key={key}>
                <label className="block text-[12px] font-medium text-[var(--foreground)] mb-1">{label}</label>
                <input
                  className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[13px] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
                  placeholder={placeholder}
                  value={(form as Record<string, string>)[key]}
                  onChange={(e) => update(key, e.target.value)}
                />
              </div>
            ))}
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-[14px] font-semibold text-[var(--foreground)]">Pickup Details</h2>
            <div>
              <label className="block text-[12px] font-medium text-[var(--foreground)] mb-1">Pickup Address</label>
              <textarea
                className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[13px] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--ring)] resize-none"
                rows={3}
                placeholder="Full pickup address"
                value={form.pickupAddress}
                onChange={(e) => update("pickupAddress", e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[var(--foreground)] mb-1">Dispatch Hub</label>
              <select
                className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[13px] focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
                value={form.pickupHub}
                onChange={(e) => update("pickupHub", e.target.value)}
              >
                {["Koramangala Hub", "Whitefield Hub", "Hebbal Hub", "Central Hub"].map((h) => (
                  <option key={h}>{h}</option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-[14px] font-semibold text-[var(--foreground)]">Delivery Details</h2>
            <div>
              <label className="block text-[12px] font-medium text-[var(--foreground)] mb-1">Delivery Address</label>
              <textarea
                className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[13px] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--ring)] resize-none"
                rows={3}
                placeholder="Full delivery address"
                value={form.deliveryAddress}
                onChange={(e) => update("deliveryAddress", e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[var(--foreground)] mb-1">Delivery Zone</label>
              <select
                className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[13px] focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
                value={form.zone}
                onChange={(e) => update("zone", e.target.value)}
              >
                {zones.filter((z) => z.status === "Active").map((z) => <option key={z.id}>{z.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[var(--foreground)] mb-1">Landmark (optional)</label>
              <input
                className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[13px] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
                placeholder="Near HDFC Bank, 2nd floor, etc."
                value={form.landmark}
                onChange={(e) => update("landmark", e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Step 4 */}
        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-[14px] font-semibold text-[var(--foreground)]">Rate & Review</h2>
            <div className="space-y-2">
              {ratecards.filter((r) => r.active).map((r) => (
                <label key={r.id} className={`flex items-start gap-3 p-3 rounded border cursor-pointer transition-all ${
                  form.rateCard === r.id ? "border-[var(--primary)] bg-[var(--primary)]/5" : "border-[var(--border)] hover:border-[var(--primary)]/50"
                }`}>
                  <input type="radio" name="rate" value={r.id} checked={form.rateCard === r.id} onChange={() => update("rateCard", r.id)} className="mt-0.5 accent-[var(--primary)]" />
                  <div>
                    <div className="text-[13px] font-medium text-[var(--foreground)]">{r.name}</div>
                    <div className="text-[11px] text-[var(--muted-foreground)] font-mono mt-0.5">Base {r.base} · +{r.perKg}/kg · Surcharge {r.surcharge} · {r.weight}</div>
                  </div>
                </label>
              ))}
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[var(--foreground)] mb-1">Delivery Notes</label>
              <textarea
                className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[13px] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--ring)] resize-none"
                rows={2}
                placeholder="Leave at door, call before delivery, fragile…"
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Step 5 */}
        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-[14px] font-semibold text-[var(--foreground)]">Confirm Order</h2>
            <div className="bg-[var(--muted)] rounded-lg p-4 space-y-3 text-[13px]">
              <div className="flex justify-between">
                <span className="text-[var(--muted-foreground)]">Customer</span>
                <span className="font-medium text-[var(--foreground)]">{form.customerName || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted-foreground)]">Phone</span>
                <span className="font-mono text-[var(--foreground)]">{form.phone || "—"}</span>
              </div>
              <div className="h-px bg-[var(--border)]" />
              <div className="flex justify-between">
                <span className="text-[var(--muted-foreground)]">Pickup Hub</span>
                <span className="text-[var(--foreground)]">{form.pickupHub}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted-foreground)]">Delivery Zone</span>
                <span className="text-[var(--foreground)]">{form.zone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted-foreground)]">Rate Card</span>
                <span className="text-[var(--foreground)]">{ratecards.find((r) => r.id === form.rateCard)?.name}</span>
              </div>
              <div className="h-px bg-[var(--border)]" />
              <div className="flex justify-between font-semibold">
                <span className="text-[var(--foreground)]">Estimated Charge</span>
                <span className="text-[var(--primary)]">₹85</span>
              </div>
            </div>
            <button
              onClick={() => onNavigate("tracking")}
              className="w-full py-2.5 bg-[var(--primary)] text-white text-[13px] font-semibold rounded hover:opacity-90 transition-opacity"
            >
              Place Order
            </button>
          </div>
        )}

        {/* Nav buttons */}
        {step < 5 && (
          <div className="flex gap-3 mt-6">
            {step > 1 && (
              <button onClick={() => setStep(step - 1)} className="px-4 py-2 text-[12px] font-medium border border-[var(--border)] rounded hover:bg-[var(--muted)] transition-colors text-[var(--foreground)]">
                Back
              </button>
            )}
            <button onClick={() => setStep(step + 1)} className="px-4 py-2 text-[12px] font-medium bg-[var(--primary)] text-white rounded hover:opacity-90 transition-opacity">
              Continue →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Screen: Rate Card Manager ────────────────────────────────────────────────

function RateCardScreen() {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <div className="flex h-full overflow-hidden">
      {/* Table */}
      <div className="flex-1 flex flex-col overflow-auto p-5">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-xl font-semibold text-[var(--foreground)]">Rate Cards</h1>
            <p className="text-[13px] text-[var(--muted-foreground)] mt-0.5">Pricing rules by zone and weight class</p>
          </div>
          <button className="px-3 py-1.5 text-[12px] font-medium bg-[var(--primary)] text-white rounded hover:opacity-90 transition-opacity">
            + New Rate Card
          </button>
        </div>
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg overflow-hidden">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--muted)]">
                {["ID", "Name", "Zone", "Weight", "Base Rate", "Per kg", "Surcharge", "Status", ""].map((h) => (
                  <th key={h} className="text-left px-4 py-2.5 font-mono font-medium text-[var(--muted-foreground)] whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ratecards.map((r) => (
                <tr
                  key={r.id}
                  onClick={() => setSelected(selected === r.id ? null : r.id)}
                  className={`border-b border-[var(--border)] cursor-pointer transition-colors ${selected === r.id ? "bg-[var(--primary)]/5" : "hover:bg-[var(--muted)]"}`}
                >
                  <td className="px-4 py-3 font-mono text-[var(--primary)]">{r.id}</td>
                  <td className="px-4 py-3 font-medium text-[var(--foreground)]">{r.name}</td>
                  <td className="px-4 py-3 text-[var(--muted-foreground)]">{r.zone}</td>
                  <td className="px-4 py-3 font-mono text-[var(--foreground)]">{r.weight}</td>
                  <td className="px-4 py-3 font-mono text-[var(--foreground)]">{r.base}</td>
                  <td className="px-4 py-3 font-mono text-[var(--foreground)]">{r.perKg}</td>
                  <td className="px-4 py-3 font-mono text-[var(--foreground)]">{r.surcharge}</td>
                  <td className="px-4 py-3">
                    <span className={`text-[11px] font-mono px-2 py-0.5 rounded ${r.active ? "bg-emerald-500/15 text-emerald-600" : "bg-muted text-muted-foreground"}`}>
                      {r.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100">
                      <button className="text-[11px] text-sky-500 hover:underline">Edit</button>
                      <button className="text-[11px] text-red-500 hover:underline">Del</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Rate matrix */}
        <div className="mt-5 bg-[var(--card)] border border-[var(--border)] rounded-lg p-4">
          <div className="text-[11px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-3">Zone × Weight Matrix (Base Rate ₹)</div>
          <div className="overflow-auto">
            <table className="text-[12px] border-collapse">
              <thead>
                <tr>
                  <th className="px-3 py-2 text-[var(--muted-foreground)] font-mono text-left border border-[var(--border)]">Zone</th>
                  {["0–1 kg", "1–5 kg", "5–10 kg", "10–25 kg"].map((w) => (
                    <th key={w} className="px-3 py-2 text-[var(--muted-foreground)] font-mono text-right border border-[var(--border)]">{w}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {zones.slice(0, 4).map((z) => (
                  <tr key={z.id}>
                    <td className="px-3 py-2 font-medium text-[var(--foreground)] border border-[var(--border)]" style={{ color: z.color }}>{z.name}</td>
                    {[45, 72, 108, 180].map((v, i) => (
                      <td key={i} className="px-3 py-2 font-mono text-right text-[var(--foreground)] border border-[var(--border)]">₹{v + i * z.agents * 3}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Screen: Zone Manager ─────────────────────────────────────────────────────

function ZoneManagerScreen() {
  const [activeZone, setActiveZone] = useState<string | null>("Z-01");
  return (
    <div className="flex h-full overflow-hidden">
      {/* Zone list */}
      <div className="w-72 border-r border-[var(--border)] flex flex-col bg-[var(--card)]">
        <div className="px-4 py-3 border-b border-[var(--border)] flex items-center justify-between">
          <span className="text-[13px] font-semibold text-[var(--foreground)]">Delivery Zones</span>
          <button className="text-[11px] text-[var(--primary)] hover:underline">+ Add</button>
        </div>
        <div className="flex-1 overflow-auto p-2">
          {zones.map((z) => (
            <button
              key={z.id}
              onClick={() => setActiveZone(z.id)}
              className={`w-full text-left p-3 rounded-lg mb-1 transition-all ${activeZone === z.id ? "bg-[var(--primary)]/10 border border-[var(--primary)]/30" : "hover:bg-[var(--muted)]"}`}
            >
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: z.color }} />
                <span className="text-[13px] font-medium text-[var(--foreground)]">{z.name}</span>
                <span className={`ml-auto text-[10px] font-mono px-1.5 py-0.5 rounded ${z.status === "Active" ? "bg-emerald-500/15 text-emerald-600" : "bg-red-500/15 text-red-500"}`}>
                  {z.status}
                </span>
              </div>
              <div className="text-[11px] text-[var(--muted-foreground)] font-mono">{z.agents} agents · {z.orders} orders</div>
              <div className="text-[11px] text-[var(--muted-foreground)] mt-0.5 truncate">{z.coverage}</div>
            </button>
          ))}
        </div>
      </div>
      {/* Map + details */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1">
          <CityMap />
        </div>
        {activeZone && (() => {
          const z = zones.find((z) => z.id === activeZone)!;
          return (
            <div className="border-t border-[var(--border)] bg-[var(--card)] p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: z.color }} />
                <span className="text-[14px] font-semibold text-[var(--foreground)]">{z.name} Zone</span>
                <Badge status={z.status as string} />
              </div>
              <div className="grid grid-cols-4 gap-4 text-[12px]">
                {[
                  { label: "Active Agents", value: z.agents },
                  { label: "Orders Today", value: z.orders },
                  { label: "Coverage", value: z.coverage },
                  { label: "Zone ID", value: z.id },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <div className="text-[var(--muted-foreground)] font-mono">{label}</div>
                    <div className="font-medium text-[var(--foreground)] mt-0.5 truncate">{value}</div>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 mt-3">
                <button className="px-3 py-1.5 text-[12px] font-medium bg-[var(--primary)] text-white rounded hover:opacity-90">Edit Zone</button>
                <button className="px-3 py-1.5 text-[12px] font-medium border border-[var(--border)] rounded hover:bg-[var(--muted)] text-[var(--foreground)]">Assign Agent</button>
                <button className="px-3 py-1.5 text-[12px] font-medium text-red-500 border border-red-500/30 rounded hover:bg-red-500/5">Deactivate</button>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

// ─── Screen: Dispatch Map ─────────────────────────────────────────────────────

function DispatchScreen() {
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  return (
    <div className="flex h-full overflow-hidden">
      {/* Map */}
      <div className="flex-1 relative">
        <CityMap agents />
        {/* Overlay controls */}
        <div className="absolute top-4 left-4 flex gap-2">
          {["All Agents", "Active", "Idle", "Offline"].map((f) => (
            <button key={f} className="px-2.5 py-1 text-[11px] font-mono bg-[#0d1b2e]/90 text-slate-300 rounded border border-slate-700 hover:border-[var(--primary)] transition-colors">
              {f}
            </button>
          ))}
        </div>
        <div className="absolute bottom-8 left-4 bg-[#0d1b2e]/90 rounded p-3 text-[11px] font-mono">
          {zones.slice(0, 4).map((z) => (
            <div key={z.id} className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: z.color }} />
              <span style={{ color: z.color }}>{z.name}</span>
            </div>
          ))}
        </div>
      </div>
      {/* Agent panel */}
      <div className="w-72 border-l border-[var(--border)] bg-[var(--card)] flex flex-col">
        <div className="px-4 py-3 border-b border-[var(--border)]">
          <div className="text-[13px] font-semibold text-[var(--foreground)]">Field Agents</div>
          <div className="text-[11px] font-mono text-[var(--muted-foreground)] mt-0.5">23 total · 18 active</div>
        </div>
        <div className="flex-1 overflow-auto p-2">
          {agents.map((a) => (
            <button
              key={a.id}
              onClick={() => setSelectedAgent(selectedAgent === a.id ? null : a.id)}
              className={`w-full text-left p-3 rounded-lg mb-1 transition-all ${selectedAgent === a.id ? "bg-[var(--primary)]/10 border border-[var(--primary)]/30" : "hover:bg-[var(--muted)]"}`}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-7 h-7 rounded-full bg-[var(--muted)] flex items-center justify-center text-[11px] font-semibold text-[var(--muted-foreground)]">
                  {a.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <div>
                  <div className="text-[12px] font-medium text-[var(--foreground)]">{a.name}</div>
                  <div className="text-[10px] font-mono text-[var(--muted-foreground)]">{a.id} · {a.zone}</div>
                </div>
                <div className="ml-auto"><Badge status={a.status} /></div>
              </div>
              {/* Capacity bar */}
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1 bg-[var(--muted)] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${(a.deliveries / a.capacity) * 100}%`,
                      backgroundColor: a.deliveries / a.capacity > 0.8 ? "#EF4444" : "#00C49A",
                    }}
                  />
                </div>
                <span className="text-[10px] font-mono text-[var(--muted-foreground)]">{a.deliveries}/{a.capacity}</span>
              </div>
            </button>
          ))}
        </div>
        {selectedAgent && (() => {
          const a = agents.find((a) => a.id === selectedAgent)!;
          return (
            <div className="border-t border-[var(--border)] p-4">
              <div className="text-[12px] font-semibold text-[var(--foreground)] mb-2">{a.name}</div>
              <div className="text-[11px] font-mono text-[var(--muted-foreground)] mb-3">{a.phone}</div>
              <div className="flex gap-2">
                <button className="flex-1 py-1.5 text-[11px] font-medium bg-[var(--primary)] text-white rounded hover:opacity-90">Assign Order</button>
                <button className="flex-1 py-1.5 text-[11px] font-medium border border-[var(--border)] rounded hover:bg-[var(--muted)] text-[var(--foreground)]">View Route</button>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

// ─── Screen: Order Tracking Timeline ─────────────────────────────────────────

function TrackingScreen({ onNavigate }: { onNavigate: (s: Screen) => void }) {
  const order = orders[0];
  return (
    <div className="flex h-full overflow-hidden">
      {/* Timeline */}
      <div className="flex-1 overflow-auto p-5">
        <div className="flex items-center gap-3 mb-6">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-semibold text-[var(--foreground)]">Order Tracking</h1>
              <span className="font-mono text-[var(--primary)] text-[14px]">{order.id}</span>
              <Badge status={order.status} />
            </div>
            <p className="text-[13px] text-[var(--muted-foreground)] mt-0.5">{order.customer} · {order.address}</p>
          </div>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-[19px] top-5 bottom-5 w-px bg-[var(--border)]" />
          <div className="space-y-0">
            {timeline.map((t, i) => (
              <div key={i} className={`flex gap-4 pb-6 relative ${t.active ? "opacity-100" : t.done ? "opacity-100" : "opacity-40"}`}>
                {/* Icon */}
                <div className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0 border-2 ${
                  t.active
                    ? "border-[var(--primary)] bg-[var(--primary)]/10 animate-pulse"
                    : t.done
                    ? "border-emerald-500 bg-emerald-500/10"
                    : "border-[var(--border)] bg-[var(--muted)]"
                }`}>
                  {t.icon}
                </div>
                {/* Content */}
                <div className="flex-1 pt-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={`text-[13px] font-semibold ${t.active ? "text-[var(--primary)]" : "text-[var(--foreground)]"}`}>{t.label}</span>
                    {t.active && <span className="text-[10px] font-mono bg-[var(--primary)]/15 text-[var(--primary)] px-1.5 py-0.5 rounded">CURRENT</span>}
                  </div>
                  <div className="text-[12px] text-[var(--muted-foreground)] mb-1">{t.detail}</div>
                  <div className="text-[11px] font-mono text-[var(--muted-foreground)]">{t.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right sidebar */}
      <div className="w-72 border-l border-[var(--border)] bg-[var(--card)] overflow-auto p-4 flex flex-col gap-4">
        {/* Order info */}
        <div>
          <div className="text-[11px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-2">Order Details</div>
          <div className="space-y-2 text-[12px]">
            {[
              ["Order ID", order.id],
              ["Customer", order.customer],
              ["Agent", order.agent],
              ["Zone", order.zone],
              ["ETA", order.eta],
              ["Value", order.value],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between">
                <span className="text-[var(--muted-foreground)]">{k}</span>
                <span className="font-mono text-[var(--foreground)] font-medium">{v}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="h-px bg-[var(--border)]" />

        {/* Proof of delivery */}
        <div>
          <div className="text-[11px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-2">Proof of Delivery</div>
          <div className="aspect-video bg-[var(--muted)] rounded-lg flex items-center justify-center text-[var(--muted-foreground)] text-[12px]">
            Awaiting photo confirmation
          </div>
        </div>

        <div className="h-px bg-[var(--border)]" />

        {/* Actions */}
        <div className="space-y-2">
          <button className="w-full py-2 text-[12px] font-medium bg-[var(--primary)] text-white rounded hover:opacity-90 transition-opacity">
            Mark Delivered
          </button>
          <button
            onClick={() => onNavigate("reschedule")}
            className="w-full py-2 text-[12px] font-medium border border-red-500/30 text-red-500 rounded hover:bg-red-500/5 transition-colors"
          >
            Mark Failed & Reschedule
          </button>
          <button className="w-full py-2 text-[12px] font-medium border border-[var(--border)] rounded hover:bg-[var(--muted)] transition-colors text-[var(--foreground)]">
            Contact Agent
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Screen: Failed Delivery Reschedule ──────────────────────────────────────

function RescheduleScreen() {
  const [selected, setSelected] = useState<string | null>(null);
  const [date, setDate] = useState("2026-08-25");
  const [slot, setSlot] = useState("10:00–12:00");
  const [agentId, setAgentId] = useState("AG-01");

  return (
    <div className="flex h-full overflow-hidden">
      {/* Failed orders list */}
      <div className="w-80 border-r border-[var(--border)] bg-[var(--card)] flex flex-col">
        <div className="px-4 py-3 border-b border-[var(--border)]">
          <div className="text-[13px] font-semibold text-[var(--foreground)]">Failed Deliveries</div>
          <div className="text-[11px] font-mono text-[var(--muted-foreground)] mt-0.5">{failedOrders.length} orders require action</div>
        </div>
        <div className="flex-1 overflow-auto p-3 space-y-2">
          {failedOrders.map((o) => (
            <button
              key={o.id}
              onClick={() => setSelected(o.id)}
              className={`w-full text-left p-3 rounded-lg border transition-all ${
                selected === o.id
                  ? "border-red-500/40 bg-red-500/5"
                  : "border-[var(--border)] hover:border-red-500/30 hover:bg-[var(--muted)]"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[12px] font-mono font-semibold text-red-500">{o.id}</span>
                <span className="text-[10px] font-mono text-[var(--muted-foreground)]">Attempt {o.attempts}/3</span>
              </div>
              <div className="text-[12px] font-medium text-[var(--foreground)] mb-0.5">{o.customer}</div>
              <div className="text-[11px] text-[var(--muted-foreground)] truncate">{o.address}</div>
              <div className="text-[11px] text-[var(--muted-foreground)] mt-1 flex gap-2">
                <span className="bg-red-500/10 text-red-500 px-1.5 rounded font-mono">{o.reason}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Reschedule form */}
      <div className="flex-1 overflow-auto p-5">
        {!selected ? (
          <div className="h-full flex items-center justify-center text-[var(--muted-foreground)] text-[13px]">
            Select a failed order to reschedule
          </div>
        ) : (() => {
          const o = failedOrders.find((o) => o.id === selected)!;
          return (
            <div className="max-w-lg">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center text-red-500 text-xl">⚠</div>
                <div>
                  <div className="text-[14px] font-semibold text-[var(--foreground)]">{o.customer} — {o.id}</div>
                  <div className="text-[12px] text-[var(--muted-foreground)]">{o.address}</div>
                </div>
              </div>

              <div className="bg-red-500/5 border border-red-500/20 rounded-lg p-3 mb-6 text-[12px]">
                <div className="flex items-start gap-2 text-red-500">
                  <span>⚠</span>
                  <div>
                    <span className="font-semibold">Failure reason:</span> {o.reason}
                    <div className="text-[var(--muted-foreground)] mt-0.5">Last attempt: {o.lastAttempt} · {o.attempts} of 3 attempts used</div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[12px] font-medium text-[var(--foreground)] mb-1">Reschedule Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[13px] focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[var(--foreground)] mb-1">Preferred Time Slot</label>
                  <div className="grid grid-cols-3 gap-2">
                    {["08:00–10:00", "10:00–12:00", "12:00–14:00", "14:00–16:00", "16:00–18:00", "18:00–20:00"].map((s) => (
                      <button
                        key={s}
                        onClick={() => setSlot(s)}
                        className={`py-2 text-[11px] font-mono rounded border transition-all ${
                          slot === s ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]" : "border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--primary)]/50"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[var(--foreground)] mb-1">Assign Agent</label>
                  <select
                    value={agentId}
                    onChange={(e) => setAgentId(e.target.value)}
                    className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[13px] focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
                  >
                    {agents.filter((a) => a.status !== "Offline").map((a) => (
                      <option key={a.id} value={a.id}>{a.name} ({a.id}) — {a.zone} · {a.deliveries}/{a.capacity}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[var(--foreground)] mb-1">Customer Notes</label>
                  <textarea
                    className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[13px] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--ring)] resize-none"
                    rows={2}
                    placeholder="Additional instructions for the agent…"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button className="px-4 py-2 text-[13px] font-semibold bg-[var(--primary)] text-white rounded hover:opacity-90 transition-opacity">
                  Confirm Reschedule
                </button>
                <button className="px-4 py-2 text-[13px] font-medium border border-[var(--border)] rounded hover:bg-[var(--muted)] text-[var(--foreground)]">
                  Return to Sender
                </button>
                <button className="px-4 py-2 text-[13px] font-medium text-red-500 border border-red-500/30 rounded hover:bg-red-500/5">
                  Cancel Order
                </button>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

// ─── Screen: Agent Mobile Dashboard ──────────────────────────────────────────

function AgentMobileScreen() {
  const agent = agents[0];
  const myOrders = orders.filter((o) => o.agent === agent.name);
  const [current, setCurrent] = useState(0);

  return (
    <div className="h-full overflow-auto bg-[var(--background)] flex items-center justify-center p-6">
      {/* Phone frame */}
      <div className="w-80 bg-[var(--card)] rounded-[2rem] border-4 border-[var(--border)] shadow-2xl overflow-hidden flex flex-col" style={{ height: "680px" }}>
        {/* Status bar */}
        <div className="bg-[var(--card)] px-5 pt-3 pb-1 flex items-center justify-between text-[11px] font-mono text-[var(--muted-foreground)]">
          <span>9:41</span>
          <div className="flex gap-1">
            <span>●●●</span>
            <span>WiFi</span>
            <span>87%</span>
          </div>
        </div>

        {/* App header */}
        <div className="bg-[var(--primary)] px-5 py-4">
          <div className="text-[10px] font-mono text-white/70 mb-0.5">Good morning,</div>
          <div className="text-[16px] font-bold text-white">{agent.name}</div>
          <div className="text-[11px] font-mono text-white/80 mt-1">AG-01 · {agent.zone} Zone · {new Date().toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short" })}</div>
        </div>

        {/* Stats strip */}
        <div className="bg-[#00a882] grid grid-cols-3 divide-x divide-white/20">
          {[
            { label: "Completed", value: agent.deliveries },
            { label: "Remaining", value: agent.capacity - agent.deliveries },
            { label: "Capacity", value: agent.capacity },
          ].map(({ label, value }) => (
            <div key={label} className="text-center py-2">
              <div className="text-[14px] font-bold text-white">{value}</div>
              <div className="text-[9px] font-mono text-white/70">{label}</div>
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-4 space-y-3">
          {/* Current task */}
          <div className="bg-[var(--primary)]/10 border border-[var(--primary)]/30 rounded-xl p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono font-semibold text-[var(--primary)] uppercase tracking-wide">Current Delivery</span>
              <Badge status="In Transit" />
            </div>
            <div className="text-[13px] font-semibold text-[var(--foreground)]">{myOrders[current]?.customer ?? "—"}</div>
            <div className="text-[11px] text-[var(--muted-foreground)] mt-0.5">{myOrders[current]?.address ?? "No active delivery"}</div>
            <div className="flex gap-1.5 mt-3">
              <button className="flex-1 py-2 text-[11px] font-semibold bg-[var(--primary)] text-white rounded-lg hover:opacity-90">
                Navigate
              </button>
              <button className="flex-1 py-2 text-[11px] font-semibold border border-[var(--border)] rounded-lg hover:bg-[var(--muted)] text-[var(--foreground)]">
                Call
              </button>
            </div>
          </div>

          {/* Queue */}
          <div>
            <div className="text-[10px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-2">Queue</div>
            <div className="space-y-2">
              {myOrders.map((o, i) => (
                <button
                  key={o.id}
                  onClick={() => setCurrent(i)}
                  className={`w-full flex items-center gap-2 p-2.5 rounded-lg border transition-all text-left ${current === i ? "border-[var(--primary)]/40 bg-[var(--primary)]/5" : "border-[var(--border)] hover:bg-[var(--muted)]"}`}
                >
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-mono font-bold ${
                    o.status === "Delivered" ? "bg-emerald-500/20 text-emerald-500" : current === i ? "bg-[var(--primary)]/20 text-[var(--primary)]" : "bg-[var(--muted)] text-[var(--muted-foreground)]"
                  }`}>
                    {o.status === "Delivered" ? "✓" : i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] font-medium text-[var(--foreground)] truncate">{o.customer}</div>
                    <div className="text-[10px] font-mono text-[var(--muted-foreground)]">{o.id} · ETA {o.eta}</div>
                  </div>
                  <Badge status={o.status} />
                </button>
              ))}
            </div>
          </div>

          {/* Scan button */}
          <button className="w-full py-3 bg-[var(--foreground)] text-[var(--background)] text-[13px] font-semibold rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
            <span>📷</span> Scan & Confirm Delivery
          </button>
        </div>

        {/* Bottom nav */}
        <div className="bg-[var(--card)] border-t border-[var(--border)] grid grid-cols-4 py-2">
          {[{ icon: "🏠", label: "Home" }, { icon: "🗺️", label: "Map" }, { icon: "📋", label: "Orders" }, { icon: "👤", label: "Profile" }].map(({ icon, label }, i) => (
            <button key={label} className={`flex flex-col items-center gap-0.5 py-1 ${i === 0 ? "text-[var(--primary)]" : "text-[var(--muted-foreground)]"}`}>
              <span className="text-base">{icon}</span>
              <span className="text-[9px] font-mono">{label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── App Root ─────────────────────────────────────────────────────────────────

export default function App() {
  const [screen, setScreen] = useState<Screen>("overview");
  const [dark, setDark] = useState(false);

  const toggleDark = () => {
    setDark((d) => {
      if (!d) document.documentElement.classList.add("dark");
      else document.documentElement.classList.remove("dark");
      return !d;
    });
  };

  const navigate = (s: Screen) => setScreen(s);

  const renderScreen = () => {
    switch (screen) {
      case "overview": return <OverviewScreen onNavigate={navigate} />;
      case "order-create": return <OrderCreateScreen onNavigate={navigate} />;
      case "rate-cards": return <RateCardScreen />;
      case "zone-manager": return <ZoneManagerScreen />;
      case "dispatch": return <DispatchScreen />;
      case "tracking": return <TrackingScreen onNavigate={navigate} />;
      case "reschedule": return <RescheduleScreen />;
      case "agent-mobile": return <AgentMobileScreen />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden" style={{ background: "var(--background)" }}>
      <Sidebar active={screen} onNavigate={navigate} dark={dark} onToggleDark={toggleDark} />
      <main className="flex-1 overflow-hidden">
        {renderScreen()}
      </main>
    </div>
  );
}
