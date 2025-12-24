import { motion } from "framer-motion";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import {
  TrendingUp,
  Wallet,
  Building2,
  Coins,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAccount } from "wagmi";
import { useBRXToken } from "@/hooks/useBRXToken";
import { useUserOwnership, useUserTotalStats } from "@/hooks/useUserOwnership";
import { Skeleton } from "@/components/ui/skeleton";
import property1 from "@/assets/property-1.jpg";
import property2 from "@/assets/property-2.jpg";
import property3 from "@/assets/property-3.jpg";

const propertyImages: Record<string, string> = {
  'summit-living': property1,
  'dreamscape-villas': property2,
  'prime-abodes': property3,
  'harmony-homes': property1,
  'luxe-residences': property2,
  'serene-estates': property3,
};

const propertyNames: Record<string, string> = {
  'summit-living': 'Summit Living',
  'dreamscape-villas': 'Dreamscape Villas',
  'prime-abodes': 'Prime Abodes',
  'harmony-homes': 'Harmony Homes',
  'luxe-residences': 'Luxe Residences',
  'serene-estates': 'Serene Estates',
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { isConnected } = useAccount();
  const { balance: brxBalance, transactions, resetBalance } = useBRXToken();
  const { data: ownedProperties, isLoading: propertiesLoading } = useUserOwnership();
  const { stats, isLoading: statsLoading } = useUserTotalStats();

  const portfolioStats = [
    {
      label: "BRX Balance",
      value: `${brxBalance.toLocaleString()} BRX`,
      change: "Available",
      positive: true,
      icon: Coins,
    },
    {
      label: "Total Invested",
      value: `${stats.totalInvested.toLocaleString()} BRX`,
      change: `${stats.totalFractions} fractions`,
      positive: true,
      icon: Wallet,
    },
    {
      label: "Current Value",
      value: `${stats.currentValue.toLocaleString()} BRX`,
      change: `+${stats.profitPercentage.toFixed(1)}%`,
      positive: stats.profitPercentage >= 0,
      icon: TrendingUp,
    },
    {
      label: "Total Profit",
      value: `${stats.totalProfit.toLocaleString()} BRX`,
      change: stats.totalProfit >= 0 ? "Profit" : "Loss",
      positive: stats.totalProfit >= 0,
      icon: Building2,
    },
  ];

  // Get recent transactions
  const recentTransactions = transactions.slice(0, 5);

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="pt-32 pb-20">
          <div className="container mx-auto px-6 text-center">
            <h1 className="text-4xl font-bold text-foreground mb-4">Connect Wallet</h1>
            <p className="text-muted-foreground mb-8">Please connect your wallet to view your dashboard</p>
            <Button onClick={() => navigate("/wallet")}>Go to Wallet</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="pt-32 pb-20">
        <div className="container mx-auto px-6">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-12 flex items-center justify-between"
          >
            <div>
              <h1 className="text-5xl lg:text-6xl font-bold mb-4">
                <span className="text-foreground">Your</span>{" "}
                <span className="gradient-text">Portfolio</span>
              </h1>
              <p className="text-xl text-muted-foreground">
                Track your BRX investments and property profits
              </p>
            </div>
            <Button variant="outline" onClick={resetBalance} className="gap-2">
              <RefreshCw className="w-4 h-4" />
              Reset BRX (Demo)
            </Button>
          </motion.div>

          {/* Stats Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {portfolioStats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="glass-card p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{stat.label}</span>
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <stat.icon className="w-5 h-5 text-primary" />
                  </div>
                </div>
                <div>
                  <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                  <div className="flex items-center gap-1 mt-1">
                    {stat.positive ? (
                      <ArrowUpRight className="w-4 h-4 text-secondary" />
                    ) : (
                      <ArrowDownRight className="w-4 h-4 text-destructive" />
                    )}
                    <span
                      className={`text-sm font-medium ${
                        stat.positive ? "text-secondary" : "text-destructive"
                      }`}
                    >
                      {stat.change}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Owned Properties */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="lg:col-span-2 space-y-6"
            >
              <h2 className="text-2xl font-bold text-foreground">My Properties</h2>

              {propertiesLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-40 w-full" />
                  <Skeleton className="h-40 w-full" />
                </div>
              ) : ownedProperties && ownedProperties.length > 0 ? (
                <div className="space-y-4">
                  {ownedProperties.map((property) => (
                    <div key={property.id} className="glass-card p-6">
                      <div className="flex flex-col md:flex-row gap-6">
                        <img
                          src={propertyImages[property.property_slug] || property1}
                          alt={propertyNames[property.property_slug] || property.property_slug}
                          className="w-full md:w-48 h-32 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                          onClick={() => navigate(`/property/${property.property_slug}`)}
                        />

                        <div className="flex-1 space-y-4">
                          <div>
                            <h3 
                              className="text-xl font-bold text-foreground mb-1 cursor-pointer hover:text-primary transition-colors"
                              onClick={() => navigate(`/property/${property.property_slug}`)}
                            >
                              {propertyNames[property.property_slug] || property.property_slug}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {property.ownership_percentage.toFixed(2)}% ownership
                            </p>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                              <p className="text-xs text-muted-foreground">Fractions</p>
                              <p className="text-lg font-bold text-foreground">{property.fractions_owned}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Invested</p>
                              <p className="text-lg font-bold text-foreground">{property.invested_brx.toLocaleString()} BRX</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Value</p>
                              <p className="text-lg font-bold text-primary">
                                {property.current_value_brx.toLocaleString()} BRX
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Profit</p>
                              <p className={`text-lg font-bold ${property.profit_brx >= 0 ? 'text-secondary' : 'text-destructive'}`}>
                                {property.profit_brx >= 0 ? '+' : ''}{property.profit_brx.toLocaleString()} BRX
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                              property.profit_percentage >= 0 
                                ? 'bg-secondary/20 text-secondary' 
                                : 'bg-destructive/20 text-destructive'
                            }`}>
                              {property.profit_percentage >= 0 ? '+' : ''}{property.profit_percentage.toFixed(1)}% ROI
                            </span>
                            <span className="text-xs text-muted-foreground">
                              Purchased: {new Date(property.purchased_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="glass-card p-12 text-center">
                  <Building2 className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-xl font-bold text-foreground mb-2">No Properties Yet</h3>
                  <p className="text-muted-foreground mb-6">
                    Start investing in fractional real estate with your BRX tokens
                  </p>
                  <Button onClick={() => navigate('/marketplace')}>
                    Browse Properties
                  </Button>
                </div>
              )}

              {ownedProperties && ownedProperties.length > 0 && (
                <Button variant="outline" className="w-full" size="lg" onClick={() => navigate('/marketplace')}>
                  Browse More Properties
                </Button>
              )}
            </motion.div>

            {/* Recent Activity */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold text-foreground">BRX Transactions</h2>

              <div className="glass-card p-6 space-y-4">
                {recentTransactions.length > 0 ? (
                  recentTransactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-start gap-4 pb-4 border-b border-border/50 last:border-0 last:pb-0"
                    >
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          tx.type === 'purchase'
                            ? "bg-primary/10"
                            : "bg-secondary/10"
                        }`}
                      >
                        {tx.type === 'purchase' ? (
                          <ArrowDownRight className="w-5 h-5 text-primary" />
                        ) : (
                          <ArrowUpRight className="w-5 h-5 text-secondary" />
                        )}
                      </div>

                      <div className="flex-1">
                        <p className="font-medium text-foreground text-sm">
                          {tx.type === 'purchase' ? 'Purchase' : tx.type === 'credit' ? 'Credit' : 'Debit'}
                        </p>
                        <p className="text-xs text-muted-foreground">{tx.description}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(tx.timestamp).toLocaleDateString()}
                        </p>
                      </div>

                      <p className={`font-bold ${tx.type === 'purchase' ? 'text-destructive' : 'text-secondary'}`}>
                        {tx.type === 'purchase' ? '-' : '+'}{tx.amount.toLocaleString()} BRX
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground py-4">No transactions yet</p>
                )}
              </div>

              {/* Quick Actions */}
              <div className="glass-card p-6 space-y-4">
                <h3 className="font-bold text-foreground">Quick Actions</h3>
                <div className="space-y-2">
                  <Button variant="default" className="w-full" onClick={() => navigate('/marketplace')}>
                    Buy Property Fractions
                  </Button>
                  <Button variant="outline" className="w-full" onClick={() => navigate('/wallet')}>
                    View Wallet
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
