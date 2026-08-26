import { useEffect, useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Screen =
  | "overview"
  | "order-management"
  | "order-create"
  | "rate-cards"
  | "zone-manager"
  | "dispatch"
  | "tracking"
  | "reschedule"
  | "agent-management"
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

// ─── Admin-specific rich order data ──────────────────────────────────────────

interface AdminOrder {
  id: string;
  customer: string;
  pickupAddress: string;
  dropAddress: string;
  pickupZone: string;
  dropZone: string;
  orderType: "B2B" | "B2C";
  paymentType: "Prepaid" | "COD";
  weight: number;
  length: number;
  breadth: number;
  height: number;
  volWeight: number;
  billableWeight: number;
  assignedAgent: string;
  assignedAgentId: string;
  status: string;
  value: string;
  date: string;
  timeline: { label: string; time: string; detail: string; byAdmin?: boolean }[];
}

const initialAdminOrders: AdminOrder[] = [
  {
    id: "LM-8821", customer: "Priya Mehta",
    pickupAddress: "Hub — Koramangala, 560034",
    dropAddress: "14B Koramangala 4th Block, Bangalore 560034",
    pickupZone: "South", dropZone: "South", orderType: "B2C", paymentType: "Prepaid",
    weight: 0.8, length: 25, breadth: 20, height: 10, volWeight: 1.0, billableWeight: 1.0,
    assignedAgent: "Rajan K.", assignedAgentId: "AG-01", status: "In Transit",
    value: "₹1,240", date: "23 Aug 2026",
    timeline: [
      { label: "Order Created", time: "08:02", detail: "Order placed via web portal. ₹1,240 prepaid." },
      { label: "Picked Up", time: "10:45", detail: "Scanned at Koramangala Hub. Weight: 0.8 kg." },
      { label: "In Transit", time: "11:10", detail: "Rajan K. departed hub. ETA 14:32." },
    ],
  },
  {
    id: "LM-8820", customer: "Arjun Sharma",
    pickupAddress: "Hub — Whitefield, 560066",
    dropAddress: "22 MG Road, Indiranagar, Bangalore 560038",
    pickupZone: "East", dropZone: "Central", orderType: "B2B", paymentType: "Prepaid",
    weight: 3.2, length: 40, breadth: 30, height: 25, volWeight: 6.0, billableWeight: 6.0,
    assignedAgent: "Sneha D.", assignedAgentId: "AG-02", status: "Delivered",
    value: "₹3,890", date: "23 Aug 2026",
    timeline: [
      { label: "Order Created", time: "07:00", detail: "B2B order placed." },
      { label: "Picked Up", time: "08:30", detail: "Collected from Whitefield Hub." },
      { label: "In Transit", time: "09:15", detail: "En route to Indiranagar." },
      { label: "Out for Delivery", time: "12:00", detail: "Last-mile delivery started." },
      { label: "Delivered", time: "13:02", detail: "Delivered. Signed by A. Sharma." },
    ],
  },
  {
    id: "LM-8819", customer: "Liu Wei",
    pickupAddress: "Hub — Whitefield, 560066",
    dropAddress: "7 Whitefield Main Rd, Bangalore 560066",
    pickupZone: "East", dropZone: "East", orderType: "B2C", paymentType: "COD",
    weight: 0.5, length: 15, breadth: 10, height: 8, volWeight: 0.24, billableWeight: 0.5,
    assignedAgent: "Karan M.", assignedAgentId: "AG-03", status: "Failed",
    value: "₹580", date: "23 Aug 2026",
    timeline: [
      { label: "Order Created", time: "09:00", detail: "COD order placed." },
      { label: "Picked Up", time: "10:00", detail: "Collected from Whitefield Hub." },
      { label: "In Transit", time: "10:30", detail: "En route." },
      { label: "Failed", time: "11:45", detail: "Customer not home. 2nd attempt." },
    ],
  },
  {
    id: "LM-8818", customer: "Anita Rao",
    pickupAddress: "Hub — Central, 560001",
    dropAddress: "101 Cunningham Rd, Bangalore 560052",
    pickupZone: "Central", dropZone: "Central", orderType: "B2C", paymentType: "Prepaid",
    weight: 2.1, length: 30, breadth: 20, height: 15, volWeight: 1.8, billableWeight: 2.1,
    assignedAgent: "Pradeep S.", assignedAgentId: "AG-04", status: "Dispatched",
    value: "₹2,100", date: "23 Aug 2026",
    timeline: [
      { label: "Order Created", time: "08:00", detail: "Order placed." },
      { label: "Picked Up", time: "09:30", detail: "Scanned at Central Hub." },
      { label: "Dispatched", time: "10:00", detail: "Assigned to Pradeep S. Route #4." },
    ],
  },
  {
    id: "LM-8817", customer: "Marcus Johnson",
    pickupAddress: "Hub — Central, 560001",
    dropAddress: "83 Residency Rd, Bangalore 560025",
    pickupZone: "Central", dropZone: "Central", orderType: "B2C", paymentType: "COD",
    weight: 0.6, length: 20, breadth: 15, height: 10, volWeight: 0.6, billableWeight: 0.6,
    assignedAgent: "Divya P.", assignedAgentId: "AG-05", status: "Pending",
    value: "₹760", date: "23 Aug 2026",
    timeline: [
      { label: "Order Created", time: "11:00", detail: "COD order created. Awaiting pickup." },
    ],
  },
  {
    id: "LM-8816", customer: "Fatima Al-Hassan",
    pickupAddress: "Hub — South, 560068",
    dropAddress: "5 Electronic City Phase 2, Bangalore 560100",
    pickupZone: "South", dropZone: "South", orderType: "B2B", paymentType: "Prepaid",
    weight: 4.4, length: 50, breadth: 40, height: 30, volWeight: 12.0, billableWeight: 12.0,
    assignedAgent: "Unassigned", assignedAgentId: "",  status: "Pending",
    value: "₹4,400", date: "23 Aug 2026",
    timeline: [
      { label: "Order Created", time: "12:30", detail: "B2B order. Heavy cargo rate card applied." },
    ],
  },
];

// ─── Admin-specific rich agent data ──────────────────────────────────────────

interface AdminAgent {
  id: string;
  name: string;
  email: string;
  phone: string;
  zone: string;
  deliveries: number;
  capacity: number;
  status: string;
  available: boolean;
  completedDeliveries: number;
  failedDeliveries: number;
  onTimeRate: number;
  lat: number;
  lng: number;
}

const initialAdminAgents: AdminAgent[] = [
  { id: "AG-01", name: "Rajan K.", email: "rajan.k@lastmile.in", phone: "+91 98200 11234", zone: "South", deliveries: 8, capacity: 12, status: "Active", available: true, completedDeliveries: 234, failedDeliveries: 8, onTimeRate: 96.6, lat: 12.934, lng: 77.614 },
  { id: "AG-02", name: "Sneha D.", email: "sneha.d@lastmile.in", phone: "+91 98200 22345", zone: "East", deliveries: 11, capacity: 12, status: "Active", available: true, completedDeliveries: 412, failedDeliveries: 14, onTimeRate: 97.8, lat: 12.971, lng: 77.641 },
  { id: "AG-03", name: "Karan M.", email: "karan.m@lastmile.in", phone: "+91 98200 33456", zone: "East", deliveries: 6, capacity: 12, status: "Idle", available: true, completedDeliveries: 189, failedDeliveries: 22, onTimeRate: 89.4, lat: 12.967, lng: 77.750 },
  { id: "AG-04", name: "Pradeep S.", email: "pradeep.s@lastmile.in", phone: "+91 98200 44567", zone: "Central", deliveries: 9, capacity: 12, status: "Active", available: true, completedDeliveries: 301, failedDeliveries: 11, onTimeRate: 94.2, lat: 12.982, lng: 77.607 },
  { id: "AG-05", name: "Divya P.", email: "divya.p@lastmile.in", phone: "+91 98200 55678", zone: "Central", deliveries: 3, capacity: 12, status: "Active", available: true, completedDeliveries: 156, failedDeliveries: 5, onTimeRate: 97.1, lat: 12.990, lng: 77.596 },
  { id: "AG-06", name: "Vikram T.", email: "vikram.t@lastmile.in", phone: "+91 98200 66789", zone: "North", deliveries: 0, capacity: 12, status: "Offline", available: false, completedDeliveries: 88, failedDeliveries: 18, onTimeRate: 80.5, lat: 13.040, lng: 77.597 },
  { id: "AG-07", name: "Meena R.", email: "meena.r@lastmile.in", phone: "+91 98200 77890", zone: "West", deliveries: 5, capacity: 12, status: "Active", available: true, completedDeliveries: 271, failedDeliveries: 9, onTimeRate: 93.8, lat: 12.975, lng: 77.540 },
];

const agents = initialAdminAgents;

// ─── Rate card config data ────────────────────────────────────────────────────

interface RateConfig {
  id: string;
  label: string;
  segment: string;
  zoneType: string;
  base: number;
  perKg: number;
  codSurcharge: number;
}

const initialRateConfigs: RateConfig[] = [
  { id: "RC-B2B-INTRA", label: "B2B Intra-Zone", segment: "B2B", zoneType: "Intra-zone", base: 60, perKg: 14, codSurcharge: 0 },
  { id: "RC-B2B-INTER", label: "B2B Inter-Zone", segment: "B2B", zoneType: "Inter-zone", base: 90, perKg: 20, codSurcharge: 0 },
  { id: "RC-B2C-INTRA", label: "B2C Intra-Zone", segment: "B2C", zoneType: "Intra-zone", base: 45, perKg: 12, codSurcharge: 25 },
  { id: "RC-B2C-INTER", label: "B2C Inter-Zone", segment: "B2C", zoneType: "Inter-zone", base: 70, perKg: 18, codSurcharge: 25 },
];

const ratecards = [
  { id: "RC-001", name: "Standard Express", zone: "All Zones", weight: "0–1 kg", base: "₹45", perKg: "₹12", surcharge: "₹0", active: true },
  { id: "RC-002", name: "Heavy Cargo", zone: "All Zones", weight: "1–10 kg", base: "₹90", perKg: "₹18", surcharge: "₹15", active: true },
  { id: "RC-003", name: "Oversized", zone: "South, East", weight: "10–25 kg", base: "₹180", perKg: "₹22", surcharge: "₹40", active: true },
  { id: "RC-004", name: "Same Day Premium", zone: "Central", weight: "0–5 kg", base: "₹120", perKg: "₹25", surcharge: "₹60", active: true },
  { id: "RC-005", name: "Economy 3-Day", zone: "All Zones", weight: "0–2 kg", base: "₹28", perKg: "₹8", surcharge: "₹0", active: false },
];

// ─── Zone data with pincodes ──────────────────────────────────────────────────

interface ZoneData {
  id: string;
  name: string;
  color: string;
  agents: number;
  orders: number;
  coverage: string;
  pincodes: string;
  status: string;
}

const initialZones: ZoneData[] = [
  { id: "Z-01", name: "Central", color: "#00C49A", agents: 2, orders: 24, coverage: "MG Road, Residency, Brigade Rd", pincodes: "560001, 560002, 560025, 560052", status: "Active" },
  { id: "Z-02", name: "South", color: "#7C3AED", agents: 2, orders: 18, coverage: "Koramangala, Jayanagar, BTM Layout", pincodes: "560034, 560041, 560068, 560076", status: "Active" },
  { id: "Z-03", name: "East", color: "#0EA5E9", agents: 2, orders: 31, coverage: "Whitefield, Indiranagar, Marathahalli", pincodes: "560038, 560048, 560066, 560037", status: "Active" },
  { id: "Z-04", name: "North", color: "#F59E0B", agents: 1, orders: 9, coverage: "Hebbal, Yelahanka, Banaswadi", pincodes: "560024, 560064, 560043", status: "Active" },
  { id: "Z-05", name: "West", color: "#EF4444", agents: 0, orders: 0, coverage: "Rajajinagar, Vijayanagar", pincodes: "560010, 560040, 560055", status: "Inactive" },
];

const zones = initialZones;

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
  { id: "overview", label: "Dashboard", icon: "⬡", group: "Operations" },
  { id: "dispatch", label: "Dispatch Map", icon: "◎", group: "Operations" },
  { id: "order-management", label: "Order Management", icon: "◈", group: "Orders" },
  { id: "order-create", label: "New Order", icon: "+", group: "Orders" },
  { id: "tracking", label: "Order Tracking", icon: "▷", group: "Orders" },
  { id: "reschedule", label: "Failed / Reschedule", icon: "⚠", group: "Orders" },
  { id: "rate-cards", label: "Rate Cards", icon: "≡", group: "Config" },
  { id: "zone-manager", label: "Zone Manager", icon: "◻", group: "Config" },
  { id: "agent-management", label: "Agent Management", icon: "◍", group: "Config" },
  { id: "agent-mobile", label: "Agent Mobile View", icon: "◑", group: "Tools" },
];

function Sidebar({
  active,
  onNavigate,
  dark,
  onToggleDark,
  onLogout,
}: {
  active: Screen;
  onNavigate: (s: Screen) => void;
  dark: boolean;
  onToggleDark: () => void;
  onLogout?: () => void;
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
      <div className="p-3 border-t border-[var(--border)] flex flex-col gap-1">
        <div className="flex items-center justify-between">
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
        {onLogout && (
          <button onClick={onLogout} className="w-full text-left px-1 py-1 text-[12px] text-red-500 hover:bg-red-500/10 rounded transition-colors">
            ← Logout
          </button>
        )}
      </div>
    </aside>
  );
}

// ─── Screen: Overview ────────────────────────────────────────────────────────

