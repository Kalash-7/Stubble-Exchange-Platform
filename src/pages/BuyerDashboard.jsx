import React, { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { LayoutDashboard, Search, Heart, ShoppingBag, Wallet, Settings, Sparkles, MapPin, Loader2, Calendar, MapPinned, FileText, Scale, Leaf, Wind, AlertCircle, Award, CheckCircle2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { getLocalListings, getLocalOrders, formatPrice, formatDate, updateLocalOrder } from "@/data/mockData";
import { upDistricts, upLocations } from "@/data/upLocations";

const navItems = [
  { path: "/buyer-dashboard", label: "Overview", icon: LayoutDashboard },
  { path: "/buyer-dashboard/wishlist", label: "Wishlist", icon: Heart },
  { path: "/buyer-dashboard/orders", label: "Orders", icon: ShoppingBag },
  { path: "/buyer-dashboard/insights", label: "Impact Insights", icon: Leaf },
  { path: "/buyer-dashboard/predictor", label: "Yield Predictor", icon: Sparkles },
  { path: "/buyer-dashboard/payments", label: "Payments", icon: Wallet },
  { path: "/buyer-dashboard/profile", label: "Profile", icon: Settings },
];

const savedSearches = [];

export default function BuyerDashboard() {
  const { tab } = useParams();
  const navigate = useNavigate();
  const currentTab = tab || "overview";



  const [profileData, setProfileData] = useState(() => {
    const saved = localStorage.getItem("buyer_profile_clear");
    if (saved) return JSON.parse(saved);
    return {
      name: "",
      email: "",
      phone: "",
      organization: "",
      industry: "",
      location: ""
    };
  });

  const [orders, setOrders] = useState([]);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [aiRecommendations, setAiRecommendations] = useState([]);
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(false);
  const [wishlist, setWishlist] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  
  const [requirementForm, setRequirementForm] = useState({
    quantity: "",
    date: "",
    district: "",
    region: "",
    cropType: "Wheat",
    location: "",
    lat: null,
    lng: null
  });
  
  const [predictForm, setPredictForm] = useState({
    district: "",
    crop: "Wheat",
    contracted_area: "",
    harvest_method: "Combine Harvester",
    procurement_radius: "",
  });
  const [predictionResult, setPredictionResult] = useState(null);
  const [isPredicting, setIsPredicting] = useState(false);
  const [predictionError, setPredictionError] = useState("");

  const handlePredict = async (e) => {
    e.preventDefault();
    setIsPredicting(true);
    setPredictionError("");
    setPredictionResult(null);
    try {
      const res = await fetch("http://localhost:8000/api/predict-stubble", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contracted_area: parseFloat(predictForm.contracted_area || 0),
          harvest_method: predictForm.harvest_method,
          procurement_radius: parseFloat(predictForm.procurement_radius || 0),
          crop: predictForm.crop,
          district: predictForm.district,
        })
      });
      const data = await res.json();
      if (data.error && !data.mock) {
        setPredictionError(data.error);
      } else {
        setPredictionResult(data.prediction);
      }
    } catch (err) {
      setPredictionError("Failed to connect to predictor API.");
    } finally {
      setIsPredicting(false);
    }
  };

  
  React.useEffect(() => {
    const loadWishlist = () => {
      const stored = JSON.parse(localStorage.getItem("stubble_wishlist_clear") || "[]");
      const all = getLocalListings();
      setWishlist(stored.map(id => all.find(l => l.id === id)).filter(Boolean).filter(l => l.status !== "sold"));
    };
    loadWishlist();
    window.addEventListener('wishlistUpdated', loadWishlist);
    return () => window.removeEventListener('wishlistUpdated', loadWishlist);
  }, []);

  const validOrders = orders.filter(o => o.status !== "refunded");
  const stats = [
    { label: "Total Spent", value: formatPrice(validOrders.reduce((sum, o) => sum + o.total, 0)), icon: Wallet, color: "text-green-600 bg-green-100" },
    { label: "Orders Placed", value: orders.length.toString(), icon: ShoppingBag, color: "text-blue-600 bg-blue-100" },
    { label: "Wishlist Items", value: wishlist.length.toString(), icon: Heart, color: "text-red-600 bg-red-100" },
    { label: "Saved Searches", value: "0", icon: Search, color: "text-purple-600 bg-purple-100" },
  ];
  
  React.useEffect(() => {
    const loadOrders = () => {
      setOrders(getLocalOrders().filter(o => o.buyer === profileData.name || o.buyer === "Green Energy Co."));
    };
    loadOrders();
    window.addEventListener("ordersUpdated", loadOrders);
    return () => window.removeEventListener("ordersUpdated", loadOrders);
  }, [profileData.name]);

  const handleRefund = (orderId) => {
    if (window.confirm("Mark this order as refunded?")) {
      updateLocalOrder(orderId, { status: "refunded" });
    }
  };

  // We will trigger recommendations only on button click now, not on profile location change
  // Removed the useEffect that auto-fetches recommendations
  
  const handleRecommendListings = (e) => {
    e.preventDefault();
    setHasSearched(true);
    setIsLoadingRecommendations(true);
    
    const fullLocation = requirementForm.region && requirementForm.district ? 
      `${requirementForm.region}, ${requirementForm.district}, Uttar Pradesh` : "";
      
    const updatedForm = { ...requirementForm, location: fullLocation };
    
    // Attempt geocoding first if location exists
    if (fullLocation) {
      fetch("http://localhost:8000/api/geocode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ location: fullLocation })
      })
      .then(res => res.json())
      .then(data => {
        const finalForm = { ...updatedForm, lat: data.lat, lng: data.lng };
        setRequirementForm(finalForm);
        fetchRecommendations(finalForm);
      })
      .catch(err => {
        console.error("Geocoding error:", err);
        // Fallback to fetch without new coords
        fetchRecommendations(updatedForm);
      });
    } else {
      fetchRecommendations(updatedForm);
    }
  };

  const fetchRecommendations = (formObj) => {
    fetch("http://localhost:8000/api/recommendations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ buyer: profileData, listings: getLocalListings(), requirements: formObj })
    })
    .then(res => res.json())
    .then(data => {
      if (data.recommendations) {
        setAiRecommendations(data.recommendations);
      } else {
         setAiRecommendations([]);
      }
    })
    .catch(err => {
       console.error("Recommendations error:", err);
       setAiRecommendations([]);
    })
    .finally(() => setIsLoadingRecommendations(false));
  };

  React.useEffect(() => {
    // Debounce location changes and call Nominatim via backend
    const timeoutId = setTimeout(() => {
      if (profileData.location && profileData.location.trim().length > 3) {
        setIsGeocoding(true);
        fetch("http://localhost:8000/api/geocode", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ location: profileData.location })
        })
        .then(res => res.json())
        .then(data => {
          if (data.lat && data.lng) {
            setProfileData(prev => ({ ...prev, lat: data.lat, lng: data.lng }));
          }
        })
        .catch(err => console.error("Geocoding error:", err))
        .finally(() => setIsGeocoding(false));
      }
    }, 1500);
    
    return () => clearTimeout(timeoutId);
  }, [profileData.location]);

  const handleProfileSave = (e) => {
    e.preventDefault();
    localStorage.setItem("buyer_profile_clear", JSON.stringify(profileData));
    alert("Profile saved successfully!");
  };

  return (
    <DashboardShell role="buyer" navItems={navItems} headerTitle="Buyer Dashboard" userProfile={profileData} headerActions={
      <Button asChild className="hidden sm:flex rounded-full"><Link to="/marketplace"><Search className="w-4 h-4 mr-1" /> Browse Marketplace</Link></Button>
    }>


      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card rounded-2xl p-5">
            <div className={"w-10 h-10 rounded-xl flex items-center justify-center mb-3 " + s.color}><s.icon className="w-5 h-5" /></div>
            <p className="font-heading text-2xl font-bold">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {currentTab === "overview" && (
        <div className="space-y-6">
          <div className="glass-card rounded-2xl p-6 lg:p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
              <Sparkles className="w-32 h-32 text-primary" />
            </div>
            
            <div className="max-w-3xl relative z-10">
              <h2 className="font-heading font-bold text-2xl lg:text-3xl mb-2 text-foreground">Find Your Perfect Stubble Match</h2>
              <p className="text-muted-foreground mb-8 text-sm lg:text-base">Tell us exactly what you need. Our AI engine will instantly scan all available listings, evaluate distance and specs, and recommend the best options for your specific use case.</p>
              
              <form onSubmit={handleRecommendListings} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold flex items-center gap-2"><Scale className="w-4 h-4 text-primary" /> Required Quantity (kg)</label>
                    <Input 
                      type="number"
                      placeholder="e.g., 5000" 
                      value={requirementForm.quantity} 
                      onChange={(e) => setRequirementForm({...requirementForm, quantity: e.target.value})}
                      required
                      min="1"
                      className="bg-background/50 border-border/50 focus:bg-background h-11"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-semibold flex items-center gap-2"><Calendar className="w-4 h-4 text-primary" /> Required By Date</label>
                    <Input 
                      type="date"
                      value={requirementForm.date} 
                      onChange={(e) => setRequirementForm({...requirementForm, date: e.target.value})}
                      required
                      className="bg-background/50 border-border/50 focus:bg-background h-11"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-semibold flex items-center gap-2"><MapPinned className="w-4 h-4 text-primary" /> District (Uttar Pradesh)</label>
                    <select
                      value={requirementForm.district}
                      onChange={(e) => setRequirementForm({...requirementForm, district: e.target.value, region: ""})}
                      required
                      className="w-full bg-background/50 border border-border/50 focus:bg-background h-11 px-3 rounded-md outline-none focus:border-primary"
                    >
                      <option value="">Select District</option>
                      {upDistricts.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-semibold flex items-center gap-2"><MapPin className="w-4 h-4 text-primary" /> Tehsil / Region</label>
                    <select
                      value={requirementForm.region}
                      onChange={(e) => setRequirementForm({...requirementForm, region: e.target.value})}
                      required
                      disabled={!requirementForm.district}
                      className="w-full bg-background/50 border border-border/50 focus:bg-background h-11 px-3 rounded-md outline-none focus:border-primary disabled:opacity-50"
                    >
                      <option value="">Select Region</option>
                      {requirementForm.district && upLocations[requirementForm.district]?.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                  
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-semibold flex items-center gap-2"><FileText className="w-4 h-4 text-primary" /> Crop Type</label>
                    <select
                      value={requirementForm.cropType}
                      onChange={(e) => setRequirementForm({...requirementForm, cropType: e.target.value})}
                      className="w-full bg-background/50 border border-border/50 focus:bg-background h-11 px-3 rounded-md outline-none focus:border-primary"
                    >
                      <option value="Wheat">Wheat</option>
                      <option value="Rice">Rice</option>
                      <option value="Both">Both (Wheat or Rice)</option>
                    </select>
                  </div>
                </div>
                
                <div className="pt-2">
                  <Button type="submit" size="lg" className="rounded-xl w-full sm:w-auto gap-2 px-8" disabled={isLoadingRecommendations}>
                    {isLoadingRecommendations ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                    {isLoadingRecommendations ? "Analyzing Listings..." : "Recommend Listings"}
                  </Button>
                </div>
              </form>
            </div>
          </div>

          {hasSearched && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-6 lg:p-8">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-border/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-heading font-semibold text-xl">AI Recommendations</h3>
                    <p className="text-sm text-muted-foreground">Handpicked based on your specific requirements</p>
                  </div>
                </div>
                <Badge className="bg-primary/10 text-primary px-3 py-1 text-sm font-medium border-0">AI Curated</Badge>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {isLoadingRecommendations ? (
                  <div className="col-span-full py-12 text-center text-muted-foreground">
                    <Loader2 className="w-8 h-8 mx-auto animate-spin mb-4 text-primary" /> 
                    <p className="font-medium text-foreground">Our AI is evaluating options...</p>
                    <p className="text-sm mt-1">Calculating logistics, matching specs, and finding the best prices.</p>
                  </div>
                ) : aiRecommendations.length === 0 ? (
                  <div className="col-span-full py-12 text-center text-muted-foreground">
                    <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Search className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <p className="font-medium text-foreground">No perfect matches found.</p>
                    <p className="text-sm mt-1">Try adjusting your requirements or check back later for new listings.</p>
                  </div>
                ) : aiRecommendations.map((r, idx) => {
                  const full = getLocalListings().find((l) => l.id === r.id);
                  if (!full) return null;
                  return (
                    <motion.div key={r.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: idx * 0.1 }} className="flex flex-col p-5 rounded-2xl border border-border/50 hover:shadow-lg hover:border-primary/30 transition-all bg-background/50 group">
                      <div className="flex items-start justify-between mb-3">
                        <Badge variant="outline" className="bg-background/80 text-xs">{full.cropType}</Badge>
                        <span className="font-bold text-lg text-primary">{formatPrice(full.price)}<span className="text-xs text-muted-foreground font-normal">/kg</span></span>
                      </div>
                      <h4 className="font-medium text-base mb-1 group-hover:text-primary transition-colors line-clamp-1">{full.title}</h4>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {full.location.split(',')[0]}</span>
                        <span className="flex items-center gap-1"><Scale className="w-3.5 h-3.5" /> {full.quantity} {full.unit}</span>
                      </div>
                      
                      <div className="bg-primary/5 rounded-xl p-3 mb-4 flex-1 border border-primary/10">
                        <p className="text-xs text-foreground/90 leading-relaxed flex gap-2">
                          <Sparkles className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" /> 
                          {r.reason}
                        </p>
                      </div>
                      
                      <Button asChild className="w-full rounded-xl shadow-none hover:shadow-md transition-shadow"><Link to={"/listings/" + r.id}>View Listing Details</Link></Button>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </div>
      )}

      {currentTab === "predictor" && (
        <div className="space-y-6">
          <div className="glass-card rounded-2xl p-6 lg:p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
              <Sparkles className="w-32 h-32 text-primary" />
            </div>
            
            <div className="max-w-3xl relative z-10">
              <h2 className="font-heading font-bold text-2xl lg:text-3xl mb-2 text-foreground">Stubble Yield Predictor</h2>
              <p className="text-muted-foreground mb-8 text-sm lg:text-base">Estimate stubble yield based on area, crop, and production metrics for Uttar Pradesh districts.</p>
              
              <form onSubmit={handlePredict} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold flex items-center gap-2">District (Uttar Pradesh)</label>
                    <select
                      value={predictForm.district}
                      onChange={(e) => setPredictForm({...predictForm, district: e.target.value})}
                      required
                      className="w-full bg-background/50 border border-border/50 focus:bg-background h-11 px-3 rounded-md outline-none focus:border-primary"
                    >
                      <option value="">Select District</option>
                      {upDistricts.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold flex items-center gap-2">Crop Type</label>
                    <select
                      value={predictForm.crop}
                      onChange={(e) => setPredictForm({...predictForm, crop: e.target.value})}
                      required
                      className="w-full bg-background/50 border border-border/50 focus:bg-background h-11 px-3 rounded-md outline-none focus:border-primary"
                    >
                      <option value="Wheat">Wheat</option>
                      <option value="Rice">Rice</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold flex items-center gap-2">Contracted Area (Hectares)</label>
                    <Input 
                      type="number"
                      step="any"
                      placeholder="e.g., 50.5" 
                      value={predictForm.contracted_area} 
                      onChange={(e) => setPredictForm({...predictForm, contracted_area: e.target.value})}
                      required
                      className="bg-background/50 border-border/50 focus:bg-background h-11"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold flex items-center gap-2">Harvest Method</label>
                    <select
                      value={predictForm.harvest_method}
                      onChange={(e) => setPredictForm({...predictForm, harvest_method: e.target.value})}
                      required
                      className="w-full bg-background/50 border border-border/50 focus:bg-background h-11 px-3 rounded-md outline-none focus:border-primary"
                    >
                      <option value="Combine Harvester">Combine Harvester</option>
                      <option value="Manual Cut">Manual Cut</option>
                    </select>
                  </div>
                  
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-semibold flex items-center gap-2">Procurement Radius (km)</label>
                    <Input 
                      type="number"
                      step="any"
                      placeholder="Distance to plant e.g., 25" 
                      value={predictForm.procurement_radius} 
                      onChange={(e) => setPredictForm({...predictForm, procurement_radius: e.target.value})}
                      required
                      className="bg-background/50 border-border/50 focus:bg-background h-11"
                    />
                  </div>
                </div>
                
                <div className="pt-2">
                  <Button type="submit" size="lg" className="rounded-xl w-full sm:w-auto gap-2 px-8" disabled={isPredicting}>
                    {isPredicting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                    {isPredicting ? "Predicting..." : "Predict Yield"}
                  </Button>
                </div>
              </form>
              
              {predictionError && (
                <div className="mt-6 p-4 rounded-xl border border-red-200 bg-red-50 text-red-600 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <p className="text-sm font-medium">{predictionError}</p>
                </div>
              )}
              
              {predictionResult !== null && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8 p-6 glass-card rounded-2xl border-primary/20 bg-primary/5">
                  <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Estimated Stubble Yield</h3>
                  <div className="flex items-end gap-2 text-primary">
                    <span className="text-4xl font-bold font-heading">{predictionResult.toFixed(2)}</span>
                    <span className="text-lg font-medium mb-1">Tonnes</span>
                  </div>
                  <p className="text-sm mt-3 text-muted-foreground">Based on the provided metrics and our ML model for Uttar Pradesh.</p>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      )}

      {currentTab === "wishlist" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {wishlist.map((l, i) => (
            <motion.div key={l.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card rounded-2xl overflow-hidden relative">
              <div className="p-4 pt-10">
                <button className="absolute top-3 right-3 w-8 h-8 rounded-full glass flex items-center justify-center hover:bg-red-50 transition-colors"><Heart className="w-4 h-4 fill-red-500 text-red-500" /></button>
                {l.status === "deleted" && (
                  <Badge className="absolute top-3 left-3 bg-red-100 text-red-700 hover:bg-red-200 border-red-200">Deleted by Farmer</Badge>
                )}
                <p className="font-medium text-sm line-clamp-1 mb-1">{l.title}</p>
                <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1"><MapPin className="w-3 h-3" />{l.location.split(",")[0]}</p>
                <div className="flex items-center justify-between">
                  <p className="font-bold text-primary">{formatPrice(l.price)}/kg</p>
                  {l.status === "deleted" ? (
                    <Button disabled size="sm" className="rounded-full bg-muted text-muted-foreground">Unavailable</Button>
                  ) : (
                    <Button asChild size="sm" className="rounded-full"><Link to={"/listings/" + l.id}>View</Link></Button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {currentTab === "orders" && (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="glass-card rounded-2xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <p className="font-semibold">{o.id}</p>
                    <Badge className={o.status === "delivered" ? "bg-green-100 text-green-700" : o.status === "in_transit" ? "bg-blue-100 text-blue-700" : o.status === "refunded" ? "bg-gray-100 text-gray-700" : "bg-amber-100 text-amber-700"}>{o.status.replace("_", " ")}</Badge>
                    {(() => {
                      const list = getLocalListings().find(l => l.id === o.listingId);
                      return (!list || list.status === "deleted") && (
                        <Badge className="bg-red-100 text-red-700 hover:bg-red-200 border-red-200">Listing Deleted by Farmer</Badge>
                      );
                    })()}
                  </div>
                  <p className="text-sm text-muted-foreground">{o.listingTitle}</p>
                </div>
                <p className="font-bold text-lg text-primary">{formatPrice(o.total)}</p>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
                <span>Seller: <strong className="text-foreground">{o.seller}</strong></span>
                <span>Qty: {o.quantity} kg</span>
                <span>Payment: {o.payment}</span>
                <span>Date: {formatDate(o.date)}</span>
              </div>
              {(() => {
                const list = getLocalListings().find(l => l.id === o.listingId);
                if (!list || list.status === "deleted") {
                  if (o.status === "refunded") {
                    return (
                      <div className="mt-3 p-3 rounded-lg bg-green-50 border border-green-100 text-green-700 text-xs flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="font-semibold">Refund Processed Successfully</span>
                      </div>
                    );
                  }
                  return (
                    <div className="mt-3 p-3 rounded-lg bg-red-50 border border-red-100 text-red-700 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex flex-col gap-0.5">
                        <p className="font-semibold">Please contact the farmer for refund.</p>
                        <p>Contact: {list?.mobileNumber || "1234"}</p>
                      </div>
                      <Button size="sm" onClick={() => handleRefund(o.id)} variant="outline" className="bg-white hover:bg-red-50 text-red-700 border-red-200">Mark as Refunded</Button>
                    </div>
                  );
                }
                return null;
              })()}
              <div className="flex gap-2 mt-3">
                <Button asChild size="sm" variant="outline" className="rounded-full"><Link to={"/orders/" + o.id}>Track Order</Link></Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {currentTab === "payments" && (
        <div className="space-y-4">
          <h3 className="font-heading font-semibold text-xl mb-6 px-1">Payment History</h3>
          {orders.map((o) => {
            const p = {
              id: "PAY-" + o.id.split("-").pop(),
              order: o.id,
              date: o.date,
              method: o.payment,
              amount: o.total,
              status: o.status === "completed" || o.status === "delivered" ? "success" : "pending"
            };
            return (
              <div key={p.id} className="glass-card rounded-2xl p-5 relative overflow-hidden transition-all hover:shadow-md">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  <div className="flex gap-4 items-center">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${o.status === 'refunded' ? 'bg-gray-100 text-gray-500' : p.status === 'success' ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'}`}>
                      <Wallet className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg text-foreground">{p.id}</h4>
                      <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <span>Order: {p.order}</span>
                        <span className="w-1 h-1 rounded-full bg-border"></span>
                        <span>{formatDate(p.date)}</span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-xl text-primary">{formatPrice(p.amount)}</p>
                    <Badge className={`mt-1 ${o.status === "refunded" ? "bg-gray-100 text-gray-700" : p.status === "success" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                      {o.status === "refunded" ? "Refunded" : p.status.toUpperCase()}
                    </Badge>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/40 p-3 rounded-xl">
                  <span className="font-medium">Payment Method:</span> 
                  <span className="capitalize">{p.method}</span>
                </div>

                {(() => {
                  const list = getLocalListings().find(l => l.id === o.listingId);
                  if (!list || list.status === "deleted") {
                    if (o.status === "refunded") {
                      return (
                        <div className="mt-4 p-3 rounded-xl bg-green-50 border border-green-100 text-green-700 text-sm flex items-center gap-2">
                          <CheckCircle2 className="w-5 h-5" />
                          <span className="font-semibold">Refund Processed Successfully</span>
                        </div>
                      );
                    }
                    return (
                      <div className="mt-4 p-4 rounded-xl bg-red-50 border border-red-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <AlertCircle className="w-5 h-5 text-red-600" />
                            <p className="font-bold text-red-700">Listing Deleted by Farmer</p>
                          </div>
                          <p className="text-sm text-red-600">Please contact the farmer for a refund. Contact: <span className="font-semibold">{list?.mobileNumber || "1234"}</span></p>
                        </div>
                        <Button size="sm" onClick={() => handleRefund(o.id)} variant="outline" className="bg-white hover:bg-red-50 text-red-700 border-red-200 shrink-0">Mark as Refunded</Button>
                      </div>
                    );
                  }
                  return null;
                })()}
              </div>
            );
          })}
        </div>
      )}

      {currentTab === "insights" && <InsightsTab orders={orders} />}

      {currentTab === "profile" && (
        <div className="glass-card rounded-2xl p-6 max-w-2xl">
          <h3 className="font-heading font-semibold text-lg mb-6">Profile Settings</h3>
          <form onSubmit={handleProfileSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Name</label>
                <Input value={profileData.name} onChange={(e) => setProfileData({...profileData, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Organization Name</label>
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
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={profileData.industry} 
                  onChange={(e) => setProfileData({...profileData, industry: e.target.value})}
                >
                  <option value="paper">Paper Mill</option>
                  <option value="biogas">Biogas Plant</option>
                  <option value="packaging">Packaging Industry</option>
                  <option value="furniture">Furniture Manufacturing</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
            <div className="pt-4 flex justify-end">
              <Button type="submit" className="rounded-full">Save Changes</Button>
            </div>
          </form>
        </div>
      )}
    </DashboardShell>
  );
}

function InsightsTab({ orders }) {
  // Calculate total stubble procured (delivered or completed or in_transit orders)
  const validOrders = orders.filter((o) => o.status === "delivered" || o.status === "completed" || o.status === "in_transit");
  const totalQuantityKg = validOrders.reduce((sum, o) => sum + (parseFloat(o.quantity) || 0), 0);
  
  const totalStubbleTradedTons = totalQuantityKg / 1000;

  // Constants for emission factors (per 1 metric ton of stubble)
  const FACTORS = {
    co2_kg: 1460,
    pm_kg: 3,
    energy_kwh: 1000,
  };

  const impact = {
    co2PreventedTons: ((totalStubbleTradedTons * FACTORS.co2_kg) / 1000).toFixed(2),
    carbonCredits: Math.floor((totalStubbleTradedTons * FACTORS.co2_kg) / 1000),
    pmPreventedKg: (totalStubbleTradedTons * FACTORS.pm_kg).toFixed(1),
    energyKwh: (totalStubbleTradedTons * FACTORS.energy_kwh).toFixed(0)
  };

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6 bg-gradient-to-br from-green-500/10 to-emerald-500/5 border-green-500/20">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-3 bg-green-500/20 rounded-xl text-green-700"><Leaf className="w-6 h-6" /></div>
          <div>
            <h2 className="font-heading font-bold text-2xl text-green-800 dark:text-green-400">Environmental Impact</h2>
            <p className="text-sm text-green-700/80 dark:text-green-500/80">Based on your {totalStubbleTradedTons.toFixed(1)} tons of stubble procured</p>
          </div>
        </div>
        <p className="text-green-700/70 text-sm mt-2 max-w-2xl">By purchasing stubble for your industry instead of letting it burn, you are making a massive contribution to cleaner air and a healthier planet.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card rounded-2xl p-5 border-l-4 border-l-emerald-500">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-muted-foreground">Carbon Footprint Reduced</h3>
            <Wind className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-3xl font-heading font-bold">{impact.co2PreventedTons} <span className="text-sm font-normal text-muted-foreground">Tons CO₂</span></p>
          <p className="text-xs text-muted-foreground mt-2">Equivalent to taking {(impact.co2PreventedTons / 4.6).toFixed(1)} cars off the road for a year.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-card rounded-2xl p-5 border-l-4 border-l-green-500">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-muted-foreground">Carbon Credits Value</h3>
            <Award className="w-4 h-4 text-green-500" />
          </div>
          <p className="text-3xl font-heading font-bold">{impact.carbonCredits} <span className="text-sm font-normal text-muted-foreground">Credits</span></p>
          <p className="text-xs text-muted-foreground mt-2">Potential carbon credits you can claim from your green supply chain.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card rounded-2xl p-5 border-l-4 border-l-blue-500">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-muted-foreground">Air Pollution Prevented</h3>
            <AlertCircle className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-3xl font-heading font-bold">{impact.pmPreventedKg} <span className="text-sm font-normal text-muted-foreground">kg PM</span></p>
          <p className="text-xs text-muted-foreground mt-2">Harmful particulate matter prevented from entering the atmosphere.</p>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card rounded-2xl p-5 border-l-4 border-l-amber-500">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-muted-foreground">Energy Potential</h3>
            <Sparkles className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-3xl font-heading font-bold">{impact.energyKwh} <span className="text-sm font-normal text-muted-foreground">kWh</span></p>
          <p className="text-xs text-muted-foreground mt-2">Potential clean energy generated from this biomass.</p>
        </motion.div>
      </div>
    </div>
  );
}