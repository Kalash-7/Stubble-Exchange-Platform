import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { LayoutDashboard, Package, ShoppingBag, IndianRupee, AlertTriangle, CheckCircle2, Leaf, Wind, AlertCircle, Sparkles, ArrowLeft } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getLocalOrders, formatPrice, formatDate } from "@/data/mockData";
import { AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const navItems = [
  { path: "/admin", label: "Platform Impact", icon: LayoutDashboard },
  { path: "/admin/orders", label: "All Orders", icon: ShoppingBag },
];

export default function AdminPanel() {
  const { tab: urlTab } = useParams();
  const navigate = useNavigate();
  const currentTab = urlTab || "overview";
  
  const orders = getLocalOrders();
  
  const tabs = [
    { id: "overview", label: "Platform Impact" },
    { id: "orders", label: "All Orders" },
  ];

  // Dynamic Calculations
  const completedOrders = orders.filter(o => o.status === "delivered" || o.status === "completed" || o.status === "in_transit");
  const pendingOrders = orders.filter(o => o.status === "pending");
  
  const totalPurchases = completedOrders.length;
  const totalPending = pendingOrders.length;
  const totalFarmerEarnings = completedOrders.reduce((sum, o) => sum + (parseFloat(o.total) || 0), 0);
  
  const totalStubbleKg = completedOrders.reduce((sum, o) => sum + (parseFloat(o.quantity) || 0), 0);
  const totalStubbleTons = totalStubbleKg / 1000;
  
  // Impact Stats
  const FACTORS = { co2_kg: 1460, pm_kg: 3, energy_kwh: 1000 };
  const co2ReducedTons = ((totalStubbleTons * FACTORS.co2_kg) / 1000).toFixed(2);
  const pmPreventedKg = (totalStubbleTons * FACTORS.pm_kg).toFixed(1);
  const energyPotentialKwh = (totalStubbleTons * FACTORS.energy_kwh).toFixed(0);

  // Time-series data for AreaChart (Stubble Traded Over Time)
  const impactDataMap = {};
  completedOrders.forEach(o => {
    const d = new Date(o.date);
    const dateLabel = d.toLocaleString('default', { month: 'short', day: 'numeric' });
    if (!impactDataMap[dateLabel]) impactDataMap[dateLabel] = 0;
    impactDataMap[dateLabel] += (parseFloat(o.quantity) || 0) / 1000; // sum tons
  });
  
  let impactData = Object.keys(impactDataMap)
    .sort((a, b) => new Date(a + ", " + new Date().getFullYear()) - new Date(b + ", " + new Date().getFullYear()))
    .map(key => ({
      date: key,
      stubbleTons: parseFloat(impactDataMap[key].toFixed(2))
    }));

  if (impactData.length === 0) {
    impactData.push({ date: "No Data", stubbleTons: 0 });
  } else if (impactData.length === 1) {
    impactData.unshift({ date: "Start", stubbleTons: 0 });
  }

  // Distribution for PieChart
  const orderDistribution = [
    { name: "Delivered", value: orders.filter(o => o.status === "delivered" || o.status === "completed").length, color: "#10b981" },
    { name: "In Transit", value: orders.filter(o => o.status === "in_transit").length, color: "#3b82f6" },
    { name: "Pending", value: orders.filter(o => o.status === "pending").length, color: "#f59e0b" },
  ];

  const stats = [
    { label: "Total Farmer Earnings", value: formatPrice(totalFarmerEarnings), icon: IndianRupee, color: "text-green-600 bg-green-100" },
    { label: "Total Completed Purchases", value: totalPurchases, icon: CheckCircle2, color: "text-blue-600 bg-blue-100" },
    { label: "Total Pending Orders", value: totalPending, icon: AlertTriangle, color: "text-amber-600 bg-amber-100" },
    { label: "Total Stubble Managed", value: `${totalStubbleTons.toFixed(1)} Tons`, icon: Package, color: "text-emerald-600 bg-emerald-100" },
  ];

  return (
    <DashboardShell role="admin" navItems={navItems} headerTitle="Platform Dashboard" hideSidebar={true}>
      <div className="flex justify-between items-center mb-6 overflow-x-auto scrollbar-hide pb-1">
        <div className="flex gap-2">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => navigate(`/admin/${t.id === 'overview' ? '' : t.id}`)} className={"px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all " + (currentTab === t.id ? "bg-primary text-primary-foreground" : "bg-muted text-foreground/70")}>{t.label}</button>
          ))}
        </div>
        <Button variant="outline" size="sm" onClick={() => navigate("/")} className="gap-2 shrink-0">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div className={"w-10 h-10 rounded-xl flex items-center justify-center " + s.color}><s.icon className="w-5 h-5" /></div>
            </div>
            <p className="font-heading text-2xl font-bold">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {currentTab === "overview" && (
        <>
          {/* Environmental Impact Section */}
          <div className="glass-card rounded-2xl p-6 mb-6 bg-gradient-to-br from-green-500/10 to-emerald-500/5 border-green-500/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-green-500/20 rounded-xl text-green-700"><Leaf className="w-6 h-6" /></div>
              <div>
                <h2 className="font-heading font-bold text-2xl text-green-800 dark:text-green-400">Overall Environmental Impact</h2>
                <p className="text-sm text-green-700/80 dark:text-green-500/80">Platform-wide statistics dynamically calculated from all managed stubble</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <div className="bg-background/60 rounded-xl p-4 border border-emerald-500/20 border-l-4 border-l-emerald-500">
                <div className="flex items-center gap-2 mb-2">
                  <Wind className="w-4 h-4 text-emerald-500" />
                  <h3 className="text-sm font-semibold text-muted-foreground">CO₂ Reduced</h3>
                </div>
                <p className="text-3xl font-heading font-bold">{co2ReducedTons} <span className="text-sm font-normal text-muted-foreground">Tons CO₂</span></p>
                <p className="text-xs text-muted-foreground mt-1">Prevented from entering the atmosphere</p>
              </div>

              <div className="bg-background/60 rounded-xl p-4 border border-blue-500/20 border-l-4 border-l-blue-500">
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="w-4 h-4 text-blue-500" />
                  <h3 className="text-sm font-semibold text-muted-foreground">Air Pollution Prevented</h3>
                </div>
                <p className="text-3xl font-heading font-bold">{pmPreventedKg} <span className="text-sm font-normal text-muted-foreground">kg PM</span></p>
                <p className="text-xs text-muted-foreground mt-1">Harmful particulate matter mitigated</p>
              </div>
              
              <div className="bg-background/60 rounded-xl p-4 border border-amber-500/20 border-l-4 border-l-amber-500">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <h3 className="text-sm font-semibold text-muted-foreground">Energy Potential</h3>
                </div>
                <p className="text-3xl font-heading font-bold">{energyPotentialKwh} <span className="text-sm font-normal text-muted-foreground">kWh</span></p>
                <p className="text-xs text-muted-foreground mt-1">Clean energy generated from biomass</p>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-heading font-semibold text-lg">Stubble Traded Over Time (Tons)</h3>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={impactData}>
                  <defs><linearGradient id="stubbleGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10b981" stopOpacity={0.4} /><stop offset="100%" stopColor="#10b981" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#00000010" />
                  <XAxis dataKey="date" stroke="#888" fontSize={12} />
                  <YAxis stroke="#888" fontSize={12} />
                  <Tooltip formatter={(v) => [`${v} Tons`, "Stubble"]} contentStyle={{ borderRadius: 12, border: "1px solid #eee" }} />
                  <Area type="monotone" dataKey="stubbleTons" stroke="#10b981" strokeWidth={3} fill="url(#stubbleGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="glass-card rounded-2xl p-6">
              <h3 className="font-heading font-semibold text-lg mb-4">Order Status Distribution</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={orderDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3}>
                    {orderDistribution.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #eee" }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid gap-2 mt-4">
                {orderDistribution.map((c) => (
                  <div key={c.name} className="flex items-center gap-2 text-sm">
                    <div className="w-3 h-3 rounded-full" style={{ background: c.color }} />
                    <span className="text-muted-foreground">{c.name}</span>
                    <span className="font-medium ml-auto">{c.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {currentTab === "orders" && (
        <div className="glass-card rounded-2xl p-6">
          <h3 className="font-heading font-semibold text-lg mb-4">All Platform Orders</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground uppercase">
                  <th className="py-3 px-2">Order ID</th><th className="py-3 px-2">Listing</th><th className="py-3 px-2">Buyer</th><th className="py-3 px-2">Seller</th><th className="py-3 px-2">Total</th><th className="py-3 px-2">Status</th><th className="py-3 px-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="py-3 px-2 font-medium">{o.id}</td>
                    <td className="py-3 px-2 max-w-[180px] truncate">{o.listingTitle}</td>
                    <td className="py-3 px-2">{o.buyer}</td>
                    <td className="py-3 px-2">{o.seller}</td>
                    <td className="py-3 px-2 font-semibold text-primary">{formatPrice(o.total)}</td>
                    <td className="py-3 px-2"><Badge className={o.status === "delivered" ? "bg-green-100 text-green-700" : o.status === "in_transit" ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-700"}>{o.status.replace("_", " ")}</Badge></td>
                    <td className="py-3 px-2">{formatDate(o.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}