function OverviewScreen({ onNavigate }: { onNavigate: (s: Screen) => void }) {
    const [dashboardOrders, setDashboardOrders] = useState<any[]>([]);

  useEffect(() => {
    fetch("http://localhost:8080/api/orders")
      .then((res) => res.json())
      .then((data) => setDashboardOrders(data))
      .catch((error) => console.error("Failed to load dashboard orders:", error));
  }, []);

  const kpis = [
    { label: "Total Orders Today", value: String(dashboardOrders.length), delta: "+8 vs yesterday", color: "text-[var(--primary)]" },
    { label: "On-Time Delivery", value: dashboardOrders.length
  ? `${Math.round(
      (dashboardOrders.filter((o) => o.status === "Delivered").length /
        dashboardOrders.length) * 100
    )}%`
  : "0%", delta: "+1.4% vs yesterday", color: "text-emerald-500" },
    { label: "Failed Deliveries", value: String(dashboardOrders.filter((o) => o.status === "Failed").length), delta: "-2 vs yesterday", color: "text-red-500" },
    { 
  label: "Active Agents", 
  value: `${initialAdminAgents.filter((a) => a.available).length}/${initialAdminAgents.length}`, 
  delta: `${initialAdminAgents.filter((a) => !a.available).length} offline`, 
  color: "text-sky-500" 
},
    { label: "Avg. Delivery Time", value: "38 min", delta: "-3 min vs yesterday", color: "text-violet-500" },
    { label: "Revenue Today", value: `₹${dashboardOrders.reduce((sum, o) => sum + (parseFloat(String(o.value).replace(/[₹,]/g, "")) || 0), 0).toLocaleString("en-IN")}`, delta: "+12% vs yesterday", color: "text-amber-500" },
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
          <button onClick={() => onNavigate("agent-management")} className="px-3 py-1.5 text-[12px] font-medium border border-[var(--border)] rounded hover:bg-[var(--muted)] transition-colors text-[var(--foreground)]">Agents</button>
          <button onClick={() => onNavigate("zone-manager")} className="px-3 py-1.5 text-[12px] font-medium border border-[var(--border)] rounded hover:bg-[var(--muted)] transition-colors text-[var(--foreground)]">Zones</button>
          <button onClick={() => onNavigate("rate-cards")} className="px-3 py-1.5 text-[12px] font-medium border border-[var(--border)] rounded hover:bg-[var(--muted)] transition-colors text-[var(--foreground)]">Rate Cards</button>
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
            { 
  msg: `${dashboardOrders.filter((o) => !o.agent || o.agent === "Unassigned").length} orders currently unassigned`,
  level: "warn"
},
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
            <button onClick={() => onNavigate("order-management")} className="px-3 py-1 text-[12px] font-medium text-[var(--primary)] border border-[var(--primary)]/30 rounded hover:bg-[var(--primary)]/5 transition-colors">
              View All →
            </button>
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
            {dashboardOrders.map((o, i) => (
              <tr key={o.orderNumber} onClick={() => onNavigate("order-management")} className={`border-b border-[var(--border)] hover:bg-[var(--muted)] transition-colors cursor-pointer ${i % 2 === 0 ? "" : "bg-[var(--muted)]/40"}`}>
                <td className="px-4 py-2.5 font-mono text-[var(--primary)] font-medium">{o.orderNumber}</td>
                <td className="px-4 py-2.5 text-[var(--foreground)]">{o.customer}</td>
                <td className="px-4 py-2.5 text-[var(--muted-foreground)] max-w-[180px] truncate">{o.dropAddress}</td>
                <td className="px-4 py-2.5 text-[var(--foreground)]">{o.dropZone}</td>
                <td className="px-4 py-2.5 text-[var(--foreground)]">{o.agent || "Unassigned"}</td>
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

  const placeOrder = async () => {
  try {
    if (!form.customerName.trim()) {
      alert("Please enter customer name.");
      return;
    }

    if (!form.pickupAddress.trim()) {
      alert("Please enter pickup address.");
      return;
    }

    if (!form.deliveryAddress.trim()) {
      alert("Please enter delivery address.");
      return;
    }

    const orderNumber = `LM-${Date.now().toString().slice(-6)}`;

    const response = await fetch("http://localhost:8080/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        orderNumber,
        customer: form.customerName,
        pickupAddress: form.pickupAddress,
        dropAddress: form.deliveryAddress,
        pickupZone: "Central",
        dropZone: form.zone,
        orderType: "B2C",
        paymentType: "Prepaid",
        weight: 1,
        agent: "Unassigned",
        status: "Order Created",
        value: "85",
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Failed to create order: ${response.status} ${errorText}`
      );
    }

    const savedOrder = await response.json();

    console.log("Order saved successfully:", savedOrder);

    alert(`Order ${savedOrder.orderNumber} created successfully!`);

    onNavigate("order-management");
  } catch (error) {
    console.error("Failed to create order:", error);

    alert(
      "Failed to create order. Make sure Spring Boot is running on port 8080."
    );
  }
};

    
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
  onClick={placeOrder}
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
  const [configs, setConfigs] = useState<RateConfig[]>(initialRateConfigs);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Partial<RateConfig>>({});
  const [saved, setSaved] = useState<string | null>(null);

  const startEdit = (rc: RateConfig) => {
    setEditing(rc.id);
    setDraft({ base: rc.base, perKg: rc.perKg, codSurcharge: rc.codSurcharge });
    setSaved(null);
  };

  const cancelEdit = () => { setEditing(null); setDraft({}); };

  const saveEdit = (id: string) => {
    setConfigs((prev) => prev.map((c) => c.id === id ? { ...c, ...draft } : c));
    setEditing(null);
    setSaved(id);
    setTimeout(() => setSaved(null), 3000);
  };

  const segColors: Record<string, string> = {
    "B2B": "text-sky-500",
    "B2C": "text-violet-500",
  };

  return (
    <div className="overflow-auto h-full p-5">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-[var(--foreground)]">Rate Card Configuration</h1>
          <p className="text-[13px] text-[var(--muted-foreground)] mt-0.5">Manage pricing by order segment and zone type</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-5 max-w-4xl">
        {configs.map((rc) => {
          const isEditing = editing === rc.id;
          const wasSaved = saved === rc.id;
          return (
            <div
              key={rc.id}
              className={`bg-[var(--card)] border rounded-xl p-5 transition-all ${isEditing ? "border-[var(--primary)]/50 shadow-sm shadow-[var(--primary)]/10" : "border-[var(--border)]"}`}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded ${rc.segment === "B2B" ? "bg-sky-500/15 text-sky-600 dark:text-sky-400" : "bg-violet-500/15 text-violet-600 dark:text-violet-400"}`}>
                      {rc.segment}
                    </span>
                    <span className="text-[11px] font-mono text-[var(--muted-foreground)] bg-[var(--muted)] px-2 py-0.5 rounded">
                      {rc.zoneType}
                    </span>
                  </div>
                  <div className={`text-[14px] font-semibold ${segColors[rc.segment]}`}>{rc.label}</div>
                  <div className="text-[11px] font-mono text-[var(--muted-foreground)] mt-0.5">{rc.id}</div>
                </div>
                {!isEditing && (
                  <button
                    onClick={() => startEdit(rc)}
                    className="px-3 py-1.5 text-[11px] font-medium border border-[var(--border)] rounded hover:bg-[var(--muted)] hover:border-[var(--primary)]/40 transition-all text-[var(--foreground)]"
                  >
                    Edit
                  </button>
                )}
              </div>

              {/* Fields */}
              <div className="space-y-3">
                {[
                  { label: "Base Rate (₹)", field: "base" as keyof RateConfig, value: isEditing ? (draft.base ?? rc.base) : rc.base },
                  { label: "Per KG Rate (₹)", field: "perKg" as keyof RateConfig, value: isEditing ? (draft.perKg ?? rc.perKg) : rc.perKg },
                  { label: "COD Surcharge (₹)", field: "codSurcharge" as keyof RateConfig, value: isEditing ? (draft.codSurcharge ?? rc.codSurcharge) : rc.codSurcharge },
                ].map(({ label, field, value }) => (
                  <div key={field} className="flex items-center justify-between">
                    <span className="text-[12px] text-[var(--muted-foreground)]">{label}</span>
                    {isEditing ? (
                      <input
                        type="number"
                        value={value as number}
                        onChange={(e) => setDraft((d) => ({ ...d, [field]: parseFloat(e.target.value) || 0 }))}
                        className="w-24 px-2 py-1 text-[12px] font-mono text-right rounded border border-[var(--primary)]/50 bg-[var(--muted)] text-[var(--foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
                      />
                    ) : (
                      <span className="text-[13px] font-mono font-semibold text-[var(--foreground)]">₹{value}</span>
                    )}
                  </div>
                ))}
              </div>

              {/* Save / Cancel */}
              {isEditing && (
                <div className="flex gap-2 mt-4 pt-4 border-t border-[var(--border)]">
                  <button
                    onClick={() => saveEdit(rc.id)}
                    className="flex-1 py-2 text-[12px] font-semibold bg-[var(--primary)] text-white rounded hover:opacity-90 transition-opacity"
                  >
                    Save Changes
                  </button>
                  <button
                    onClick={cancelEdit}
                    className="px-3 py-2 text-[12px] font-medium border border-[var(--border)] rounded hover:bg-[var(--muted)] text-[var(--foreground)] transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              )}

              {/* Success toast */}
              {wasSaved && (
                <div className="mt-3 flex items-center gap-2 text-[11px] text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-2 rounded">
                  <span>✓</span> Rate card saved successfully
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Legacy rate matrix */}
      <div className="mt-8 bg-[var(--card)] border border-[var(--border)] rounded-lg p-4 max-w-4xl">
        <div className="text-[11px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-3">Zone × Weight Reference Matrix (Base Rate ₹)</div>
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
                  <td className="px-3 py-2 font-medium border border-[var(--border)]" style={{ color: z.color }}>{z.name}</td>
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
  );
}

// ─── Screen: Zone Manager ─────────────────────────────────────────────────────

type ZoneModal = { mode: "add" | "edit" | "view"; zone?: ZoneData } | null;

function ZoneManagerScreen() {
  const [zoneList, setZoneList] = useState<ZoneData[]>(initialZones);
  const [modal, setModal] = useState<ZoneModal>(null);
  const [form, setForm] = useState({ name: "", pincodes: "", coverage: "", color: "#00C49A", status: "Active" });
  const [saved, setSaved] = useState(false);

  const openAdd = () => {
    setForm({ name: "", pincodes: "", coverage: "", color: "#00C49A", status: "Active" });
    setSaved(false);
    setModal({ mode: "add" });
  };

  const openEdit = (z: ZoneData) => {
    setForm({ name: z.name, pincodes: z.pincodes, coverage: z.coverage, color: z.color, status: z.status });
    setSaved(false);
    setModal({ mode: "edit", zone: z });
  };

  const openView = (z: ZoneData) => setModal({ mode: "view", zone: z });

  const saveZone = () => {
    if (modal?.mode === "add") {
      const newZ: ZoneData = {
        id: `Z-0${zoneList.length + 1}`,
        name: form.name || "New Zone",
        color: form.color,
        agents: 0, orders: 0,
        coverage: form.coverage,
        pincodes: form.pincodes,
        status: form.status,
      };
      setZoneList((prev) => [...prev, newZ]);
    } else if (modal?.mode === "edit" && modal.zone) {
      setZoneList((prev) => prev.map((z) => z.id === modal.zone!.id ? { ...z, ...form } : z));
    }
    setSaved(true);
    setTimeout(() => { setSaved(false); setModal(null); }, 1500);
  };

  const toggleStatus = (id: string) => {
    setZoneList((prev) => prev.map((z) => z.id === id ? { ...z, status: z.status === "Active" ? "Inactive" : "Active" } : z));
  };

  return (
    <div className="overflow-auto h-full p-5 relative">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl font-semibold text-[var(--foreground)]">Zone Manager</h1>
          <p className="text-[13px] text-[var(--muted-foreground)] mt-0.5">{zoneList.filter((z) => z.status === "Active").length} active zones · Bangalore Region</p>
        </div>
        <button onClick={openAdd} className="px-3 py-1.5 text-[12px] font-medium bg-[var(--primary)] text-white rounded hover:opacity-90 transition-opacity">
          + Add Zone
        </button>
      </div>

      {/* Table */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden mb-6">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="bg-[var(--muted)] border-b border-[var(--border)]">
              {["Zone ID", "Zone Name", "Pincodes / Areas", "Orders Today", "Agents", "Status", "Actions"].map((h) => (
                <th key={h} className="text-left px-4 py-2.5 font-mono font-medium text-[var(--muted-foreground)] whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {zoneList.map((z) => (
              <tr key={z.id} className="border-b border-[var(--border)] hover:bg-[var(--muted)] transition-colors">
                <td className="px-4 py-3 font-mono text-[var(--muted-foreground)]">{z.id}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: z.color }} />
                    <span className="font-medium text-[var(--foreground)]">{z.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-[var(--muted-foreground)] max-w-[200px]">
                  <div className="truncate">{z.pincodes}</div>
                  <div className="text-[10px] truncate">{z.coverage}</div>
                </td>
                <td className="px-4 py-3 font-mono text-[var(--foreground)]">{z.orders}</td>
                <td className="px-4 py-3 font-mono text-[var(--foreground)]">{z.agents}</td>
                <td className="px-4 py-3">
                  <span className={`text-[11px] font-mono px-2 py-0.5 rounded ${z.status === "Active" ? "bg-emerald-500/15 text-emerald-600" : "bg-red-500/15 text-red-500"}`}>
                    {z.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1.5">
                    <button onClick={() => openView(z)} className="px-2 py-1 text-[11px] font-medium border border-[var(--border)] rounded hover:bg-[var(--muted)] text-[var(--foreground)] transition-colors">View</button>
                    <button onClick={() => openEdit(z)} className="px-2 py-1 text-[11px] font-medium text-sky-500 border border-sky-500/30 rounded hover:bg-sky-500/5 transition-colors">Edit</button>
                    <button onClick={() => toggleStatus(z.id)} className={`px-2 py-1 text-[11px] font-medium rounded border transition-colors ${z.status === "Active" ? "text-red-500 border-red-500/30 hover:bg-red-500/5" : "text-emerald-500 border-emerald-500/30 hover:bg-emerald-500/5"}`}>
                      {z.status === "Active" ? "Deactivate" : "Activate"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Map */}
      <div className="h-48 rounded-xl overflow-hidden border border-[var(--border)]">
        <CityMap />
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => setModal(null)}>
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 w-[440px] shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-[14px] font-semibold text-[var(--foreground)]">
                {modal.mode === "add" ? "Add New Zone" : modal.mode === "edit" ? `Edit — ${modal.zone?.name}` : `Zone Details — ${modal.zone?.name}`}
              </h2>
              <button onClick={() => setModal(null)} className="text-[var(--muted-foreground)] hover:text-[var(--foreground)] text-lg">✕</button>
            </div>

            {modal.mode === "view" && modal.zone ? (
              <div className="space-y-3 text-[13px]">
                {[
                  ["Zone ID", modal.zone.id],
                  ["Zone Name", modal.zone.name],
                  ["Status", modal.zone.status],
                  ["Coverage", modal.zone.coverage],
                  ["Pincodes", modal.zone.pincodes],
                  ["Active Agents", String(modal.zone.agents)],
                  ["Orders Today", String(modal.zone.orders)],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <span className="text-[var(--muted-foreground)]">{k}</span>
                    <span className="font-medium text-[var(--foreground)]">{v}</span>
                  </div>
                ))}
                <button onClick={() => setModal(null)} className="w-full mt-4 py-2 text-[12px] border border-[var(--border)] rounded hover:bg-[var(--muted)] text-[var(--foreground)]">Close</button>
              </div>
            ) : (
              <div className="space-y-3">
                {[
                  { label: "Zone Name", key: "name", placeholder: "e.g. West" },
                  { label: "Coverage / Areas", key: "coverage", placeholder: "e.g. Rajajinagar, Vijayanagar" },
                  { label: "Pincodes", key: "pincodes", placeholder: "e.g. 560010, 560040" },
                ].map(({ label, key, placeholder }) => (
                  <div key={key}>
                    <label className="block text-[11px] font-medium text-[var(--foreground)] mb-1">{label}</label>
                    <input
                      value={(form as Record<string, string>)[key]}
                      onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                      placeholder={placeholder}
                      className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[12px] focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
                    />
                  </div>
                ))}
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-[11px] font-medium text-[var(--foreground)] mb-1">Zone Color</label>
                    <input type="color" value={form.color} onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))} className="w-full h-9 rounded border border-[var(--border)] cursor-pointer" />
                  </div>
                  <div className="flex-1">
                    <label className="block text-[11px] font-medium text-[var(--foreground)] mb-1">Status</label>
                    <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[12px] focus:outline-none">
                      <option>Active</option>
                      <option>Inactive</option>
                    </select>
                  </div>
                </div>

                {saved ? (
                  <div className="flex items-center gap-2 text-[12px] text-emerald-600 bg-emerald-500/10 px-3 py-2 rounded">✓ Zone saved successfully</div>
                ) : (
                  <div className="flex gap-2 pt-2">
                    <button onClick={saveZone} className="flex-1 py-2 text-[12px] font-semibold bg-[var(--primary)] text-white rounded hover:opacity-90">
                      {modal.mode === "add" ? "Create Zone" : "Save Changes"}
                    </button>
                    <button onClick={() => setModal(null)} className="px-4 py-2 text-[12px] border border-[var(--border)] rounded hover:bg-[var(--muted)] text-[var(--foreground)]">Cancel</button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Screen: Dispatch Map ─────────────────────────────────────────────────────

function DispatchScreen({ onNavigate }: { onNavigate: (s: Screen) => void }) {
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [agentFilter, setAgentFilter] = useState("All");

  const filteredAgents = agents.filter((a) => agentFilter === "All" || a.status === agentFilter);

  return (
    <div className="flex h-full overflow-hidden">
      {/* Map */}
      <div className="flex-1 relative">
        <CityMap agents />
        <div className="absolute top-4 left-4 flex gap-2">
          {["All", "Active", "Idle", "Offline"].map((f) => (
            <button
              key={f}
              onClick={() => setAgentFilter(f)}
              className={`px-2.5 py-1 text-[11px] font-mono rounded border transition-colors ${agentFilter === f ? "bg-[var(--primary)] text-white border-[var(--primary)]" : "bg-[#0d1b2e]/90 text-slate-300 border-slate-700 hover:border-[var(--primary)]"}`}
            >
              {f === "All" ? "All Agents" : f}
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

        {/* Order popover */}
        {selectedOrder && (() => {
          const o = initialAdminOrders.find((o) => o.id === selectedOrder);
          if (!o) return null;
          return (
            <div className="absolute top-14 right-4 bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 w-64 shadow-xl z-20">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[var(--primary)] text-[12px] font-semibold">{o.id}</span>
                <button onClick={() => setSelectedOrder(null)} className="text-[var(--muted-foreground)] hover:text-[var(--foreground)] text-sm">✕</button>
              </div>
              <div className="space-y-1.5 text-[12px]">
                <div className="flex justify-between"><span className="text-[var(--muted-foreground)]">Status</span><Badge status={o.status} /></div>
                <div className="flex justify-between"><span className="text-[var(--muted-foreground)]">Agent</span><span className="text-[var(--foreground)] font-medium">{o.assignedAgent}</span></div>
                <div className="flex justify-between"><span className="text-[var(--muted-foreground)]">Drop Zone</span><span className="text-[var(--foreground)]">{o.dropZone}</span></div>
                <div className="text-[var(--muted-foreground)] mt-1 text-[11px] truncate">{o.dropAddress}</div>
              </div>
              <button onClick={() => { onNavigate("order-management"); setSelectedOrder(null); }} className="mt-3 w-full py-1.5 text-[11px] font-medium bg-[var(--primary)] text-white rounded hover:opacity-90">
                Open Order →
              </button>
            </div>
          );
        })()}
      </div>

      {/* Right panel: tabs */}
      <div className="w-72 border-l border-[var(--border)] bg-[var(--card)] flex flex-col">
        {/* Tab headers */}
        <div className="flex border-b border-[var(--border)]">
          {["Agents", "Orders"].map((tab) => (
            <button
              key={tab}
              onClick={() => { setSelectedAgent(null); setSelectedOrder(null); }}
              className="flex-1 py-2.5 text-[12px] font-medium text-[var(--foreground)] border-b-2 border-[var(--primary)]"
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-auto p-2">
          {/* Agents list */}
          <div className="text-[10px] font-mono text-[var(--muted-foreground)] px-2 py-1 uppercase tracking-widest">Field Agents</div>
          {filteredAgents.map((a) => (
            <button
              key={a.id}
              onClick={() => { setSelectedAgent(selectedAgent === a.id ? null : a.id); setSelectedOrder(null); }}
              className={`w-full text-left p-3 rounded-lg mb-1 transition-all ${selectedAgent === a.id ? "bg-[var(--primary)]/10 border border-[var(--primary)]/30" : "hover:bg-[var(--muted)]"}`}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-7 h-7 rounded-full bg-[var(--muted)] flex items-center justify-center text-[11px] font-semibold text-[var(--muted-foreground)]">
                  {a.name.split(" ").map((n: string) => n[0]).join("")}
                </div>
                <div>
                  <div className="text-[12px] font-medium text-[var(--foreground)]">{a.name}</div>
                  <div className="text-[10px] font-mono text-[var(--muted-foreground)]">{a.id} · {a.zone}</div>
                </div>
                <div className="ml-auto"><Badge status={a.status} /></div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1 bg-[var(--muted)] rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all" style={{ width: `${(a.deliveries / a.capacity) * 100}%`, backgroundColor: a.deliveries / a.capacity > 0.8 ? "#EF4444" : "#00C49A" }} />
                </div>
                <span className="text-[10px] font-mono text-[var(--muted-foreground)]">{a.deliveries}/{a.capacity}</span>
              </div>
            </button>
          ))}

          <div className="text-[10px] font-mono text-[var(--muted-foreground)] px-2 py-1 uppercase tracking-widest mt-3">Active Orders</div>
          {initialAdminOrders.filter((o) => o.status !== "Delivered").map((o) => (
            <button
              key={o.id}
              onClick={() => { setSelectedOrder(selectedOrder === o.id ? null : o.id); setSelectedAgent(null); }}
              className={`w-full text-left p-2.5 rounded-lg mb-1 transition-all ${selectedOrder === o.id ? "bg-[var(--primary)]/10 border border-[var(--primary)]/30" : "hover:bg-[var(--muted)]"}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-[var(--primary)] font-semibold">{o.id}</span>
                <Badge status={o.status} />
              </div>
              <div className="text-[11px] text-[var(--foreground)] mt-0.5 truncate">{o.customer}</div>
              <div className="text-[10px] text-[var(--muted-foreground)] truncate">{o.dropAddress}</div>
            </button>
          ))}
        </div>

        {/* Agent detail panel */}
        {selectedAgent && (() => {
          const a = agents.find((a) => a.id === selectedAgent)!;
          return (
            <div className="border-t border-[var(--border)] p-4">
              <div className="text-[12px] font-semibold text-[var(--foreground)] mb-1">{a.name}</div>
              <div className="text-[11px] text-[var(--muted-foreground)] mb-1 font-mono">{a.id} · {a.zone} Zone</div>
              <div className="text-[11px] text-[var(--muted-foreground)] mb-1">Availability: <span className="font-medium text-[var(--foreground)]">{a.status}</span></div>
              <div className="text-[11px] text-[var(--muted-foreground)] mb-3">Load: <span className="font-mono font-medium text-[var(--foreground)]">{a.deliveries}/{a.capacity}</span></div>
              <div className="flex gap-2">
                <button onClick={() => onNavigate("agent-management")} className="flex-1 py-1.5 text-[11px] font-medium bg-[var(--primary)] text-white rounded hover:opacity-90">View Profile</button>
                <button onClick={() => onNavigate("order-management")} className="flex-1 py-1.5 text-[11px] font-medium border border-[var(--border)] rounded hover:bg-[var(--muted)] text-[var(--foreground)]">Assign Order</button>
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

    useEffect(() => {
    const loadAgentOrders = async () => {
      try {
        const response = await fetch("http://localhost:8080/api/orders");

        if (!response.ok) {
          throw new Error("Failed to load orders");
        }

        const backendOrders = await response.json();

        console.log("REAL BACKEND ORDERS:", backendOrders);
      } catch (error) {
        console.error("Failed to load agent orders:", error);
      }
    };

    loadAgentOrders();
  }, []);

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
          <button
  onClick={async () => {
    const currentOrder = myOrders[current];

    if (!currentOrder) {
      alert("No current delivery found.");
      return;
    }

    try {
      const response = await fetch("http://localhost:8080/api/orders");
      const backendOrders = await response.json();

      const backendOrder = backendOrders.find(
        (o: any) => o.orderNumber === currentOrder.id
      );

      if (!backendOrder) {
        throw new Error("Order not found");
      }

      const updateResponse = await fetch(
        `http://localhost:8080/api/orders/${backendOrder.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            orderNumber: backendOrder.orderNumber,
            customer: backendOrder.customer,
            pickupAddress: backendOrder.pickupAddress,
            dropAddress: backendOrder.dropAddress,
            pickupZone: backendOrder.pickupZone,
            dropZone: backendOrder.dropZone,
            orderType: backendOrder.orderType,
            paymentType: backendOrder.paymentType,
            weight: backendOrder.weight,
            agent: backendOrder.agent,
            status: "Delivered",
            value: backendOrder.value,
          }),
        }
      );

      if (!updateResponse.ok) {
        throw new Error("Failed to update order");
      }

      alert(`${currentOrder.id} marked as Delivered.`);
    } catch (error) {
      console.error(error);
      alert("Failed to mark delivery. Make sure Spring Boot is running.");
    }
  }}
  className="w-full py-3 bg-[var(--foreground)] text-[var(--background)] text-[13px] font-semibold rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
>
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

// ─── Screen: Order Management ────────────────────────────────────────────────

const ALL_STATUSES = ["Order Created", "Picked Up", "In Transit", "Out for Delivery", "Delivered", "Failed", "Rescheduled"];

type OrderModal =
  | { type: "detail"; order: AdminOrder }
  | { type: "assign"; order: AdminOrder }
  | { type: "override"; order: AdminOrder }
  | null;

function OrderManagementScreen() {
  const [orderList, setOrderList] = useState<AdminOrder[]>([]);

  useEffect(() => {
  const loadOrders = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/orders");

      if (!response.ok) {
        throw new Error(`Failed to load orders: ${response.status}`);
      }

      const backendOrders = await response.json();

      const convertedOrders: AdminOrder[] = backendOrders.map((o: any) => ({
        id: o.orderNumber,
        customer: o.customer,
        pickupAddress: o.pickupAddress || "—",
        dropAddress: o.dropAddress || "—",
        pickupZone: o.pickupZone || "—",
        dropZone: o.dropZone || "—",
        orderType: o.orderType === "B2B" ? "B2B" : "B2C",
        paymentType: o.paymentType === "COD" ? "COD" : "Prepaid",
        weight: Number(o.weight) || 0,
        length: 0,
        breadth: 0,
        height: 0,
        volWeight: 0,
        billableWeight: Number(o.weight) || 0,
        assignedAgent: o.agent || "Unassigned",
        assignedAgentId: "",
        status: o.status || "Pending",
        value: o.value ? `₹${o.value}` : "₹0",
        date: new Date().toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        timeline: [],
      }));

      setOrderList(convertedOrders);
    } catch (error) {
      console.error("Failed to load orders:", error);
    }
  };

  loadOrders();
}, []);

  const [modal, setModal] = useState<OrderModal>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [zoneFilter, setZoneFilter] = useState("All");
  const [agentFilter, setAgentFilter] = useState("All");

  // Agent assignment state
  const [assignAgent, setAssignAgent] = useState("");
  const [assignConfirmed, setAssignConfirmed] = useState(false);

  // Status override state
  const [overrideStatus, setOverrideStatus] = useState("");
  const [overrideConfirm, setOverrideConfirm] = useState(false);
  const [overrideDone, setOverrideDone] = useState(false);

  const filtered = orderList.filter((o) => {
    const matchSearch = !search || o.id.toLowerCase().includes(search.toLowerCase()) || o.customer.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "All" || o.status === statusFilter;
    const matchZone = zoneFilter === "All" || o.dropZone === zoneFilter;
    const matchAgent = agentFilter === "All" || o.assignedAgent === agentFilter;
    return matchSearch && matchStatus && matchZone && matchAgent;
  });

  const openDetail = (o: AdminOrder) => {
    setAssignAgent(""); setAssignConfirmed(false);
    setOverrideStatus(""); setOverrideConfirm(false); setOverrideDone(false);
    setModal({ type: "detail", order: o });
  };

  const doAssign = async (orderId: string) => {
  const agent = initialAdminAgents.find((a) => a.id === assignAgent);
  if (!agent) return;

  try {
    // Find the real database order using its order number
    const ordersResponse = await fetch("http://localhost:8080/api/orders");

    if (!ordersResponse.ok) {
      throw new Error("Failed to load orders");
    }

    const backendOrders = await ordersResponse.json();

    const backendOrder = backendOrders.find(
      (o: any) => o.orderNumber === orderId
    );

    if (!backendOrder) {
      throw new Error("Order not found in backend");
    }

    // Save agent assignment to PostgreSQL
    const response = await fetch(
      `http://localhost:8080/api/orders/${backendOrder.id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderNumber: backendOrder.orderNumber,
          customer: backendOrder.customer,
          pickupAddress: backendOrder.pickupAddress,
          dropAddress: backendOrder.dropAddress,
          pickupZone: backendOrder.pickupZone,
          dropZone: backendOrder.dropZone,
          orderType: backendOrder.orderType,
          paymentType: backendOrder.paymentType,
          weight: backendOrder.weight,
          agent: agent.name,
          status: backendOrder.status,
          value: backendOrder.value,
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to assign agent: ${errorText}`);
    }

    // Update the screen
    setOrderList((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              assignedAgent: agent.name,
              assignedAgentId: agent.id,
            }
          : o
      )
    );

    setAssignConfirmed(true);

    const updated = orderList.find((o) => o.id === orderId);

    if (updated) {
      setTimeout(
        () =>
          setModal({
            type: "detail",
            order: {
              ...updated,
              assignedAgent: agent.name,
              assignedAgentId: agent.id,
            },
          }),
        1000
      );
    }
  } catch (error) {
    console.error("Failed to assign agent:", error);
    alert("Failed to assign agent. Make sure Spring Boot is running.");
  }
};

const doOverride = async (orderId: string) => {
  if (!overrideStatus) return;

  try {
    // Find the real database order using its order number
    const ordersResponse = await fetch("http://localhost:8080/api/orders");

    if (!ordersResponse.ok) {
      throw new Error("Failed to load orders");
    }

    const backendOrders = await ordersResponse.json();

    const backendOrder = backendOrders.find(
      (o: any) => o.orderNumber === orderId
    );

    if (!backendOrder) {
      throw new Error("Order not found in backend");
    }

    // Save status change to PostgreSQL
    const response = await fetch(
      `http://localhost:8080/api/orders/${backendOrder.id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderNumber: backendOrder.orderNumber,
          customer: backendOrder.customer,
          pickupAddress: backendOrder.pickupAddress,
          dropAddress: backendOrder.dropAddress,
          pickupZone: backendOrder.pickupZone,
          dropZone: backendOrder.dropZone,
          orderType: backendOrder.orderType,
          paymentType: backendOrder.paymentType,
          weight: backendOrder.weight,
          agent: backendOrder.agent,
          status: overrideStatus,
          value: backendOrder.value,
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to update status: ${errorText}`);
    }

    const ts = new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    // Update the screen
    setOrderList((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;

        return {
          ...o,
          status: overrideStatus,
          timeline: [
            ...o.timeline,
            {
              label: overrideStatus,
              time: ts,
              detail: `Status manually overridden to "${overrideStatus}" by Admin.`,
              byAdmin: true,
            },
          ],
        };
      })
    );

    setOverrideDone(true);

    const updated = orderList.find((o) => o.id === orderId);

    if (updated) {
      setTimeout(
        () =>
          setModal({
            type: "detail",
            order: {
              ...updated,
              status: overrideStatus,
            },
          }),
        1200
      );
    }
  } catch (error) {
    console.error("Failed to update status:", error);
    alert("Failed to update status. Make sure Spring Boot is running.");
  }
};

  const inputCls = "px-3 py-1.5 text-[12px] rounded border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--ring)]";

  return (
    <div className="overflow-auto h-full p-5 relative">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl font-semibold text-[var(--foreground)]">Order Management</h1>
          <p className="text-[13px] text-[var(--muted-foreground)] mt-0.5">{filtered.length} orders shown · {orderList.length} total</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-4 flex-wrap">
        <input className={inputCls} placeholder="Search by ID or customer…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ minWidth: 200 }} />
        <select className={inputCls} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">All Statuses</option>
          {ALL_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className={inputCls} value={zoneFilter} onChange={(e) => setZoneFilter(e.target.value)}>
          <option value="All">All Zones</option>
          {zones.map((z) => <option key={z.id}>{z.name}</option>)}
        </select>
        <select className={inputCls} value={agentFilter} onChange={(e) => setAgentFilter(e.target.value)}>
          <option value="All">All Agents</option>
          {initialAdminAgents.map((a) => <option key={a.id}>{a.name}</option>)}
          <option>Unassigned</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="bg-[var(--muted)] border-b border-[var(--border)]">
              {["Order ID", "Customer", "Pickup Zone", "Drop Zone", "Type", "Payment", "Weight", "Agent", "Status", "Actions"].map((h) => (
                <th key={h} className="text-left px-4 py-2.5 font-mono font-medium text-[var(--muted-foreground)] whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => (
              <tr key={o.id} className="border-b border-[var(--border)] hover:bg-[var(--muted)] transition-colors">
                <td className="px-4 py-2.5 font-mono text-[var(--primary)] font-medium">{o.id}</td>
                <td className="px-4 py-2.5 text-[var(--foreground)]">{o.customer}</td>
                <td className="px-4 py-2.5 text-[var(--muted-foreground)]">{o.pickupZone}</td>
                <td className="px-4 py-2.5 text-[var(--muted-foreground)]">{o.dropZone}</td>
                <td className="px-4 py-2.5">
                  <span className={`text-[11px] font-mono px-2 py-0.5 rounded ${o.orderType === "B2B" ? "bg-sky-500/15 text-sky-600" : "bg-violet-500/15 text-violet-600"}`}>{o.orderType}</span>
                </td>
                <td className="px-4 py-2.5">
                  <span className={`text-[11px] font-mono px-2 py-0.5 rounded ${o.paymentType === "COD" ? "bg-amber-500/15 text-amber-600" : "bg-emerald-500/15 text-emerald-600"}`}>{o.paymentType}</span>
                </td>
                <td className="px-4 py-2.5 font-mono text-[var(--foreground)]">{o.billableWeight} kg</td>
                <td className="px-4 py-2.5 text-[var(--foreground)]">{o.assignedAgent}</td>
                <td className="px-4 py-2.5"><Badge status={o.status} /></td>
                <td className="px-4 py-2.5">
                  <button onClick={() => openDetail(o)} className="px-2.5 py-1 text-[11px] font-medium bg-[var(--primary)] text-white rounded hover:opacity-90 transition-opacity">
                    Details →
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="py-10 text-center text-[var(--muted-foreground)] text-[13px]">No orders match the selected filters.</div>
        )}
      </div>

      {/* ── Modal overlay ── */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-start justify-end bg-black/40 backdrop-blur-sm" onClick={() => setModal(null)}>
          <div className="bg-[var(--card)] border-l border-[var(--border)] h-full w-[520px] overflow-auto shadow-2xl flex flex-col" onClick={(e) => e.stopPropagation()}>
            {/* ── Detail modal ── */}
            {modal.type === "detail" && (() => {
              const o = orderList.find((x) => x.id === modal.order.id) ?? modal.order;
              return (
                <>
                  <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)] sticky top-0 bg-[var(--card)] z-10">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[var(--primary)] font-semibold">{o.id}</span>
                      <Badge status={o.status} />
                    </div>
                    <button onClick={() => setModal(null)} className="text-[var(--muted-foreground)] hover:text-[var(--foreground)] text-xl leading-none">✕</button>
                  </div>
                  <div className="p-6 space-y-5 flex-1">
                    {/* Customer & Addresses */}
                    <div>
                      <div className="text-[11px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-widest mb-2">Customer & Address</div>
                      <div className="bg-[var(--muted)] rounded-lg p-3 space-y-2 text-[12px]">
                        {[
                          ["Customer", o.customer],
                          ["Pickup Address", o.pickupAddress],
                          ["Drop Address", o.dropAddress],
                          ["Pickup Zone", o.pickupZone],
                          ["Drop Zone", o.dropZone],
                        ].map(([k, v]) => (
                          <div key={k} className="flex gap-2"><span className="text-[var(--muted-foreground)] w-28 shrink-0">{k}</span><span className="text-[var(--foreground)]">{v}</span></div>
                        ))}
                      </div>
                    </div>

                    {/* Package details */}
                    <div>
                      <div className="text-[11px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-widest mb-2">Package</div>
                      <div className="grid grid-cols-3 gap-3 text-[12px]">
                        {[
                          ["Dimensions", `${o.length}×${o.breadth}×${o.height} cm`],
                          ["Actual Weight", `${o.weight} kg`],
                          ["Volumetric Wt.", `${o.volWeight} kg`],
                          ["Billable Wt.", `${o.billableWeight} kg`],
                          ["Order Type", o.orderType],
                          ["Payment", o.paymentType],
                        ].map(([k, v]) => (
                          <div key={k} className="bg-[var(--muted)] rounded-lg p-3">
                            <div className="text-[var(--muted-foreground)] text-[10px] font-mono mb-0.5">{k}</div>
                            <div className="font-semibold text-[var(--foreground)]">{v}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Agent */}
                    <div>
                      <div className="text-[11px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-widest mb-2">Assignment</div>
                      <div className="bg-[var(--muted)] rounded-lg p-3 flex items-center justify-between text-[12px]">
                        <div>
                          <div className="text-[var(--muted-foreground)]">Assigned Agent</div>
                          <div className="font-semibold text-[var(--foreground)] mt-0.5">{o.assignedAgent || "Unassigned"}</div>
                        </div>
                        <button onClick={() => setModal({ type: "assign", order: o })} className="px-3 py-1.5 text-[11px] font-medium bg-[var(--primary)] text-white rounded hover:opacity-90">
                          {o.assignedAgent && o.assignedAgent !== "Unassigned" ? "Reassign" : "Assign Agent"}
                        </button>
                      </div>
                    </div>

                    {/* Timeline */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="text-[11px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-widest">Tracking Timeline</div>
                        <button onClick={() => setModal({ type: "override", order: o })} className="px-3 py-1.5 text-[11px] font-medium border border-amber-500/40 text-amber-600 dark:text-amber-400 rounded hover:bg-amber-500/5 transition-colors">
                          Override Status
                        </button>
                      </div>
                      <div className="relative">
                        <div className="absolute left-4 top-4 bottom-4 w-px bg-[var(--border)]" />
                        {o.timeline.map((t, i) => (
                          <div key={i} className="flex gap-3 pb-4">
                            <div className={`relative z-10 w-8 h-8 rounded-full border-2 flex items-center justify-center text-[11px] shrink-0 ${t.byAdmin ? "border-amber-500 bg-amber-500/10" : i === o.timeline.length - 1 ? "border-[var(--primary)] bg-[var(--primary)]/10" : "border-emerald-500 bg-emerald-500/10"}`}>
                              {t.byAdmin ? "A" : "✓"}
                            </div>
                            <div className="pt-1">
                              <div className="flex items-center gap-2">
                                <span className="text-[12px] font-semibold text-[var(--foreground)]">{t.label}</span>
                                {t.byAdmin && <span className="text-[10px] font-mono bg-amber-500/15 text-amber-600 dark:text-amber-400 px-1.5 py-0.5 rounded">ADMIN</span>}
                              </div>
                              <div className="text-[11px] text-[var(--muted-foreground)]">{t.detail}</div>
                              <div className="text-[10px] font-mono text-[var(--muted-foreground)] mt-0.5">{o.date} · {t.time}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                                        </div>

                    {/* Delete Order */}
                    <div className="pt-2 border-t border-[var(--border)]">
                      <button
                        onClick={async () => {
                          if (!window.confirm(`Delete order ${o.id}?`)) return;

                          try {
                            const response = await fetch(
                              `http://localhost:8080/api/orders/number/${encodeURIComponent(o.id)}`,
                              {
                                method: "DELETE",
                              }
                            );

                            if (!response.ok) {
                              throw new Error("Failed to delete order");
                            }

                            setOrderList((prev) =>
                              prev.filter((order) => order.id !== o.id)
                            );

                            setModal(null);
                          } catch (error) {
                            console.error("Failed to delete order:", error);
                            alert(
                              "Failed to delete order. Make sure Spring Boot is running."
                            );
                          }
                        }}
                        className="w-full px-3 py-2.5 text-[12px] font-semibold text-red-500 border border-red-500/30 rounded-lg hover:bg-red-500/10 transition-colors"
                      >
                        Delete Order
                      </button>
                    </div>
                  </div>
                </>
              );
            })()}

            {/* ── Assign Agent modal ── */}

            {/* ── Assign Agent modal ── */}
            {modal.type === "assign" && (() => {
              const o = modal.order;
              return (
                <>
                  <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)] sticky top-0 bg-[var(--card)] z-10">
                    <div>
                      <div className="text-[13px] font-semibold text-[var(--foreground)]">Assign Agent</div>
                      <div className="text-[11px] font-mono text-[var(--muted-foreground)]">{o.id} · {o.dropZone} Zone</div>
                    </div>
                    <button onClick={() => setModal({ type: "detail", order: o })} className="text-[var(--muted-foreground)] hover:text-[var(--foreground)] text-xl">✕</button>
                  </div>
                  <div className="p-6 flex-1 overflow-auto">
                    {assignConfirmed ? (
                      <div className="flex flex-col items-center justify-center h-40 gap-3">
                        <div className="text-3xl">✅</div>
                        <div className="text-[14px] font-semibold text-emerald-600">Agent assigned successfully</div>
                        <div className="text-[12px] text-[var(--muted-foreground)] font-mono">{initialAdminAgents.find((a) => a.id === assignAgent)?.name} → {o.id}</div>
                      </div>
                    ) : (
                      <>
                        <div className="text-[11px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-3">Available Agents</div>
                        <div className="space-y-2">
                          {initialAdminAgents.filter((a) => a.status !== "Offline").map((a) => (
                            <button
                              key={a.id}
                              onClick={() => setAssignAgent(a.id)}
                              className={`w-full text-left p-3 rounded-lg border transition-all ${assignAgent === a.id ? "border-[var(--primary)] bg-[var(--primary)]/5" : "border-[var(--border)] hover:border-[var(--primary)]/40"}`}
                            >
                              <div className="flex items-center gap-2 mb-1">
                                <div className="text-[12px] font-semibold text-[var(--foreground)]">{a.name}</div>
                                <span className="font-mono text-[10px] text-[var(--muted-foreground)]">{a.id}</span>
                                <Badge status={a.status} />
                              </div>
                              <div className="grid grid-cols-3 gap-2 text-[11px]">
                                <div><span className="text-[var(--muted-foreground)]">Zone: </span><span className="font-medium">{a.zone}</span></div>
                                <div><span className="text-[var(--muted-foreground)]">Load: </span><span className="font-mono font-medium">{a.deliveries}/{a.capacity}</span></div>
                                <div><span className="text-[var(--muted-foreground)]">OTD: </span><span className="font-mono font-medium text-emerald-600">{a.onTimeRate}%</span></div>
                              </div>
                              <div className="mt-1.5 h-1 bg-[var(--muted)] rounded-full overflow-hidden">
                                <div className="h-full rounded-full" style={{ width: `${(a.deliveries / a.capacity) * 100}%`, backgroundColor: a.deliveries / a.capacity > 0.8 ? "#EF4444" : "#00C49A" }} />
                              </div>
                            </button>
                          ))}
                        </div>
                        <div className="mt-5 flex gap-2">
                          <button
                            onClick={() => doAssign(o.id)}
                            disabled={!assignAgent}
                            className="flex-1 py-2.5 text-[13px] font-semibold bg-[var(--primary)] text-white rounded-lg hover:opacity-90 disabled:opacity-40 transition-opacity"
                          >
                            Confirm Assignment
                          </button>
                          <button onClick={() => setModal({ type: "detail", order: o })} className="px-4 py-2.5 text-[13px] border border-[var(--border)] rounded-lg hover:bg-[var(--muted)] text-[var(--foreground)]">
                            Cancel
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </>
              );
            })()}

            {/* ── Override Status modal ── */}
            {modal.type === "override" && (() => {
              const o = modal.order;
              return (
                <>
                  <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)] sticky top-0 bg-[var(--card)] z-10">
                    <div>
                      <div className="text-[13px] font-semibold text-[var(--foreground)]">Override Status</div>
                      <div className="text-[11px] font-mono text-[var(--muted-foreground)]">{o.id} · Current: {o.status}</div>
                    </div>
                    <button onClick={() => setModal({ type: "detail", order: o })} className="text-[var(--muted-foreground)] hover:text-[var(--foreground)] text-xl">✕</button>
                  </div>
                  <div className="p-6 flex-1">
                    {overrideDone ? (
                      <div className="flex flex-col items-center justify-center h-40 gap-3">
                        <div className="text-3xl">✅</div>
                        <div className="text-[14px] font-semibold text-emerald-600">Status updated to "{overrideStatus}"</div>
                        <div className="text-[12px] text-[var(--muted-foreground)]">Timeline updated with Admin override entry.</div>
                      </div>
                    ) : (
                      <>
                        <div className="text-[11px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-3">Select New Status</div>
                        <div className="space-y-2">
                          {ALL_STATUSES.map((s) => (
                            <button
                              key={s}
                              onClick={() => { setOverrideStatus(s); setOverrideConfirm(false); }}
                              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg border transition-all text-left ${overrideStatus === s ? "border-amber-500/50 bg-amber-500/5" : "border-[var(--border)] hover:border-amber-500/30"}`}
                            >
                              <span className="text-[13px] font-medium text-[var(--foreground)]">{s}</span>
                              <Badge status={s} />
                            </button>
                          ))}
                        </div>

                        {overrideStatus && !overrideConfirm && (
                          <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-[12px] text-amber-600 dark:text-amber-400">
                            <span className="font-semibold">Confirm: </span>Override order {o.id} status to "{overrideStatus}"? This action will be logged.
                          </div>
                        )}

                        <div className="mt-4 flex gap-2">
                          <button
                            onClick={() => { if (!overrideConfirm && overrideStatus) { setOverrideConfirm(true); } else if (overrideConfirm) { doOverride(o.id); } }}
                            disabled={!overrideStatus}
                            className={`flex-1 py-2.5 text-[13px] font-semibold rounded-lg disabled:opacity-40 transition-all ${overrideConfirm ? "bg-amber-500 text-white hover:opacity-90" : "bg-[var(--primary)] text-white hover:opacity-90"}`}
                          >
                            {overrideConfirm ? "⚠ Confirm Override" : "Apply Override"}
                          </button>
                          <button onClick={() => setModal({ type: "detail", order: o })} className="px-4 py-2.5 text-[13px] border border-[var(--border)] rounded-lg hover:bg-[var(--muted)] text-[var(--foreground)]">
                            Cancel
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Screen: Agent Management ────────────────────────────────────────────────

function AgentManagementScreen() {
  const [agentList, setAgentList] = useState<AdminAgent[]>(initialAdminAgents);
  const [selected, setSelected] = useState<string | null>(null);
  const [editZone, setEditZone] = useState<string | null>(null);

  const toggleAvailability = (id: string) => {
    setAgentList((prev) => prev.map((a) => {
      if (a.id !== id) return a;
      const newAvail = !a.available;
      return { ...a, available: newAvail, status: newAvail ? "Active" : "Offline" };
    }));
  };

  const saveZone = (id: string, zone: string) => {
    setAgentList((prev) => prev.map((a) => a.id === id ? { ...a, zone } : a));
    setEditZone(null);
  };

  const selectedAgent = agentList.find((a) => a.id === selected);

  return (
    <div className="flex h-full overflow-hidden">
      {/* Table */}
      <div className="flex-1 overflow-auto p-5">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-xl font-semibold text-[var(--foreground)]">Agent Management</h1>
            <p className="text-[13px] text-[var(--muted-foreground)] mt-0.5">{agentList.filter((a) => a.available).length} available · {agentList.length} total</p>
          </div>
        </div>

        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="bg-[var(--muted)] border-b border-[var(--border)]">
                {["Agent ID", "Name", "Email", "Phone", "Zone", "Load", "Completed", "Failed", "OTD %", "Status", "Actions"].map((h) => (
                  <th key={h} className="text-left px-4 py-2.5 font-mono font-medium text-[var(--muted-foreground)] whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {agentList.map((a) => (
                <tr
                  key={a.id}
                  className={`border-b border-[var(--border)] transition-colors cursor-pointer ${selected === a.id ? "bg-[var(--primary)]/5" : "hover:bg-[var(--muted)]"}`}
                  onClick={() => setSelected(selected === a.id ? null : a.id)}
                >
                  <td className="px-4 py-3 font-mono text-[var(--primary)]">{a.id}</td>
                  <td className="px-4 py-3 font-medium text-[var(--foreground)]">{a.name}</td>
                  <td className="px-4 py-3 text-[var(--muted-foreground)]">{a.email}</td>
                  <td className="px-4 py-3 font-mono text-[var(--muted-foreground)]">{a.phone}</td>
                  <td className="px-4 py-3 text-[var(--foreground)]">{a.zone}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-[var(--muted)] rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${(a.deliveries / a.capacity) * 100}%`, backgroundColor: a.deliveries / a.capacity > 0.8 ? "#EF4444" : "#00C49A" }} />
                      </div>
                      <span className="font-mono text-[var(--foreground)]">{a.deliveries}/{a.capacity}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-emerald-600">{a.completedDeliveries}</td>
                  <td className="px-4 py-3 font-mono text-red-500">{a.failedDeliveries}</td>
                  <td className="px-4 py-3 font-mono">
                    <span className={a.onTimeRate >= 95 ? "text-emerald-600" : a.onTimeRate >= 85 ? "text-amber-600" : "text-red-500"}>
                      {a.onTimeRate}%
                    </span>
                  </td>
                  <td className="px-4 py-3"><Badge status={a.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => toggleAvailability(a.id)}
                        className={`px-2 py-1 text-[11px] font-medium rounded border transition-colors ${a.available ? "text-red-500 border-red-500/30 hover:bg-red-500/5" : "text-emerald-500 border-emerald-500/30 hover:bg-emerald-500/5"}`}
                      >
                        {a.available ? "Offline" : "Activate"}
                      </button>
                      <button
                        onClick={() => { setSelected(a.id); setEditZone(a.id); }}
                        className="px-2 py-1 text-[11px] font-medium text-sky-500 border border-sky-500/30 rounded hover:bg-sky-500/5 transition-colors"
                      >
                        Zone
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Agent detail sidebar */}
      {selectedAgent && (
        <div className="w-72 border-l border-[var(--border)] bg-[var(--card)] overflow-auto flex flex-col">
          <div className="px-4 py-3 border-b border-[var(--border)] flex items-center justify-between">
            <span className="text-[13px] font-semibold text-[var(--foreground)]">Agent Profile</span>
            <button onClick={() => { setSelected(null); setEditZone(null); }} className="text-[var(--muted-foreground)] hover:text-[var(--foreground)]">✕</button>
          </div>
          <div className="p-4 space-y-4">
            {/* Avatar + name */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[var(--primary)] flex items-center justify-center text-white text-lg font-bold">
                {selectedAgent.name.split(" ").map((n) => n[0]).join("")}
              </div>
              <div>
                <div className="text-[14px] font-semibold text-[var(--foreground)]">{selectedAgent.name}</div>
                <div className="text-[11px] font-mono text-[var(--muted-foreground)]">{selectedAgent.id}</div>
                <Badge status={selectedAgent.status} />
              </div>
            </div>

            {/* Info grid */}
            <div className="space-y-2 text-[12px]">
              {[
                ["Email", selectedAgent.email],
                ["Phone", selectedAgent.phone],
                ["Zone", selectedAgent.zone],
                ["Today Load", `${selectedAgent.deliveries}/${selectedAgent.capacity}`],
                ["Completed", String(selectedAgent.completedDeliveries)],
                ["Failed", String(selectedAgent.failedDeliveries)],
                ["On-Time Rate", `${selectedAgent.onTimeRate}%`],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between">
                  <span className="text-[var(--muted-foreground)]">{k}</span>
                  <span className={`font-mono font-medium ${k === "On-Time Rate" ? (parseFloat(v) >= 95 ? "text-emerald-600" : "text-amber-600") : "text-[var(--foreground)]"}`}>{v}</span>
                </div>
              ))}
            </div>

            {/* Zone assignment */}
            <div className="border-t border-[var(--border)] pt-4">
              <div className="text-[11px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-2">Zone Assignment</div>
              {editZone === selectedAgent.id ? (
                <div className="space-y-2">
                  <select
                    defaultValue={selectedAgent.zone}
                    id="zone-select"
                    className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[12px] focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
                  >
                    {zones.filter((z) => z.status === "Active").map((z) => <option key={z.id}>{z.name}</option>)}
                  </select>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        const sel = (document.getElementById("zone-select") as HTMLSelectElement)?.value;
                        if (sel) saveZone(selectedAgent.id, sel);
                      }}
                      className="flex-1 py-1.5 text-[11px] font-semibold bg-[var(--primary)] text-white rounded hover:opacity-90"
                    >
                      Save Zone
                    </button>
                    <button onClick={() => setEditZone(null)} className="px-3 py-1.5 text-[11px] border border-[var(--border)] rounded hover:bg-[var(--muted)] text-[var(--foreground)]">Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium text-[var(--foreground)]">{selectedAgent.zone} Zone</span>
                  <button onClick={() => setEditZone(selectedAgent.id)} className="px-3 py-1.5 text-[11px] font-medium border border-[var(--border)] rounded hover:bg-[var(--muted)] text-[var(--foreground)]">Change</button>
                </div>
              )}
            </div>

            {/* Availability */}
            <div className="border-t border-[var(--border)] pt-4">
              <div className="text-[11px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-2">Availability</div>
              <div className="flex items-center justify-between">
                <span className="text-[13px] text-[var(--foreground)]">{selectedAgent.available ? "Available" : "Unavailable"}</span>
                <button
                  onClick={() => toggleAvailability(selectedAgent.id)}
                  className={`px-3 py-1.5 text-[11px] font-semibold rounded transition-all ${selectedAgent.available ? "bg-red-500/10 text-red-500 border border-red-500/30 hover:bg-red-500/15" : "bg-emerald-500/10 text-emerald-600 border border-emerald-500/30 hover:bg-emerald-500/15"}`}
                >
                  {selectedAgent.available ? "Set Offline" : "Set Active"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// CUSTOMER ROLE — Login + Full Customer UI
// ═══════════════════════════════════════════════════════════════════════════════

type Role = "admin" | "customer" | "agent";

type CustScreen =
  | "dashboard"
  | "place-order"
  | "charge-preview"
  | "order-confirmation"
  | "my-orders"
  | "track-order"
  | "failed-delivery"
  | "reschedule"
  | "profile";

// ─── Customer mock data ───────────────────────────────────────────────────────

interface CustomerOrder {
  id: string;
  date: string;
  pickup: string;
  pickupPincode: string;
  destination: string;
  destPincode: string;
  amount: string;
  status: "Order Created" | "Picked Up" | "In Transit" | "Out for Delivery" | "Delivered" | "Failed" | "Rescheduled";
  agent: string;
  failureReason?: string;
  failureAttempt?: number;
  failedAt?: string;
  rescheduledDate?: string;
  rescheduledSlot?: string;
  timeline: { label: string; date: string; time: string; desc: string; done: boolean; active?: boolean }[];
}

const customerOrders: CustomerOrder[] = [
  {
    id: "LM-8821",
    date: "23 Aug 2026",
    pickup: "14B Koramangala 4th Block, Bangalore",
    pickupPincode: "560034",
    destination: "22 MG Road, Indiranagar, Bangalore",
    destPincode: "560038",
    amount: "₹1,240",
    status: "Out for Delivery",
    agent: "Rajan K.",
    timeline: [
      { label: "Order Created", date: "23 Aug 2026", time: "08:02", desc: "Order placed via web portal. Payment of ₹1,240 confirmed.", done: true },
      { label: "Picked Up", date: "23 Aug 2026", time: "10:45", desc: "Package scanned at Koramangala Hub. Weight confirmed: 0.8 kg.", done: true },
      { label: "In Transit", date: "23 Aug 2026", time: "11:10", desc: "Rajan K. departed hub en route to Indiranagar.", done: true },
      { label: "Out for Delivery", date: "23 Aug 2026", time: "14:20", desc: "3rd stop on route. Customer notified via SMS.", done: true, active: true },
      { label: "Delivered", date: "23 Aug 2026", time: "~15:00", desc: "Awaiting delivery confirmation.", done: false },
    ],
  },
  {
    id: "LM-8810",
    date: "21 Aug 2026",
    pickup: "Hub — Whitefield",
    pickupPincode: "560066",
    destination: "45 JP Nagar 5th Phase, Bangalore",
    destPincode: "560078",
    amount: "₹2,200",
    status: "Failed",
    agent: "Sneha D.",
    failureReason: "Customer not home — door locked",
    failureAttempt: 2,
    failedAt: "21 Aug 2026 · 15:20",
    timeline: [
      { label: "Order Created", date: "20 Aug 2026", time: "09:00", desc: "Order placed. Estimated delivery 21 Aug.", done: true },
      { label: "Picked Up", date: "21 Aug 2026", time: "08:30", desc: "Package collected from Whitefield Hub.", done: true },
      { label: "In Transit", date: "21 Aug 2026", time: "09:15", desc: "Agent en route to JP Nagar.", done: true },
      { label: "Out for Delivery", date: "21 Aug 2026", time: "14:55", desc: "Arrived at destination area.", done: true },
      { label: "Failed", date: "21 Aug 2026", time: "15:20", desc: "Delivery failed — customer not home. 2nd attempt.", done: true, active: true },
      { label: "Delivered", date: "—", time: "—", desc: "Pending reschedule.", done: false },
    ],
  },
  {
    id: "LM-8797",
    date: "18 Aug 2026",
    pickup: "Hub — Hebbal",
    pickupPincode: "560024",
    destination: "7 Whitefield Main Rd, Bangalore",
    destPincode: "560066",
    amount: "₹580",
    status: "Delivered",
    agent: "Karan M.",
    timeline: [
      { label: "Order Created", date: "17 Aug 2026", time: "11:00", desc: "Order placed. Prepaid.", done: true },
      { label: "Picked Up", date: "18 Aug 2026", time: "08:45", desc: "Package collected.", done: true },
      { label: "In Transit", date: "18 Aug 2026", time: "09:30", desc: "En route to Whitefield.", done: true },
      { label: "Out for Delivery", date: "18 Aug 2026", time: "12:10", desc: "Last-mile delivery started.", done: true },
      { label: "Delivered", date: "18 Aug 2026", time: "13:02", desc: "Delivered successfully. Signed by customer.", done: true, active: true },
    ],
  },
  {
    id: "LM-8783",
    date: "15 Aug 2026",
    pickup: "Hub — Central",
    pickupPincode: "560001",
    destination: "101 Cunningham Rd, Bangalore",
    destPincode: "560052",
    amount: "₹340",
    status: "Rescheduled",
    agent: "Pradeep S.",
    failureReason: "Gate locked / no access",
    failureAttempt: 1,
    failedAt: "15 Aug 2026 · 10:30",
    rescheduledDate: "25 Aug 2026",
    rescheduledSlot: "14:00–16:00",
    timeline: [
      { label: "Order Created", date: "14 Aug 2026", time: "16:00", desc: "Order placed. COD ₹340.", done: true },
      { label: "Picked Up", date: "15 Aug 2026", time: "08:00", desc: "Package collected from Central Hub.", done: true },
      { label: "In Transit", date: "15 Aug 2026", time: "08:50", desc: "En route.", done: true },
      { label: "Failed", date: "15 Aug 2026", time: "10:30", desc: "Gate locked, no access. 1st attempt.", done: true },
      { label: "Rescheduled", date: "15 Aug 2026", time: "11:00", desc: "Rescheduled to 25 Aug · 14:00–16:00.", done: true, active: true },
      { label: "Delivered", date: "25 Aug 2026", time: "Pending", desc: "Scheduled delivery window: 14:00–16:00.", done: false },
    ],
  },
];

// ─── Place Order form state type ──────────────────────────────────────────────

interface PlaceOrderForm {
  pickupAddress: string;
  pickupPincode: string;
  dropAddress: string;
  dropPincode: string;
  length: string;
  breadth: string;
  height: string;
  weight: string;
  orderType: "B2B" | "B2C";
  paymentType: "Prepaid" | "COD";
}

interface ChargeData {
  form: PlaceOrderForm;
  pickupZone: string;
  dropZone: string;
  zoneType: "Intra-zone" | "Inter-zone";
  actualWeight: number;
  volWeight: number;
  billableWeight: number;
  baseCharge: number;
  weightCharge: number;
  codSurcharge: number;
  total: number;
}

function deriveZone(pincode: string): string {
  const p = parseInt(pincode, 10);
  if (p >= 560001 && p <= 560020) return "Central";
  if (p >= 560030 && p <= 560050) return "South";
  if (p >= 560060 && p <= 560080) return "East";
  return "North";
}

function calcCharges(form: PlaceOrderForm): ChargeData {
  const pickupZone = deriveZone(form.pickupPincode);
  const dropZone = deriveZone(form.dropPincode);
  const zoneType: "Intra-zone" | "Inter-zone" = pickupZone === dropZone ? "Intra-zone" : "Inter-zone";
  const l = parseFloat(form.length) || 10;
  const b = parseFloat(form.breadth) || 10;
  const h = parseFloat(form.height) || 10;
  const actualWeight = parseFloat(form.weight) || 0.5;
  const volWeight = parseFloat(((l * b * h) / 5000).toFixed(2));
  const billableWeight = parseFloat(Math.max(actualWeight, volWeight).toFixed(2));
  const baseCharge = zoneType === "Intra-zone" ? 45 : 70;
  const ratePerKg = zoneType === "Intra-zone" ? 12 : 18;
  const weightCharge = parseFloat((billableWeight * ratePerKg).toFixed(2));
  const codSurcharge = form.paymentType === "COD" ? 25 : 0;
  const total = baseCharge + weightCharge + codSurcharge;
  return { form, pickupZone, dropZone, zoneType, actualWeight, volWeight, billableWeight, baseCharge, weightCharge, codSurcharge, total };
}

// ─── Login Screen ─────────────────────────────────────────────────────────────

function LoginScreen({
  onLogin,
}: {
  onLogin: (role: Role, email: string, password: string) => void;
}) {
  const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [role, setRole] = useState<Role>("customer");
const [showRegister, setShowRegister] = useState(false);



const [registerName, setRegisterName] = useState("");
const [registerEmail, setRegisterEmail] = useState("");
const [registerPhone, setRegisterPhone] = useState("");
const [registerPassword, setRegisterPassword] = useState("");

const handleRegister = async () => {
  if (!registerName || !registerEmail || !registerPassword) {
    alert("Please fill in all required fields.");
    return;
  }

  try {
    const response = await fetch("http://localhost:8080/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: registerName,
        email: registerEmail,
        password: registerPassword,
        role: "customer",
        phone: registerPhone,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || "Registration failed");
      return;
    }

    alert("Registration successful!");

    // Automatically sign in after registration
    onLogin("customer", registerEmail, registerPassword);

  } catch (error) {
    console.error(error);
    alert("Cannot connect to backend. Make sure Spring Boot is running.");
  }
};

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)] p-4">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[var(--primary)] mb-4 shadow-lg shadow-[var(--primary)]/20">
            <svg viewBox="0 0 24 24" className="w-8 h-8 fill-white">
              <path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm13.5-9l1.96 2.5H17V9.5h2.5zm-1.5 9c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-[var(--foreground)] tracking-tight">Last-Mile Delivery Tracker</h1>
          <p className="text-[13px] text-[var(--muted-foreground)] mt-1">Real-time visibility across every delivery</p>
        </div>

        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-7 shadow-sm">
          {!showRegister ? (
            <>
              <h2 className="text-[15px] font-semibold text-[var(--foreground)] mb-5">Sign in to your account</h2>

              {/* Role selector */}
              <div className="mb-5">
                <label className="block text-[11px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-2">Sign in as</label>
                <div className="grid grid-cols-3 gap-2">
                  {(["customer", "agent", "admin"] as Role[]).map((r) => (
                    <button
                      key={r}
                      onClick={() => setRole(r)}
                      className={`py-2.5 rounded-lg border text-[12px] font-medium capitalize transition-all ${
                        role === r
                          ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                          : "border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--primary)]/40 hover:text-[var(--foreground)]"
                      }`}
                    >
                      <div className="text-lg mb-0.5">{r === "customer" ? "🧑" : r === "agent" ? "🛵" : "🖥️"}</div>
                      {r === "customer" ? "Customer" : r === "agent" ? "Delivery Agent" : "Admin"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[12px] font-medium text-[var(--foreground)] mb-1.5">Email address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={role === "customer" ? "priya@example.com" : role === "agent" ? "rajan.k@lastmile.in" : "admin@lastmile.in"}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[13px] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/40 focus:border-[var(--ring)] transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[var(--foreground)] mb-1.5">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[13px] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/40 focus:border-[var(--ring)] transition-all"
                  />
                  <div className="text-right mt-1.5">
                    <button className="text-[11px] text-[var(--primary)] hover:underline">Forgot password?</button>
                  </div>
                </div>
              </div>

              <button
                onClick={() => onLogin(role, email, password)}
                className="w-full mt-5 py-2.5 bg-[var(--primary)] text-white text-[13px] font-semibold rounded-lg hover:opacity-90 transition-opacity shadow-sm shadow-[var(--primary)]/20"
              >
                Sign In →
              </button>

              {role === "customer" && (
                <p className="text-center text-[12px] text-[var(--muted-foreground)] mt-4">
                  New customer?{" "}
                  <button onClick={() => setShowRegister(true)} className="text-[var(--primary)] font-medium hover:underline">
                    Create an account
                  </button>
                </p>
              )}
            </>
          ) : (
            <>
              <h2 className="text-[15px] font-semibold text-[var(--foreground)] mb-5">Create customer account</h2>
              <div className="space-y-3">
  <div>
    <label className="block text-[12px] font-medium text-[var(--foreground)] mb-1">
      Full name
    </label>
    <input
      type="text"
      value={registerName}
      onChange={(e) => setRegisterName(e.target.value)}
      placeholder="Priya Mehta"
      className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[13px] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/40 focus:border-[var(--ring)] transition-all"
    />
  </div>

  <div>
    <label className="block text-[12px] font-medium text-[var(--foreground)] mb-1">
      Email address
    </label>
    <input
      type="email"
      value={registerEmail}
      onChange={(e) => setRegisterEmail(e.target.value)}
      placeholder="priya@example.com"
      className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[13px] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/40 focus:border-[var(--ring)] transition-all"
    />
  </div>

  <div>
    <label className="block text-[12px] font-medium text-[var(--foreground)] mb-1">
      Phone number
    </label>
    <input
      type="tel"
      value={registerPhone}
      onChange={(e) => setRegisterPhone(e.target.value)}
      placeholder="+91 98XXX XXXXX"
      className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[13px] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/40 focus:border-[var(--ring)] transition-all"
    />
  </div>

  <div>
    <label className="block text-[12px] font-medium text-[var(--foreground)] mb-1">
      Password
    </label>
    <input
      type="password"
      value={registerPassword}
      onChange={(e) => setRegisterPassword(e.target.value)}
      placeholder="••••••••"
      className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[13px] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/40 focus:border-[var(--ring)] transition-all"
    />
  </div>
</div>
              
              <button
                onClick={handleRegister}
                className="w-full mt-5 py-2.5 bg-[var(--primary)] text-white text-[13px] font-semibold rounded-lg hover:opacity-90 transition-opacity"
              >
                Register & Sign In
              </button>
              <p className="text-center text-[12px] text-[var(--muted-foreground)] mt-3">
                Already have an account?{" "}
                <button onClick={() => setShowRegister(false)} className="text-[var(--primary)] font-medium hover:underline">Sign in</button>
              </p>
            </>
          )}
        </div>

        <p className="text-center text-[11px] text-[var(--muted-foreground)] mt-5 font-mono">
          LastMile Pro · Bangalore Region · v2.4.1
        </p>
      </div>
    </div>
  );
}

// ─── Customer Sidebar ─────────────────────────────────────────────────────────

const custNavItems: { id: CustScreen; label: string; icon: string }[] = [
  { id: "dashboard", label: "Dashboard", icon: "⬡" },
  { id: "place-order", label: "Place Order", icon: "+" },
  { id: "my-orders", label: "My Orders", icon: "◈" },
  { id: "track-order", label: "Track Order", icon: "◎" },
  { id: "failed-delivery", label: "Failed / Reschedule", icon: "⚠" },
  { id: "profile", label: "Profile", icon: "◑" },
];

function CustomerSidebar({
  active,
  onNavigate,
  onLogout,
  dark,
  onToggleDark,
  user,
}: {
  active: CustScreen;
  onNavigate: (s: CustScreen) => void;
  onLogout: () => void;
  dark: boolean;
  onToggleDark: () => void;
    user: {
    id: number;
    name: string;
    email: string;
    role: string;
    phone?: string;
  };
}) {
  return (
    <aside className="w-56 shrink-0 flex flex-col border-r border-[var(--border)] bg-[var(--card)] h-full">
      <div className="px-5 py-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded bg-[var(--primary)] flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white">
              <path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm13.5-9l1.96 2.5H17V9.5h2.5zm-1.5 9c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" />
            </svg>
          </div>
          <div>
            <div className="text-[13px] font-semibold text-[var(--foreground)] tracking-tight">LastMile Pro</div>
            <div className="text-[10px] font-mono text-[var(--muted-foreground)]">Customer Portal</div>
          </div>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {custNavItems.map((item) => (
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
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded text-[13px] text-red-500 hover:bg-red-500/10 transition-all mt-1"
        >
          <span className="w-4 text-center font-mono text-[12px]">←</span>
          Logout
        </button>
      </nav>
      <div className="p-3 border-t border-[var(--border)] flex items-center justify-between">
        <div className="flex items-center gap-2 text-[12px] text-[var(--muted-foreground)]">
          <div className="w-6 h-6 rounded-full bg-[var(--primary)] flex items-center justify-center text-white text-[10px] font-semibold">P</div>
          <span>{user.name}</span>
        </div>
        <button
          onClick={onToggleDark}
          className="w-7 h-7 rounded flex items-center justify-center hover:bg-[var(--muted)] text-[var(--muted-foreground)] transition-colors"
        >
          {dark ? "☀" : "◐"}
        </button>
      </div>
    </aside>
  );
}

// ─── Customer: Dashboard ──────────────────────────────────────────────────────

function CustDashboard({
  onNavigate,
  orders: myOrders,
  user,
}: {
  onNavigate: (s: CustScreen) => void;
  orders: CustomerOrder[];
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
    phone?: string;
  };
}) {
  const active = myOrders.find((o) => o.status === "Out for Delivery" || o.status === "In Transit");
  const pending = myOrders.filter((o) => !["Delivered"].includes(o.status)).length;

  return (
    <div className="overflow-auto h-full p-5 flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[var(--foreground)]">Welcome back, {user.name} 👋</h1>
          <p className="text-[13px] text-[var(--muted-foreground)] mt-0.5 font-mono">Sunday, 24 Aug 2026</p>
        </div>
        <button
          onClick={() => onNavigate("place-order")}
          className="px-4 py-2 bg-[var(--primary)] text-white text-[13px] font-semibold rounded-lg hover:opacity-90 transition-opacity shadow-sm shadow-[var(--primary)]/20"
        >
          + Place New Order
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Active Orders", value: pending, color: "text-[var(--primary)]", bg: "bg-[var(--primary)]/10" },
          { label: "Delivered", value: myOrders.filter((o) => o.status === "Delivered").length, color: "text-emerald-500", bg: "bg-emerald-500/10" },
          { label: "Failed", value: myOrders.filter((o) => o.status === "Failed").length, color: "text-red-500", bg: "bg-red-500/10" },
          { label: "Rescheduled", value: myOrders.filter((o) => o.status === "Rescheduled").length, color: "text-orange-500", bg: "bg-orange-500/10" },
        ].map((k) => (
          <div key={k.label} className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4">
            <div className={`w-9 h-9 rounded-lg ${k.bg} flex items-center justify-center mb-3`}>
              <span className={`text-lg font-bold ${k.color}`}>{k.value}</span>
            </div>
            <div className="text-[12px] text-[var(--muted-foreground)]">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Active delivery card */}
      {active && (
        <div className="bg-[var(--card)] border border-[var(--primary)]/30 rounded-xl p-5">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="text-[11px] font-mono font-semibold text-[var(--primary)] uppercase tracking-wide mb-1">Active Delivery</div>
              <div className="text-[15px] font-semibold text-[var(--foreground)]">{active.id}</div>
              <div className="text-[12px] text-[var(--muted-foreground)] mt-0.5">{active.destination}</div>
            </div>
            <Badge status={active.status} />
          </div>
          {/* Mini timeline */}
          <div className="flex items-center gap-1 mb-4">
            {["Order Created", "Picked Up", "In Transit", "Out for Delivery", "Delivered"].map((step, i) => {
              const stepIdx = ["Order Created", "Picked Up", "In Transit", "Out for Delivery", "Delivered"].indexOf(active.status);
              const done = i <= stepIdx;
              const curr = i === stepIdx;
              return (
                <div key={step} className="flex items-center flex-1">
                  <div className={`w-full h-1 rounded-full ${done ? "bg-[var(--primary)]" : "bg-[var(--muted)]"} ${curr ? "animate-pulse" : ""}`} />
                  {i === 4 && <div className={`w-3 h-3 rounded-full shrink-0 ${done ? "bg-[var(--primary)]" : "bg-[var(--muted)]"}`} />}
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between text-[12px]">
            <div className="text-[var(--muted-foreground)]">Agent: <span className="font-medium text-[var(--foreground)]">{active.agent}</span></div>
            <div className="text-[var(--muted-foreground)]">ETA: <span className="font-mono font-medium text-[var(--primary)]">~15:00 today</span></div>
            <button onClick={() => onNavigate("track-order")} className="text-[var(--primary)] text-[12px] font-medium hover:underline">
              Track →
            </button>
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => onNavigate("place-order")}
          className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 text-left hover:border-[var(--primary)]/50 transition-all group"
        >
          <div className="text-2xl mb-2">📦</div>
          <div className="text-[13px] font-semibold text-[var(--foreground)] group-hover:text-[var(--primary)] transition-colors">Place New Order</div>
          <div className="text-[11px] text-[var(--muted-foreground)] mt-0.5">Book a pickup & delivery</div>
        </button>
        <button
          onClick={() => onNavigate("track-order")}
          className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 text-left hover:border-[var(--primary)]/50 transition-all group"
        >
          <div className="text-2xl mb-2">🔍</div>
          <div className="text-[13px] font-semibold text-[var(--foreground)] group-hover:text-[var(--primary)] transition-colors">Track Order</div>
          <div className="text-[11px] text-[var(--muted-foreground)] mt-0.5">Real-time delivery status</div>
        </button>
      </div>

      {/* Recent orders */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
          <span className="text-[13px] font-semibold text-[var(--foreground)]">Recent Orders</span>
          <button onClick={() => onNavigate("my-orders")} className="text-[12px] text-[var(--primary)] hover:underline">View all</button>
        </div>
        <table className="w-full text-[12px]">
          <thead>
            <tr className="bg-[var(--muted)] border-b border-[var(--border)]">
              {["Order ID", "Date", "Destination", "Amount", "Status", ""].map((h) => (
                <th key={h} className="text-left px-4 py-2.5 font-mono font-medium text-[var(--muted-foreground)]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {myOrders.slice(0, 3).map((o) => (
              <tr key={o.id} className="border-b border-[var(--border)] hover:bg-[var(--muted)] transition-colors">
                <td className="px-4 py-2.5 font-mono text-[var(--primary)] font-medium">{o.id}</td>
                <td className="px-4 py-2.5 text-[var(--muted-foreground)]">{o.date}</td>
                <td className="px-4 py-2.5 text-[var(--foreground)] max-w-[160px] truncate">{o.destination}</td>
                <td className="px-4 py-2.5 font-mono text-[var(--foreground)]">{o.amount}</td>
                <td className="px-4 py-2.5"><Badge status={o.status} /></td>
                <td className="px-4 py-2.5">
                  <button onClick={() => onNavigate("track-order")} className="text-[11px] text-[var(--primary)] hover:underline">Track</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Customer: Place Order ────────────────────────────────────────────────────

function CustPlaceOrder({
  onNavigate,
  onPreview,
}: {
  onNavigate: (s: CustScreen) => void;
  onPreview: (data: ChargeData) => void;
}) {
  const [form, setForm] = useState<PlaceOrderForm>({
    pickupAddress: "",
    pickupPincode: "",
    dropAddress: "",
    dropPincode: "",
    length: "",
    breadth: "",
    height: "",
    weight: "",
    orderType: "B2C",
    paymentType: "Prepaid",
  });

  const upd = (k: keyof PlaceOrderForm, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handlePreview = () => {
    onPreview(calcCharges(form));
    onNavigate("charge-preview");
  };

  const inputCls = "w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[13px] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/40 focus:border-[var(--ring)] transition-all";
  const labelCls = "block text-[12px] font-medium text-[var(--foreground)] mb-1.5";

  return (
    <div className="overflow-auto h-full p-5">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-[var(--foreground)]">Place New Order</h1>
        <p className="text-[13px] text-[var(--muted-foreground)] mt-0.5">Enter pickup, drop, and package details</p>
      </div>

      <div className="max-w-2xl space-y-6">
        {/* Pickup */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
          <div className="text-[11px] font-mono font-semibold text-[var(--primary)] uppercase tracking-widest mb-4">Pickup Details</div>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className={labelCls}>Pickup Address</label>
              <input className={inputCls} placeholder="Full pickup address" value={form.pickupAddress} onChange={(e) => upd("pickupAddress", e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Pickup Pincode</label>
              <input className={inputCls} placeholder="e.g. 560034" maxLength={6} value={form.pickupPincode} onChange={(e) => upd("pickupPincode", e.target.value)} />
            </div>
          </div>
        </div>

        {/* Drop */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
          <div className="text-[11px] font-mono font-semibold text-sky-500 uppercase tracking-widest mb-4">Drop Details</div>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className={labelCls}>Drop Address</label>
              <input className={inputCls} placeholder="Full delivery address" value={form.dropAddress} onChange={(e) => upd("dropAddress", e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Drop Pincode</label>
              <input className={inputCls} placeholder="e.g. 560001" maxLength={6} value={form.dropPincode} onChange={(e) => upd("dropPincode", e.target.value)} />
            </div>
          </div>
        </div>

        {/* Package */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
          <div className="text-[11px] font-mono font-semibold text-violet-500 uppercase tracking-widest mb-4">Package Dimensions</div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Length (cm)</label>
              <input className={inputCls} type="number" placeholder="e.g. 30" value={form.length} onChange={(e) => upd("length", e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Breadth (cm)</label>
              <input className={inputCls} type="number" placeholder="e.g. 20" value={form.breadth} onChange={(e) => upd("breadth", e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Height (cm)</label>
              <input className={inputCls} type="number" placeholder="e.g. 15" value={form.height} onChange={(e) => upd("height", e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Actual Weight (kg)</label>
              <input className={inputCls} type="number" step="0.1" placeholder="e.g. 1.2" value={form.weight} onChange={(e) => upd("weight", e.target.value)} />
            </div>
          </div>
        </div>

        {/* Order options */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
          <div className="text-[11px] font-mono font-semibold text-amber-500 uppercase tracking-widest mb-4">Order Options</div>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className={labelCls}>Order Type</label>
              <div className="flex gap-2">
                {(["B2B", "B2C"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => upd("orderType", t)}
                    className={`flex-1 py-2.5 rounded-lg border text-[13px] font-medium transition-all ${
                      form.orderType === t ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]" : "border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--primary)]/40"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className={labelCls}>Payment Type</label>
              <div className="flex gap-2">
                {(["Prepaid", "COD"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => upd("paymentType", t)}
                    className={`flex-1 py-2.5 rounded-lg border text-[13px] font-medium transition-all ${
                      form.paymentType === t ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]" : "border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--primary)]/40"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={() => onNavigate("dashboard")}
            className="px-5 py-2.5 text-[13px] font-medium border border-[var(--border)] rounded-lg hover:bg-[var(--muted)] transition-colors text-[var(--foreground)]"
          >
            Cancel
          </button>
          <button
            onClick={handlePreview}
            className="px-6 py-2.5 text-[13px] font-semibold bg-[var(--primary)] text-white rounded-lg hover:opacity-90 transition-opacity shadow-sm shadow-[var(--primary)]/20"
          >
            Preview Charges →
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Customer: Charge Preview ─────────────────────────────────────────────────

function CustChargePreview({
  data,
  onNavigate,
  onConfirm,
}: {
  data: ChargeData | null;
  onNavigate: (s: CustScreen) => void;
  onConfirm: (orderId: string, total: number) => void;
}) {
  if (!data) return (
    <div className="h-full flex items-center justify-center text-[var(--muted-foreground)] text-[13px]">
      No charge data. <button onClick={() => onNavigate("place-order")} className="ml-2 text-[var(--primary)] hover:underline">Go back</button>
    </div>
  );

  const handleConfirm = async () => {
  try {
    const orderNumber = `LM-${9000 + Math.floor(Math.random() * 200)}`;

    const response = await fetch("http://localhost:8080/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        orderNumber,
        customer: "Test Customer",
        pickupAddress: data.form.pickupAddress,
        dropAddress: data.form.dropAddress,
        pickupZone: data.pickupZone,
        dropZone: data.dropZone,
        orderType: data.form.orderType,
        paymentType: data.form.paymentType,
        weight: data.billableWeight,
        agent: "Unassigned",
        status: "Order Created",
        value: String(data.total),
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Order creation failed:", errorText);
      alert("Failed to create order. Please try again.");
      return;
    }

    const savedOrder = await response.json();

    console.log("Order saved successfully:", savedOrder);

    onConfirm(savedOrder.orderNumber, data.total);
    onNavigate("order-confirmation");
  } catch (error) {
    console.error("Cannot connect to backend:", error);
    alert("Cannot connect to backend. Make sure Spring Boot is running.");
  }
};

  const rows = [
    { label: "Pickup Zone", value: data.pickupZone, mono: false },
    { label: "Drop Zone", value: data.dropZone, mono: false },
    { label: "Zone Type", value: data.zoneType, highlight: data.zoneType === "Inter-zone" },
    { label: "Order Type", value: data.form.orderType, mono: false },
    { label: "Payment Type", value: data.form.paymentType, mono: false },
    null,
    { label: "Actual Weight", value: `${data.actualWeight} kg`, mono: true },
    { label: "Volumetric Weight", value: `${data.volWeight} kg`, mono: true },
    { label: "Billable Weight", value: `${data.billableWeight} kg`, bold: true, mono: true },
    null,
    { label: "Base Charge", value: `₹${data.baseCharge}`, mono: true },
    { label: "Weight Charge", value: `₹${data.weightCharge}`, mono: true },
    { label: "COD Surcharge", value: `₹${data.codSurcharge}`, mono: true },
  ];

  return (
    <div className="overflow-auto h-full p-5">
      <div className="mb-6">
        <button onClick={() => onNavigate("place-order")} className="text-[12px] text-[var(--muted-foreground)] hover:text-[var(--foreground)] mb-2 flex items-center gap-1">
          ← Edit order details
        </button>
        <h1 className="text-xl font-semibold text-[var(--foreground)]">Charge Preview</h1>
        <p className="text-[13px] text-[var(--muted-foreground)] mt-0.5">Review the charge breakdown before confirming</p>
      </div>

      <div className="max-w-md">
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
          <div className="px-5 py-3 border-b border-[var(--border)] bg-[var(--muted)]">
            <span className="text-[11px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-widest">Charge Breakdown</span>
          </div>
          <div className="p-5 space-y-1">
            {rows.map((row, i) =>
              row === null ? (
                <div key={i} className="h-px bg-[var(--border)] my-3" />
              ) : (
                <div key={row.label} className={`flex justify-between py-1.5 text-[13px] ${row.bold ? "font-semibold" : ""}`}>
                  <span className="text-[var(--muted-foreground)]">{row.label}</span>
                  <span className={`${row.mono ? "font-mono" : ""} ${row.highlight ? "text-amber-500 font-medium" : "text-[var(--foreground)]"}`}>
                    {row.value}
                  </span>
                </div>
              )
            )}
            <div className="h-px bg-[var(--border)] my-3" />
            <div className="flex justify-between py-2 text-[15px] font-bold">
              <span className="text-[var(--foreground)]">Total Charge</span>
              <span className="text-[var(--primary)] font-mono">₹{data.total}</span>
            </div>
          </div>
        </div>

        {/* Addresses recap */}
        <div className="mt-4 bg-[var(--muted)] rounded-xl p-4 space-y-2 text-[12px]">
          <div className="flex gap-3">
            <span className="text-[var(--primary)] font-mono font-semibold w-14 shrink-0">PICKUP</span>
            <span className="text-[var(--foreground)]">{data.form.pickupAddress || "—"} · {data.form.pickupPincode}</span>
          </div>
          <div className="flex gap-3">
            <span className="text-sky-500 font-mono font-semibold w-14 shrink-0">DROP</span>
            <span className="text-[var(--foreground)]">{data.form.dropAddress || "—"} · {data.form.dropPincode}</span>
          </div>
        </div>

        <div className="flex gap-3 mt-5">
          <button onClick={() => onNavigate("place-order")} className="px-5 py-2.5 text-[13px] border border-[var(--border)] rounded-lg hover:bg-[var(--muted)] text-[var(--foreground)] transition-colors">
            Edit Order
          </button>
          <button onClick={handleConfirm} className="flex-1 py-2.5 text-[13px] font-semibold bg-[var(--primary)] text-white rounded-lg hover:opacity-90 transition-opacity">
            Confirm Order →
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Customer: Order Confirmation ─────────────────────────────────────────────

function CustOrderConfirmation({
  orderId,
  total,
  chargeData,
  onNavigate,
}: {
  orderId: string;
  total: number;
  chargeData: ChargeData | null;
  onNavigate: (s: CustScreen) => void;
}) {
  return (
    <div className="overflow-auto h-full p-5 flex items-center justify-center">
      <div className="max-w-md w-full text-center">
        <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
          ✅
        </div>
        <h1 className="text-2xl font-bold text-[var(--foreground)] mb-1">Order Confirmed!</h1>
        <p className="text-[13px] text-[var(--muted-foreground)] mb-6">Your shipment has been booked and is awaiting pickup.</p>

        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 text-left mb-5">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-widest">Order Details</span>
            <Badge status="Order Created" />
          </div>
          <div className="space-y-2.5 text-[13px]">
            {[
              { k: "Order ID", v: orderId, mono: true, highlight: true },
              { k: "Date", v: "24 Aug 2026", mono: false },
              { k: "Pickup Zone", v: chargeData?.pickupZone ?? "—", mono: false },
              { k: "Drop Zone", v: chargeData?.dropZone ?? "—", mono: false },
              { k: "Pickup Address", v: chargeData?.form.pickupAddress || "—", mono: false },
              { k: "Drop Address", v: chargeData?.form.dropAddress || "—", mono: false },
              { k: "Payment", v: chargeData?.form.paymentType ?? "Prepaid", mono: false },
              { k: "Total Charge", v: `₹${total}`, mono: true, highlight: true },
            ].map(({ k, v, mono, highlight }) => (
              <div key={k} className="flex justify-between">
                <span className="text-[var(--muted-foreground)]">{k}</span>
                <span className={`${mono ? "font-mono" : ""} ${highlight ? "text-[var(--primary)] font-semibold" : "text-[var(--foreground)]"}`}>{v}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 text-[12px] text-amber-600 dark:text-amber-400 mb-6 text-left">
          <span className="font-semibold">What happens next?</span> Our agent will pick up your package within 2–4 hours. You will receive an SMS confirmation shortly.
        </div>

        <div className="flex gap-3">
          <button onClick={() => onNavigate("track-order")} className="flex-1 py-2.5 text-[13px] font-semibold bg-[var(--primary)] text-white rounded-lg hover:opacity-90 transition-opacity">
            Track Order
          </button>
          <button onClick={() => onNavigate("my-orders")} className="flex-1 py-2.5 text-[13px] font-medium border border-[var(--border)] rounded-lg hover:bg-[var(--muted)] text-[var(--foreground)] transition-colors">
            My Orders
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Customer: My Orders ──────────────────────────────────────────────────────

function CustMyOrders({
  orders: myOrders,
  onNavigate,
  onSelectOrder,
}: {
  orders: CustomerOrder[];
  onNavigate: (s: CustScreen) => void;
  onSelectOrder: (id: string) => void;
}) {
  const [filter, setFilter] = useState("All");
  const statuses = ["All", "Out for Delivery", "In Transit", "Delivered", "Failed", "Rescheduled"];
  const filtered = filter === "All" ? myOrders : myOrders.filter((o) => o.status === filter);

  return (
    <div className="overflow-auto h-full p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl font-semibold text-[var(--foreground)]">My Orders</h1>
          <p className="text-[13px] text-[var(--muted-foreground)] mt-0.5">{myOrders.length} total orders</p>
        </div>
        <button onClick={() => onNavigate("place-order")} className="px-4 py-2 bg-[var(--primary)] text-white text-[13px] font-semibold rounded-lg hover:opacity-90 transition-opacity">
          + New Order
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {statuses.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1 text-[12px] font-mono rounded-full border transition-all ${
              filter === s ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]" : "border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--primary)]/40"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="bg-[var(--muted)] border-b border-[var(--border)]">
              {["Order ID", "Date", "Pickup", "Destination", "Amount", "Status", "Actions"].map((h) => (
                <th key={h} className="text-left px-4 py-2.5 font-mono font-medium text-[var(--muted-foreground)] whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => (
              <tr key={o.id} className="border-b border-[var(--border)] hover:bg-[var(--muted)] transition-colors">
                <td className="px-4 py-3 font-mono text-[var(--primary)] font-medium">{o.id}</td>
                <td className="px-4 py-3 text-[var(--muted-foreground)]">{o.date}</td>
                <td className="px-4 py-3 text-[var(--foreground)] max-w-[120px] truncate">{o.pickup}</td>
                <td className="px-4 py-3 text-[var(--foreground)] max-w-[160px] truncate">{o.destination}</td>
                <td className="px-4 py-3 font-mono text-[var(--foreground)]">{o.amount}</td>
                <td className="px-4 py-3"><Badge status={o.status} /></td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => { onSelectOrder(o.id); onNavigate("track-order"); }}
                      className="text-[11px] text-[var(--primary)] hover:underline font-medium"
                    >
                      Track
                    </button>
                    {o.status === "Failed" && (
                      <button
                        onClick={() => { onSelectOrder(o.id); onNavigate("failed-delivery"); }}
                        className="text-[11px] text-red-500 hover:underline font-medium"
                      >
                        Reschedule
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-10 text-[var(--muted-foreground)] text-[13px]">No orders found.</div>
        )}
      </div>
    </div>
  );
}

// ─── Customer: Track Order ────────────────────────────────────────────────────

function CustTrackOrder({
  orders: myOrders,
  selectedOrderId,
  onNavigate,
  onSelectOrder,
}: {
  orders: CustomerOrder[];
  selectedOrderId: string | null;
  onNavigate: (s: CustScreen) => void;
  onSelectOrder: (id: string) => void;
}) {
  const [inputId, setInputId] = useState(selectedOrderId ?? "");
  const order = myOrders.find((o) => o.id === (selectedOrderId ?? inputId)) ?? myOrders[0];

  return (
    <div className="overflow-auto h-full p-5">
      <div className="mb-5">
        <h1 className="text-xl font-semibold text-[var(--foreground)]">Track Order</h1>
        <p className="text-[13px] text-[var(--muted-foreground)] mt-0.5">Real-time delivery tracking</p>
      </div>

      {/* Search bar */}
      <div className="flex gap-2 mb-6 max-w-sm">
        <input
          className="flex-1 px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[13px] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/40 focus:border-[var(--ring)] font-mono"
          placeholder="Enter Order ID e.g. LM-8821"
          value={inputId}
          onChange={(e) => setInputId(e.target.value)}
        />
        <button
          onClick={() => onSelectOrder(inputId)}
          className="px-4 py-2.5 bg-[var(--primary)] text-white text-[13px] font-semibold rounded-lg hover:opacity-90"
        >
          Track
        </button>
      </div>

      {/* Quick select */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {myOrders.map((o) => (
          <button
            key={o.id}
            onClick={() => { onSelectOrder(o.id); setInputId(o.id); }}
            className={`px-3 py-1 text-[11px] font-mono rounded-full border transition-all ${
              order?.id === o.id ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]" : "border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--primary)]/40"
            }`}
          >
            {o.id}
          </button>
        ))}
      </div>

      {order && (
        <div className="flex gap-5">
          {/* Timeline */}
          <div className="flex-1 bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
            <div className="flex items-center gap-3 mb-5">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[15px] font-bold text-[var(--foreground)]">{order.id}</span>
                  <Badge status={order.status} />
                </div>
                <div className="text-[12px] text-[var(--muted-foreground)] mt-0.5">{order.destination}</div>
              </div>
            </div>
            <div className="relative">
              <div className="absolute left-5 top-5 bottom-5 w-px bg-[var(--border)]" />
              {order.timeline.map((t, i) => (
                <div key={i} className={`flex gap-4 pb-6 ${!t.done && !t.active ? "opacity-35" : ""}`}>
                  <div className={`relative z-10 w-10 h-10 rounded-full border-2 flex items-center justify-center text-sm shrink-0 ${
                    t.active
                      ? "border-[var(--primary)] bg-[var(--primary)]/10"
                      : t.done
                      ? "border-emerald-500 bg-emerald-500/10"
                      : "border-[var(--border)] bg-[var(--muted)]"
                  }`}>
                    {t.done && !t.active ? "✓" : t.active ? "◉" : "○"}
                  </div>
                  <div className="pt-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-[13px] font-semibold ${t.active ? "text-[var(--primary)]" : "text-[var(--foreground)]"}`}>{t.label}</span>
                      {t.active && <span className="text-[10px] font-mono bg-[var(--primary)]/15 text-[var(--primary)] px-1.5 py-0.5 rounded">CURRENT</span>}
                    </div>
                    <div className="text-[12px] text-[var(--muted-foreground)] mt-0.5">{t.desc}</div>
                    <div className="text-[11px] font-mono text-[var(--muted-foreground)] mt-0.5">{t.date} · {t.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order info sidebar */}
          <div className="w-64 space-y-4">
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4">
              <div className="text-[11px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-3">Shipment Info</div>
              <div className="space-y-2 text-[12px]">
                {[
                  ["Agent", order.agent],
                  ["Pickup", order.pickup],
                  ["Destination", order.destination],
                  ["Amount", order.amount],
                  ["Pickup PIN", order.pickupPincode],
                  ["Drop PIN", order.destPincode],
                ].map(([k, v]) => (
                  <div key={k}>
                    <div className="text-[var(--muted-foreground)] font-mono">{k}</div>
                    <div className="text-[var(--foreground)] font-medium truncate">{v}</div>
                  </div>
                ))}
              </div>
            </div>

            {order.status === "Failed" && (
              <button
                onClick={() => onNavigate("failed-delivery")}
                className="w-full py-2.5 text-[13px] font-semibold bg-red-500 text-white rounded-xl hover:opacity-90 transition-opacity"
              >
                Reschedule Delivery
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Customer: Failed Delivery ────────────────────────────────────────────────

function CustFailedDelivery({
  orders: myOrders,
  selectedOrderId,
  onNavigate,
}: {
  orders: CustomerOrder[];
  selectedOrderId: string | null;
  onNavigate: (s: CustScreen) => void;
}) {
  const failed = myOrders.filter((o) => o.status === "Failed" || o.status === "Rescheduled");
  const [selected, setSelected] = useState(selectedOrderId ?? failed[0]?.id ?? null);
  const order = failed.find((o) => o.id === selected);

  return (
    <div className="flex h-full overflow-hidden">
      {/* List */}
      <div className="w-80 border-r border-[var(--border)] bg-[var(--card)] flex flex-col">
        <div className="px-4 py-3 border-b border-[var(--border)]">
          <div className="text-[13px] font-semibold text-[var(--foreground)]">Failed Deliveries</div>
          <div className="text-[11px] font-mono text-[var(--muted-foreground)] mt-0.5">{failed.length} orders</div>
        </div>
        <div className="flex-1 overflow-auto p-3 space-y-2">
          {failed.map((o) => (
            <button
              key={o.id}
              onClick={() => setSelected(o.id)}
              className={`w-full text-left p-3 rounded-lg border transition-all ${
                selected === o.id ? "border-red-500/40 bg-red-500/5" : "border-[var(--border)] hover:border-red-500/30 hover:bg-[var(--muted)]"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[12px] font-mono font-semibold text-red-500">{o.id}</span>
                <Badge status={o.status} />
              </div>
              <div className="text-[11px] text-[var(--foreground)] mb-0.5">{o.destination}</div>
              {o.failureReason && <div className="text-[11px] font-mono text-red-400">{o.failureReason}</div>}
              {o.failedAt && <div className="text-[10px] text-[var(--muted-foreground)] mt-1">Failed: {o.failedAt}</div>}
            </button>
          ))}
          {failed.length === 0 && (
            <div className="text-center py-10 text-[var(--muted-foreground)] text-[12px]">No failed deliveries.</div>
          )}
        </div>
      </div>

      {/* Detail */}
      <div className="flex-1 overflow-auto p-5">
        {!order ? (
          <div className="h-full flex items-center justify-center text-[var(--muted-foreground)] text-[13px]">Select an order</div>
        ) : (
          <div className="max-w-lg">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center text-2xl">⚠️</div>
              <div>
                <div className="text-[15px] font-semibold text-[var(--foreground)]">{order.id}</div>
                <div className="text-[12px] text-[var(--muted-foreground)]">{order.destination}</div>
              </div>
              <div className="ml-auto"><Badge status={order.status} /></div>
            </div>

            <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4 mb-5 space-y-2 text-[13px]">
              {[
                ["Failure Reason", order.failureReason ?? "—"],
                ["Attempt Number", `${order.failureAttempt ?? 1} of 3`],
                ["Failed At", order.failedAt ?? "—"],
                ["Agent", order.agent],
              ].map(([k, v]) => (
                <div key={k as string} className="flex justify-between">
                  <span className="text-[var(--muted-foreground)]">{k}</span>
                  <span className="text-[var(--foreground)] font-medium">{v}</span>
                </div>
              ))}
            </div>

            {order.status === "Rescheduled" && (
              <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4 mb-5 text-[13px]">
                <div className="flex items-center gap-2 text-orange-500 font-semibold mb-1">
                  <span>📅</span> Already Rescheduled
                </div>
                <div className="text-[var(--foreground)]">
                  New delivery: <span className="font-mono font-medium">{order.rescheduledDate} · {order.rescheduledSlot}</span>
                </div>
              </div>
            )}

            {order.status === "Failed" && (
              <button
                onClick={() => onNavigate("reschedule")}
                className="w-full py-3 bg-[var(--primary)] text-white text-[13px] font-semibold rounded-xl hover:opacity-90 transition-opacity"
              >
                Reschedule Delivery →
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Customer: Reschedule ─────────────────────────────────────────────────────

function CustReschedule({
  orders: myOrders,
  selectedOrderId,
  onNavigate,
  onReschedule,
}: {
  orders: CustomerOrder[];
  selectedOrderId: string | null;
  onNavigate: (s: CustScreen) => void;
  onReschedule: (orderId: string, date: string, slot: string) => void;
}) {
  const failedOrder = myOrders.find((o) => o.id === selectedOrderId && o.status === "Failed")
    ?? myOrders.find((o) => o.status === "Failed");
  const [date, setDate] = useState("2026-08-25");
  const [slot, setSlot] = useState("10:00–12:00");
  const [done, setDone] = useState(false);

  if (!failedOrder) return (
    <div className="h-full flex items-center justify-center">
      <div className="text-center">
        <div className="text-2xl mb-2">✅</div>
        <div className="text-[var(--foreground)] font-semibold">No failed orders to reschedule.</div>
        <button onClick={() => onNavigate("my-orders")} className="mt-3 text-[var(--primary)] text-[13px] hover:underline">View My Orders</button>
      </div>
    </div>
  );

  if (done) return (
    <div className="h-full flex items-center justify-center p-5">
      <div className="max-w-sm w-full text-center">
        <div className="w-16 h-16 bg-orange-500/10 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">📅</div>
        <h2 className="text-xl font-bold text-[var(--foreground)] mb-1">Rescheduled!</h2>
        <p className="text-[13px] text-[var(--muted-foreground)] mb-5">
          Order <span className="font-mono text-[var(--primary)]">{failedOrder.id}</span> has been rescheduled to <span className="font-semibold">{date} · {slot}</span>.
        </p>
        <Badge status="Rescheduled" />
        <div className="flex gap-3 mt-6">
          <button onClick={() => onNavigate("track-order")} className="flex-1 py-2.5 text-[13px] font-semibold bg-[var(--primary)] text-white rounded-xl hover:opacity-90">
            Track Order
          </button>
          <button onClick={() => onNavigate("my-orders")} className="flex-1 py-2.5 text-[13px] border border-[var(--border)] rounded-xl hover:bg-[var(--muted)] text-[var(--foreground)]">
            My Orders
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="overflow-auto h-full p-5">
      <div className="mb-6">
        <button onClick={() => onNavigate("failed-delivery")} className="text-[12px] text-[var(--muted-foreground)] hover:text-[var(--foreground)] mb-2 flex items-center gap-1">
          ← Back to failed orders
        </button>
        <h1 className="text-xl font-semibold text-[var(--foreground)]">Reschedule Delivery</h1>
        <p className="text-[13px] text-[var(--muted-foreground)] mt-0.5">Choose a new date and time slot</p>
      </div>

      <div className="max-w-md space-y-5">
        {/* Order recap */}
        <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-[12px] font-mono font-semibold text-red-500">{failedOrder.id}</div>
            <div className="text-[13px] text-[var(--foreground)] mt-0.5 truncate max-w-[240px]">{failedOrder.destination}</div>
            <div className="text-[11px] text-[var(--muted-foreground)] mt-0.5">{failedOrder.failureReason}</div>
          </div>
          <Badge status="Failed" />
        </div>

        {/* Date picker */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
          <label className="block text-[12px] font-medium text-[var(--foreground)] mb-2">New Delivery Date</label>
          <input
            type="date"
            value={date}
            min="2026-08-25"
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[13px] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/40 focus:border-[var(--ring)] transition-all"
          />
        </div>

        {/* Time slots */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
          <label className="block text-[12px] font-medium text-[var(--foreground)] mb-3">Available Time Slots</label>
          <div className="grid grid-cols-2 gap-2">
            {["08:00–10:00", "10:00–12:00", "12:00–14:00", "14:00–16:00", "16:00–18:00", "18:00–20:00"].map((s) => (
              <button
                key={s}
                onClick={() => setSlot(s)}
                className={`py-3 text-[12px] font-mono rounded-lg border transition-all ${
                  slot === s
                    ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)] font-semibold"
                    : "border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--primary)]/50"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={() => onNavigate("failed-delivery")}
            className="px-5 py-2.5 text-[13px] font-medium border border-[var(--border)] rounded-xl hover:bg-[var(--muted)] text-[var(--foreground)] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => { onReschedule(failedOrder.id, date, slot); setDone(true); }}
            className="flex-1 py-2.5 text-[13px] font-semibold bg-[var(--primary)] text-white rounded-xl hover:opacity-90 transition-opacity"
          >
            Confirm Reschedule →
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Customer: Profile ────────────────────────────────────────────────────────

function CustProfile({
  onLogout,
  user,
}: {
  onLogout: () => void;
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
    phone?: string;
  };
}) {
  return (
    <div className="overflow-auto h-full p-5">
      <h1 className="text-xl font-semibold text-[var(--foreground)] mb-6">My Profile</h1>
      <div className="max-w-md space-y-5">
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[var(--primary)] flex items-center justify-center text-white text-2xl font-bold">P</div>
          <div>
            <div className="text-[15px] font-semibold text-[var(--foreground)]">{user.name}</div>
            <div className="text-[13px] text-[var(--muted-foreground)]">{user.email}</div>
            <div className="text-[12px] font-mono text-[var(--muted-foreground)] mt-0.5">{user.phone || "Not provided"} · Customer since Aug 2025</div>
          </div>
        </div>
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 space-y-3">
          <div className="text-[11px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-2">Account Details</div>
          {[
            { label: "Full Name", value: user.name },
            { label: "Email", value: user.email },
            { label: "Phone", value: user.phone || "Not provided" },
            { label: "Default Address", value: "14B Koramangala 4th Block, Bangalore 560034" },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between text-[13px]">
              <span className="text-[var(--muted-foreground)]">{label}</span>
              <span className="text-[var(--foreground)] font-medium">{value}</span>
            </div>
          ))}
        </div>
        <button onClick={onLogout} className="w-full py-2.5 text-[13px] font-semibold text-red-500 border border-red-500/30 rounded-xl hover:bg-red-500/5 transition-colors">
          Sign Out
        </button>
      </div>
    </div>
  );
}

// ─── Customer App Shell ───────────────────────────────────────────────────────

function CustomerApp({
  onLogout,
  dark,
  onToggleDark,
  user,
}: {
  onLogout: () => void;
  dark: boolean;
  onToggleDark: () => void;
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
    phone?: string;
  };
}) {
  const [screen, setScreen] = useState<CustScreen>("dashboard");
  const [orders, setOrders] = useState<CustomerOrder[]>(customerOrders);
  const [chargeData, setChargeData] = useState<ChargeData | null>(null);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);
  const [confirmedTotal, setConfirmedTotal] = useState(0);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const navigate = (s: CustScreen) => setScreen(s);

  const handleConfirmOrder = (id: string, total: number) => {
    setConfirmedOrderId(id);
    setConfirmedTotal(total);
    const newOrder: CustomerOrder = {
      id,
      date: "24 Aug 2026",
      pickup: chargeData?.form.pickupAddress ?? "—",
      pickupPincode: chargeData?.form.pickupPincode ?? "—",
      destination: chargeData?.form.dropAddress ?? "—",
      destPincode: chargeData?.form.dropPincode ?? "—",
      amount: `₹${total}`,
      status: "Order Created",
      agent: "Unassigned",
      timeline: [
        { label: "Order Created", date: "24 Aug 2026", time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }), desc: "Order placed. Awaiting agent assignment.", done: true, active: true },
        { label: "Picked Up", date: "—", time: "—", desc: "Pending pickup.", done: false },
        { label: "In Transit", date: "—", time: "—", desc: "Pending.", done: false },
        { label: "Out for Delivery", date: "—", time: "—", desc: "Pending.", done: false },
        { label: "Delivered", date: "—", time: "—", desc: "Pending.", done: false },
      ],
    };
    setOrders((prev) => [newOrder, ...prev]);
    setSelectedOrderId(id);
  };

  const handleReschedule = (orderId: string, date: string, slot: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, status: "Rescheduled", rescheduledDate: date, rescheduledSlot: slot }
          : o
      )
    );
    setSelectedOrderId(orderId);
  };

  const renderScreen = () => {
    switch (screen) {
      case "dashboard":
        return (
          <CustDashboard
            onNavigate={navigate}
            orders={orders}
            user={user}
          />
        );

      case "place-order":
        return <CustPlaceOrder onNavigate={navigate} onPreview={setChargeData} />;

      case "charge-preview":
        return (
          <CustChargePreview
            data={chargeData}
            onNavigate={navigate}
            onConfirm={handleConfirmOrder}
          />
        );

      case "order-confirmation":
        return (
          <CustOrderConfirmation
            orderId={confirmedOrderId ?? "LM-9001"}
            total={confirmedTotal}
            chargeData={chargeData}
            onNavigate={navigate}
          />
        );

      case "my-orders":
        return (
          <CustMyOrders
            orders={orders}
            onNavigate={navigate}
            onSelectOrder={setSelectedOrderId}
          />
        );

      case "track-order":
        return (
          <CustTrackOrder
            orders={orders}
            selectedOrderId={selectedOrderId}
            onNavigate={navigate}
            onSelectOrder={setSelectedOrderId}
          />
        );

      case "failed-delivery":
        return (
          <CustFailedDelivery
            orders={orders}
            selectedOrderId={selectedOrderId}
            onNavigate={navigate}
          />
        );

      case "reschedule":
        return (
          <CustReschedule
            orders={orders}
            selectedOrderId={selectedOrderId}
            onNavigate={navigate}
            onReschedule={handleReschedule}
          />
        );

      case "profile":
        return <CustProfile onLogout={onLogout} user={user} />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden" style={{ background: "var(--background)" }}>
      <CustomerSidebar
  active={screen}
  onNavigate={navigate}
  onLogout={onLogout}
  dark={dark}
  onToggleDark={onToggleDark}
  user={user}
/>
      <main className="flex-1 overflow-hidden">{renderScreen()}</main>
    </div>
  );

}

// ═══════════════════════════════════════════════════════════════════════════════
// DELIVERY AGENT ROLE — Full Agent UI
// ═══════════════════════════════════════════════════════════════════════════════

type AgentScreen = "dashboard" | "assigned-orders" | "order-details" | "history" | "failed" | "profile";

// ─── Agent order data model ───────────────────────────────────────────────────

interface AgentOrder {
  id: string;
  customer: string;
  customerPhone: string;
  customerEmail: string;
  pickupAddress: string;
  pickupPincode: string;
  pickupZone: string;
  dropAddress: string;
  dropPincode: string;
  dropZone: string;
  orderType: "B2B" | "B2C";
  paymentType: "Prepaid" | "COD";
  codAmount: number;
  weight: number;
  length: number;
  breadth: number;
  height: number;
  volWeight: number;
  billableWeight: number;
  status: string;
  eta: string;
  date: string;
  attempts: number;
  failureReason?: string;
  failureNotes?: string;
  rescheduleStatus?: "Awaiting Customer" | "Rescheduled" | "Reassigned";
  timeline: { label: string; time: string; detail: string; admin?: boolean }[];
}

const STATUS_NEXT: Record<string, string> = {
  "Order Created": "Picked Up",
  "Picked Up": "In Transit",
  "In Transit": "Out for Delivery",
  "Out for Delivery": "Delivered",
};

const STATUS_NEXT_LABEL: Record<string, string> = {
  "Order Created": "Mark Picked Up",
  "Picked Up": "Mark In Transit",
  "In Transit": "Mark Out for Delivery",
  "Out for Delivery": "Mark Delivered",
};

const initialAgentOrders: AgentOrder[] = [
  {
    id: "LM-8821", customer: "Priya Mehta", customerPhone: "+91 98200 11111", customerEmail: "priya@example.com",
    pickupAddress: "Koramangala Hub, 80 Feet Rd", pickupPincode: "560034", pickupZone: "South",
    dropAddress: "14B Koramangala 4th Block, Bangalore", dropPincode: "560034", dropZone: "South",
    orderType: "B2C", paymentType: "Prepaid", codAmount: 0,
    weight: 0.8, length: 25, breadth: 20, height: 10, volWeight: 1.0, billableWeight: 1.0,
    status: "In Transit", eta: "14:45", date: "24 Aug 2026", attempts: 1,
    timeline: [
      { label: "Order Created", time: "08:02", detail: "Order placed by Priya Mehta via web portal." },
      { label: "Picked Up", time: "10:45", detail: "Package scanned at Koramangala Hub. Weight: 0.8 kg." },
      { label: "In Transit", time: "11:10", detail: "Rajan K. departed hub." },
    ],
  },
  {
    id: "LM-8836", customer: "Nisha Kapoor", customerPhone: "+91 98200 44444", customerEmail: "nisha@example.com",
    pickupAddress: "Koramangala Hub, 80 Feet Rd", pickupPincode: "560034", pickupZone: "South",
    dropAddress: "8 Jayanagar 4th Block, Bangalore", dropPincode: "560041", dropZone: "South",
    orderType: "B2C", paymentType: "COD", codAmount: 899,
    weight: 1.2, length: 30, breadth: 20, height: 15, volWeight: 1.8, billableWeight: 1.8,
    status: "Out for Delivery", eta: "15:30", date: "24 Aug 2026", attempts: 1,
    timeline: [
      { label: "Order Created", time: "07:30", detail: "COD order placed." },
      { label: "Picked Up", time: "10:00", detail: "Collected from Koramangala Hub." },
      { label: "In Transit", time: "10:30", detail: "En route to Jayanagar." },
      { label: "Out for Delivery", time: "14:10", detail: "Final leg. Customer notified." },
    ],
  },
  {
    id: "LM-8840", customer: "Suresh Babu", customerPhone: "+91 98200 55555", customerEmail: "suresh@example.com",
    pickupAddress: "Koramangala Hub, 80 Feet Rd", pickupPincode: "560034", pickupZone: "South",
    dropAddress: "33 BTM Layout 2nd Stage, Bangalore", dropPincode: "560076", dropZone: "South",
    orderType: "B2B", paymentType: "Prepaid", codAmount: 0,
    weight: 3.5, length: 40, breadth: 35, height: 25, volWeight: 7.0, billableWeight: 7.0,
    status: "Order Created", eta: "17:00", date: "24 Aug 2026", attempts: 0,
    timeline: [
      { label: "Order Created", time: "12:00", detail: "B2B order assigned to Rajan K." },
    ],
  },
  {
    id: "LM-8831", customer: "Deepa Nair", customerPhone: "+91 98200 22222", customerEmail: "deepa@example.com",
    pickupAddress: "Koramangala Hub, 80 Feet Rd", pickupPincode: "560034", pickupZone: "South",
    dropAddress: "22 HSR Layout Sector 2, Bangalore", dropPincode: "560102", dropZone: "South",
    orderType: "B2C", paymentType: "COD", codAmount: 1450,
    weight: 0.5, length: 20, breadth: 15, height: 10, volWeight: 0.6, billableWeight: 0.6,
    status: "Picked Up", eta: "16:00", date: "24 Aug 2026", attempts: 1,
    timeline: [
      { label: "Order Created", time: "09:00", detail: "COD order placed." },
      { label: "Picked Up", time: "11:30", detail: "Package collected. COD amount: ₹1,450." },
    ],
  },
  // History orders
  {
    id: "LM-8815", customer: "Arjun Dev", customerPhone: "+91 98200 33333", customerEmail: "arjun@example.com",
    pickupAddress: "Koramangala Hub", pickupPincode: "560034", pickupZone: "South",
    dropAddress: "7 Koramangala 5th Block, Bangalore", dropPincode: "560095", dropZone: "South",
    orderType: "B2C", paymentType: "Prepaid", codAmount: 0,
    weight: 0.3, length: 15, breadth: 12, height: 8, volWeight: 0.29, billableWeight: 0.3,
    status: "Delivered", eta: "Delivered", date: "23 Aug 2026", attempts: 1,
    timeline: [
      { label: "Order Created", time: "08:00", detail: "Order placed." },
      { label: "Picked Up", time: "09:00", detail: "Collected from hub." },
      { label: "In Transit", time: "09:30", detail: "En route." },
      { label: "Out for Delivery", time: "11:00", detail: "Final leg." },
      { label: "Delivered", time: "11:45", detail: "Delivered. Signed by A. Dev." },
    ],
  },
  {
    id: "LM-8808", customer: "Meera Pillai", customerPhone: "+91 98200 66666", customerEmail: "meera@example.com",
    pickupAddress: "Koramangala Hub", pickupPincode: "560034", pickupZone: "South",
    dropAddress: "15 Bannerghatta Road, Bangalore", dropPincode: "560029", dropZone: "South",
    orderType: "B2C", paymentType: "COD", codAmount: 650,
    weight: 0.8, length: 25, breadth: 20, height: 10, volWeight: 1.0, billableWeight: 1.0,
    status: "Failed", eta: "—", date: "23 Aug 2026", attempts: 2,
    failureReason: "Customer unavailable",
    failureNotes: "Called twice, no response. Door locked.",
    rescheduleStatus: "Awaiting Customer",
    timeline: [
      { label: "Order Created", time: "10:00", detail: "COD order." },
      { label: "Picked Up", time: "11:00", detail: "Collected." },
      { label: "In Transit", time: "11:30", detail: "En route." },
      { label: "Out for Delivery", time: "13:00", detail: "Arrived." },
      { label: "Failed", time: "13:30", detail: "Customer unavailable. 2nd attempt. Reschedule required." },
    ],
  },
  {
    id: "LM-8800", customer: "Ravi Kumar", customerPhone: "+91 98200 77777", customerEmail: "ravi@example.com",
    pickupAddress: "Koramangala Hub", pickupPincode: "560034", pickupZone: "South",
    dropAddress: "5 Silk Board, Bangalore", dropPincode: "560068", dropZone: "South",
    orderType: "B2C", paymentType: "Prepaid", codAmount: 0,
    weight: 2.0, length: 35, breadth: 25, height: 20, volWeight: 3.5, billableWeight: 3.5,
    status: "Delivered", eta: "Delivered", date: "22 Aug 2026", attempts: 1,
    timeline: [
      { label: "Order Created", time: "08:30", detail: "Order placed." },
      { label: "Picked Up", time: "09:30", detail: "Collected." },
      { label: "In Transit", time: "10:00", detail: "En route." },
      { label: "Out for Delivery", time: "12:00", detail: "Last leg." },
      { label: "Delivered", time: "12:45", detail: "Delivered successfully." },
    ],
  },
];

// ─── Agent Sidebar ────────────────────────────────────────────────────────────

const agentNavItems: { id: AgentScreen; label: string; icon: string }[] = [
  { id: "dashboard", label: "Dashboard", icon: "⬡" },
  { id: "assigned-orders", label: "Assigned Orders", icon: "◈" },
  { id: "order-details", label: "Order Details", icon: "▷" },
  { id: "history", label: "Delivery History", icon: "◷" },
  { id: "failed", label: "Failed Deliveries", icon: "⚠" },
  { id: "profile", label: "Profile", icon: "◑" },
];

function AgentSidebar({
  active,
  onNavigate,
  onLogout,
  dark,
  onToggleDark,
  agentName,
  available,
}: {
  active: AgentScreen;
  onNavigate: (s: AgentScreen) => void;
  onLogout: () => void;
  dark: boolean;
  onToggleDark: () => void;
  agentName: string;
  available: boolean;
}) {
  return (
    <aside className="w-56 shrink-0 flex flex-col border-r border-[var(--border)] bg-[var(--card)] h-full">
      <div className="px-5 py-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded bg-[var(--primary)] flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white">
              <path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm13.5-9l1.96 2.5H17V9.5h2.5zm-1.5 9c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" />
            </svg>
          </div>
          <div>
            <div className="text-[13px] font-semibold text-[var(--foreground)] tracking-tight">LastMile Pro</div>
            <div className="text-[10px] font-mono text-[var(--muted-foreground)]">Agent Portal</div>
          </div>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {agentNavItems.map((item) => (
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
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded text-[13px] text-red-500 hover:bg-red-500/10 transition-all mt-1"
        >
          <span className="w-4 text-center font-mono text-[12px]">←</span>
          Logout
        </button>
      </nav>
      <div className="p-3 border-t border-[var(--border)] flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-[var(--primary)] flex items-center justify-center text-white text-[10px] font-bold">
              {agentName.split(" ").map((n) => n[0]).join("")}
            </div>
            <div>
              <div className="text-[11px] font-medium text-[var(--foreground)]">{agentName}</div>
              <div className={`text-[10px] font-mono ${available ? "text-emerald-500" : "text-red-400"}`}>
                {available ? "● Available" : "○ Unavailable"}
              </div>
            </div>
          </div>
          <button onClick={onToggleDark} className="w-7 h-7 rounded flex items-center justify-center hover:bg-[var(--muted)] text-[var(--muted-foreground)] transition-colors">
            {dark ? "☀" : "◐"}
          </button>
        </div>
      </div>
    </aside>
  );
}

// ─── Agent Dashboard ──────────────────────────────────────────────────────────

function AgentDashboard({
  orders,
  available,
  onToggleAvail,
  onNavigate,
  onSelectOrder,
}: {
  orders: AgentOrder[];
  available: boolean;
  onToggleAvail: () => void;
  onNavigate: (s: AgentScreen) => void;
  onSelectOrder: (id: string) => void;
}) {
  const today = orders.filter((o) => o.date === "24 Aug 2026");
  const inProgress = today.filter((o) => ["Order Created", "Picked Up", "In Transit", "Out for Delivery"].includes(o.status));
  const delivered = today.filter((o) => o.status === "Delivered");
  const failed = orders.filter((o) => o.status === "Failed");

  const kpis = [
    { label: "Assigned Today", value: today.length, color: "text-[var(--primary)]", bg: "bg-[var(--primary)]/10" },
    { label: "In Progress", value: inProgress.length, color: "text-sky-500", bg: "bg-sky-500/10" },
    { label: "Delivered", value: delivered.length, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "Failed", value: failed.length, color: "text-red-500", bg: "bg-red-500/10" },
  ];

  return (
    <div className="overflow-auto h-full p-5 flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[var(--foreground)]">Good morning, Rajan 👋</h1>
          <p className="text-[13px] text-[var(--muted-foreground)] mt-0.5 font-mono">AG-01 · South Zone · Sunday, 24 Aug 2026</p>
        </div>
        {/* Availability toggle */}
        <button
          onClick={onToggleAvail}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-[13px] font-semibold transition-all ${
            available
              ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/15"
              : "bg-red-500/10 border-red-500/30 text-red-500 hover:bg-red-500/15"
          }`}
        >
          <span className={`w-2.5 h-2.5 rounded-full ${available ? "bg-emerald-500" : "bg-red-500"}`} />
          {available ? "Available" : "Unavailable"}
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-3">
        {kpis.map((k) => (
          <div key={k.label} className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4">
            <div className={`w-9 h-9 rounded-lg ${k.bg} flex items-center justify-center mb-2`}>
              <span className={`text-lg font-bold ${k.color}`}>{k.value}</span>
            </div>
            <div className="text-[11px] text-[var(--muted-foreground)]">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Stats strip */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 grid grid-cols-4 divide-x divide-[var(--border)]">
        {[
          { label: "Zone", value: "South", mono: false },
          { label: "Today Load", value: `${today.length}/12`, mono: true },
          { label: "Completed Total", value: "234", mono: true },
          { label: "On-Time Rate", value: "96.6%", mono: true },
        ].map(({ label, value, mono }) => (
          <div key={label} className="px-4 first:pl-0 last:pr-0">
            <div className="text-[11px] text-[var(--muted-foreground)] font-mono">{label}</div>
            <div className={`text-[15px] font-bold text-[var(--foreground)] mt-0.5 ${mono ? "font-mono" : ""}`}>{value}</div>
          </div>
        ))}
      </div>

      {/* Today's deliveries */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-[13px] font-semibold text-[var(--foreground)]">Today's Deliveries</span>
          <button onClick={() => onNavigate("assigned-orders")} className="text-[12px] text-[var(--primary)] hover:underline">View all →</button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {today.map((o) => (
            <div key={o.id} className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 hover:border-[var(--primary)]/40 transition-all">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[var(--primary)] text-[12px] font-semibold">{o.id}</span>
                <Badge status={o.status} />
              </div>
              <div className="text-[13px] font-medium text-[var(--foreground)] mb-0.5">{o.customer}</div>
              <div className="text-[11px] text-[var(--muted-foreground)] mb-1 truncate">↑ {o.pickupAddress}</div>
              <div className="text-[11px] text-[var(--muted-foreground)] mb-3 truncate">↓ {o.dropAddress}</div>
              <div className="flex items-center justify-between text-[11px]">
                <div className="flex gap-3 text-[var(--muted-foreground)] font-mono">
                  <span>{o.weight} kg</span>
                  <span className={o.paymentType === "COD" ? "text-amber-500" : "text-emerald-500"}>{o.paymentType}</span>
                  {o.paymentType === "COD" && <span className="text-amber-500 font-semibold">₹{o.codAmount}</span>}
                </div>
                <div className="text-[var(--muted-foreground)]">ETA <span className="font-mono text-[var(--foreground)]">{o.eta}</span></div>
              </div>
              <button
                onClick={() => { onSelectOrder(o.id); onNavigate("order-details"); }}
                className="mt-3 w-full py-1.5 text-[11px] font-semibold bg-[var(--primary)] text-white rounded-lg hover:opacity-90 transition-opacity"
              >
                View Details →
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Assigned Orders ──────────────────────────────────────────────────────────

function AgentAssignedOrders({
  orders,
  onNavigate,
  onSelectOrder,
}: {
  orders: AgentOrder[];
  onNavigate: (s: AgentScreen) => void;
  onSelectOrder: (id: string) => void;
}) {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const active = orders.filter((o) => o.date === "24 Aug 2026");
  const filtered = active.filter((o) => {
    const matchF = filter === "All" || o.status === filter;
    const matchS = !search || o.id.toLowerCase().includes(search.toLowerCase()) || o.customer.toLowerCase().includes(search.toLowerCase());
    return matchF && matchS;
  });

  return (
    <div className="overflow-auto h-full p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl font-semibold text-[var(--foreground)]">Assigned Orders</h1>
          <p className="text-[13px] text-[var(--muted-foreground)] mt-0.5">{active.length} orders today</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-4 flex-wrap">
        <input
          className="px-3 py-1.5 text-[12px] rounded border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
          placeholder="Search order ID or customer…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ minWidth: 220 }}
        />
        {["All", "Order Created", "Picked Up", "In Transit", "Out for Delivery", "Delivered", "Failed"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1 text-[11px] font-mono rounded-full border transition-all ${
              filter === f ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]" : "border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--primary)]/40"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="bg-[var(--muted)] border-b border-[var(--border)]">
              {["Order ID", "Customer", "Pickup", "Destination", "Zone", "Weight", "Payment", "ETA", "Status", "Action"].map((h) => (
                <th key={h} className="text-left px-4 py-2.5 font-mono font-medium text-[var(--muted-foreground)] whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => (
              <tr key={o.id} className="border-b border-[var(--border)] hover:bg-[var(--muted)] transition-colors">
                <td className="px-4 py-3 font-mono text-[var(--primary)] font-medium">{o.id}</td>
                <td className="px-4 py-3 text-[var(--foreground)]">{o.customer}</td>
                <td className="px-4 py-3 text-[var(--muted-foreground)] max-w-[100px] truncate">{o.pickupAddress}</td>
                <td className="px-4 py-3 text-[var(--muted-foreground)] max-w-[120px] truncate">{o.dropAddress}</td>
                <td className="px-4 py-3 text-[var(--foreground)]">{o.dropZone}</td>
                <td className="px-4 py-3 font-mono text-[var(--foreground)]">{o.weight} kg</td>
                <td className="px-4 py-3">
                  <span className={`text-[11px] font-mono px-1.5 py-0.5 rounded ${o.paymentType === "COD" ? "bg-amber-500/15 text-amber-600" : "bg-emerald-500/15 text-emerald-600"}`}>{o.paymentType}</span>
                </td>
                <td className="px-4 py-3 font-mono text-[var(--foreground)]">{o.eta}</td>
                <td className="px-4 py-3"><Badge status={o.status} /></td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => { onSelectOrder(o.id); onNavigate("order-details"); }}
                    className="px-2.5 py-1 text-[11px] font-medium bg-[var(--primary)] text-white rounded hover:opacity-90 transition-opacity"
                  >
                    Open →
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="py-10 text-center text-[var(--muted-foreground)] text-[13px]">No orders found.</div>}
      </div>
    </div>
  );
}

// ─── Order Details + Status Update ───────────────────────────────────────────

type AgentModal =
  | { type: "deliver-confirm"; order: AgentOrder }
  | { type: "deliver-cod"; order: AgentOrder }
  | { type: "fail"; order: AgentOrder }
  | { type: "success"; msg: string }
  | null;

function AgentOrderDetails({
  orders,
  selectedId,
  onNavigate,
  onSelectOrder,
  onUpdateOrders,
}: {
  orders: AgentOrder[];
  selectedId: string | null;
  onNavigate: (s: AgentScreen) => void;
  onSelectOrder: (id: string) => void;
  onUpdateOrders: (updated: AgentOrder[]) => void;
}) {
  const [modal, setModal] = useState<AgentModal>(null);
  const [codCollected, setCodCollected] = useState(false);
  const [failReason, setFailReason] = useState("");
  const [failNotes, setFailNotes] = useState("");

  const order = orders.find((o) => o.id === selectedId) ?? orders.find((o) => ["Order Created","Picked Up","In Transit","Out for Delivery"].includes(o.status)) ?? orders[0];

  const ts = () => new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

  const advanceStatus = (o: AgentOrder) => {
    const next = STATUS_NEXT[o.status];
    if (!next) return;
    if (next === "Delivered") {
      if (o.paymentType === "COD") { setModal({ type: "deliver-cod", order: o }); }
      else { setModal({ type: "deliver-confirm", order: o }); }
      return;
    }
    doAdvance(o, next);
  };

  const doAdvance = (o: AgentOrder, next: string) => {
    const time = ts();
    const updated = orders.map((x) =>
      x.id !== o.id ? x : {
        ...x,
        status: next,
        attempts: next === "Picked Up" ? x.attempts + 1 : x.attempts,
        timeline: [...x.timeline, { label: next, time, detail: `Status updated to ${next} by agent.` }],
      }
    );
    onUpdateOrders(updated);
    setModal({ type: "success", msg: `Order ${o.id} marked as ${next}` });
    setTimeout(() => setModal(null), 2000);
  };

  const confirmDelivery = async (o: AgentOrder) => {
  try {
    // Find the real order in PostgreSQL
    const ordersResponse = await fetch("http://localhost:8080/api/orders");

    if (!ordersResponse.ok) {
      throw new Error("Failed to load orders");
    }

    const backendOrders = await ordersResponse.json();

    const backendOrder = backendOrders.find(
      (order: any) => order.orderNumber === o.id
    );

    if (!backendOrder) {
      throw new Error("Order not found in database");
    }

    // Update status in PostgreSQL
    const response = await fetch(
      `http://localhost:8080/api/orders/${backendOrder.id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderNumber: backendOrder.orderNumber,
          customer: backendOrder.customer,
          pickupAddress: backendOrder.pickupAddress,
          dropAddress: backendOrder.dropAddress,
          pickupZone: backendOrder.pickupZone,
          dropZone: backendOrder.dropZone,
          orderType: backendOrder.orderType,
          paymentType: backendOrder.paymentType,
          weight: backendOrder.weight,
          agent: backendOrder.agent,
          status: "Delivered",
          value: backendOrder.value,
        }),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to update order");
    }

    // Update the Agent screen
    const time = ts();

    const updated = orders.map((x) =>
      x.id !== o.id
        ? x
        : {
            ...x,
            status: "Delivered",
            eta: "Delivered",
            timeline: [
              ...x.timeline,
              {
                label: "Delivered",
                time,
                detail: `Delivered successfully. ${
                  o.paymentType === "COD"
                    ? `COD ₹${o.codAmount} collected.`
                    : "Prepaid order."
                }`,
              },
            ],
          }
    );

    onUpdateOrders(updated);

    setModal({
      type: "success",
      msg: `Order ${o.id} delivered successfully!`,
    });

    setTimeout(() => setModal(null), 2500);
  } catch (error) {
    console.error("Failed to mark order as delivered:", error);
    alert("Failed to mark order as delivered. Make sure Spring Boot is running.");
  }
};

  const submitFailed = (o: AgentOrder) => {
    if (!failReason) return;
    const time = ts();
    const updated = orders.map((x) =>
      x.id !== o.id ? x : {
        ...x,
        status: "Failed",
        attempts: x.attempts + 1,
        failureReason: failReason,
        failureNotes: failNotes,
        rescheduleStatus: "Awaiting Customer" as const,
        timeline: [...x.timeline, { label: "Failed", time, detail: `Delivery failed. Reason: ${failReason}. ${failNotes}` }],
      }
    );
    onUpdateOrders(updated);
    setFailReason(""); setFailNotes("");
    setModal({ type: "success", msg: `Order ${o.id} marked as failed. Customer can reschedule.` });
    setTimeout(() => setModal(null), 2500);
  };

  if (!order) return (
    <div className="h-full flex items-center justify-center">
      <div className="text-center">
        <div className="text-[var(--muted-foreground)] text-[13px] mb-3">No order selected.</div>
        <button onClick={() => onNavigate("assigned-orders")} className="text-[var(--primary)] text-[12px] hover:underline">← Back to Assigned Orders</button>
      </div>
    </div>
  );

  const liveOrder = orders.find((o) => o.id === order.id) ?? order;
  const nextStatus = STATUS_NEXT[liveOrder.status];
  const nextLabel = STATUS_NEXT_LABEL[liveOrder.status];
  const isTerminal = ["Delivered", "Failed"].includes(liveOrder.status);

  return (
    <div className="flex h-full overflow-hidden relative">
      {/* Left: order selector */}
      <div className="w-56 border-r border-[var(--border)] bg-[var(--card)] flex flex-col">
        <div className="px-3 py-2.5 border-b border-[var(--border)] text-[11px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-wide">
          Today's Orders
        </div>
        <div className="flex-1 overflow-auto p-2">
          {orders.filter((o) => o.date === "24 Aug 2026").map((o) => (
            <button
              key={o.id}
              onClick={() => { onSelectOrder(o.id); }}
              className={`w-full text-left p-2.5 rounded-lg mb-1 transition-all ${liveOrder.id === o.id ? "bg-[var(--primary)]/10 border border-[var(--primary)]/30" : "hover:bg-[var(--muted)]"}`}
            >
              <div className="flex items-center justify-between mb-0.5">
                <span className="font-mono text-[11px] text-[var(--primary)] font-semibold">{o.id}</span>
                <Badge status={o.status} />
              </div>
              <div className="text-[11px] text-[var(--foreground)] truncate">{o.customer}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Main: order detail */}
      <div className="flex-1 overflow-auto p-5 flex gap-5">
        {/* Details column */}
        <div className="flex-1 space-y-4">
          {/* Header */}
          <div className="flex items-center gap-3">
            <span className="font-mono text-[var(--primary)] text-[16px] font-bold">{liveOrder.id}</span>
            <Badge status={liveOrder.status} />
            {liveOrder.status === "Failed" && liveOrder.rescheduleStatus && (
              <span className="text-[11px] font-mono px-2 py-0.5 bg-orange-500/15 text-orange-500 rounded">Reschedule: {liveOrder.rescheduleStatus}</span>
            )}
          </div>

          {/* Order info grid */}
          <div className="grid grid-cols-2 gap-3">
            {/* Order info */}
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4">
              <div className="text-[10px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-widest mb-2">Order Info</div>
              <div className="space-y-1.5 text-[12px]">
                {[["Date", liveOrder.date], ["Type", liveOrder.orderType], ["Payment", liveOrder.paymentType], ["ETA", liveOrder.eta], ["Attempts", String(liveOrder.attempts)]].map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <span className="text-[var(--muted-foreground)]">{k}</span>
                    <span className={`font-mono font-medium ${k === "Payment" && v === "COD" ? "text-amber-500" : "text-[var(--foreground)]"}`}>{v}</span>
                  </div>
                ))}
                {liveOrder.paymentType === "COD" && (
                  <div className="flex justify-between border-t border-[var(--border)] pt-1.5 mt-1.5">
                    <span className="text-amber-500 font-semibold">COD Amount</span>
                    <span className="font-mono font-bold text-amber-500">₹{liveOrder.codAmount}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Customer */}
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4">
              <div className="text-[10px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-widest mb-2">Customer</div>
              <div className="space-y-1.5 text-[12px]">
                {[["Name", liveOrder.customer], ["Phone", liveOrder.customerPhone], ["Email", liveOrder.customerEmail]].map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <span className="text-[var(--muted-foreground)]">{k}</span>
                    <span className="font-mono font-medium text-[var(--foreground)]">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pickup */}
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4">
              <div className="text-[10px] font-mono font-semibold text-[var(--primary)] uppercase tracking-widest mb-2">Pickup</div>
              <div className="space-y-1.5 text-[12px]">
                {[["Address", liveOrder.pickupAddress], ["Pincode", liveOrder.pickupPincode], ["Zone", liveOrder.pickupZone]].map(([k, v]) => (
                  <div key={k}><div className="text-[var(--muted-foreground)]">{k}</div><div className="font-medium text-[var(--foreground)]">{v}</div></div>
                ))}
              </div>
            </div>

            {/* Delivery */}
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4">
              <div className="text-[10px] font-mono font-semibold text-sky-500 uppercase tracking-widest mb-2">Delivery</div>
              <div className="space-y-1.5 text-[12px]">
                {[["Address", liveOrder.dropAddress], ["Pincode", liveOrder.dropPincode], ["Zone", liveOrder.dropZone]].map(([k, v]) => (
                  <div key={k}><div className="text-[var(--muted-foreground)]">{k}</div><div className="font-medium text-[var(--foreground)]">{v}</div></div>
                ))}
              </div>
            </div>

            {/* Package */}
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 col-span-2">
              <div className="text-[10px] font-mono font-semibold text-violet-500 uppercase tracking-widest mb-2">Package</div>
              <div className="grid grid-cols-6 gap-3 text-[12px]">
                {[["L×B×H", `${liveOrder.length}×${liveOrder.breadth}×${liveOrder.height} cm`], ["Actual Wt.", `${liveOrder.weight} kg`], ["Volumetric", `${liveOrder.volWeight} kg`], ["Billable", `${liveOrder.billableWeight} kg`]].map(([k, v]) => (
                  <div key={k} className="col-span-1 bg-[var(--muted)] rounded-lg p-2">
                    <div className="text-[var(--muted-foreground)] text-[10px] font-mono">{k}</div>
                    <div className="font-semibold text-[var(--foreground)] text-[11px] mt-0.5">{v}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Failure info */}
          {liveOrder.status === "Failed" && liveOrder.failureReason && (
            <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4 text-[12px]">
              <div className="flex items-center gap-2 text-red-500 font-semibold mb-1"><span>⚠</span> Delivery Failed</div>
              <div className="flex justify-between mb-1"><span className="text-[var(--muted-foreground)]">Reason</span><span className="text-red-500">{liveOrder.failureReason}</span></div>
              {liveOrder.failureNotes && <div className="flex justify-between"><span className="text-[var(--muted-foreground)]">Notes</span><span className="text-[var(--foreground)]">{liveOrder.failureNotes}</span></div>}
              <div className="mt-2 px-3 py-2 bg-orange-500/10 border border-orange-500/20 rounded text-orange-500 text-[11px]">
                ⏰ Reschedule required — Customer can reschedule via the portal.
              </div>
            </div>
          )}
        </div>

        {/* Right: status update + timeline */}
        <div className="w-72 flex flex-col gap-4">
          {/* Status update */}
          {!isTerminal && (
            <div className="bg-[var(--card)] border border-[var(--primary)]/30 rounded-xl p-4">
              <div className="text-[11px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-3">Update Delivery Status</div>
              <div className="flex items-center justify-between text-[12px] mb-3">
                <span className="text-[var(--muted-foreground)]">Current</span>
                <Badge status={liveOrder.status} />
              </div>
              {nextStatus && (
                <div className="flex items-center justify-between text-[12px] mb-4">
                  <span className="text-[var(--muted-foreground)]">Next</span>
                  <span className="font-medium text-[var(--foreground)] font-mono">{nextStatus}</span>
                </div>
              )}
              <button
                onClick={() => advanceStatus(liveOrder)}
                className="w-full py-2.5 text-[12px] font-semibold bg-[var(--primary)] text-white rounded-lg hover:opacity-90 transition-opacity"
              >
                {nextLabel} →
              </button>
              {liveOrder.status === "Out for Delivery" && (
                <button
                  onClick={() => setModal({ type: "fail", order: liveOrder })}
                  className="w-full mt-2 py-2 text-[12px] font-medium text-red-500 border border-red-500/30 rounded-lg hover:bg-red-500/5 transition-colors"
                >
                  Mark Delivery Failed
                </button>
              )}
            </div>
          )}

          {isTerminal && (
            <div className={`rounded-xl p-4 border text-[13px] font-medium ${liveOrder.status === "Delivered" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600" : "bg-red-500/10 border-red-500/20 text-red-500"}`}>
              {liveOrder.status === "Delivered" ? "✓ Delivery complete" : "⚠ Delivery failed — awaiting reschedule"}
            </div>
          )}

          {/* Timeline */}
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 flex-1">
            <div className="text-[11px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-3">Timeline</div>
            <div className="relative">
              <div className="absolute left-3.5 top-3 bottom-3 w-px bg-[var(--border)]" />
              {liveOrder.timeline.map((t, i) => (
                <div key={i} className="flex gap-3 pb-4">
                  <div className={`relative z-10 w-7 h-7 rounded-full border-2 flex items-center justify-center text-[10px] shrink-0 ${i === liveOrder.timeline.length - 1 ? "border-[var(--primary)] bg-[var(--primary)]/10" : "border-emerald-500 bg-emerald-500/10"}`}>
                    {i === liveOrder.timeline.length - 1 ? "◉" : "✓"}
                  </div>
                  <div className="pt-0.5">
                    <div className="text-[11px] font-semibold text-[var(--foreground)]">{t.label}</div>
                    <div className="text-[10px] text-[var(--muted-foreground)]">{t.detail}</div>
                    <div className="text-[10px] font-mono text-[var(--muted-foreground)] mt-0.5">{liveOrder.date} · {t.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Modals ── */}
      {modal && modal.type !== "success" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => setModal(null)}>
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 w-[420px] shadow-2xl" onClick={(e) => e.stopPropagation()}>

            {/* Deliver confirm (prepaid) */}
            {modal.type === "deliver-confirm" && (
              <>
                <h2 className="text-[15px] font-semibold text-[var(--foreground)] mb-4">Confirm Delivery</h2>
                <div className="bg-[var(--muted)] rounded-xl p-4 space-y-2 text-[13px] mb-5">
                  {[["Order ID", modal.order.id], ["Customer", modal.order.customer], ["Address", modal.order.dropAddress], ["Payment", modal.order.paymentType]].map(([k, v]) => (
                    <div key={k} className="flex justify-between"><span className="text-[var(--muted-foreground)]">{k}</span><span className="font-medium text-[var(--foreground)]">{v}</span></div>
                  ))}
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setModal(null)} className="flex-1 py-2.5 text-[13px] border border-[var(--border)] rounded-xl hover:bg-[var(--muted)] text-[var(--foreground)]">Cancel</button>
                  <button onClick={() => confirmDelivery(modal.order)} className="flex-1 py-2.5 text-[13px] font-semibold bg-emerald-500 text-white rounded-xl hover:opacity-90">Confirm Delivery ✓</button>
                </div>
              </>
            )}

            {/* COD collection */}
            {modal.type === "deliver-cod" && (
              <>
                <h2 className="text-[15px] font-semibold text-[var(--foreground)] mb-1">Confirm COD Collection</h2>
                <p className="text-[12px] text-[var(--muted-foreground)] mb-4">Collect cash before marking as delivered.</p>
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 mb-4">
                  <div className="text-[11px] font-mono text-amber-600 dark:text-amber-400 mb-1">COD Amount to Collect</div>
                  <div className="text-[24px] font-bold text-amber-500 font-mono">₹{modal.order.codAmount}</div>
                  <div className="text-[11px] text-[var(--muted-foreground)] mt-0.5">{modal.order.customer} · {modal.order.id}</div>
                </div>
                <label className="flex items-center gap-3 p-3 bg-[var(--muted)] rounded-xl cursor-pointer mb-5">
                  <input type="checkbox" checked={codCollected} onChange={(e) => setCodCollected(e.target.checked)} className="w-4 h-4 accent-[var(--primary)]" />
                  <span className="text-[13px] font-medium text-[var(--foreground)]">Cash of ₹{modal.order.codAmount} collected from customer</span>
                </label>
                <div className="flex gap-3">
                  <button onClick={() => { setModal(null); setCodCollected(false); }} className="flex-1 py-2.5 text-[13px] border border-[var(--border)] rounded-xl hover:bg-[var(--muted)] text-[var(--foreground)]">Cancel</button>
                  <button
                    onClick={() => { if (codCollected) confirmDelivery(modal.order); }}
                    disabled={!codCollected}
                    className="flex-1 py-2.5 text-[13px] font-semibold bg-emerald-500 text-white rounded-xl hover:opacity-90 disabled:opacity-40"
                  >
                    Confirm Delivery ✓
                  </button>
                </div>
              </>
            )}

            {/* Mark failed */}
            {modal.type === "fail" && (
              <>
                <h2 className="text-[15px] font-semibold text-[var(--foreground)] mb-1">Mark Delivery Failed</h2>
                <p className="text-[12px] text-[var(--muted-foreground)] mb-4">{modal.order.id} · Attempt #{modal.order.attempts}</p>
                <div className="space-y-3 mb-5">
                  <div>
                    <label className="block text-[11px] font-medium text-[var(--foreground)] mb-1.5">Failure Reason *</label>
                    <select
                      value={failReason}
                      onChange={(e) => setFailReason(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[13px] focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
                    >
                      <option value="">Select reason…</option>
                      {["Customer unavailable", "Incorrect address", "Customer refused delivery", "Delivery location inaccessible", "Package issue", "Other"].map((r) => <option key={r}>{r}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[var(--foreground)] mb-1.5">Additional Notes</label>
                    <textarea
                      value={failNotes}
                      onChange={(e) => setFailNotes(e.target.value)}
                      rows={2}
                      placeholder="Door locked, called twice, etc."
                      className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[12px] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--ring)] resize-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[12px]">
                    <div><div className="text-[var(--muted-foreground)] font-mono">Attempt #</div><div className="font-semibold">{modal.order.attempts}</div></div>
                    <div><div className="text-[var(--muted-foreground)] font-mono">Date / Time</div><div className="font-semibold font-mono">{modal.order.date} · {ts()}</div></div>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setModal(null)} className="flex-1 py-2.5 text-[13px] border border-[var(--border)] rounded-xl hover:bg-[var(--muted)] text-[var(--foreground)]">Cancel</button>
                  <button
                    onClick={() => submitFailed(modal.order)}
                    disabled={!failReason}
                    className="flex-1 py-2.5 text-[13px] font-semibold bg-red-500 text-white rounded-xl hover:opacity-90 disabled:opacity-40"
                  >
                    Submit Failed Delivery
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Success toast */}
      {modal?.type === "success" && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-emerald-500 text-white px-5 py-3 rounded-xl shadow-xl text-[13px] font-semibold flex items-center gap-2">
          <span>✓</span> {modal.msg}
        </div>
      )}
    </div>
  );
}

// ─── Delivery History ─────────────────────────────────────────────────────────

function AgentHistory({
  orders,
  onNavigate,
  onSelectOrder,
}: {
  orders: AgentOrder[];
  onNavigate: (s: AgentScreen) => void;
  onSelectOrder: (id: string) => void;
}) {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const history = orders.filter((o) => ["Delivered", "Failed", "Rescheduled"].includes(o.status));
  const filtered = history.filter((o) => {
    const mf = filter === "All" || o.status === filter;
    const ms = !search || o.id.toLowerCase().includes(search.toLowerCase()) || o.customer.toLowerCase().includes(search.toLowerCase());
    return mf && ms;
  });

  return (
    <div className="overflow-auto h-full p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl font-semibold text-[var(--foreground)]">Delivery History</h1>
          <p className="text-[13px] text-[var(--muted-foreground)] mt-0.5">{history.length} completed / failed deliveries</p>
        </div>
      </div>
      <div className="flex gap-2 mb-4 flex-wrap">
        <input
          className="px-3 py-1.5 text-[12px] rounded border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
          placeholder="Search…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ minWidth: 180 }}
        />
        {["All", "Delivered", "Failed", "Rescheduled"].map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1 text-[11px] font-mono rounded-full border transition-all ${filter === f ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]" : "border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--primary)]/40"}`}>{f}</button>
        ))}
      </div>
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="bg-[var(--muted)] border-b border-[var(--border)]">
              {["Order ID", "Customer", "Date", "Destination", "Final Status", "Attempts", "Delivery Time"].map((h) => (
                <th key={h} className="text-left px-4 py-2.5 font-mono font-medium text-[var(--muted-foreground)] whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => {
              const lastEvent = o.timeline[o.timeline.length - 1];
              return (
                <tr key={o.id} onClick={() => { onSelectOrder(o.id); onNavigate("order-details"); }} className="border-b border-[var(--border)] hover:bg-[var(--muted)] transition-colors cursor-pointer">
                  <td className="px-4 py-3 font-mono text-[var(--primary)] font-medium">{o.id}</td>
                  <td className="px-4 py-3 text-[var(--foreground)]">{o.customer}</td>
                  <td className="px-4 py-3 font-mono text-[var(--muted-foreground)]">{o.date}</td>
                  <td className="px-4 py-3 text-[var(--muted-foreground)] max-w-[160px] truncate">{o.dropAddress}</td>
                  <td className="px-4 py-3"><Badge status={o.status} /></td>
                  <td className="px-4 py-3 font-mono text-[var(--foreground)]">{o.attempts}</td>
                  <td className="px-4 py-3 font-mono text-[var(--foreground)]">{lastEvent?.time ?? "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="py-10 text-center text-[var(--muted-foreground)] text-[13px]">No history found.</div>}
      </div>
    </div>
  );
}

// ─── Failed Deliveries ────────────────────────────────────────────────────────

function AgentFailed({
  orders,
  onNavigate,
  onSelectOrder,
}: {
  orders: AgentOrder[];
  onNavigate: (s: AgentScreen) => void;
  onSelectOrder: (id: string) => void;
}) {
  const failed = orders.filter((o) => o.status === "Failed");
  return (
    <div className="overflow-auto h-full p-5">
      <div className="mb-5">
        <h1 className="text-xl font-semibold text-[var(--foreground)]">Failed Deliveries</h1>
        <p className="text-[13px] text-[var(--muted-foreground)] mt-0.5">{failed.length} failed orders</p>
      </div>
      {failed.length === 0 ? (
        <div className="flex items-center justify-center h-40 text-[var(--muted-foreground)] text-[13px]">No failed deliveries.</div>
      ) : (
        <div className="space-y-3">
          {failed.map((o) => (
            <div key={o.id} className="bg-[var(--card)] border border-[var(--border)] hover:border-red-500/30 rounded-xl p-5 transition-all">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-mono text-[var(--primary)] font-semibold">{o.id}</span>
                    <Badge status={o.status} />
                    {o.rescheduleStatus && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 bg-orange-500/15 text-orange-500 rounded">{o.rescheduleStatus}</span>
                    )}
                  </div>
                  <div className="text-[13px] font-medium text-[var(--foreground)]">{o.customer}</div>
                  <div className="text-[11px] text-[var(--muted-foreground)] mt-0.5">{o.dropAddress}</div>
                </div>
                <button onClick={() => { onSelectOrder(o.id); onNavigate("order-details"); }} className="px-3 py-1.5 text-[11px] font-medium bg-[var(--primary)] text-white rounded hover:opacity-90">
                  View Details
                </button>
              </div>
              <div className="grid grid-cols-3 gap-3 text-[12px]">
                <div><div className="text-[var(--muted-foreground)] font-mono">Failure Reason</div><div className="font-medium text-red-500 mt-0.5">{o.failureReason ?? "—"}</div></div>
                <div><div className="text-[var(--muted-foreground)] font-mono">Attempt #</div><div className="font-mono font-semibold text-[var(--foreground)] mt-0.5">{o.attempts}</div></div>
                <div><div className="text-[var(--muted-foreground)] font-mono">Failed At</div><div className="font-mono text-[var(--foreground)] mt-0.5">{o.timeline.find((t) => t.label === "Failed")?.time ?? "—"}</div></div>
              </div>
              {o.failureNotes && (
                <div className="mt-2 px-3 py-2 bg-[var(--muted)] rounded text-[11px] text-[var(--muted-foreground)]">{o.failureNotes}</div>
              )}
              <div className="mt-3 px-3 py-2 bg-orange-500/10 border border-orange-500/20 rounded text-[11px] text-orange-500">
                ⏰ Awaiting customer reschedule via portal
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Agent Profile ────────────────────────────────────────────────────────────

function AgentProfile({
  available,
  onToggleAvail,
  onLogout,
}: {
  available: boolean;
  onToggleAvail: () => void;
  onLogout: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("Rajan K.");
  const [phone, setPhone] = useState("+91 98200 11234");
  const [email, setEmail] = useState("rajan.k@lastmile.in");
  const [saved, setSaved] = useState(false);

  const save = () => { setSaved(true); setEditing(false); setTimeout(() => setSaved(false), 2000); };

  return (
    <div className="overflow-auto h-full p-5">
      <h1 className="text-xl font-semibold text-[var(--foreground)] mb-6">Agent Profile</h1>
      <div className="max-w-md space-y-5">
        {/* Avatar */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[var(--primary)] flex items-center justify-center text-white text-2xl font-bold">RK</div>
          <div>
            <div className="text-[15px] font-semibold text-[var(--foreground)]">{name}</div>
            <div className="text-[12px] font-mono text-[var(--muted-foreground)]">AG-01 · South Zone</div>
            <Badge status={available ? "Active" : "Offline"} />
          </div>
        </div>

        {/* Info */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-[11px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-wide">Account Details</div>
            {!editing && <button onClick={() => setEditing(true)} className="text-[12px] text-[var(--primary)] hover:underline">Edit</button>}
          </div>
          {editing ? (
            <div className="space-y-2">
              {[["Full Name", name, setName], ["Phone", phone, setPhone], ["Email", email, setEmail]].map(([label, val, setter]) => (
                <div key={label as string}>
                  <label className="block text-[11px] font-medium text-[var(--foreground)] mb-1">{label as string}</label>
                  <input value={val as string} onChange={(e) => (setter as (v: string) => void)(e.target.value)} className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--muted)] text-[var(--foreground)] text-[12px] focus:outline-none focus:ring-1 focus:ring-[var(--ring)]" />
                </div>
              ))}
              <div className="flex gap-2 pt-1">
                <button onClick={save} className="flex-1 py-1.5 text-[12px] font-semibold bg-[var(--primary)] text-white rounded hover:opacity-90">Save</button>
                <button onClick={() => setEditing(false)} className="px-3 py-1.5 text-[12px] border border-[var(--border)] rounded hover:bg-[var(--muted)] text-[var(--foreground)]">Cancel</button>
              </div>
            </div>
          ) : (
            <>
              {saved && <div className="text-[11px] text-emerald-600 bg-emerald-500/10 px-2 py-1 rounded">✓ Profile saved</div>}
              {[["Name", name], ["Email", email], ["Phone", phone], ["Zone", "South"], ["Agent ID", "AG-01"]].map(([k, v]) => (
                <div key={k} className="flex justify-between text-[13px]"><span className="text-[var(--muted-foreground)]">{k}</span><span className="font-medium text-[var(--foreground)]">{v}</span></div>
              ))}
            </>
          )}
        </div>

        {/* Stats */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
          <div className="text-[11px] font-mono font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-3">Performance</div>
          <div className="grid grid-cols-2 gap-3">
            {[["Total Deliveries", "234"], ["Successful", "226"], ["Failed", "8"], ["On-Time Rate", "96.6%"]].map(([k, v]) => (
              <div key={k} className="bg-[var(--muted)] rounded-lg p-3">
                <div className="text-[10px] text-[var(--muted-foreground)] font-mono">{k}</div>
                <div className={`text-[15px] font-bold mt-0.5 ${k === "Failed" ? "text-red-500" : k === "On-Time Rate" ? "text-emerald-600" : "text-[var(--foreground)]"}`}>{v}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Availability */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 flex items-center justify-between">
          <div>
            <div className="text-[13px] font-semibold text-[var(--foreground)]">Availability</div>
            <div className={`text-[12px] mt-0.5 ${available ? "text-emerald-500" : "text-red-400"}`}>{available ? "You are available for deliveries" : "You are currently unavailable"}</div>
          </div>
          <button
            onClick={onToggleAvail}
            className={`px-4 py-2 text-[12px] font-semibold rounded-lg border transition-all ${available ? "bg-red-500/10 text-red-500 border-red-500/30 hover:bg-red-500/15" : "bg-emerald-500/10 text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/15"}`}
          >
            {available ? "Go Unavailable" : "Go Available"}
          </button>
        </div>

        <button onClick={onLogout} className="w-full py-2.5 text-[13px] font-semibold text-red-500 border border-red-500/30 rounded-xl hover:bg-red-500/5 transition-colors">
          Sign Out
        </button>
      </div>
    </div>
  );
}

// ─── Agent App Shell ──────────────────────────────────────────────────────────

function AgentApp({ onLogout, dark, onToggleDark }: { onLogout: () => void; dark: boolean; onToggleDark: () => void }) {
  const [screen, setScreen] = useState<AgentScreen>("dashboard");
  const [orders, setOrders] = useState<AgentOrder[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [available, setAvailable] = useState(true);

  useEffect(() => {
  fetch("http://localhost:8080/api/orders")
    .then((res) => res.json())
    .then((data) => {
      const mappedOrders: AgentOrder[] = data.map((o: any) => ({
        id: o.orderNumber,
        customer: o.customer,
        customerPhone: "",
        customerEmail: "",
        pickupAddress: o.pickupAddress ?? "",
        pickupPincode: "",
        pickupZone: o.pickupZone ?? "",
        dropAddress: o.dropAddress ?? "",
        dropPincode: "",
        dropZone: o.dropZone ?? "",
        orderType: o.orderType ?? "B2C",
        paymentType: o.paymentType ?? "Prepaid",
        codAmount: 0,
        weight: o.weight ?? 0,
        length: 0,
        breadth: 0,
        height: 0,
        volWeight: 0,
        billableWeight: o.weight ?? 0,
        status: o.status ?? "Order Created",
        eta: "—",
        date: "26 Aug 2026",
        attempts: 0,
        timeline: [],
      }));

      setOrders(mappedOrders);
    })
    .catch((error) => {
      console.error("Failed to load orders:", error);
    });
}, []);

  const navigate = (s: AgentScreen) => setScreen(s);

  const renderScreen = () => {
    switch (screen) {
      case "dashboard": return <AgentDashboard orders={orders} available={available} onToggleAvail={() => setAvailable((v) => !v)} onNavigate={navigate} onSelectOrder={setSelectedOrderId} />;
      case "assigned-orders": return <AgentAssignedOrders orders={orders} onNavigate={navigate} onSelectOrder={setSelectedOrderId} />;
      case "order-details": return <AgentOrderDetails orders={orders} selectedId={selectedOrderId} onNavigate={navigate} onSelectOrder={setSelectedOrderId} onUpdateOrders={setOrders} />;
      case "history": return <AgentHistory orders={orders} onNavigate={navigate} onSelectOrder={setSelectedOrderId} />;
      case "failed": return <AgentFailed orders={orders} onNavigate={navigate} onSelectOrder={setSelectedOrderId} />;
      case "profile": return <AgentProfile available={available} onToggleAvail={() => setAvailable((v) => !v)} onLogout={onLogout} />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden" style={{ background: "var(--background)" }}>
      <AgentSidebar
        active={screen}
        onNavigate={navigate}
        onLogout={onLogout}
        dark={dark}
        onToggleDark={onToggleDark}
        agentName="Rajan K."
        available={available}
      />
      <main className="flex-1 overflow-hidden">{renderScreen()}</main>
    </div>
  );
}

// ─── App Root ─────────────────────────────────────────────────────────────────

export default function App() {
  const [role, setRole] = useState<Role | null>(null);
  const [currentUser, setCurrentUser] = useState<{
  id: number;
  name: string;
  email: string;
  role: string;
  phone?: string;
} | null>(null);
  const [screen, setScreen] = useState<Screen>("overview");
  const [dark, setDark] = useState(false);

  const toggleDark = () => {
    setDark((d) => {
      if (!d) document.documentElement.classList.add("dark");
      else document.documentElement.classList.remove("dark");
      return !d;
    });
  };

  const handleLogin = async (
  r: Role,
  email: string,
  password: string
) => {
  try {
    const response = await fetch("http://localhost:8080/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || "Invalid email or password");
      return;
    }

    if (data.role !== r) {
      alert(`This account is registered as ${data.role}, not ${r}.`);
      return;
    }

    setCurrentUser(data);
setRole(data.role as Role);
  } catch (error) {
    console.error(error);
    alert("Cannot connect to backend. Make sure Spring Boot is running.");
  }
};
  const handleLogout = () => setRole(null);

  if (!role) return <LoginScreen onLogin={handleLogin} />;

  if (role === "customer") return (
  <CustomerApp
    onLogout={handleLogout}
    dark={dark}
    onToggleDark={toggleDark}
    user={currentUser!}
  />
);

  if (role === "agent") return <AgentApp onLogout={handleLogout} dark={dark} onToggleDark={toggleDark} />;

  // Admin
  const navigate = (s: Screen) => setScreen(s);

  const renderAdminScreen = () => {
    switch (screen) {
      case "overview": return <OverviewScreen onNavigate={navigate} />;
      case "order-management": return <OrderManagementScreen />;
      case "order-create": return <OrderCreateScreen onNavigate={navigate} />;
      case "rate-cards": return <RateCardScreen />;
      case "zone-manager": return <ZoneManagerScreen />;
      case "dispatch": return <DispatchScreen onNavigate={navigate} />;
      case "tracking": return <TrackingScreen onNavigate={navigate} />;
      case "reschedule": return <RescheduleScreen />;
      case "agent-management": return <AgentManagementScreen />;
      case "agent-mobile": return <AgentMobileScreen />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden" style={{ background: "var(--background)" }}>
      <Sidebar active={screen} onNavigate={navigate} dark={dark} onToggleDark={toggleDark} onLogout={handleLogout} />
      <main className="flex-1 overflow-hidden">{renderAdminScreen()}</main>
    </div>
  );
}

