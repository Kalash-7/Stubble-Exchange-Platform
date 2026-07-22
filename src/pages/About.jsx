import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Leaf, Sparkles, TrendingUp, MapPin, Target, Globe, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { benefits, howItWorks } from "@/data/mockData";
import { SectionHeading, BenefitCard, StepCard } from "@/components/Sections";

const heroImg = "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1600&q=80";

export default function About() {
  const [search, setSearch] = useState("");

  return (
    <div className="overflow-hidden">
      <section className="pt-24 pb-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <Link to="/">
              <Button variant="outline" size="sm" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back to Home
              </Button>
            </Link>
          </div>
          <SectionHeading eyebrow="Our Story" title="The Problem We're Solving" center={false} />
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4 text-muted-foreground">
              <p>Every year, farmers across India burn millions of tonnes of crop residue — stubble — after harvest. This practice causes severe air pollution, affecting millions of lives and contributing to climate change.</p>
              <p>But this "waste" has real value. Stubble can be used for biomass fuel, animal fodder, composting, paper manufacturing, and bioethanol. The problem isn't the resource — it's the lack of a marketplace to connect supply with demand.</p>
              <p>That's why we built Stubble Exchange — an AI-powered platform that turns agricultural waste into a traded commodity, putting money back in farmers' pockets while protecting the environment.</p>
            </div>
            <div className="relative h-80 rounded-3xl overflow-hidden">
              <img src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80" alt="Farm" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/40 to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* OUR VALUES */}
      <section className="py-16 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Our Values" title="What Drives Us Forward" subtitle="Three principles guide everything we build." />
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Target, title: "Farmer First", text: "Every feature is designed to maximize farmer income and dignity. We exist to serve those who feed us." },
              { icon: Sparkles, title: "AI for Good", text: "We harness artificial intelligence to create fair markets, not to exploit them. Transparency is built in." },
              { icon: Globe, title: "Sustainability", text: "Environmental impact is a core metric, not an afterthought. Every transaction reduces stubble burning." },
            ].map((v, i) => (
              <motion.div key={v.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="glass-card rounded-2xl p-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-4"><v.icon className="w-6 h-6 text-primary" /></div>
                <h3 className="font-heading font-semibold text-lg mb-2">{v.title}</h3>
                <p className="text-sm text-muted-foreground">{v.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>


      {/* BENEFITS */}
      <section className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Why Choose Us"
            title="More Than Just a Marketplace"
            subtitle="We're building a sustainable agricultural economy — one that pays farmers and protects the planet."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {benefits.map((b, i) => (
              <BenefitCard key={b.title} benefit={b} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="How It Works"
            title="From Stubble to Sale in 4 Steps"
            subtitle="Whether you're selling or buying, the process is simple, fast, and transparent."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {howItWorks.map((step, i) => (
              <StepCard key={step.step} step={step} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* AI FEATURE BANNER */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-green-700 p-8 sm:p-12 lg:p-16"
          >
            <div className="absolute inset-0 bg-grid opacity-10" />
            <div className="relative grid lg:grid-cols-2 gap-8 items-center">
              <div>
                <Badge className="mb-4 bg-white/15 text-white border-white/20 hover:bg-white/20">
                  <Sparkles className="w-3.5 h-3.5 mr-1" /> AI Intelligence
                </Badge>
                <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white text-balance">
                  Smart Pricing. Smarter Matches.
                </h2>
                <p className="mt-4 text-white/80 text-lg max-w-md">
                  Our AI analyzes crop type, location, demand, and market trends to recommend fair prices and connect you with the right buyers or sellers nearby.
                </p>
                {/* <Button asChild size="lg" className="mt-6 rounded-full bg-white text-primary hover:bg-white/90">
                  <Link to="/marketplace">Explore AI Features <ArrowRight className="w-4 h-4 ml-1.5" /></Link>
                </Button> */}
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: TrendingUp, title: "Price Prediction", text: "Real-time fair value estimates" },
                  { icon: MapPin, title: "Nearby Sellers", text: "Location-based local matching" },
                  { icon: Sparkles, title: "Smart Recommendations", text: "Personalized for you" },
                  { icon: Leaf, title: "Production Forecasting", text: "Seasonal trend insights" },
                ].map((f) => (
                  <div key={f.title} className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/10">
                    <f.icon className="w-7 h-7 text-white mb-3" />
                    <h3 className="font-semibold text-white text-sm">{f.title}</h3>
                    <p className="text-xs text-white/70 mt-1">{f.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>


    </div>
  );
}