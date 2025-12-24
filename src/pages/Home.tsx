import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Navigation } from "@/components/Navigation";
import { ArrowRight, Building2, Coins, TrendingUp, Shield, Zap, ChevronRight, Users, BarChart3 } from "lucide-react";
import { Link } from "react-router-dom";
import property1 from "@/assets/property-1.jpg";
import property2 from "@/assets/property-2.jpg";
import property3 from "@/assets/property-3.jpg";

export default function Home() {
  const stats = [
    { value: "$45M+", label: "Assets Tokenized" },
    { value: "2,400+", label: "Active Investors" },
    { value: "87", label: "Properties" },
    { value: "14.2%", label: "Avg. ROI" },
  ];

  const howItWorks = [
    {
      icon: Building2,
      title: "Select Property",
      description: "Browse curated real estate opportunities vetted by our team",
      step: "01"
    },
    {
      icon: Coins,
      title: "Buy Fractions",
      description: "Purchase property tokens starting from just $10",
      step: "02"
    },
    {
      icon: TrendingUp,
      title: "Earn Returns",
      description: "Receive rental yields and appreciation to your wallet",
      step: "03"
    },
  ];

  const featuredProperties = [
    {
      image: property1,
      name: "Skyline Luxury Apartments",
      location: "Manhattan, NY",
      price: "$2,450,000",
      roi: "+14.2%",
      tokens: "10,000",
      slug: "summit-living"
    },
    {
      image: property2,
      name: "Marina Bay Residences",
      location: "Miami, FL",
      price: "$3,200,000",
      roi: "+16.8%",
      tokens: "12,500",
      slug: "dreamscape-villas"
    },
    {
      image: property3,
      name: "Downtown Commercial Hub",
      location: "Los Angeles, CA",
      price: "$5,800,000",
      roi: "+18.5%",
      tokens: "20,000",
      slug: "prime-abodes"
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        {/* Subtle background gradient */}
        <div className="absolute inset-0 mesh-gradient" />
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted border border-border text-sm text-muted-foreground mb-8"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse-soft" />
              Now tokenizing properties in 15+ countries
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-heading font-bold leading-[1.1] mb-6"
            >
              Invest in real estate,
              <br />
              <span className="text-accent">one fraction at a time</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg text-muted-foreground max-w-xl mx-auto mb-10"
            >
              Own shares of premium properties worldwide. Start building your real estate portfolio with as little as $10.
            </motion.p>

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-3 justify-center"
            >
              <Link to="/marketplace">
                <Button size="lg" variant="accent" className="gap-2 w-full sm:w-auto">
                  Explore Properties
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link to="/about">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Learn More
                </Button>
              </Link>
            </motion.div>
          </div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-20 max-w-4xl mx-auto"
          >
            {stats.map((stat, index) => (
              <div 
                key={stat.label}
                className="text-center p-5 rounded-xl bg-card border border-border"
              >
                <div className="text-2xl sm:text-3xl font-heading font-bold mb-1">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 border-t border-border">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12"
          >
            <div>
              <p className="text-sm font-medium text-accent uppercase tracking-wider mb-2">How It Works</p>
              <h2 className="text-3xl font-heading font-bold">Simple and transparent</h2>
            </div>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {howItWorks.map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="p-6 rounded-xl bg-card border border-border hover:border-border/80 transition-colors"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                    <item.icon className="w-5 h-5 text-accent" />
                  </div>
                  <span className="text-2xl font-heading font-bold text-muted-foreground/30">{item.step}</span>
                </div>
                <h3 className="text-lg font-heading font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-20 border-t border-border">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12"
          >
            <div>
              <p className="text-sm font-medium text-accent uppercase tracking-wider mb-2">Featured</p>
              <h2 className="text-3xl font-heading font-bold">Top investment opportunities</h2>
            </div>
            <Link to="/marketplace" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
              View all properties <ChevronRight className="w-4 h-4" />
            </Link>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProperties.map((property, index) => (
              <motion.div
                key={property.slug}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Link to={`/property/${property.slug}`}>
                  <div className="rounded-xl bg-card border border-border overflow-hidden group hover:border-accent/30 transition-all">
                    <div className="aspect-[4/3] overflow-hidden">
                      <img
                        src={property.image}
                        alt={property.name}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                      />
                    </div>
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div>
                          <h3 className="font-heading font-semibold mb-0.5 group-hover:text-accent transition-colors">
                            {property.name}
                          </h3>
                          <p className="text-sm text-muted-foreground">{property.location}</p>
                        </div>
                        <span className="text-sm font-medium text-success bg-success/10 px-2 py-0.5 rounded">
                          {property.roi}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-border">
                        <div>
                          <p className="text-xs text-muted-foreground">Value</p>
                          <p className="font-medium">{property.price}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">Tokens</p>
                          <p className="font-medium">{property.tokens}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 border-t border-border">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <p className="text-sm font-medium text-accent uppercase tracking-wider mb-2">Why Brikx</p>
            <h2 className="text-3xl font-heading font-bold">Built for serious investors</h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {[
              { icon: Shield, title: "Secure", desc: "Blockchain-verified ownership with audited smart contracts" },
              { icon: Zap, title: "Instant", desc: "Trade tokens 24/7 with immediate settlement" },
              { icon: Users, title: "Accessible", desc: "Start with $10, no minimum investment required" },
              { icon: BarChart3, title: "Transparent", desc: "Real-time portfolio tracking and reporting" },
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center p-6"
              >
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-6 h-6 text-accent" />
                </div>
                <h3 className="font-heading font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 border-t border-border">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-2xl mx-auto text-center"
          >
            <h2 className="text-3xl sm:text-4xl font-heading font-bold mb-4">
              Ready to start investing?
            </h2>
            <p className="text-muted-foreground mb-8">
              Join thousands of investors building wealth through fractional real estate ownership.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/marketplace">
                <Button size="lg" variant="accent" className="gap-2 w-full sm:w-auto">
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Contact Sales
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-accent flex items-center justify-center">
                <span className="text-xs font-bold text-accent-foreground">B</span>
              </div>
              <span className="text-sm font-heading font-semibold">Brikx</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 Brikx. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
