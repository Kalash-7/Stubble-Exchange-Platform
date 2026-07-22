import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Truck, MapPin, Search, Calendar, User, Phone, CheckCircle2, Sparkles, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getLocalOrders, getLocalListings, formatPrice, updateLocalOrder } from "@/data/mockData";
import { upDistricts, upLocations } from "@/data/upLocations";

const navItems = [
  { path: "/transporter-dashboard", label: "AI Recommendations", icon: Sparkles },
  { path: "/transporter-dashboard/orders", label: "My Trips", icon: Truck },
  { path: "/transporter-dashboard/profile", label: "Profile", icon: Settings },
];

export default function TransporterDashboard() {
  const { tab } = useParams();
  const navigate = useNavigate();
  const currentTab = tab || "recommendations";
  
  const [profileData, setProfileData] = useState(() => {
    const saved = localStorage.getItem("transporter_profile_clear");
    if (saved) return JSON.parse(saved);
    return {
      name: "",
      email: "",
      phone: "",
      district: "",
      region: "",
      capacityKg: "",
    };
  });

  return (
    <DashboardShell 
      role="transporter" 
      navItems={navItems} 
      headerTitle="Transporter Dashboard" 
      userProfile={profileData}
    >
      {currentTab === "recommendations" && <RecommendationsTab profileData={profileData} />}
      {currentTab === "orders" && <OrdersTab profileData={profileData} />}
      {currentTab === "profile" && <ProfileTab profileData={profileData} setProfileData={setProfileData} />}
    </DashboardShell>
  );
}

