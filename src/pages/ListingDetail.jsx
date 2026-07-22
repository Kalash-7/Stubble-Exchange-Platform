import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, ShieldCheck, Heart, Truck, Calendar, Leaf, Sparkles, Clock, Phone } from "lucide-react";
import { getLocalListings, formatPrice, cropTypes, getDynamicDaysLeft, formatDate, getRealDistance } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function ListingDetail() {
  const { id } = useParams();
  const [activeImg, setActiveImg] = useState(0);
  const [loading, setLoading] = useState(true);
  
  const allListings = getLocalListings();
  const listing = allListings.find((l) => l.id === id);
  const [qty, setQty] = useState(listing ? listing.quantity : 100);
  const [isWishlisted, setIsWishlisted] = useState(false);

  useEffect(() => {
    if (listing) {
      const list = JSON.parse(localStorage.getItem("stubble_wishlist_clear") || "[]");
      setIsWishlisted(list.includes(listing.id));
    }
  }, [listing?.id]);

  const toggleWishlist = (e) => {
    e.preventDefault();
    const list = JSON.parse(localStorage.getItem("stubble_wishlist_clear") || "[]");
    let newList;
    if (isWishlisted) {
      newList = list.filter(id => id !== listing.id);
      setIsWishlisted(false);
      alert("Removed from wishlist!");
    } else {
      newList = [...list, listing.id];
      setIsWishlisted(true);
      alert("Added to wishlist!");
    }
    localStorage.setItem("stubble_wishlist_clear", JSON.stringify(newList));
    window.dispatchEvent(new Event('wishlistUpdated'));
  };

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, [id]);

  useEffect(() => {
    if (listing) setQty(listing.quantity);
  }, [listing?.quantity]);

  const similar = allListings.filter((l) => l.id !== id && l.cropType === listing?.cropType).slice(0, 3);
  const crop = cropTypes.find((c) => c.value === listing?.cropType);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="h-96 rounded-3xl bg-muted animate-pulse" />
          <div className="space-y-4">
            <div className="h-8 bg-muted rounded-xl animate-pulse w-3/4" />
            <div className="h-4 bg-muted rounded animate-pulse w-1/2" />
            <div className="h-32 bg-muted rounded-2xl animate-pulse" />
            <div className="h-12 bg-muted rounded-xl animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h2 className="font-heading text-2xl font-bold mb-2">Listing not found</h2>
        <Button asChild className="rounded-full mt-4"><Link to="/marketplace">Back to Marketplace</Link></Button>
      </div>
    );
  }

  const total = qty * listing.price;
  const priceDiff = ((listing.price - listing.aiPrice) / listing.aiPrice * 100).toFixed(1);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10">
        {/* Breadcrumb */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-primary">Home</Link>
            <span>/</span>
            <Link to="/marketplace" className="hover:text-primary">Marketplace</Link>
            <span>/</span>
            <span className="text-foreground font-medium truncate">{listing.title}</span>
          </nav>
          <Button asChild variant="outline" className="rounded-full shrink-0 shadow-sm border-primary/20 hover:bg-primary/5">
            <Link to="/buyer-dashboard">Return to Dashboard</Link>
          </Button>
        </div>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Description */}
          <div className="lg:col-span-3">
            <div className="flex flex-wrap gap-2 mb-4">
              {listing.verified && (
                <Badge className="bg-green-600 text-white border-0"><ShieldCheck className="w-3.5 h-3.5 mr-1" /> Verified Listing</Badge>
              )}
              {!listing.farmerArrangesTransport && (
                <Badge variant="outline" className="text-blue-700 border-blue-200 bg-blue-50 gap-1">
                  <Truck className="w-3.5 h-3.5" /> Buyer Arranges Transport
                </Badge>
              )}
            </div>
            <div className="glass-card rounded-2xl p-6">
              <h2 className="font-heading font-semibold text-lg mb-3">About this listing</h2>
              <p className="text-sm text-muted-foreground leading-relaxed mb-6">{listing.description}</p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: "Crop Type", value: `${crop?.icon} ${crop?.label}`, icon: Leaf },
                  { label: "Harvested", value: formatDate(listing.harvestDate), icon: Calendar },
                  { label: "Days to Sow", value: getDynamicDaysLeft(listing) !== undefined ? `${getDynamicDaysLeft(listing)} days` : "N/A", icon: Clock },
                  { label: "Contact", value: listing.mobileNumber || "N/A", icon: Phone },
                ].map((d) => (
                  <div key={d.label} className="p-4 rounded-xl bg-muted/50">
                    <d.icon className="w-5 h-5 text-primary mb-2" />
                    <p className="text-xs text-muted-foreground">{d.label}</p>
                    <p className="font-semibold text-sm text-foreground">{d.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Map */}
            <div className="mt-6 glass-card rounded-2xl p-6">
              <h3 className="font-heading font-semibold mb-3 flex items-center gap-2"><MapPin className="w-5 h-5 text-primary" /> Location</h3>
              <div className="relative h-48 rounded-xl overflow-hidden bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center">
                <div className="absolute inset-0 bg-grid opacity-30" />
                <div className="relative text-center">
                  <MapPin className="w-10 h-10 text-primary mx-auto mb-1" />
                  <p className="font-semibold text-foreground">{listing.location}</p>
                  <p className="text-xs text-muted-foreground">{getRealDistance(listing) !== undefined ? `${getRealDistance(listing)} km away` : 'Distance unknown'}</p>
                </div>
              </div>
            </div>

          </div>

          {/* Sidebar - purchase panel */}
          <div className="lg:col-span-2">
            <div className="sticky top-24 space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-2xl p-6"
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-2xl">{crop?.icon}</span>
                  <Badge variant="secondary">{crop?.label}</Badge>
                </div>
                <h1 className="font-heading text-xl font-bold text-foreground mb-2">{listing.title}</h1>
                <p className="text-sm text-muted-foreground mb-4 flex items-center gap-1"><MapPin className="w-4 h-4" /> {listing.location}</p>

                {/* AI Price badge */}
                <div className="p-3 rounded-xl bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 mb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Sparkles className="w-4 h-4 text-primary" />
                    <span className="text-xs font-semibold text-primary">AI Recommended Price</span>
                  </div>
                  <p className="text-sm text-foreground">
                    Fair value: <span className="font-bold">{formatPrice(listing.aiPrice)}/kg</span>
                    <span className={`ml-2 text-xs font-medium ${priceDiff < 0 ? "text-green-600" : "text-amber-600"}`}>
                      {priceDiff < 0 ? `↓ ${Math.abs(priceDiff)}% below` : `↑ ${priceDiff}% above`}
                    </span>
                  </p>
                </div>

                <div className="flex items-end gap-2 mb-4">
                  <span className="text-3xl font-bold text-primary">{formatPrice(listing.price)}</span>
                  <span className="text-sm text-muted-foreground mb-1">/kg</span>
                </div>

                {/* Quantity selector */}
                <div className="mb-4">
                  <label className="text-sm font-medium text-foreground mb-2 block">Quantity (kg)</label>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setQty(Math.max(50, (parseInt(qty) || 0) - 50))} className="w-10 h-10 rounded-xl border border-border flex items-center justify-center hover:bg-muted">−</button>
                    <input
                      type="number" value={qty} min="50" step="50"
                      onChange={(e) => setQty(e.target.value === "" ? "" : parseInt(e.target.value) || 0)}
                      onBlur={() => setQty(Math.max(50, Math.min(parseInt(qty) || 0, listing.quantity)))}
                      className="flex-1 h-10 px-3 rounded-xl border border-border text-center font-semibold outline-none focus:border-primary"
                    />
                    <button onClick={() => setQty(Math.min(listing.quantity, (parseInt(qty) || 0) + 50))} className="w-10 h-10 rounded-xl border border-border flex items-center justify-center hover:bg-muted">+</button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Max available: {listing.quantity} kg</p>
                </div>

                {/* Total */}
                <div className="flex items-center justify-between py-3 border-t border-border mb-4">
                  <span className="text-sm text-muted-foreground">Total</span>
                  <span className="text-2xl font-bold text-foreground">{formatPrice(total)}</span>
                </div>

                <div className="space-y-2">
                  <Button asChild className="w-full rounded-full h-12 text-base shadow-lg shadow-primary/20" disabled={listing.availability === "sold"}>
                    <Link to={`/checkout/${listing.id}?qty=${qty}`}>{listing.availability === "sold" ? "Sold Out" : "Buy Now"}</Link>
                  </Button>
                  <div className="mt-2">
                    <Button variant={isWishlisted ? "default" : "outline"} className={`w-full rounded-full ${isWishlisted ? 'bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-600 border-red-200' : ''}`} onClick={toggleWishlist}>
                      <Heart className={`w-4 h-4 mr-2 ${isWishlisted ? 'fill-current' : ''}`} />
                      {isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}
                    </Button>
                  </div>
                </div>
              </motion.div>

              {/* Seller card */}
              <div className="glass-card rounded-2xl p-6">
                <h3 className="font-heading font-semibold mb-3">Seller Information</h3>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                    {listing.farmer.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground flex items-center gap-1">{listing.farmer} {listing.verified && <ShieldCheck className="w-4 h-4 text-green-600" />}</p>
                    <p className="text-xs text-muted-foreground">{listing.location}</p>
                  </div>
                </div>


              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}