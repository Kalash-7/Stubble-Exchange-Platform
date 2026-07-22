import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Package, CheckCircle2, Clock, ChevronLeft } from "lucide-react";
import { getLocalOrders, formatPrice, formatDate, getLocalListings, updateLocalOrder } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function Orders() {
  const { id } = useParams();
  const [filter, setFilter] = useState("all");
  const [orders, setOrders] = useState(getLocalOrders());
  
  React.useEffect(() => {
    const handleUpdate = () => setOrders(getLocalOrders());
    window.addEventListener("ordersUpdated", handleUpdate);
    return () => window.removeEventListener("ordersUpdated", handleUpdate);
  }, []);

  const handleRefund = (orderId) => {
    if (window.confirm("Mark this order as refunded?")) {
      updateLocalOrder(orderId, { status: "refunded" });
    }
  };

  const allListings = getLocalListings();
  const isListingDeleted = (listingId) => {
    const listing = allListings.find(l => l.id === listingId);
    return !listing || listing.status === "deleted";
  };

  if (id) {
    const order = orders.find((o) => o.id === id);
    if (!order) return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h2 className="font-heading text-2xl font-bold mb-2">Order not found</h2>
        <Button asChild className="rounded-full mt-4"><Link to="/orders">Back to Orders</Link></Button>
      </div>
    );

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10">
        <div className="flex items-center gap-6 mb-6">
          <Link to="/orders" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
            <ChevronLeft className="w-4 h-4" /> Back to Orders
          </Link>
          <Link to="/buyer-dashboard" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
            <ChevronLeft className="w-4 h-4" /> Back to Buyer Dashboard
          </Link>
        </div>

        <div className="glass-card rounded-2xl p-6 mb-6">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="font-heading text-xl font-bold">{order.id}</h1>
                <Badge className={order.status === "refunded" ? "bg-gray-100 text-gray-700" : order.status === "delivered" ? "bg-green-100 text-green-700" : order.status === "in_transit" ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-700"}>{order.status === "refunded" ? "Refunded" : order.status.replace("_", " ")}</Badge>
                {isListingDeleted(order.listingId) && order.status !== "refunded" && (
                  <Badge className="bg-red-100 text-red-700 hover:bg-red-200 border-red-200">Listing Deleted by Farmer</Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">Placed on {formatDate(order.date)}</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 p-4 rounded-xl bg-muted/50">
            <div><p className="text-xs text-muted-foreground mb-1">Listing</p><p className="font-medium text-sm">{order.listingTitle}</p></div>
            <div><p className="text-xs text-muted-foreground mb-1">Seller</p><p className="font-medium text-sm">{order.seller}</p></div>
            <div><p className="text-xs text-muted-foreground mb-1">Quantity</p><p className="font-medium text-sm">{order.quantity} kg</p></div>
            <div><p className="text-xs text-muted-foreground mb-1">Payment Method</p><p className="font-medium text-sm">{order.payment}</p></div>
            <div><p className="text-xs text-muted-foreground mb-1">Price per kg</p><p className="font-medium text-sm">{formatPrice(order.price)}</p></div>
            <div><p className="text-xs text-muted-foreground mb-1">Total Amount</p><p className="font-bold text-sm text-primary">{formatPrice(order.total)}</p></div>
          </div>

          {isListingDeleted(order.listingId) && (
            order.status === "refunded" ? (
              <div className="mt-4 p-4 rounded-xl bg-green-50 border border-green-200 text-green-700 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                <span className="font-semibold">Refund Processed Successfully</span>
              </div>
            ) : (
              <div className="mt-4 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <p className="font-semibold text-sm">Please contact the farmer for refund.</p>
                  <p className="text-sm">Contact: {allListings.find(l => l.id === order.listingId)?.mobileNumber || "1234"}</p>
                </div>
                <Button onClick={() => handleRefund(order.id)} variant="outline" className="bg-white hover:bg-red-50 text-red-700 border-red-200">Mark as Refunded</Button>
              </div>
            )
          )}
        </div>

        {/* Timeline */}
        <div className="glass-card rounded-2xl p-6">
          <h2 className="font-heading font-semibold text-lg mb-6">Delivery Tracking</h2>
          <div className="relative">
            {order.timeline.map((t, i) => (
              <div key={i} className="flex gap-4 pb-8 last:pb-0 relative">
                {i < order.timeline.length - 1 && (
                  <div className={"absolute left-5 top-10 bottom-0 w-0.5 " + (order.timeline[i + 1].done ? "bg-primary" : "bg-muted")} />
                )}
                <div className={"w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10 " + (t.done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                  {t.done ? <CheckCircle2 className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                </div>
                <div className="pt-2">
                  <p className={"font-semibold " + (t.done ? "text-foreground" : "text-muted-foreground")}>{t.status}</p>
                  <p className="text-sm text-muted-foreground">{t.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    );
  }

  const filtered = filter === "all" ? orders : orders.filter((o) => o.status === filter);
  const filters = [
    { id: "all", label: "All" },
    { id: "pending", label: "Pending" },
    { id: "in_transit", label: "In Transit" },
    { id: "delivered", label: "Delivered" },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10">
      <Link to="/buyer-dashboard" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-6">
        <ChevronLeft className="w-4 h-4" /> Back to Buyer Dashboard
      </Link>
      <h1 className="font-heading text-2xl sm:text-3xl font-bold mb-2">My Orders</h1>
      <p className="text-muted-foreground mb-6">Track and manage all your purchases.</p>

      <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-hide pb-1">
        {filters.map((f) => (
          <button key={f.id} onClick={() => setFilter(f.id)} className={"px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all " + (filter === f.id ? "bg-primary text-primary-foreground" : "bg-muted text-foreground/70")}>{f.label}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-16 text-center">
          <div className="w-16 h-16 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center"><Package className="w-8 h-8 text-muted-foreground" /></div>
          <h3 className="font-heading font-semibold text-lg mb-1">No orders found</h3>
          <p className="text-sm text-muted-foreground mb-4">You haven't placed any orders in this category yet.</p>
          <Button asChild className="rounded-full"><Link to="/marketplace">Browse Marketplace</Link></Button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((o, i) => (
            <motion.div key={o.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card rounded-2xl p-5 hover:shadow-md transition-shadow">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center"><Package className="w-5 h-5 text-primary" /></div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <p className="font-semibold">{o.id}</p>
                      <Badge className={o.status === "refunded" ? "bg-gray-100 text-gray-700" : o.status === "delivered" ? "bg-green-100 text-green-700" : o.status === "in_transit" ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-700"}>{o.status === "refunded" ? "Refunded" : o.status.replace("_", " ")}</Badge>
                      {isListingDeleted(o.listingId) && o.status !== "refunded" && (
                        <Badge className="bg-red-100 text-red-700 hover:bg-red-200 border-red-200">Listing Deleted by Farmer</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{o.listingTitle}</p>
                  </div>
                </div>
                <p className="font-bold text-lg text-primary">{formatPrice(o.total)}</p>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground mb-3">
                <span>Qty: {o.quantity} kg</span>
                <span>Seller: {o.seller}</span>
                <span>{formatDate(o.date)}</span>
                <span>Payment: {o.payment}</span>
              </div>
              {/* Mini timeline */}
              <div className="flex items-center gap-1 mb-3">
                {o.timeline.map((t, ti) => (
                  <div key={ti} className="flex items-center flex-1 last:flex-none">
                    <div className={"w-2.5 h-2.5 rounded-full " + (t.done ? "bg-primary" : "bg-muted")} />
                    {ti < o.timeline.length - 1 && <div className={"flex-1 h-0.5 mx-1 " + (o.timeline[ti + 1].done ? "bg-primary" : "bg-muted")} />}
                  </div>
                ))}
              </div>
              
              {isListingDeleted(o.listingId) && (
                o.status === "refunded" ? (
                  <div className="mb-3 p-3 rounded-lg bg-green-50 border border-green-100 text-green-700 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="font-semibold">Refund Processed Successfully</span>
                  </div>
                ) : (
                  <div className="mb-3 p-3 rounded-lg bg-red-50 border border-red-100 text-red-700 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex flex-col gap-0.5">
                      <p className="font-semibold">Please contact the farmer for refund.</p>
                      <p>Contact: {allListings.find(l => l.id === o.listingId)?.mobileNumber || "1234"}</p>
                    </div>
                    <Button size="sm" onClick={() => handleRefund(o.id)} variant="outline" className="bg-white hover:bg-red-50 text-red-700 border-red-200">Mark as Refunded</Button>
                  </div>
                )
              )}

              <div className="flex gap-2">
                <Button asChild size="sm" variant="outline" className="rounded-full"><Link to={"/orders/" + o.id}>Track Order</Link></Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}