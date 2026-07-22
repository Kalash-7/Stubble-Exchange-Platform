import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, ShieldCheck, Heart, Share2, Truck, Phone, Calendar, AlertTriangle } from "lucide-react";
import { cropTypes, formatPrice, getDynamicDaysLeft, getRealDistance } from "@/data/mockData";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const getCrop = (type) => cropTypes.find((c) => c.value === type) || cropTypes[0];

const availabilityMap = {
  available: { label: "Available", className: "bg-green-100 text-green-700 border-green-200" },
  limited: { label: "Limited Stock", className: "bg-amber-100 text-amber-700 border-amber-200" },
  sold: { label: "Sold Out", className: "bg-red-100 text-red-700 border-red-200" },
};

export default function ListingCard({ listing, index = 0, view = "grid" }) {
  const [isWishlisted, setIsWishlisted] = React.useState(false);

  React.useEffect(() => {
    const list = JSON.parse(localStorage.getItem("stubble_wishlist_clear") || "[]");
    setIsWishlisted(list.includes(listing.id));
  }, [listing.id]);

  const toggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const list = JSON.parse(localStorage.getItem("stubble_wishlist_clear") || "[]");
    let newList;
    if (list.includes(listing.id)) {
      newList = list.filter(id => id !== listing.id);
      setIsWishlisted(false);
    } else {
      newList = [...list, listing.id];
      setIsWishlisted(true);
    }
    localStorage.setItem("stubble_wishlist_clear", JSON.stringify(newList));
    window.dispatchEvent(new Event('wishlistUpdated'));
  };

  const crop = getCrop(listing.cropType);
  const avail = availabilityMap[listing.availability] || availabilityMap.available;
  const isSold = listing.availability === "sold";

  if (view === "list") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: Math.min(index * 0.05, 0.3) }}
        className="glass-card rounded-2xl overflow-hidden hover:shadow-lg transition-shadow group"
      >
        <div className="flex flex-col sm:flex-row">

          <div className="flex-1 p-5 flex flex-col">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">{crop.icon}</span>
                  <Badge variant="secondary" className="text-xs">{crop.label}</Badge>
                  <Badge className={`${avail.className} border text-xs`}>{avail.label}</Badge>
                  {!listing.farmerArrangesTransport && (
                    <Badge variant="outline" className="text-xs text-blue-700 border-blue-200 bg-blue-50 gap-1 px-1.5">
                      <Truck className="w-3 h-3" /> Buyer Arranges Transport
                    </Badge>
                  )}
                  {listing.verified && (
                    <span className="flex items-center gap-1 text-xs text-green-600 font-medium">
                      <ShieldCheck className="w-3.5 h-3.5" /> Verified
                    </span>
                  )}
                  {getDynamicDaysLeft(listing) <= 7 && (
                    <Badge variant="destructive" className="text-[10px] uppercase gap-1 px-1"><AlertTriangle className="w-3 h-3" /> Urgent</Badge>
                  )}
                </div>
                <Link to={`/listings/${listing.id}`}>
                  <h3 className="font-heading font-semibold text-lg text-foreground hover:text-primary transition-colors line-clamp-1">{listing.title}</h3>
                </Link>
              </div>
              <div className="text-right shrink-0">
                <p className="text-2xl font-bold text-primary">{formatPrice(listing.price)}<span className="text-sm font-normal text-muted-foreground">/kg</span></p>
                {listing.aiPrice && listing.aiPrice > listing.price && (
                  <p className="text-xs text-green-600 font-medium">Below AI price</p>
                )}
              </div>
            </div>
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{listing.description}</p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground mb-3">
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {listing.location}</span>
              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Harvest: {new Date(listing.harvestDate).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}</span>
              {listing.mobileNumber && <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {listing.mobileNumber}</span>}

              <span>Qty: {listing.quantity} {listing.unit}</span>
            </div>
            <div className="flex items-center gap-2 mt-auto pt-3 border-t border-border/50">
              <Button asChild size="sm" disabled={isSold} className="rounded-full flex-1 sm:flex-none">
                <Link to={`/checkout/${listing.id}`}>{isSold ? "Sold Out" : "Buy Now"}</Link>
              </Button>
              <Button asChild size="sm" variant="outline" className="rounded-full">
                <Link to={`/listings/${listing.id}`}>Details</Link>
              </Button>
              <Button size="sm" variant="ghost" onClick={toggleWishlist} className={`rounded-full px-2 ${isWishlisted ? "text-red-500" : ""}`}>
                <Heart className="w-4 h-4" fill={isWishlisted ? "currentColor" : "none"} />
              </Button>
              <Button size="sm" variant="ghost" className="rounded-full px-2"><Share2 className="w-4 h-4" /></Button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: Math.min(index * 0.05, 0.3) }}
      className="glass-card rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300 group flex flex-col"
    >


      <div className="p-4 flex flex-col flex-1 relative">
        <Button 
          size="sm" 
          variant="ghost" 
          onClick={toggleWishlist} 
          className={`absolute top-2 right-2 rounded-full px-2 z-10 bg-background/80 backdrop-blur ${isWishlisted ? "text-red-500 hover:text-red-600" : ""}`}
        >
          <Heart className="w-4 h-4" fill={isWishlisted ? "currentColor" : "none"} />
        </Button>
        <Link to={`/listings/${listing.id}`} className="flex flex-col flex-1">
        <div className="flex items-center flex-wrap gap-2 mb-2 pr-8">
          <span className="text-base">{crop.icon}</span>
          <Badge variant="secondary" className="text-xs">{crop.label}</Badge>
          <Badge className={`${avail.className} border text-xs`}>{avail.label}</Badge>
          {!listing.farmerArrangesTransport && (
            <Badge variant="outline" className="text-xs text-blue-700 border-blue-200 bg-blue-50 gap-1 px-1.5">
              <Truck className="w-3 h-3" /> Buyer Arranges
            </Badge>
          )}
          {listing.verified && <ShieldCheck className="w-4 h-4 text-green-600" />}
          {getDynamicDaysLeft(listing) <= 7 && (
            <Badge variant="destructive" className="text-[10px] uppercase gap-1 px-1"><AlertTriangle className="w-3 h-3" /> Urgent</Badge>
          )}
        </div>
          <h3 className="font-heading font-semibold text-base text-foreground hover:text-primary transition-colors line-clamp-2 mb-1">{listing.title}</h3>
        
        <p className="text-xs text-muted-foreground mb-3 line-clamp-1">by {listing.farmer}</p>

        <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {listing.location.split(",")[0]}</span>

        </div>

        <div className="grid grid-cols-3 gap-2 text-xs mb-3 p-2.5 rounded-xl bg-muted/50">
          <div><p className="text-muted-foreground">Quantity</p><p className="font-semibold">{listing.quantity} kg</p></div>
          <div><p className="text-muted-foreground">Days Left</p><p className="font-semibold text-destructive">{getDynamicDaysLeft(listing)}</p></div>
          <div><p className="text-muted-foreground">Distance</p><p className="font-semibold">{getRealDistance(listing) !== undefined ? `${getRealDistance(listing)} km` : '-'}</p></div>
        </div>
        </Link>
        <div className="mt-auto flex items-end justify-between pt-2">
          <div>
            <p className="text-xl font-bold text-primary">{formatPrice(listing.price)}<span className="text-xs font-normal text-muted-foreground">/kg</span></p>
            {listing.aiPrice && listing.aiPrice > listing.price && (
              <p className="text-xs text-green-600 font-medium">↓ Fair price</p>
            )}
          </div>
          <Button asChild size="sm" disabled={isSold} className="rounded-full">
            <Link to={`/checkout/${listing.id}`}>{isSold ? "Sold" : "Buy Now"}</Link>
          </Button>
        </div>
      </div>
    </motion.div>
  );
}