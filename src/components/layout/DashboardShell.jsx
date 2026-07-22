import React, { useState } from "react";
import { Link, useLocation, Outlet } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Leaf, Menu, X, LogOut } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function DashboardShell({ role, navItems, headerTitle, headerActions, children, userProfile, hideSidebar }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const roleConfig = {
    farmer: { label: "Farmer", color: "bg-green-100 text-green-700" },
    buyer: { label: "Buyer", color: "bg-blue-100 text-blue-700" },
    transporter: { label: "Transporter", color: "bg-amber-100 text-amber-700" },
    admin: { label: "Admin", color: "bg-purple-100 text-purple-700" },
  };
  const rc = roleConfig[role] || roleConfig.farmer;

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop sidebar */}
      {!hideSidebar && (
      <aside className="hidden lg:flex flex-col w-64 shrink-0 border-r border-border/50 bg-muted/30 sticky top-0 h-screen">
        <div className="p-5 border-b border-border/50">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
              <Leaf className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-heading font-bold text-foreground">Stubble<span className="text-primary">Exchange</span></span>
          </Link>
        </div>
        <div className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <Badge className={`${rc.color} border-0`}>{rc.label}</Badge>
          </div>
          <p className="text-sm font-medium text-foreground">{userProfile?.name || "User Profile"}</p>
          <p className="text-xs text-muted-foreground">{userProfile?.phone || userProfile?.email || "No contact info provided"}</p>
        </div>
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isBasePath = item.path === `/${role}-dashboard`;
            const active = isBasePath 
              ? location.pathname === item.path 
              : location.pathname === item.path || location.pathname.startsWith(item.path + '/');
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active ? "bg-primary text-primary-foreground shadow-sm" : "text-foreground/70 hover:bg-muted hover:text-foreground"
                }`}
              >
                <item.icon className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} />
                {item.label}
                {item.badge && <span className="ml-auto px-1.5 py-0.5 rounded-full bg-accent text-accent-foreground text-xs">{item.badge}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-border/50">
          <Link to="/" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-foreground/70 hover:bg-muted">
            <LogOut className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} /> Logout
          </Link>
        </div>
      </aside>
      )}

      {/* Mobile sidebar */}
      {!hideSidebar && (
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <div className="lg:hidden fixed inset-0 z-40 bg-black/40" onClick={() => setSidebarOpen(false)} />
            <motion.aside
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
              className="lg:hidden fixed inset-y-0 left-0 z-50 w-64 bg-background border-r border-border flex flex-col"
            >
              <div className="p-5 border-b border-border flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center"><Leaf className="w-5 h-5 text-primary-foreground" /></div>
                  <span className="font-heading font-bold text-sm">StubbleExchange</span>
                </Link>
                <button onClick={() => setSidebarOpen(false)}><X className="w-5 h-5" /></button>
              </div>
              <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                  const isBasePath = item.path === `/${role}-dashboard`;
                  const active = isBasePath 
                    ? location.pathname === item.path 
                    : location.pathname === item.path || location.pathname.startsWith(item.path + '/');
                  return (
                  <Link key={item.path} to={item.path} onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${active ? "bg-primary text-primary-foreground" : "text-foreground/70 hover:bg-muted"}`}>
                    <item.icon style={{ width: 18, height: 18 }} /> {item.label}
                  </Link>
                  );
                })}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
      )}

      {/* Main */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 glass border-b border-border/50 px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {!hideSidebar && <button className="lg:hidden p-1.5" onClick={() => setSidebarOpen(true)}><Menu className="w-5 h-5" /></button>}
            <h1 className="font-heading font-semibold text-lg text-foreground">{headerTitle}</h1>
          </div>
          <div className="flex items-center gap-2">
            {headerActions}
            {role !== 'admin' && (
              <Link to={`/${role}-dashboard/profile`} className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-sm hover:bg-primary/20 transition-colors uppercase">
                {userProfile?.name?.charAt(0) || "H"}
              </Link>
            )}
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 lg:p-6">
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
}