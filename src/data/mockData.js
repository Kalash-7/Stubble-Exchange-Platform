// Realistic dummy data for the Stubble Exchange Platform

export const getDynamicDaysLeft = (listing) => {
  if (!listing.availableUntilDate) {
    if (listing.daysLeftToSow !== undefined) {
      if (!listing.postedDate) return listing.daysLeftToSow;
      const postedTime = new Date(listing.postedDate).getTime();
      const deadline = postedTime + (listing.daysLeftToSow * 24 * 60 * 60 * 1000);
      const now = Date.now();
      const diff = Math.ceil((deadline - now) / (24 * 60 * 60 * 1000));
      return diff > 0 ? diff : 0;
    }
    return 0;
  }
  const deadline = new Date(listing.availableUntilDate).getTime();
  const now = Date.now();
  const diff = Math.ceil((deadline - now) / (24 * 60 * 60 * 1000));
  return diff > 0 ? diff : 0;
};

export const cropTypes = [
  { value: "wheat", label: "Wheat", icon: "🌾", color: "#D4A537" },
  { value: "rice", label: "Rice", icon: "🌱", color: "#7BAE4B" },
];

export const states = [
  "Punjab", "Haryana", "Uttar Pradesh", "Rajasthan", "Madhya Pradesh",
  "Maharashtra", "Gujarat", "Karnataka", "Andhra Pradesh", "Telangana",
];

