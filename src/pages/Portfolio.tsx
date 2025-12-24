import { motion } from "framer-motion";
import { Navigation } from "@/components/Navigation";
import { useAccount } from 'wagmi';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { Wallet, TrendingUp, DollarSign, Home } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import property1 from "@/assets/property-1.jpg";
import property2 from "@/assets/property-2.jpg";
import property3 from "@/assets/property-3.jpg";

const propertyImages: Record<string, string> = {
  "summit-living": property1,
  "dreamscape-villas": property2,
  "prime-abodes": property3,
  "harmony-homes": property1,
  "luxe-residences": property2,
  "serene-estates": property3,
};

export default function Portfolio() {
  const { address, isConnected } = useAccount();
  const navigate = useNavigate();

  const { data: portfolioData, isLoading } = useQuery({
    queryKey: ['portfolio', address],
    queryFn: async () => {
      if (!address) return null;

      // Fetch user's fractional ownership
      const { data: ownership, error: ownershipError } = await supabase
        .from('fractional_ownership')
        .select('*')
        .eq('wallet_address', address);

      if (ownershipError) throw ownershipError;
      if (!ownership || ownership.length === 0) return [];

      // Fetch property fractions data for each property
      const propertyData = await Promise.all(
        ownership.map(async (item) => {
          const { data: fraction } = await supabase
            .from('property_fractions')
            .select('*')
            .eq('property_slug', item.property_slug)
            .single();

          return {
            ...item,
            property_fraction: fraction,
          };
        })
      );

      return propertyData;
    },
    enabled: !!address && isConnected,
  });

  const totalValue = portfolioData?.reduce((sum, item) => {
    const fractionalValue = (item.property_fraction?.total_value || 0) * 
      (item.ownership_percentage / 100);
    return sum + fractionalValue;
  }, 0) || 0;

  const totalProperties = portfolioData?.length || 0;
  const totalFractions = portfolioData?.reduce((sum, item) => sum + item.fractions_owned, 0) || 0;

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="pt-32 pb-20">
          <div className="container mx-auto px-6 max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card rounded-3xl p-12 text-center"
            >
              <Wallet className="w-16 h-16 mx-auto mb-6 text-muted-foreground" />
              <h1 className="text-4xl font-bold mb-4">Connect Your Wallet</h1>
              <p className="text-muted-foreground mb-8">
                Connect your wallet to view your property portfolio
              </p>
              <Button onClick={() => navigate('/marketplace')} size="lg">
                Go to Marketplace
              </Button>
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="pt-32 pb-20">
        <div className="container mx-auto px-6 max-w-7xl">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <h1 className="text-5xl lg:text-7xl font-bold mb-4">
              <span className="gradient-text">Your Portfolio</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              Track your fractional real estate investments
            </p>
          </motion.div>

          {/* Stats Grid */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="glass-card border-0">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Value
                  </CardTitle>
                  <DollarSign className="w-4 h-4 text-primary" />
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Skeleton className="h-10 w-32" />
                  ) : (
                    <div className="text-3xl font-bold">${totalValue.toLocaleString()}</div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="glass-card border-0">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Properties Owned
                  </CardTitle>
                  <Home className="w-4 h-4 text-secondary" />
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Skeleton className="h-10 w-20" />
                  ) : (
                    <div className="text-3xl font-bold">{totalProperties}</div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="glass-card border-0">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Fractions
                  </CardTitle>
                  <TrendingUp className="w-4 h-4 text-accent" />
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Skeleton className="h-10 w-20" />
                  ) : (
                    <div className="text-3xl font-bold">{totalFractions}</div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Properties List */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h2 className="text-2xl font-bold mb-6">Your Properties</h2>
            
            {isLoading ? (
              <div className="grid md:grid-cols-2 gap-6">
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="glass-card border-0">
                    <CardContent className="p-6">
                      <Skeleton className="h-48 w-full mb-4 rounded-xl" />
                      <Skeleton className="h-6 w-3/4 mb-2" />
                      <Skeleton className="h-4 w-1/2" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : portfolioData && portfolioData.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6">
                {portfolioData.map((item, index) => {
                  const propertySlug = item.property_slug || '';
                  const totalValue = item.property_fraction?.total_value || 0;
                  const fractionalValue = totalValue * (item.ownership_percentage / 100);

                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 + index * 0.1 }}
                    >
                      <Card 
                        className="glass-card border-0 overflow-hidden cursor-pointer hover:scale-[1.02] transition-transform"
                        onClick={() => navigate(`/property/${propertySlug}`)}
                      >
                        <div className="relative h-48 overflow-hidden">
                          <img
                            src={propertyImages[propertySlug] || property1}
                            alt={propertySlug}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-4 right-4 bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-bold">
                            {item.ownership_percentage.toFixed(2)}%
                          </div>
                        </div>
                        <CardContent className="p-6">
                          <h3 className="text-xl font-bold mb-2 capitalize">
                            {propertySlug.replace(/-/g, ' ')}
                          </h3>
                          
                          <div className="grid grid-cols-2 gap-4 mb-4">
                            <div>
                              <p className="text-sm text-muted-foreground">Your Investment</p>
                              <p className="text-lg font-bold">${fractionalValue.toLocaleString()}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Fractions Owned</p>
                              <p className="text-lg font-bold">{item.fractions_owned}</p>
                            </div>
                          </div>

                          {item.nft_token_ids && item.nft_token_ids.length > 0 && (
                            <div className="pt-4 border-t border-border">
                              <p className="text-sm text-muted-foreground mb-2">NFT Token IDs</p>
                              <div className="flex flex-wrap gap-2">
                                {item.nft_token_ids.slice(0, 5).map((tokenId, idx) => (
                                  <span key={idx} className="text-xs px-2 py-1 bg-muted rounded-md font-mono">
                                    #{tokenId}
                                  </span>
                                ))}
                                {item.nft_token_ids.length > 5 && (
                                  <span className="text-xs px-2 py-1 bg-muted rounded-md">
                                    +{item.nft_token_ids.length - 5} more
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <Card className="glass-card border-0">
                <CardContent className="p-12 text-center">
                  <Home className="w-16 h-16 mx-auto mb-6 text-muted-foreground" />
                  <h3 className="text-2xl font-bold mb-4">No Properties Yet</h3>
                  <p className="text-muted-foreground mb-8">
                    Start building your real estate portfolio today
                  </p>
                  <Button onClick={() => navigate('/marketplace')} size="lg">
                    Explore Properties
                  </Button>
                </CardContent>
              </Card>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
