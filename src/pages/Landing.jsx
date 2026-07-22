import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Tractor, Building2, Truck, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const heroImg = "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1600&q=80";

export default function Landing() {
  const roles = [
    {
      title: "Farmer",
      desc: "Sell your stubble easily and turn it into income.",
      icon: Tractor,
      path: "/farmer-dashboard",
      color: "from-green-500/20 to-emerald-600/20",
      border: "hover:border-green-500/50",
      iconColor: "text-green-500"
    },
    {
      title: "Buyer",
      desc: "Source high-quality biomass directly from farmers.",
      icon: Building2,
      path: "/buyer-dashboard",
      color: "from-blue-500/20 to-indigo-600/20",
      border: "hover:border-blue-500/50",
      iconColor: "text-blue-500"
    },
    {
      title: "Transporter",
      desc: "Find transport jobs and connect with buyers/sellers.",
      icon: Truck,
      path: "/transporter-dashboard",
      color: "from-amber-500/20 to-orange-600/20",
      border: "hover:border-amber-500/50",
      iconColor: "text-amber-500"
    }
  ];

  return (
    <div className="overflow-hidden min-h-screen flex items-center relative">
      {/* Background */}
      <div className="absolute inset-0">
        <img src={heroImg} alt="Farmland Background" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/90 to-transparent" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full z-10 flex flex-col items-center justify-center min-h-[80vh]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mb-12"
        >
          <Badge className="mb-6 bg-primary/10 text-primary border-primary/20 hover:bg-primary/15 px-4 py-1.5 text-sm">
            <Sparkles className="w-4 h-4 mr-2" /> Welcome to Stubble Exchange
          </Badge>
          <h1 className="font-heading text-5xl sm:text-6xl font-extrabold text-foreground leading-tight tracking-tight mb-6">
            Choose Your <span className="gradient-text">Role</span>
          </h1>
          <p className="text-xl text-muted-foreground">
            Select how you'd like to use the platform to get started.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6 w-full max-w-5xl">
          {roles.map((role, i) => (
            <motion.div
              key={role.title}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <Link to={role.path} className="block group h-full">
                <div className={`glass-card p-8 rounded-3xl h-full flex flex-col items-center text-center transition-all duration-300 border border-border/50 hover:shadow-2xl hover:-translate-y-2 ${role.border}`}>
                  <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${role.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <role.icon className={`w-10 h-10 ${role.iconColor}`} />
                  </div>
                  <h2 className="text-2xl font-bold font-heading mb-3 text-foreground group-hover:text-primary transition-colors">
                    {role.title}
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    {role.desc}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}