const img = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=80`;

export const listings = [
  {
    id: "STB-1001",
    title: "Premium Wheat Stubble — Freshly Harvested",
    cropType: "wheat",
    farmer: "Harpreet Singh",
    farmerId: "f1",
    quantity: 1200,
    unit: "kg",
    price: 4.5,
    availableUntilDate: "2026-08-15", mobileNumber: 9876543210,
    location: "Ludhiana, Punjab",
    state: "Punjab",
    lat: 30.901, lng: 75.8573,
    distance: 12,
    availability: "available",
    images: [img("1574323347404-fdf6241ccb96"), img("1543158265-c5d39c2a7c70"), img("1464226184884-fa280c87e029")],
    description: "Clean, dry wheat stubble collected with a baler. Low moisture content, ideal for biomass pellets, animal fodder, and mushroom cultivation. Baled and ready for pickup.",
    harvestDate: "2026-04-12",
    verified: true,
    aiPrice: 4.7,
    postedDate: "2026-06-28",
    farmerArrangesTransport: true,
  },
  {
    id: "STB-1002",
    title: "Rice Straw Bales — Low Moisture",
    cropType: "rice",
    farmer: "Rajesh Kumar",
    farmerId: "f2",
    quantity: 850,
    unit: "kg",
    price: 3.8,
    availableUntilDate: '2026-08-30', mobileNumber: 9876543210,
    location: "Karnal, Haryana",
    state: "Haryana",
    lat: 29.6857, lng: 76.9905,
    distance: 34,
    availability: "available",
    images: [img("1625246333192-787e0f5a4b68"), img("1574323347404-fdf6241ccb96"), img("1500382017468-9049fed747ef")],
    description: "Rice straw bales, machine-baled. Suitable for packaging, biogas, and paper pulp. Uniform bale size, easy transport.",
    harvestDate: "2026-05-02",
    verified: false,
    aiPrice: 3.9,
    postedDate: "2026-07-02",
    farmerArrangesTransport: false,
  },
  {
    id: "STB-1003",
    title: "Maize Stalks — Bulk Quantity",
    cropType: "maize",
    farmer: "Suresh Patel",
    farmerId: "f3",
    quantity: 2000,
    unit: "kg",
    price: 5.2,
    availableUntilDate: '2026-08-30', mobileNumber: 9876543210,
    location: "Indore, Madhya Pradesh",
    state: "Madhya Pradesh",
    lat: 22.7196, lng: 75.8577,
    distance: 210,
    availability: "available",
    images: [img("1551751299-1b51cab2694c"), img("1543158265-c5d39c2a7c70"), img("1574323347404-fdf6241ccb96")],
    description: "Large batch of maize stalks, chopped and ready. Great for composting and cattle feed. Verified seller with 5+ years on platform.",
    harvestDate: "2026-03-20",
    verified: true,
    aiPrice: 5.0,
    postedDate: "2026-06-15",
  },
  {
    id: "STB-1004",
    title: "Cotton Stalks — Dry & Clean",
    cropType: "cotton",
    farmer: "Mahesh Yadav",
    farmerId: "f4",
    quantity: 600,
    unit: "kg",
    price: 6.0,
    availableUntilDate: '2026-08-30', mobileNumber: 9876543210,
    location: "Nagpur, Maharashtra",
    state: "Maharashtra",
    lat: 21.1458, lng: 79.0882,
    distance: 540,
    availability: "limited",
    images: [img("1530836369410-d2a2e4b7e0e0"), img("1500382017468-9049fed747ef"), img("1574323347404-fdf6241ccb96")],
    description: "Dry cotton stalks, perfect for biomass fuel and particle board. Hand-selected, low ash content.",
    harvestDate: "2026-02-15",
    verified: false,
    aiPrice: 6.2,
    postedDate: "2026-06-20",
  },
  {
    id: "STB-1005",
    title: "Sugarcane Bagasse — Fresh",
    cropType: "sugarcane",
    farmer: "Anil Deshmukh",
    farmerId: "f5",
    quantity: 3000,
    unit: "kg",
    price: 2.9,
    availableUntilDate: '2026-08-30', mobileNumber: 9876543210,
    location: "Kolhapur, Maharashtra",
    state: "Maharashtra",
    lat: 16.7050, lng: 74.2433,
    distance: 610,
    availability: "available",
    images: [img("1611791483929-1ce38e3b8d3e"), img("1543158265-c5d39c2a7c70"), img("1464226184884-fa280c87e029")],
    description: "Sugarcane bagasse in bulk — ideal for paper manufacturing, bioethanol, and cattle feed. Consistent quality.",
    harvestDate: "2026-06-05",
    verified: true,
    aiPrice: 3.0,
    postedDate: "2026-07-05",
  },
  {
    id: "STB-1006",
    title: "Mustard Stalks — Premium Grade",
    cropType: "mustard",
    farmer: "Vikram Rathore",
    farmerId: "f6",
    quantity: 450,
    unit: "kg",
    price: 5.5,
    availableUntilDate: '2026-08-30', mobileNumber: 9876543210,
    location: "Jaipur, Rajasthan",
    state: "Rajasthan",
    lat: 26.9124, lng: 75.7873,
    distance: 280,
    availability: "available",
    images: [img("1473973266408-ed4e27abdd47"), img("1500382017468-9049fed747ef"), img("1574323347404-fdf6241ccb96")],
    description: "Premium mustard stalks, low moisture, great for biomass briquettes. Sustainably sourced.",
    harvestDate: "2026-03-10",
    verified: true,
    aiPrice: 5.4,
    postedDate: "2026-06-18",
  },
  {
    id: "STB-1007",
    title: "Soybean Residue — Clean Bales",
    cropType: "soybean",
    farmer: "Deepak Chauhan",
    farmerId: "f7",
    quantity: 900,
    unit: "kg",
    price: 4.2,
    availableUntilDate: '2026-08-30', mobileNumber: 9876543210,
    location: "Indore, Madhya Pradesh",
    state: "Madhya Pradesh",
    lat: 22.7196, lng: 75.8577,
    distance: 205,
    availability: "sold",
    images: [img("1466692476868-aef1dfb1e735"), img("1543158265-c5d39c2a7c70"), img("1574323347404-fdf6241ccb96")],
    description: "Soybean residue bales, clean and dry. Good for animal bedding and compost.",
    harvestDate: "2026-04-22",
    verified: false,
    aiPrice: 4.3,
    postedDate: "2026-05-30",
  },
  {
    id: "STB-1008",
    title: "Bajra Stubble — Affordable Bulk",
    cropType: "bajra",
    farmer: "Om Prakash",
    farmerId: "f8",
    quantity: 1500,
    unit: "kg",
    price: 3.5,
    availableUntilDate: '2026-08-30', mobileNumber: 9876543210,
    location: "Bharatpur, Rajasthan",
    state: "Rajasthan",
    lat: 27.2173, lng: 77.4901,
    distance: 320,
    availability: "available",
    images: [img("1444930694458-01babe71870e"), img("1500382017468-9049fed747ef"), img("1574323347404-fdf6241ccb96")],
    description: "Bajra stubble in large quantity. Cost-effective option for biomass power plants.",
    harvestDate: "2026-04-01",
    verified: true,
    aiPrice: 3.6,
    postedDate: "2026-06-25",
  },
];


const initialOrders = [
  {
    id: "ORD-2026-8842",
    listingId: "STB-1001",
    listingTitle: "Premium Wheat Stubble — Freshly Harvested",
    buyer: "Green Energy Co.",
    seller: "Harpreet Singh",
    cropType: "wheat",
    quantity: 500,
    unit: "kg",
    price: 4.5,
    total: 2250,
    status: "delivered",
    date: "2026-06-22",
    payment: "UPI",
    timeline: [
      { status: "Order Placed", date: "2026-06-22 10:30", done: true },
      { status: "Payment Confirmed", date: "2026-06-22 10:32", done: true },
      { status: "Out for Delivery", date: "2026-06-23 08:00", done: true },
      { status: "Delivered", date: "2026-06-24 16:20", done: true },
    ],
  },
  {
    id: "ORD-2026-8890",
    listingId: "STB-1003",
    listingTitle: "Maize Stalks — Bulk Quantity",
    buyer: "BioFuels India",
    seller: "Suresh Patel",
    cropType: "maize",
    quantity: 800,
    unit: "kg",
    price: 5.2,
    total: 4160,
    status: "in_transit",
    date: "2026-07-08",
    payment: "Credit Card",
    timeline: [
      { status: "Order Placed", date: "2026-07-08 09:15", done: true },
      { status: "Payment Confirmed", date: "2026-07-08 09:17", done: true },
      { status: "Out for Delivery", date: "2026-07-09 07:30", done: true },
      { status: "Delivered", date: "Expected Jul 11", done: false },
    ],
  },
  {
    id: "ORD-2026-8910",
    listingId: "STB-1005",
    listingTitle: "Sugarcane Bagasse — Fresh",
    buyer: "Paper Mill Pvt Ltd",
    seller: "Anil Deshmukh",
    cropType: "sugarcane",
    quantity: 1500,
    unit: "kg",
    price: 2.9,
    total: 4350,
    status: "pending",
    date: "2026-07-09",
    payment: "Net Banking",
    timeline: [
      { status: "Order Placed", date: "2026-07-09 15:00", done: true },
      { status: "Payment Confirmed", date: "2026-07-09 15:03", done: true },
      { status: "Out for Delivery", date: "—", done: false },
      { status: "Delivered", date: "—", done: false },
    ],
  },
  {
    id: "ORD-2026-8801", listingId: "STB-1001", listingTitle: "Wheat Stubble — First Cut", buyer: "BioFarm Co", seller: "Harpreet Singh", cropType: "wheat", quantity: 200, unit: "kg", price: 4.5, total: 900, status: "delivered", date: "2026-05-12", payment: "UPI",
    timeline: [
      { status: "Order Placed", date: "2026-05-12 10:30", done: true }, { status: "Payment Confirmed", date: "2026-05-12 10:32", done: true }, { status: "Out for Delivery", date: "2026-05-13 08:00", done: true }, { status: "Delivered", date: "2026-05-14 16:20", done: true },
    ],
  },
  {
    id: "ORD-2026-8812", listingId: "STB-1002", listingTitle: "Rice Straw Bales", buyer: "Green Energy Co.", seller: "Harpreet Singh", cropType: "rice", quantity: 600, unit: "kg", price: 3.8, total: 2280, status: "delivered", date: "2026-05-20", payment: "Credit Card",
    timeline: [
      { status: "Order Placed", date: "2026-05-20 10:30", done: true }, { status: "Payment Confirmed", date: "2026-05-20 10:32", done: true }, { status: "Out for Delivery", date: "2026-05-21 08:00", done: true }, { status: "Delivered", date: "2026-05-22 16:20", done: true },
    ],
  },
  {
    id: "ORD-2026-8820", listingId: "STB-1004", listingTitle: "Cotton Stalks", buyer: "AgroFuels Ltd.", seller: "Harpreet Singh", cropType: "cotton", quantity: 300, unit: "kg", price: 6.0, total: 1800, status: "delivered", date: "2026-05-28", payment: "UPI",
    timeline: [
      { status: "Order Placed", date: "2026-05-28 10:30", done: true }, { status: "Payment Confirmed", date: "2026-05-28 10:32", done: true }, { status: "Out for Delivery", date: "2026-05-29 08:00", done: true }, { status: "Delivered", date: "2026-05-30 16:20", done: true },
    ],
  },
  {
    id: "ORD-2026-8825", listingId: "STB-1002", listingTitle: "Rice Straw Bales", buyer: "BioFuels India", seller: "Harpreet Singh", cropType: "rice", quantity: 400, unit: "kg", price: 3.8, total: 1520, status: "delivered", date: "2026-06-05", payment: "Net Banking",
    timeline: [
      { status: "Order Placed", date: "2026-06-05 10:30", done: true }, { status: "Payment Confirmed", date: "2026-06-05 10:32", done: true }, { status: "Out for Delivery", date: "2026-06-06 08:00", done: true }, { status: "Delivered", date: "2026-06-07 16:20", done: true },
    ],
  },
  {
    id: "ORD-2026-8830", listingId: "STB-1001", listingTitle: "Premium Wheat Stubble", buyer: "Mushroom Farms Inc.", seller: "Harpreet Singh", cropType: "wheat", quantity: 500, unit: "kg", price: 4.5, total: 2250, status: "delivered", date: "2026-06-12", payment: "UPI",
    timeline: [
      { status: "Order Placed", date: "2026-06-12 10:30", done: true }, { status: "Payment Confirmed", date: "2026-06-12 10:32", done: true }, { status: "Out for Delivery", date: "2026-06-13 08:00", done: true }, { status: "Delivered", date: "2026-06-14 16:20", done: true },
    ],
  },
  {
    id: "ORD-2026-8835", listingId: "STB-1006", listingTitle: "Mustard Stalks", buyer: "Paper Mill Pvt Ltd", seller: "Harpreet Singh", cropType: "mustard", quantity: 800, unit: "kg", price: 5.5, total: 4400, status: "delivered", date: "2026-06-15", payment: "UPI",
    timeline: [
      { status: "Order Placed", date: "2026-06-15 10:30", done: true }, { status: "Payment Confirmed", date: "2026-06-15 10:32", done: true }, { status: "Out for Delivery", date: "2026-06-16 08:00", done: true }, { status: "Delivered", date: "2026-06-17 16:20", done: true },
    ],
  },
  {
    id: "ORD-2026-8840", listingId: "STB-1002", listingTitle: "Rice Straw Bales", buyer: "Green Energy Co.", seller: "Harpreet Singh", cropType: "rice", quantity: 500, unit: "kg", price: 3.8, total: 1900, status: "delivered", date: "2026-06-18", payment: "Credit Card",
    timeline: [
      { status: "Order Placed", date: "2026-06-18 10:30", done: true }, { status: "Payment Confirmed", date: "2026-06-18 10:32", done: true }, { status: "Out for Delivery", date: "2026-06-19 08:00", done: true }, { status: "Delivered", date: "2026-06-20 16:20", done: true },
    ],
  },
  {
    id: "ORD-2026-8915", listingId: "STB-1001", listingTitle: "Premium Wheat Stubble", buyer: "BioFarm Co", seller: "Harpreet Singh", cropType: "wheat", quantity: 300, unit: "kg", price: 4.5, total: 1350, status: "pending", date: "2026-07-10", payment: "UPI",
    timeline: [
      { status: "Order Placed", date: "2026-07-10 10:30", done: true }, { status: "Payment Confirmed", date: "2026-07-10 10:32", done: true }, { status: "Out for Delivery", date: "—", done: false }, { status: "Delivered", date: "—", done: false },
    ],
  }
];

export const farmerListings = [];

export const testimonials = [];

export const faqs = [
  { q: "What is crop residue (stubble)?", a: "Crop residue, or stubble, is the leftover plant material after harvesting crops like wheat, rice, and maize. Instead of burning it — which causes severe air pollution — it can be sold for biomass fuel, fodder, composting, and more." },
  { q: "How does Stubble Exchange work?", a: "Farmers list their stubble with details like crop type, quantity, moisture level, and location. Buyers search, filter, and purchase directly. Our AI recommends fair prices and matches nearby buyers and sellers." },
  { q: "Is it free to join?", a: "Yes! Creating an account and browsing the marketplace is completely free. A small platform fee applies only on completed transactions to maintain quality and support." },
  { q: "How does the AI price recommendation work?", a: "Our AI model analyzes crop type, moisture content, quantity, location, seasonal demand, and market trends to suggest a fair, competitive price for your listing." },
  { q: "What payment methods are supported?", a: "We support UPI, credit cards, debit cards, and net banking. All transactions are encrypted and secure, with downloadable invoices for every order." },
  { q: "How is delivery handled?", a: "Buyers and sellers can arrange pickup or delivery directly. The platform provides a tracking timeline and status updates so both parties stay informed at every stage." },
];

export const platformStats = [];

export const benefits = [
  { icon: "leaf", title: "Stop Crop Burning", text: "Convert agricultural waste into a valuable resource and reduce harmful field burning." },
  { icon: "trending", title: "Earn Extra Income", text: "Turn stubble you'd otherwise burn or discard into a steady revenue stream." },
  { icon: "shield", title: "Verified & Secure", text: "Every listing is verified. Payments are protected with secure escrow." },
  { icon: "sparkles", title: "AI-Powered Pricing", text: "Get fair, data-driven price recommendations for every listing instantly." },
];

export const howItWorks = [
  { step: 1, title: "Create Your Account", text: "Sign up as a farmer or buyer in under two minutes. It's free.", icon: "user" },
  { step: 2, title: "List or Search Stubble", text: "Farmers post listings; buyers search with smart filters and AI recommendations.", icon: "search" },
  { step: 3, title: "Review & Order", text: "Compare AI prices, check seller details, and place orders seamlessly.", icon: "search" },
  { step: 4, title: "Pay & Get Delivered", text: "Secure checkout with multiple payment options and real-time delivery tracking.", icon: "truck" },
];

// Admin panel data
export const adminUsers = [];

export const adminPendingListings = [];

// Static revenue data removed, using getRevenueData() instead

export const cropDistribution = [];

export const notifications = [];

export const getRecommendedListings = () => {
  const localListings = getLocalListings();
  const sorted = [...localListings]
    .filter(l => l.status !== "sold")
    .sort((a, b) => (getDynamicDaysLeft(a) || 99) - (getDynamicDaysLeft(b) || 99));

  return sorted.slice(0, 3).map(l => ({
    id: l.id,
    title: l.title,
    cropType: l.cropType || l.crop_type,
    price: l.price,
    reason: `Urgent - Only ${getDynamicDaysLeft(l) || 15} days left to sow next crop`
  }));
};

export const getLocalPayments = () => {
  const orders = getLocalOrders();
  return orders.map(o => ({
    id: "PAY-" + o.id.split("-").pop(),
    order: o.id,
    date: o.date,
    method: o.payment,
    amount: o.total,
    status: o.status === "completed" || o.status === "delivered" ? "success" : "pending"
  }));
};

export const formatPrice = (n) => n != null ? `₹${Number(n).toLocaleString("en-IN")}` : "N/A";
export const formatDate = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const getLocalListings = () => {
  let result = [];
  const local = localStorage.getItem("stubble_listings_clear");
  if (local) {
    try {
      result = JSON.parse(local);
    } catch (e) {}
  }
  
  // Retroactively patch existing local storage listings
  result = result.map(l => {
    if (l.crop_type && !l.cropType) {
      l.cropType = l.crop_type;
    }
    // Patch legacy listings with daysLeftToSow to have availableUntilDate
    if (!l.availableUntilDate && l.daysLeftToSow !== undefined && l.harvestDate) {
      try {
        const hDate = new Date(l.harvestDate);
        hDate.setDate(hDate.getDate() + parseInt(l.daysLeftToSow));
        l.availableUntilDate = hDate.toISOString().split('T')[0];
      } catch (e) {}
    }
    return l;
  });
  

// Make default listings dynamic based on the farmer's profile
const savedProfile = localStorage.getItem("farmer_profile_clear");
  if (savedProfile) {
    try {
      const profile = JSON.parse(savedProfile);
      if (profile.name) {
        result = result.map(l => {
          if (l.farmer === "Harpreet Singh" || l.farmerId === "f1") {
            return { ...l, farmer: profile.name };
          }
          return l;
        });
      }
    } catch (e) {}
  }
  
  // Retroactively sync with orders
  const orders = getLocalOrders();
  if (orders && orders.length > 0) {
    const soldListingIds = orders.map(o => o.listingId).filter(Boolean);
    result = result.map(l => {
      if (soldListingIds.includes(l.id)) {
        return { ...l, availability: "sold", status: "sold" };
      }
      return l;
    });
  }
  
  return result;
};

export const addLocalListing = (listing) => {
  const current = getLocalListings();
  const newListing = {
    ...listing,
    id: "STB-" + Math.floor(Math.random() * 10000 + 1000),
    images: ["https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=500&q=60"],
    postedDate: new Date().toISOString(),
    distance: Math.floor(Math.random() * 50) + 1,
    state: listing.location.split(', ').pop() || listing.location,
    aiPrice: listing.price ? parseFloat((listing.price * 1.05).toFixed(2)) : 0,
  };
  const updated = [newListing, ...current];
  localStorage.setItem("stubble_listings_clear", JSON.stringify(updated));
  return newListing;
};

export const deleteLocalListing = (id) => {
  const current = getLocalListings();
  const updated = current.map(l => l.id === id ? { ...l, status: "deleted" } : l);
  localStorage.setItem("stubble_listings_clear", JSON.stringify(updated));
};

export const getLocalOrders = () => {
  let result = [];
  const local = localStorage.getItem("stubble_orders_clear");
  if (local) {
    try {
      result = JSON.parse(local);
    } catch (e) {}
  }
  
  // Make default orders dynamic based on the farmer's profile
  const savedProfile = localStorage.getItem("farmer_profile_clear");
  if (savedProfile) {
    try {
      const profile = JSON.parse(savedProfile);
      if (profile.name) {
        result = result.map(o => {
          if (o.seller === "Harpreet Singh") {
            return { ...o, seller: profile.name };
          }
          return o;
        });
      }
    } catch (e) {}
  }
  
  // Retroactively patch existing local storage orders
  result = result.map(o => {
    let updated = { ...o };
    if (o.timeline) {
      // Remove 'Seller Confirmed' if it still exists in old local data
      updated.timeline = o.timeline.filter(t => t.status !== "Seller Confirmed");
      
      // Ensure 'Payment Confirmed' is marked as done
      if (updated.timeline.length >= 2 && !updated.timeline[1].done) {
        updated.timeline[1] = { ...updated.timeline[1], done: true, date: o.date || new Date().toLocaleString() };
      }
      
      // Legacy fix: orders placed around July 16 with status "completed" but timeline says not delivered
      if (updated.status === "completed") {
        if (updated.timeline.length >= 4 && !updated.timeline[3].done) {
          if (updated.timeline[2] && updated.timeline[2].done) {
             updated.status = "in_transit";
          } else {
             updated.status = "pending";
          }
        }
      }
    }
    return updated;
  });
  
  return result;
};

export const addLocalOrder = (order) => {
  const current = getLocalOrders();
  const newOrder = {
    status: "pending",
    ...order,
    id: "ORD-" + new Date().getFullYear() + "-" + Math.floor(Math.random() * 9000 + 1000),
    date: new Date().toISOString(),
    timeline: [
      { status: "Order Placed", date: new Date().toLocaleString(), done: true },
      { status: "Payment Confirmed", date: new Date().toLocaleString(), done: true },
      { status: "Out for Delivery", date: "—", done: false },
      { status: "Delivered", date: "—", done: false },
    ],
  };
  const updated = [newOrder, ...current];
  localStorage.setItem("stubble_orders_clear", JSON.stringify(updated));
  if (typeof window !== "undefined") window.dispatchEvent(new Event('ordersUpdated'));

  if (order.listingId) {
    const currentListings = getLocalListings();
    const updatedListings = currentListings.map(l => {
      if (l.id === order.listingId) {
        return { ...l, availability: "sold", status: "sold" };
      }
      return l;
    });
    localStorage.setItem("stubble_listings_clear", JSON.stringify(updatedListings));
  }

  return newOrder;
};

export const updateLocalOrder = (orderId, updates) => {
  const current = getLocalOrders();
  const updatedOrders = current.map(o => {
    if (o.id === orderId) {
      const updatedOrder = { ...o, ...updates };
      // Update timeline based on status
      if (updates.status === "in_transit" && updatedOrder.timeline) {
        updatedOrder.timeline[2] = { ...updatedOrder.timeline[2], done: true, date: new Date().toLocaleString() };
      } else if (updates.status === "delivered" && updatedOrder.timeline) {
        updatedOrder.timeline[3] = { ...updatedOrder.timeline[3], done: true, date: new Date().toLocaleString() };
      }
      return updatedOrder;
    }
    return o;
  });
  localStorage.setItem("stubble_orders_clear", JSON.stringify(updatedOrders));
  if (typeof window !== "undefined") window.dispatchEvent(new Event('ordersUpdated'));
};

export const getRevenueData = (filteredOrders = null) => {
  const orders = filteredOrders || getLocalOrders();
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"];
  // Initialize with some base data to avoid empty charts for demo
  const data = months.map(m => ({ month: m, revenue: 0, orders: 0 }));
  
  // Aggregate orders by month
  orders.forEach(o => {
    if (o.status === "delivered" || o.status === "completed") {
      const date = new Date(o.date);
      const mIdx = date.getMonth();
      if (mIdx < 7) {
        data[mIdx].revenue += o.total;
        data[mIdx].orders += 1;
      }
    }
  });
  
  // Add base data so the chart isn't empty if the user just created new orders
  const baseData = [
    { month: "Jan", revenue: 0, orders: 0 },
    { month: "Feb", revenue: 0, orders: 0 },
    { month: "Mar", revenue: 0, orders: 0 },
    { month: "Apr", revenue: 0, orders: 0 },
    { month: "May", revenue: 0, orders: 0 },
    { month: "Jun", revenue: 0, orders: 0 },
    { month: "Jul", revenue: 0, orders: 0 },
  ];
  
  return data.map((d, i) => ({
    month: d.month,
    revenue: baseData[i].revenue + d.revenue,
    orders: baseData[i].orders + d.orders,
  }));
};

export const getRealDistance = (listing) => {
  let dist = listing.distance;
  try {
    const savedProfile = localStorage.getItem("buyer_profile_clear");
    if (savedProfile && listing.lat && listing.lng) {
      const profile = JSON.parse(savedProfile);
      if (profile.lat && profile.lng) {
        const R = 6371; 
        const dLat = (listing.lat - profile.lat) * Math.PI / 180;
        const dLon = (listing.lng - profile.lng) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
          Math.cos(profile.lat * Math.PI / 180) * Math.cos(listing.lat * Math.PI / 180) * 
          Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        dist = Math.round(R * c);
      }
    }
  } catch (e) {}
  return dist;
};
