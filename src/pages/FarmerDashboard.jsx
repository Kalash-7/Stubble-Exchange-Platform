import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Package, ShoppingBag, BarChart3, Settings, Plus, Trash2, CheckCircle2, TrendingUp, IndianRupee, Package2, AlertCircle, Sparkles, Droplets, Loader2, Leaf, Wind, Zap } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { getLocalOrders, getRevenueData, cropTypes, formatPrice, formatDate } from "@/data/mockData";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { getLocalListings, addLocalListing, deleteLocalListing } from "@/data/mockData";
import { upDistricts, upLocations } from "@/data/upLocations";
import { useAuth } from "@/lib/AuthContext";

const navItems = [
  { path: "/farmer-dashboard", label: "Create Listing", icon: Plus },
  { path: "/farmer-dashboard/listings", label: "My Listings", icon: Package },
  { path: "/farmer-dashboard/orders", label: "Orders", icon: ShoppingBag },
  { path: "/farmer-dashboard/insights", label: "Impact Insights", icon: Leaf },
  { path: "/farmer-dashboard/analytics", label: "Analytics & Earnings", icon: BarChart3 },
  { path: "/farmer-dashboard/profile", label: "Profile", icon: Settings },
];

export default function FarmerDashboard() {
  const { tab } = useParams();
  const navigate = useNavigate();
  const currentTab = tab || "overview";
  const [orders, setOrders] = useState([]);
  const [revenueData, setRevenueData] = useState([]);

  const { user } = useAuth();
  const [profileData, setProfileData] = useState(() => {
    const saved = localStorage.getItem("farmer_profile_clear");
    if (saved) return JSON.parse(saved);
    return { name: "", email: "", phone: "", organization: "", industry: "", location: "" };
  });

  React.useEffect(() => {
    const loadData = () => {
      const allOrders = getLocalOrders();
      const farmerName = profileData?.name;
      const myOrders = allOrders.filter(o => o.farmerId === user?.id || (farmerName && o.seller === farmerName) || o.farmerId === "f1");
      setOrders(myOrders);
      setRevenueData(getRevenueData(myOrders));
    };
    loadData();
    window.addEventListener("ordersUpdated", loadData);
    return () => window.removeEventListener("ordersUpdated", loadData);
  }, [user?.id, profileData?.name]);

  const validOrders = orders.filter(o => o.status !== "refunded");
  const totalRevenue = validOrders.filter(o => o.status === "delivered" || o.status === "completed").reduce((sum, o) => sum + o.total, 0);
  const pendingRevenue = validOrders.filter(o => o.status === "in_transit").reduce((sum, o) => sum + o.total, 0);
  const ordersCompleted = validOrders.filter(o => o.status === "delivered" || o.status === "completed").length;
  const ordersReceived = validOrders.length;
  
  const farmerName = profileData?.name;
  const myActiveListings = getLocalListings().filter(l => (l.farmerId === user?.id || (farmerName && l.farmer === farmerName) || l.farmerId === "f1") && l.status === "active");

  const stats = [
    { label: "Total Revenue", value: formatPrice(totalRevenue), change: "", icon: IndianRupee, color: "text-green-600 bg-green-100" },
    { label: "Active Listings", value: myActiveListings.length.toString(), change: "", icon: Package2, color: "text-blue-600 bg-blue-100" },
    { label: "Orders Received", value: ordersReceived.toString(), change: "", icon: ShoppingBag, color: "text-amber-600 bg-amber-100" },
    { label: "Orders Completed", value: ordersCompleted.toString(), change: "", icon: CheckCircle2, color: "text-purple-600 bg-purple-100" },
  ];
  return (
    <DashboardShell role="farmer" navItems={navItems} headerTitle="Farmer Dashboard" userProfile={profileData} headerActions={
      <Button className="hidden sm:flex rounded-full" onClick={() => navigate("/farmer-dashboard")}><Plus className="w-4 h-4 mr-1" /> Add Listing</Button>
    }>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card rounded-2xl p-5">
            <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center mb-3`}><s.icon className="w-5 h-5" /></div>
            <p className="font-heading text-2xl font-bold text-foreground">{s.value}</p>
            <div className="flex items-center justify-between mt-1">
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <span className="text-xs font-semibold text-green-600">{s.change}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {currentTab === "overview" && <OverviewTab />}
      {currentTab === "listings" && <ListingsTab onAdd={() => navigate("/farmer-dashboard")} />}
      {currentTab === "orders" && <OrdersTab orders={orders} />}
      {currentTab === "insights" && <InsightsTab orders={orders} />}
      {currentTab === "analytics" && <AnalyticsAndEarningsTab revenueData={revenueData} totalRevenue={totalRevenue} pendingRevenue={pendingRevenue} />}
      {currentTab === "profile" && <ProfileTab profileData={profileData} setProfileData={setProfileData} />}
    </DashboardShell>
  );
}

function OverviewTab({ onAddListing, orders, revenueData }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    crop_type: "wheat",
    quantity: "",
    harvestDate: "",
    availableUntilDate: "",
    price: "",
    district: "",
    region: "",
    mobileNumber: "",
    farmerArrangesTransport: true,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return alert("You must be logged in to create a listing.");
    if (!formData.district || !formData.region) {
      alert("Please select both district and region");
      return;
    }
    
    setIsSubmitting(true);
    
    let lat = null;
    let lng = null;
    
    const fullLocation = `${formData.region}, ${formData.district}, Uttar Pradesh`;
    
    try {
      const geoRes = await fetch("http://localhost:8000/api/geocode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ location: fullLocation })
      });
      if (geoRes.ok) {
        const geoData = await geoRes.json();
        lat = geoData.lat;
        lng = geoData.lng;
      }
    } catch (e) {
      console.log("Geocoding failed, coordinates will be resolved by backend", e);
    }
    
    const generatedTitle = `${formData.crop_type.charAt(0).toUpperCase() + formData.crop_type.slice(1)} Stubble — ${formData.quantity}kg`;
    const generatedDescription = `High quality ${formData.crop_type} stubble available in ${fullLocation}. Harvested on ${new Date(formData.harvestDate).toLocaleDateString()}. ${formData.farmerArrangesTransport ? 'Seller can arrange transport directly to you.' : 'Buyer needs to arrange transportation.'} Available until ${new Date(formData.availableUntilDate).toLocaleDateString()}.`;
    
    const savedProfile = localStorage.getItem("farmer_profile_clear");
    const farmerName = savedProfile ? JSON.parse(savedProfile).name : "Unknown Farmer";
    
    addLocalListing({
      farmerId: user.id,
      farmer: farmerName,
      title: generatedTitle,
      cropType: formData.crop_type,
      quantity: parseFloat(formData.quantity),
      harvestDate: formData.harvestDate,
      availableUntilDate: formData.availableUntilDate,
      daysLeftToSow: Math.max(1, Math.ceil((new Date(formData.availableUntilDate) - new Date(formData.harvestDate)) / (1000 * 60 * 60 * 24))),
      price: parseFloat(formData.price),
      location: fullLocation,
      lat,
      lng,
      description: generatedDescription,
      mobileNumber: formData.mobileNumber,
      farmerArrangesTransport: formData.farmerArrangesTransport,
      status: "active"
    });

    setIsSubmitting(false);
    setFormData({ crop_type: "wheat", quantity: "", harvestDate: "", availableUntilDate: "", price: "", district: "", region: "", mobileNumber: "", farmerArrangesTransport: true });
    alert("Listing published successfully!");
    navigate("/farmer-dashboard/listings");
  };

  const handleChange = (e) => {
    const value = e.target.type === "checkbox" || e.target.type === "radio" 
      ? e.target.value === "true" 
      : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const basePrices = {
    wheat: 4.5,
    rice: 3.8,
    maize: 5.0,
    cotton: 4.0,
    bajra: 3.5,
    mustard: 4.2,
    other: 3.0
  };
  const aiPrice = (basePrices[formData.crop_type] || 3.5) + (formData.farmerArrangesTransport ? 0.5 : 0);
  const cropLabel = cropTypes.find(c => c.value === formData.crop_type)?.label || formData.crop_type;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="glass-card rounded-3xl p-6 md:p-8">
        <div className="mb-6">
          <h2 className="font-heading font-bold text-2xl">Create New Listing</h2>
          <p className="text-muted-foreground text-sm mt-1">Fill in the details below to list your stubble for sale on the marketplace.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Mobile Number</label>
              <input name="mobileNumber" type="tel" required value={formData.mobileNumber} onChange={handleChange} className="w-full px-4 py-2.5 rounded-xl border border-border bg-background outline-none focus:border-primary" placeholder="e.g. 9876543210" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">District (Uttar Pradesh)</label>
              <select name="district" required value={formData.district} onChange={(e) => setFormData({...formData, district: e.target.value, region: ""})} className="w-full px-4 py-2.5 rounded-xl border border-border bg-background outline-none focus:border-primary">
                <option value="">Select District</option>
                {upDistricts.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Tehsil / Region</label>
              <select name="region" required value={formData.region} onChange={handleChange} disabled={!formData.district} className="w-full px-4 py-2.5 rounded-xl border border-border bg-background outline-none focus:border-primary disabled:opacity-50">
                <option value="">Select Region</option>
                {formData.district && upLocations[formData.district]?.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Crop Type</label>
              <select name="crop_type" value={formData.crop_type} onChange={handleChange} className="w-full px-4 py-2.5 rounded-xl border border-border bg-background outline-none focus:border-primary">
                {cropTypes.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Quantity (kg)</label>
              <input name="quantity" required type="number" step="0.01" value={formData.quantity} onChange={handleChange} className="w-full px-4 py-2.5 rounded-xl border border-border bg-background outline-none focus:border-primary" placeholder="1200" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Date of Harvest</label>
              <input name="harvestDate" required type="date" value={formData.harvestDate} onChange={handleChange} className="w-full px-4 py-2.5 rounded-xl border border-border bg-background outline-none focus:border-primary" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Available Until Date</label>
              <input name="availableUntilDate" required type="date" value={formData.availableUntilDate} onChange={handleChange} className="w-full px-4 py-2.5 rounded-xl border border-border bg-background outline-none focus:border-primary" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Price (₹/kg)</label>
            <input name="price" required type="number" step="0.01" value={formData.price} onChange={handleChange} className="w-full px-4 py-2.5 rounded-xl border border-border bg-background outline-none focus:border-primary" placeholder="4.5" />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Can you arrange transportation to the buyer?</label>
            <div className="grid grid-cols-2 gap-4">
              <label className={`flex flex-col gap-1 p-4 rounded-xl border cursor-pointer transition-all ${formData.farmerArrangesTransport === true ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-border hover:border-primary/50 hover:bg-muted/30"}`}>
                <div className="flex items-center gap-2">
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${formData.farmerArrangesTransport === true ? "border-primary" : "border-input"}`}>
                    {formData.farmerArrangesTransport === true && <div className="w-2 h-2 rounded-full bg-primary" />}
                  </div>
                  <span className="text-sm font-medium">Yes, I will deliver</span>
                </div>
                <input type="radio" name="farmerArrangesTransport" value="true" checked={formData.farmerArrangesTransport === true} onChange={handleChange} className="hidden" />
              </label>
              
              <label className={`flex flex-col gap-1 p-4 rounded-xl border cursor-pointer transition-all ${formData.farmerArrangesTransport === false ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-border hover:border-primary/50 hover:bg-muted/30"}`}>
                <div className="flex items-center gap-2">
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${formData.farmerArrangesTransport === false ? "border-primary" : "border-input"}`}>
                    {formData.farmerArrangesTransport === false && <div className="w-2 h-2 rounded-full bg-primary" />}
                  </div>
                  <span className="text-sm font-medium">Buyer must arrange</span>
                </div>
                <input type="radio" name="farmerArrangesTransport" value="false" checked={formData.farmerArrangesTransport === false} onChange={handleChange} className="hidden" />
              </label>
            </div>
          </div>
          {/* AI suggestion */}
          <div className="p-3.5 rounded-xl bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-primary shrink-0" />
            <p className="text-sm text-foreground">AI suggests a fair price of <strong>₹{aiPrice.toFixed(2)}/kg</strong> based on current market trends for {cropLabel?.toLowerCase() || formData.crop_type} in your region.</p>
          </div>
          <div className="pt-4">
            <Button type="submit" className="w-full rounded-xl py-6 text-lg font-semibold" disabled={isSubmitting}>
              {isSubmitting ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Publishing...</> : "Publish Listing"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ListingsTab({ onAdd }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  React.useEffect(() => {
    function fetchListings() {
      if (!user) return;
      // Filter mock data for current user or show some defaults for demo
      const data = getLocalListings().filter(l => l.farmerId === user.id || l.farmerId === "f1");
      setListings(data);
      setLoading(false);
    }
    fetchListings();
  }, [user]);

  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this listing?")) return;
    deleteLocalListing(id);
    setListings(listings.map(l => l.id === id ? { ...l, status: "deleted" } : l));
  };

  const statusMap = {
    active: "bg-green-100 text-green-700",
    draft: "bg-gray-100 text-gray-600",
    sold: "bg-purple-100 text-purple-700",
    deleted: "bg-red-100 text-red-700",
  };

  return (
    <div className="glass-card rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-heading font-semibold text-lg">My Listings</h3>
      </div>
      {loading ? (
        <div className="py-16 text-center text-muted-foreground"><Loader2 className="w-6 h-6 mx-auto animate-spin mb-2" /> Loading listings...</div>
      ) : listings.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center"><Package className="w-8 h-8 text-muted-foreground" /></div>
          <h4 className="font-semibold mb-1">No listings yet</h4>
          <p className="text-sm text-muted-foreground mb-4">Create your first listing to start selling.</p>
          <Button onClick={onAdd} className="rounded-full"><Plus className="w-4 h-4 mr-1" /> Add Listing</Button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground uppercase">
                <th className="py-3 px-2 font-medium">Listing</th>
                <th className="py-3 px-2 font-medium">Crop</th>
                <th className="py-3 px-2 font-medium">Qty</th>
                <th className="py-3 px-2 font-medium">Price</th>
                <th className="py-3 px-2 font-medium">Status</th>
                <th className="py-3 px-2 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {listings.map((l) => (
                <tr key={l.id} className="border-b border-border/50 hover:bg-muted/30">
                  <td className="py-3 px-2">
                    <div className="min-w-0">
                      <p className="font-medium truncate max-w-[220px]">{l.title}</p>
                      <p className="text-xs text-muted-foreground truncate max-w-[220px]">{l.location}</p>
                    </div>
                  </td>
                  <td className="py-3 px-2 capitalize">{l.cropType || l.crop_type}</td>
                  <td className="py-3 px-2">{l.quantity} kg</td>
                  <td className="py-3 px-2 font-semibold text-primary">{formatPrice(l.price)}/kg</td>
                  <td className="py-3 px-2"><Badge className={statusMap[l.status]}>{l.status}</Badge></td>
                  <td className="py-3 px-2">
                    <div className="flex gap-1 justify-end">
                      {l.status !== "deleted" && l.status !== "sold" && (
                        <button onClick={() => handleDelete(l.id)} className="p-1.5 rounded-lg hover:bg-muted" title="Delete"><Trash2 className="w-4 h-4 text-destructive" /></button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function OrdersTab({ orders }) {
  const statusMap = { delivered: "bg-green-100 text-green-700", in_transit: "bg-blue-100 text-blue-700", pending: "bg-amber-100 text-amber-700", refunded: "bg-gray-100 text-gray-700" };
  return (
    <div className="space-y-4">
      {orders.map((o) => (
        <div key={o.id} className="glass-card rounded-2xl p-5">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <p className="font-semibold text-foreground">{o.id}</p>
                <Badge className={statusMap[o.status] || "bg-gray-100 text-gray-700"}>{o.status === "refunded" ? "Refunded" : o.status.replace("_", " ")}</Badge>
                {(() => {
                  const list = getLocalListings().find(l => l.id === o.listingId);
                  return (!list || list.status === "deleted") && (
                    o.status === "refunded" ? (
                      <Badge className="bg-green-100 text-green-700 hover:bg-green-200 border-green-200">Refunded to Buyer</Badge>
                    ) : (
                      <Badge className="bg-red-100 text-red-700 hover:bg-red-200 border-red-200">Listing Deleted by You</Badge>
                    )
                  );
                })()}
              </div>
              <p className="text-sm text-muted-foreground">{o.listingTitle}</p>
            </div>
            <p className="font-bold text-lg text-primary">{formatPrice(o.total)}</p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground mb-3">
            <span>Buyer: <strong className="text-foreground">{o.buyer}</strong></span>
            <span>Qty: {o.quantity} kg</span>
            <span>Payment: {o.payment}</span>
            <span>Date: {formatDate(o.date)}</span>
          </div>
          {/* Timeline */}
          <div className="flex items-center gap-1 mt-3">
            {o.timeline.map((t, i) => (
              <div key={i} className="flex items-center flex-1 last:flex-none">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${t.done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                  {t.done ? "✓" : i + 1}
                </div>
                {i < o.timeline.length - 1 && <div className={`flex-1 h-0.5 mx-1 ${o.timeline[i + 1].done ? "bg-primary" : "bg-muted"}`} />}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs">
            {o.timeline.map((t, i) => <span key={i} className="flex-1 text-center text-muted-foreground">{t.status}</span>)}
          </div>
        </div>
      ))}
    </div>
  );
}

function InsightsTab({ orders }) {
  // Calculate total stubble sold (delivered or completed orders)
  const validOrders = orders.filter((o) => o.status === "delivered" || o.status === "completed" || o.status === "in_transit");
  const totalQuantityKg = validOrders.reduce((sum, o) => sum + (parseFloat(o.quantity) || 0), 0);
  const totalRevenueFromStubble = validOrders.reduce((sum, o) => sum + (parseFloat(o.total) || 0), 0);
  
  const totalStubbleTradedTons = totalQuantityKg / 1000;

  // Constants for emission factors (per 1 metric ton of stubble)
  const FACTORS = {
    co2_kg: 1460,
    pm_kg: 3,
    co_kg: 60,
    nitrogen_saved_kg: 5.5,
    energy_kwh: 1000,
    fertilizer_savings_inr: 120
  };

  const fertilizerSavings = totalStubbleTradedTons * FACTORS.fertilizer_savings_inr;
  const totalFinancialAdvantage = totalRevenueFromStubble + fertilizerSavings;

  const impact = {
    co2PreventedTons: ((totalStubbleTradedTons * FACTORS.co2_kg) / 1000).toFixed(2),
    pmPreventedKg: (totalStubbleTradedTons * FACTORS.pm_kg).toFixed(1),
    nitrogenSavedKg: (totalStubbleTradedTons * FACTORS.nitrogen_saved_kg).toFixed(1),
    energyKwh: (totalStubbleTradedTons * FACTORS.energy_kwh).toFixed(0)
  };

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6 bg-gradient-to-br from-green-500/10 to-emerald-500/5 border-green-500/20">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-3 bg-green-500/20 rounded-xl text-green-700"><Leaf className="w-6 h-6" /></div>
          <div>
            <h2 className="font-heading font-bold text-2xl text-green-800 dark:text-green-400">Environmental Impact</h2>
            <p className="text-sm text-green-700/80 dark:text-green-500/80">Based on your {totalStubbleTradedTons.toFixed(1)} tons of stubble sold</p>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Financial Advantage Card (Spans full width on small, 1 col on large) */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="glass-card rounded-2xl p-5 border-l-4 border-l-primary bg-primary/5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-muted-foreground">Total Financial Advantage</h3>
            <IndianRupee className="w-4 h-4 text-primary" />
          </div>
          <p className="text-3xl font-heading font-bold text-primary">₹{totalFinancialAdvantage.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
          <div className="text-xs text-muted-foreground mt-2 space-y-1">
            <p>• ₹{totalRevenueFromStubble.toLocaleString(undefined, { maximumFractionDigits: 0 })} earned & pending from sales</p>
            <p>• ₹{fertilizerSavings.toLocaleString(undefined, { maximumFractionDigits: 0 })} saved on fertilizers</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card rounded-2xl p-5 border-l-4 border-l-emerald-500">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-muted-foreground">CO₂ Reduced</h3>
            <Wind className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-3xl font-heading font-bold">{impact.co2PreventedTons} <span className="text-sm font-normal text-muted-foreground">Tons</span></p>
          <p className="text-xs text-muted-foreground mt-2">Equivalent to taking {(impact.co2PreventedTons / 4.6).toFixed(1)} cars off the road for a year.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card rounded-2xl p-5 border-l-4 border-l-blue-500">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-muted-foreground">Air Pollution Prevented</h3>
            <AlertCircle className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-3xl font-heading font-bold">{impact.pmPreventedKg} <span className="text-sm font-normal text-muted-foreground">Kg PM</span></p>
          <p className="text-xs text-muted-foreground mt-2">Prevented toxic smog in your local region.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card rounded-2xl p-5 border-l-4 border-l-amber-500">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-muted-foreground">Soil Nutrients Saved</h3>
            <Droplets className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-3xl font-heading font-bold">{impact.nitrogenSavedKg} <span className="text-sm font-normal text-muted-foreground">Kg N</span></p>
          <p className="text-xs text-muted-foreground mt-2">Nitrogen preserved in your soil top layer.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card rounded-2xl p-5 border-l-4 border-l-yellow-500">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-muted-foreground">Energy Potential</h3>
            <Zap className="w-4 h-4 text-yellow-500" />
          </div>
          <p className="text-3xl font-heading font-bold">{impact.energyKwh} <span className="text-sm font-normal text-muted-foreground">kWh</span></p>
          <p className="text-xs text-muted-foreground mt-2">Potential electricity generated from this stubble.</p>
        </motion.div>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-primary" />
          <h3 className="font-heading font-semibold text-lg">AI Environmental Insights (Uttar Pradesh Context)</h3>
        </div>
        <div className="bg-primary/5 rounded-xl p-5 border border-primary/10">
          <p className="text-sm text-foreground/90 leading-relaxed mb-3">
            <strong>Incredible work!</strong> Your contribution of {totalStubbleTradedTons.toFixed(1)} tons of stubble has significantly reduced local air pollution. Based on current seasonal wind patterns in <strong>Uttar Pradesh</strong> (especially Western UP & the NCR region), this prevented critical smog drift towards cities like Lucknow and Delhi, improving the Air Quality Index (AQI) locally.
          </p>
          <p className="text-sm text-foreground/90 leading-relaxed">
            By avoiding burning, you have also preserved essential microbes in your topsoil, typical of the fertile Gangetic plains. This will improve your crop yield for the upcoming sowing season. We estimate you gained a total financial advantage of <strong>₹{totalFinancialAdvantage.toLocaleString(undefined, { maximumFractionDigits: 0 })}</strong> by selling the residue instead of burning it, heavily offsetting the cost of DAP and Urea fertilizers.
          </p>
        </div>
      </div>
    </div>
  );
}

function AnalyticsAndEarningsTab({ revenueData, totalRevenue, pendingRevenue }) {
  return (
    <div className="space-y-6">
      {/* Earnings Summary Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="glass-card rounded-2xl p-6">
          <p className="text-sm text-muted-foreground">Total Earnings</p>
          <p className="font-heading text-3xl font-bold text-primary mt-1">{formatPrice(totalRevenue)}</p>
          <p className="text-xs text-green-600 mt-1"></p>
        </div>
        <div className="glass-card rounded-2xl p-6">
          <p className="text-sm text-muted-foreground">This Month</p>
          <p className="font-heading text-3xl font-bold text-foreground mt-1">{formatPrice(0)}</p>
          <p className="text-xs text-muted-foreground mt-1">0 orders completed</p>
        </div>
        <div className="glass-card rounded-2xl p-6">
          <p className="text-sm text-muted-foreground">Pending Payout</p>
          <p className="font-heading text-3xl font-bold text-amber-600 mt-1">{formatPrice(pendingRevenue)}</p>
          <p className="text-xs text-muted-foreground mt-1">From in-transit orders</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6">
          <h3 className="font-heading font-semibold text-lg mb-4">Monthly Orders</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#00000010" />
              <XAxis dataKey="month" stroke="#888" fontSize={12} />
              <YAxis stroke="#888" fontSize={12} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #eee" }} />
              <Bar dataKey="orders" fill="#84cc16" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="glass-card rounded-2xl p-6">
          <h3 className="font-heading font-semibold text-lg mb-4">Revenue Trend</h3>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={revenueData}>
              <defs><linearGradient id="rev2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#22631b" stopOpacity={0.3} /><stop offset="100%" stopColor="#22631b" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#00000010" />
              <XAxis dataKey="month" stroke="#888" fontSize={12} />
              <YAxis stroke="#888" fontSize={12} tickFormatter={(v) => v >= 1000 ? `₹${(v/1000).toFixed(1)}k` : `₹${v}`} />
              <Tooltip formatter={(v) => [formatPrice(v), "Revenue"]} contentStyle={{ borderRadius: 12, border: "1px solid #eee" }} />
              <Area type="monotone" dataKey="revenue" stroke="#22631b" strokeWidth={2.5} fill="url(#rev2)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* AI Insights Row */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4"><Sparkles className="w-5 h-5 text-primary" /><h3 className="font-heading font-semibold text-lg">AI Insights</h3></div>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { title: "Best Time to Sell", text: "Wheat stubble prices are peaking in Western UP this month. Consider listing now.", icon: TrendingUp },
            { title: "Demand Forecast", text: "Biomass pellet manufacturers in the NCR region have increased demand by 20% for rice straw ahead of winter.", icon: AlertCircle },
            { title: "Price Suggestion", text: "Your wheat stubble can fetch up to ₹4.8/kg from local paper mills in Lucknow.", icon: Sparkles },
          ].map((ins) => (
            <div key={ins.title} className="p-4 rounded-xl bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/10">
              <ins.icon className="w-5 h-5 text-primary mb-2" />
              <p className="font-semibold text-sm mb-1">{ins.title}</p>
              <p className="text-xs text-muted-foreground">{ins.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProfileTab({ profileData, setProfileData }) {
  const handleProfileSave = (e) => {
    e.preventDefault();
    localStorage.setItem("farmer_profile_clear", JSON.stringify(profileData));
    alert("Profile saved successfully!");
  };

  return (
    <div className="glass-card rounded-2xl p-6 max-w-2xl">
      <h3 className="font-heading font-semibold text-lg mb-6">Profile Settings</h3>
      <form onSubmit={handleProfileSave} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Name</label>
            <Input value={profileData.name} onChange={(e) => setProfileData({...profileData, name: e.target.value})} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Organization / Farm Name</label>
            <Input value={profileData.organization} onChange={(e) => setProfileData({...profileData, organization: e.target.value})} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Email Address</label>
            <Input type="email" value={profileData.email} onChange={(e) => setProfileData({...profileData, email: e.target.value})} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Phone Number</label>
            <Input type="tel" value={profileData.phone} onChange={(e) => setProfileData({...profileData, phone: e.target.value})} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Location</label>
            <Input value={profileData.location} onChange={(e) => setProfileData({...profileData, location: e.target.value})} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Type of Industry</label>
            <select 
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              value={profileData.industry} 
              onChange={(e) => setProfileData({...profileData, industry: e.target.value})}
            >
              <option value="agriculture">Agriculture / Farming</option>
              <option value="cooperative">Farmer Cooperative</option>
              <option value="aggregator">Biomass Aggregator</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>
        <div className="pt-4 flex justify-end">
          <Button type="submit" className="rounded-full">Save Changes</Button>
        </div>
      </form>
    </div>
  );
}