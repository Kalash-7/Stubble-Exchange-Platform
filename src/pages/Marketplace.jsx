import React, { useState, useMemo } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { LayoutGrid, List, SlidersHorizontal, X, MapPin, Loader2 } from "lucide-react";
import { cropTypes } from "@/data/mockData";
import { upDistricts } from "@/data/upLocations";
import { getLocalListings } from "@/data/mockData";
import ListingCard from "@/components/ListingCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export default function Marketplace() {
  const [searchParams] = useSearchParams();
  const initialQ = searchParams.get("q") || "";

  const [view, setView] = useState("grid");
  const [query, setQuery] = useState(initialQ);
  const [cropFilter, setCropFilter] = useState([]);
  const [stateFilter, setStateFilter] = useState("");
  const [priceRange, setPriceRange] = useState([0, 10]);
  const [sortBy, setSortBy] = useState("relevance");
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const perPage = 6;

  const [dbListings, setDbListings] = useState([]);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    const data = getLocalListings().filter(l => l.status === 'active');
    setDbListings(data.map(l => ({
      ...l,
      farmer: l.farmer || "Verified Farmer", 
      cropType: l.cropType || l.crop_type,
      state: l.state || (l.location.split(', ').pop() || l.location)
    })));
    setLoading(false);
  }, []);

  const filtered = useMemo(() => {
    let result = [...dbListings];
    if (query) {
      const q = query.toLowerCase();
      result = result.filter((l) =>
        l.title.toLowerCase().includes(q) ||
        l.location.toLowerCase().includes(q) ||
        l.farmer.toLowerCase().includes(q) ||
        l.cropType.toLowerCase().includes(q)
      );
    }
    if (cropFilter.length) result = result.filter((l) => cropFilter.includes(l.cropType));
    if (stateFilter) result = result.filter((l) => l.state === stateFilter || l.location.includes(stateFilter));
    result = result.filter((l) => l.price >= priceRange[0] && l.price <= priceRange[1]);

    if (sortBy === "price_low") result.sort((a, b) => a.price - b.price);
    else if (sortBy === "price_high") result.sort((a, b) => b.price - a.price);
    else if (sortBy === "distance") result.sort((a, b) => a.distance - b.distance);

    return result;
  }, [dbListings, query, cropFilter, stateFilter, priceRange, sortBy]);

  const paged = filtered.slice((page - 1) * perPage, page * perPage);
  const totalPages = Math.ceil(filtered.length / perPage);

  const toggleCrop = (val) => {
    setCropFilter((prev) => (prev.includes(val) ? prev.filter((c) => c !== val) : [...prev, val]));
    setPage(1);
  };

  const clearFilters = () => {
    setCropFilter([]); setStateFilter(""); setPriceRange([0, 10]); setQuery("");
    setPage(1);
  };

  const activeFilterCount = cropFilter.length + (stateFilter ? 1 : 0);

  const renderFilterPanel = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-heading font-semibold text-foreground">Filters</h3>
        {activeFilterCount > 0 && (
          <button onClick={clearFilters} className="text-xs text-primary font-medium hover:underline">Clear all</button>
        )}
      </div>

      {/* Crop type */}
      <div>
        <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3 block">Crop Type</Label>
        <div className="flex flex-wrap gap-2">
          {cropTypes.map((c) => (
            <button
              key={c.value}
              onClick={() => toggleCrop(c.value)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                cropFilter.includes(c.value)
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-foreground/70 border-border hover:border-primary/40"
              }`}
            >
              {c.icon} {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* District */}
      <div>
        <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2 block">Location (District)</Label>
        <select
          value={stateFilter}
          onChange={(e) => { setStateFilter(e.target.value); setPage(1); }}
          className="w-full px-3 py-2 rounded-xl border border-border bg-card text-sm outline-none focus:border-primary"
        >
          <option value="">All Districts</option>
          {upDistricts.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      {/* Price range */}
      <div>
        <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2 block">
          Max Price: ₹{priceRange[1]}/kg
        </Label>
        <input
          type="range" min="0" max="10" step="0.1"
          value={priceRange[1]}
          onChange={(e) => setPriceRange([0, parseFloat(e.target.value)])}
          className="w-full accent-primary"
        />
        <div className="flex justify-between text-xs text-muted-foreground mt-1"><span>₹0</span><span>₹10</span></div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header banner */}
      <div className="relative bg-gradient-to-br from-primary/10 via-accent/5 to-transparent border-b border-border/50">
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
            <div>
              <Badge className="mb-3 bg-primary/10 text-primary border-primary/20">Marketplace</Badge>
              <h1 className="font-heading text-3xl sm:text-4xl font-bold text-foreground">Browse Stubble Listings</h1>
              <p className="mt-2 text-muted-foreground">Find verified stubble from farmers across India. Filter by crop, price, moisture, and location.</p>
            </div>
            <Button asChild variant="outline" className="mt-4 sm:mt-0 rounded-full shrink-0 shadow-sm border-primary/20 hover:bg-primary/5">
              <Link to="/buyer-dashboard">Return to Dashboard</Link>
            </Button>
          </div>

          {/* Search + sort bar */}
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Input
                value={query}
                onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                placeholder="Search crop, location, or farmer..."
                className="rounded-full pl-10 h-11"
              />
              <svg className="w-4 h-4 text-muted-foreground absolute left-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" /></svg>
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 h-11 rounded-full border border-border bg-card text-sm outline-none focus:border-primary cursor-pointer"
            >
              <option value="relevance">Sort: Relevance</option>
              <option value="price_low">Price: Low to High</option>
              <option value="price_high">Price: High to Low</option>
              <option value="distance">Distance: Nearest</option>

            </select>
            <Button
              variant="outline"
              className="rounded-full h-11 lg:hidden"
              onClick={() => setShowFilters(true)}
            >
              <SlidersHorizontal className="w-4 h-4 mr-1" /> Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
            </Button>
            <div className="hidden lg:flex items-center gap-1 bg-card border border-border rounded-full p-1">
              <button onClick={() => setView("grid")} className={`p-2 rounded-full ${view === "grid" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}><LayoutGrid className="w-4 h-4" /></button>
              <button onClick={() => setView("list")} className={`p-2 rounded-full ${view === "list" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}><List className="w-4 h-4" /></button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block w-64 shrink-0">
            <div className="sticky top-24 glass-card rounded-2xl p-5">
              {renderFilterPanel()}
            </div>
          </aside>

          {/* Listings */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground">
                Showing <span className="font-semibold text-foreground">{paged.length}</span> of {filtered.length} listings
              </p>
            </div>

            {loading ? (
              <div className="glass-card rounded-2xl p-16 text-center">
                <Loader2 className="w-8 h-8 text-muted-foreground animate-spin mx-auto mb-4" />
                <h3 className="font-heading font-semibold text-lg text-foreground mb-1">Loading listings...</h3>
              </div>
            ) : paged.length === 0 ? (
              <div className="glass-card rounded-2xl p-16 text-center">
                <div className="w-16 h-16 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
                  <MapPin className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="font-heading font-semibold text-lg text-foreground mb-1">No listings found</h3>
                <p className="text-sm text-muted-foreground mb-4">Try adjusting your filters or search query.</p>
                <Button onClick={clearFilters} variant="outline" className="rounded-full">Clear Filters</Button>
              </div>
            ) : (
              <div className={view === "grid" ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5" : "space-y-4"}>
                {paged.map((listing, i) => (
                  <ListingCard key={listing.id} listing={listing} index={i} view={view} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)} className="rounded-full">Previous</Button>
                {Array.from({ length: totalPages }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i + 1)}
                    className={`w-9 h-9 rounded-full text-sm font-medium transition-colors ${
                      page === i + 1 ? "bg-primary text-primary-foreground" : "bg-card border border-border hover:border-primary/40"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage(page + 1)} className="rounded-full">Next</Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      {showFilters && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowFilters(false)} />
          <motion.div
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            className="relative ml-auto w-80 max-w-[85vw] bg-background h-full overflow-y-auto p-5"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-heading font-bold text-lg">Filters</h3>
              <button onClick={() => setShowFilters(false)}><X className="w-5 h-5" /></button>
            </div>
            {renderFilterPanel()}
            <Button className="w-full mt-6 rounded-full" onClick={() => setShowFilters(false)}>Show {filtered.length} Results</Button>
          </motion.div>
        </div>
      )}
    </div>
  );
}