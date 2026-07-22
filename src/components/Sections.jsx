import React from "react";
import { motion } from "framer-motion";
import { Users, Package, Leaf, Wind, TrendingUp, ShieldCheck, Sparkles, Search, User, Truck } from "lucide-react";

const iconMap = {
  users: Users, package: Package, leaf: Leaf, wind: Wind,
  trending: TrendingUp, shield: ShieldCheck, sparkles: Sparkles,
  search: Search, user: User, truck: Truck,
};

export function SectionHeading({ eyebrow, title, subtitle, center = true }) {
  return (
    <div className={`${center ? "text-center mx-auto" : ""} max-w-2xl mb-10`}>
      {eyebrow && (
        <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-3 uppercase tracking-wide">
          {eyebrow}
        </span>
      )}
      <h2 className="font-heading text-3xl sm:text-4xl font-bold text-foreground text-balance">{title}</h2>
      {subtitle && <p className="mt-3 text-muted-foreground text-balance">{subtitle}</p>}
    </div>
  );
}

export function StatCard({ stat, index }) {
  const Icon = iconMap[stat.icon] || Leaf;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className="glass-card rounded-2xl p-6 text-center"
    >
      <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
        <Icon className="w-6 h-6 text-primary" />
      </div>
      <p className="font-heading text-3xl font-bold text-foreground">{stat.value}</p>
      <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
    </motion.div>
  );
}

export function BenefitCard({ benefit, index }) {
  const Icon = iconMap[benefit.icon] || Leaf;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className="glass-card rounded-2xl p-6 hover:shadow-lg transition-shadow group"
    >
      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
        <Icon className="w-6 h-6 text-primary" />
      </div>
      <h3 className="font-heading font-semibold text-lg text-foreground mb-2">{benefit.title}</h3>
      <p className="text-sm text-muted-foreground">{benefit.text}</p>
    </motion.div>
  );
}

export function StepCard({ step, index }) {
  const Icon = iconMap[step.icon] || Leaf;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.12 }}
      className="relative glass-card rounded-2xl p-6 text-center"
    >
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center">
        {step.step}
      </div>
      <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4 mt-2">
        <Icon className="w-7 h-7 text-primary" />
      </div>
      <h3 className="font-heading font-semibold text-base text-foreground mb-2">{step.title}</h3>
      <p className="text-sm text-muted-foreground">{step.text}</p>
    </motion.div>
  );
}