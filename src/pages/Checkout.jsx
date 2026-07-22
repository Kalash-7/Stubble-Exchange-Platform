import React, { useState } from "react";
import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldCheck, CreditCard, Smartphone, Building2, CheckCircle2, Lock, ChevronLeft, Sparkles } from "lucide-react";
import { getLocalListings, formatPrice, addLocalOrder } from "@/data/mockData";
import { Button } from "@/components/ui/button";

export default function Checkout() {
  const { id } = useParams();
  const navigate = useNavigate();
  const listing = getLocalListings().find((l) => l.id === id);
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [qty, setQty] = useState(parseInt(searchParams.get("qty")) || listing?.quantity || 500);
  const [step, setStep] = useState("checkout"); // checkout | processing | success
  const [upiId, setUpiId] = useState("");
  const [card, setCard] = useState({ number: "", name: "", expiry: "", cvv: "" });

  if (!listing) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h2 className="font-heading text-2xl font-bold mb-2">Listing not found</h2>
        <Button asChild className="rounded-full mt-4"><Link to="/marketplace">Back to Marketplace</Link></Button>
      </div>
    );
  }

  const subtotal = qty * listing.price;
  const platformFee = Math.round(subtotal * 0.02);
  const transportCost = !listing.farmerArrangesTransport ? Math.round(qty * (listing.distance || 30) * 0.01) : 0;
  const total = subtotal + platformFee;

  const handlePay = () => {
    setStep("processing");
    setTimeout(() => {
      let buyerName = "Unknown Buyer";
      try {
        const buyerProfile = localStorage.getItem("buyer_profile_clear");
        if (buyerProfile) buyerName = JSON.parse(buyerProfile).name || "Unknown Buyer";
      } catch (e) {}
      
      addLocalOrder({
        listingId: listing.id,
        listingTitle: listing.title,
        buyer: buyerName,
        seller: listing.farmer || "Unknown Farmer",
        farmerId: listing.farmerId,
        cropType: listing.cropType,
        quantity: qty,
        unit: listing.unit || "kg",
        price: listing.price,
        total: total,
        status: "pending",
        payment: paymentMethod === "upi" ? "UPI" : paymentMethod === "card" ? "Credit Card" : "Net Banking"
      });
      setStep("success");
    }, 2000);
  };

  if (step === "processing") {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin mx-auto mb-4" />
          <h2 className="font-heading text-xl font-semibold">Processing Payment...</h2>
          <p className="text-sm text-muted-foreground mt-1">Please don't close this window.</p>
        </div>
      </div>
    );
  }

  if (step === "success") {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass-card rounded-3xl p-8 sm:p-12 max-w-md w-full text-center">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring" }} className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </motion.div>
          <h2 className="font-heading text-2xl font-bold mb-2">Payment Successful!</h2>
          <p className="text-muted-foreground mb-1">Your order has been confirmed.</p>
          <p className="text-sm font-medium text-primary mb-6">Order #{Math.floor(Math.random() * 100000)}</p>
          <div className="p-4 rounded-xl bg-muted/50 mb-6 text-left text-sm space-y-2">
            <div className="flex justify-between"><span className="text-muted-foreground">Amount Paid</span><span className="font-bold">{formatPrice(total)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Payment Method</span><span>{paymentMethod === "upi" ? "UPI" : paymentMethod === "card" ? "Credit Card" : "Net Banking"}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Listing</span><span className="truncate ml-2">{listing.title}</span></div>
          </div>
          <div className="flex">
            <Button asChild className="w-full rounded-full h-11"><Link to="/orders">Track Order</Link></Button>
          </div>
        </motion.div>
      </div>
    );
  }

  const methods = [
    { id: "upi", label: "UPI", icon: Smartphone, desc: "Pay via UPI ID" },
    { id: "card", label: "Credit Card", icon: CreditCard, desc: "Visa, Mastercard, RuPay" },
    { id: "debit", label: "Debit Card", icon: CreditCard, desc: "All bank debit cards" },
    { id: "netbanking", label: "Net Banking", icon: Building2, desc: "All major banks" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10">
        <Link to={"/listings/" + listing.id} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-6">
          <ChevronLeft className="w-4 h-4" /> Back to listing
        </Link>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold mb-6">Secure Checkout</h1>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Payment methods */}
          <div className="lg:col-span-3 space-y-4">
            <div className="glass-card rounded-2xl p-6">
              <h3 className="font-heading font-semibold text-lg mb-4">Payment Method</h3>
              <div className="grid grid-cols-2 gap-3 mb-6">
                {methods.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setPaymentMethod(m.id)}
                    className={"p-4 rounded-xl border-2 text-left transition-all " + (paymentMethod === m.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/40")}
                  >
                    <m.icon className={"w-6 h-6 mb-2 " + (paymentMethod === m.id ? "text-primary" : "text-muted-foreground")} />
                    <p className="font-semibold text-sm">{m.label}</p>
                    <p className="text-xs text-muted-foreground">{m.desc}</p>
                  </button>
                ))}
              </div>

              {/* Payment forms */}
              {paymentMethod === "upi" && (
                <div>
                  <label className="text-sm font-medium mb-1.5 block">UPI ID</label>
                  <input value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="yourname@upi" className="w-full px-4 py-2.5 rounded-xl border border-border outline-none focus:border-primary" />
                  <p className="text-xs text-muted-foreground mt-2">You'll receive a payment request on your UPI app.</p>
                </div>
              )}
              {(paymentMethod === "card" || paymentMethod === "debit") && (
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Card Number</label>
                    <input value={card.number} onChange={(e) => setCard({ ...card, number: e.target.value })} placeholder="1234 5678 9012 3456" className="w-full px-4 py-2.5 rounded-xl border border-border outline-none focus:border-primary" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Cardholder Name</label>
                    <input value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} placeholder="Name on card" className="w-full px-4 py-2.5 rounded-xl border border-border outline-none focus:border-primary" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-medium mb-1.5 block">Expiry</label>
                      <input value={card.expiry} onChange={(e) => setCard({ ...card, expiry: e.target.value })} placeholder="MM/YY" className="w-full px-4 py-2.5 rounded-xl border border-border outline-none focus:border-primary" />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1.5 block">CVV</label>
                      <input type="password" value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value })} placeholder="•••" className="w-full px-4 py-2.5 rounded-xl border border-border outline-none focus:border-primary" />
                    </div>
                  </div>
                </div>
              )}
              {paymentMethod === "netbanking" && (
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Select Bank</label>
                  <select className="w-full px-4 py-2.5 rounded-xl border border-border outline-none focus:border-primary bg-background">
                    <option>State Bank of India</option>
                    <option>HDFC Bank</option>
                    <option>ICICI Bank</option>
                    <option>Axis Bank</option>
                    <option>Punjab National Bank</option>
                  </select>
                </div>
              )}

              <div className="flex items-center gap-2 mt-4 p-3 rounded-xl bg-green-50 border border-green-100">
                <Lock className="w-4 h-4 text-green-600 shrink-0" />
                <p className="text-xs text-green-700">Your payment is secured with 256-bit SSL encryption.</p>
              </div>
            </div>
          </div>

          {/* Order summary */}
          <div className="lg:col-span-2">
            <div className="sticky top-24 glass-card rounded-2xl p-6">
              <h3 className="font-heading font-semibold text-lg mb-4">Order Summary</h3>
              <div className="flex gap-3 mb-4 pb-4 border-b border-border">
                <div className="min-w-0">
                  <p className="font-medium text-sm line-clamp-1">{listing.title}</p>
                  <p className="text-xs text-muted-foreground">{listing.location}</p>
                  <p className="text-sm font-bold text-primary mt-1">{formatPrice(listing.price)}/kg</p>
                </div>
              </div>

              <div className="mb-4">
                <label className="text-sm font-medium mb-1.5 block">Quantity (kg)</label>
                <div className="flex items-center gap-2">
                  <button onClick={() => setQty(Math.max(50, (parseInt(qty) || 0) - 50))} className="w-9 h-9 rounded-xl border border-border flex items-center justify-center">−</button>
                  <input 
                    type="number" value={qty} 
                    onChange={(e) => setQty(e.target.value === "" ? "" : parseInt(e.target.value) || 0)} 
                    onBlur={() => setQty(Math.max(50, Math.min(parseInt(qty) || 0, listing.quantity)))}
                    className="flex-1 h-9 px-3 rounded-xl border border-border text-center font-semibold outline-none focus:border-primary" 
                  />
                  <button onClick={() => setQty(Math.min(listing.quantity, (parseInt(qty) || 0) + 50))} className="w-9 h-9 rounded-xl border border-border flex items-center justify-center">+</button>
                </div>
              </div>

              <div className="space-y-2 text-sm pb-4 border-b border-border">
                <div className="flex justify-between"><span className="text-muted-foreground">Listing Total ({qty} kg)</span><span>{formatPrice(subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Platform Fee (2%)</span><span>{formatPrice(platformFee)}</span></div>
              </div>

              {!listing.farmerArrangesTransport ? (
                <div className="py-4 border-b border-border space-y-2 text-sm bg-blue-50/50 px-3 rounded-lg mt-2 mb-2">
                   <div className="flex justify-between text-blue-700 font-medium"><span>Transport (Buyer Pays Transporter)</span><span>{formatPrice(transportCost)}</span></div>
                   <div className="flex justify-between text-muted-foreground"><span>Farmer Payout (Total - Transport)</span><span>{formatPrice(subtotal - transportCost)}</span></div>
                </div>
              ) : (
                <div className="py-4 border-b border-border space-y-2 text-sm bg-green-50/50 px-3 rounded-lg mt-2 mb-2">
                   <div className="flex justify-between text-green-700 font-medium"><span>Transport</span><span>Included (Farmer Delivers)</span></div>
                   <div className="flex justify-between text-muted-foreground"><span>Farmer Payout</span><span>{formatPrice(subtotal)}</span></div>
                </div>
              )}
              <div className="flex justify-between items-center py-4">
                <span className="font-semibold">Total</span>
                <span className="font-heading text-2xl font-bold text-primary">{formatPrice(total)}</span>
              </div>

              {listing.aiPrice > listing.price && (
                <div className="p-3 rounded-xl bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 mb-4 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary shrink-0" />
                  <p className="text-xs">You're paying <strong>{Math.round((1 - listing.price / listing.aiPrice) * 100)}% below</strong> the AI-recommended fair price!</p>
                </div>
              )}

              <Button onClick={handlePay} className="w-full rounded-full h-12 text-base shadow-lg shadow-primary/20">
                <Lock className="w-4 h-4 mr-1.5" /> Pay {formatPrice(total)}
              </Button>
              <div className="flex items-center justify-center gap-1 mt-3 text-xs text-muted-foreground">
                <ShieldCheck className="w-3.5 h-3.5" /> Protected by Stubble Exchange Guarantee
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}