function RecommendationsTab({ profileData }) {
  const [orders, setOrders] = useState([]);
  const [listings, setListings] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  
  const [formData, setFormData] = useState({
    district: profileData.district || "",
    region: profileData.region || "",
    capacityKg: profileData.capacityKg || "",
    availableDate: new Date().toISOString().split("T")[0]
  });

  const loadData = () => {
    setOrders(getLocalOrders().filter(o => o.status === "pending"));
    setListings(getLocalListings());
  };

  useEffect(() => {
    loadData();
    window.addEventListener("ordersUpdated", loadData);
    return () => window.removeEventListener("ordersUpdated", loadData);
  }, []);
  
  const handleAcceptTrip = (orderId) => {
    updateLocalOrder(orderId, { status: "in_transit", transporterId: profileData.phone || "transporter" });
  };

  // Filter and enrich orders for transporter recommendations
  const recommendedOrders = orders.map(order => {
    const listing = listings.find(l => l.id === order.listingId);
    if (!listing) return null;
    
    // Check if transport is needed (farmer doesn't arrange it)
    const transportNeeded = !listing.farmerArrangesTransport;
    
    if (transportNeeded) {
      // Calculate estimated payout based on distance and quantity
      const transportCost = Math.round(order.quantity * (listing.distance || 30) * 0.01);
      
      return {
        ...order,
        listingLocation: listing.location,
        farmerPhone: listing.mobileNumber || "9876543210",
        buyerPhone: "9988776655", // mock buyer phone
        transportCost,
        distance: listing.distance || 30,
        expectedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString() // 3 days from now
      };
    }
    return null;
  }).filter(Boolean); // Remove nulls
  
  // Apply AI filtering based on form data
  const aiFilteredOrders = recommendedOrders.filter(order => {
    const capacity = parseInt(formData.capacityKg) || Infinity;
    const qtyMatch = order.quantity <= capacity;
    
    let locationMatch = true;
    if (formData.district) {
       const searchDistrict = formData.district.toLowerCase();
       locationMatch = (order.listingLocation && order.listingLocation.toLowerCase().includes(searchDistrict)) || 
                       (order.buyerLocation && order.buyerLocation.toLowerCase().includes(searchDistrict));
    }
    
    return qtyMatch && locationMatch;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold mb-1 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-primary" /> AI Recommended Trips
          </h2>
          <p className="text-muted-foreground text-sm">
            Find the best trips based on your capacity and available locations.
          </p>
        </div>
      </div>

      {/* Transporter Requirements Form */}
      <div className="glass-card rounded-2xl p-6 border-l-4 border-l-primary bg-primary/5">
        <h3 className="font-semibold mb-4 text-primary">Your Availability & Requirements</h3>
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="text-xs font-medium mb-1 block">District (UP)</label>
            <select 
              value={formData.district} 
              onChange={(e) => setFormData({...formData, district: e.target.value, region: ""})} 
              className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm"
            >
              <option value="">Any District</option>
              {upDistricts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium mb-1 block">Region</label>
            <select 
              value={formData.region} 
              onChange={(e) => setFormData({...formData, region: e.target.value})} 
              disabled={!formData.district}
              className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm disabled:opacity-50"
            >
              <option value="">Any Region</option>
              {formData.district && upLocations[formData.district]?.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium mb-1 block">Capacity (kg)</label>
            <input 
              type="number" 
              placeholder="e.g. 5000" 
              value={formData.capacityKg}
              onChange={e => setFormData({...formData, capacityKg: e.target.value})}
              className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-medium mb-1 block">Available Date</label>
            <input 
              type="date" 
              value={formData.availableDate}
              onChange={e => setFormData({...formData, availableDate: e.target.value})}
              className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm"
            />
          </div>
        </div>
        <Button onClick={() => setHasSearched(true)} className="w-full sm:w-auto rounded-xl">
          Show Available Orders
        </Button>
      </div>
      
      {hasSearched && (
        aiFilteredOrders.length === 0 ? (
          <div className="glass-card rounded-2xl p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-heading font-semibold text-lg mb-2">No suitable trips found right now</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Try adjusting your capacity or location to find more trips.
            </p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-4">
            {aiFilteredOrders.map(order => (
              <motion.div key={order.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-5 border border-border/50 hover:border-primary/30 transition-all">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <Badge className="bg-primary/10 text-primary mb-2">Suitable for {formData.capacityKg || profileData.capacityKg || "your"}kg capacity</Badge>
                    <h3 className="font-semibold">{order.listingTitle}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-sm text-muted-foreground">{order.quantity} {order.unit}</p>
                      <Badge variant="outline" className="bg-background/50 text-xs py-0 h-5">
                        <MapPin className="w-3 h-3 mr-1 inline" /> {order.distance} km
                      </Badge>
                    </div>
                  </div>
                  <div className="text-right bg-green-50 p-2 rounded-xl">
                    <p className="text-xs text-green-700 font-medium">Estimated Payout</p>
                    <p className="font-bold text-green-700 text-lg">{formatPrice(order.transportCost)}</p>
                  </div>
                </div>
                
                <div className="relative pl-6 py-2 mb-4 space-y-4 before:absolute before:left-[11px] before:top-4 before:bottom-4 before:w-0.5 before:bg-muted">
                  <div className="relative">
                    <div className="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-primary ring-4 ring-primary/20" />
                    <p className="text-xs text-muted-foreground">Pickup Location (Farmer)</p>
                    <p className="text-sm font-medium">{order.listingLocation}</p>
                    <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                      <User className="w-3 h-3" /> {order.seller} • <Phone className="w-3 h-3 ml-1" /> {order.farmerPhone}
                    </div>
                  </div>
                  <div className="relative">
                    <div className="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-blue-500 ring-4 ring-blue-500/20" />
                    <p className="text-xs text-muted-foreground">Drop-off Location (Buyer)</p>
                    <p className="text-sm font-medium">{formData.district || profileData.district}, {formData.region || profileData.region} (Estimated)</p>
                    <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                      <User className="w-3 h-3" /> {order.buyer} • <Phone className="w-3 h-3 ml-1" /> {order.buyerPhone}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between pt-4 border-t border-border/50">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    <span>Deliver by: {order.expectedDelivery}</span>
                  </div>
                  <Button size="sm" onClick={() => handleAcceptTrip(order.id)} className="rounded-full shadow-md">Accept Trip</Button>
                </div>
              </motion.div>
            ))}
          </div>
        )
      )}
    </div>
  );
}

function OrdersTab({ profileData }) {
  const [orders, setOrders] = useState([]);

  const loadOrders = () => {
    // Only show orders that are in transit (accepted by transporter)
    setOrders(getLocalOrders().filter(o => o.status === "in_transit"));
  };

  useEffect(() => {
    loadOrders();
    window.addEventListener("ordersUpdated", loadOrders);
    return () => window.removeEventListener("ordersUpdated", loadOrders);
  }, []);

  const handleCompleteOrder = (orderId) => {
    updateLocalOrder(orderId, { status: "delivered" });
  };

  return (
    <div className="max-w-5xl mx-auto">
      <h2 className="font-heading text-2xl font-bold mb-6">My Trips</h2>
      {orders.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
            <Truck className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="font-heading font-semibold text-lg mb-1">No active trips</h3>
          <p className="text-sm text-muted-foreground mb-4">Accept a recommendation to start your first trip.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="glass-card rounded-2xl p-5 border-l-4 border-l-blue-500">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-foreground">{o.id}</p>
                    <Badge className="bg-blue-100 text-blue-700">In Transit</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{o.listingTitle}</p>
                </div>
                <p className="font-bold text-lg text-primary">{formatPrice(o.total)}</p>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground mb-4">
                <span>Farmer: <strong className="text-foreground">{o.seller}</strong></span>
                <span>Buyer: <strong className="text-foreground">{o.buyer}</strong></span>
                <span>Qty: {o.quantity} kg</span>
              </div>
              <div className="flex justify-end">
                <Button onClick={() => handleCompleteOrder(o.id)} className="rounded-full shadow-md">Mark Order Completed</Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ProfileTab({ profileData, setProfileData }) {
  const [formData, setFormData] = useState(profileData);
  const [isSaved, setIsSaved] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setProfileData(formData);
    localStorage.setItem("transporter_profile_clear", JSON.stringify(formData));
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h2 className="font-heading text-2xl font-bold">Profile & Settings</h2>
      
      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 space-y-5">
        <div className="grid sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Full Name</label>
            <input 
              name="name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} 
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-background outline-none focus:border-primary transition-all" 
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Phone Number</label>
            <input 
              name="phone" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} 
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-background outline-none focus:border-primary transition-all" 
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">District</label>
            <select 
              name="district" value={formData.district} onChange={e => setFormData({...formData, district: e.target.value})} 
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-background outline-none focus:border-primary transition-all"
            >
              <option value="">Select District</option>
              {upDistricts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Region</label>
            <select 
              name="region" value={formData.region} onChange={e => setFormData({...formData, region: e.target.value})} 
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-background outline-none focus:border-primary transition-all"
            >
              <option value="">Select Region</option>
              {formData.district && upLocations[formData.district]?.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
        </div>



        <Button type="submit" className="w-full sm:w-auto rounded-full" disabled={isSaved}>
          {isSaved ? <><CheckCircle2 className="w-4 h-4 mr-2" /> Saved!</> : "Save Profile"}
        </Button>
      </form>
    </div>
  );
}
