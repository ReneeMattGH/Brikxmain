import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ChevronLeft, ChevronRight, Bed, Bath, Maximize, Wallet, Users, ExternalLink, Briefcase, Coins } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useAccount, useConnect } from 'wagmi';
import { usePropertyFractions, usePropertyOwners } from '@/hooks/usePropertyFractions';
import { BuyFractionDialog } from '@/components/BuyFractionDialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { OwnershipRing } from '@/components/OwnershipRing';
import { useToast } from '@/hooks/use-toast';
import { useBRXToken } from '@/hooks/useBRXToken';
import property1 from "@/assets/property-1.jpg";
import property2 from "@/assets/property-2.jpg";
import property3 from "@/assets/property-3.jpg";

const propertyData = {
  "summit-living": {
    id: 1,
    title: "Summit Living",
    price: "$225,000",
    beds: 4,
    baths: 2,
    sqft: 460,
    address: "829 Summit Ridge Ave, Denver, CO",
    description: "Experience the pinnacle of modern living with Summit Living, offering spacious interiors, elegant design, and breathtaking views in a serene community.",
    longDescription: "Perched in an elevated, scenic location, this stunning 4-bedroom, 3-bathroom property redefines modern luxury. With expansive windows framing breathtaking panoramic views, the open-concept layout creates a seamless flow between the living, dining, and kitchen spaces. The bright and airy interior features high ceilings, hardwood flooring, and sleek contemporary finishes.",
    features: [
      "4 bedrooms, 3 bathrooms",
      "Gourmet kitchen with quartz countertops",
      "Large deck with panoramic views",
      "Located near hiking trails and recreational areas",
    ],
    images: [property1, property2, property3],
  },
  "dreamscape-villas": {
    id: 2,
    title: "Dreamscape Villas",
    price: "$185,000",
    beds: 3,
    baths: 2,
    sqft: 380,
    address: "456 Dream Lane, Miami Beach, FL",
    description: "Luxury coastal living with modern amenities and stunning ocean views.",
    longDescription: "Welcome to Dreamscape Villas, where luxury meets the coast. This beautiful property features modern architecture, premium finishes, and direct beach access. Perfect for those seeking the ultimate coastal lifestyle.",
    features: [
      "3 bedrooms, 2 bathrooms",
      "Direct beach access",
      "Modern kitchen with premium appliances",
      "Private pool and entertainment area",
    ],
    images: [property2, property1, property3],
  },
  "prime-abodes": {
    id: 3,
    title: "Prime Abodes",
    price: "$350,000",
    beds: 5,
    baths: 3,
    sqft: 620,
    address: "789 Prime Street, San Francisco, CA",
    description: "Sophisticated urban living in the heart of the city with exceptional amenities.",
    longDescription: "Prime Abodes represents the epitome of urban sophistication. This spacious property offers contemporary design, high-end finishes, and proximity to the city's best dining, shopping, and entertainment.",
    features: [
      "5 bedrooms, 3 bathrooms",
      "Smart home technology",
      "Rooftop terrace with city views",
      "Walking distance to downtown",
    ],
    images: [property3, property2, property1],
  },
  "harmony-homes": {
    id: 4,
    title: "Harmony Homes",
    price: "$195,000",
    beds: 3,
    baths: 2,
    sqft: 400,
    address: "321 Harmony Way, Brooklyn, NY",
    description: "Peaceful urban retreat combining comfort and style in a vibrant neighborhood.",
    longDescription: "Harmony Homes offers the perfect blend of tranquility and urban convenience. This thoughtfully designed property features modern amenities while maintaining a warm, inviting atmosphere.",
    features: [
      "3 bedrooms, 2 bathrooms",
      "Open floor plan",
      "Updated kitchen and bathrooms",
      "Private backyard space",
    ],
    images: [property1, property3, property2],
  },
  "luxe-residences": {
    id: 5,
    title: "Luxe Residences",
    price: "$425,000",
    beds: 6,
    baths: 4,
    sqft: 750,
    address: "654 Luxe Boulevard, Malibu, CA",
    description: "Opulent beachfront estate with world-class amenities and unparalleled views.",
    longDescription: "Luxe Residences sets a new standard for coastal luxury. This magnificent estate features expansive living spaces, premium finishes throughout, and breathtaking ocean views from every room.",
    features: [
      "6 bedrooms, 4 bathrooms",
      "Infinity pool overlooking the ocean",
      "Private home theater",
      "Wine cellar and tasting room",
    ],
    images: [property2, property3, property1],
  },
  "serene-estates": {
    id: 6,
    title: "Serene Estates",
    price: "$295,000",
    beds: 4,
    baths: 3,
    sqft: 520,
    address: "987 Serene Drive, Austin, TX",
    description: "Tranquil luxury living with modern design and natural surroundings.",
    longDescription: "Serene Estates offers a peaceful sanctuary without compromising on luxury. This beautiful property is surrounded by nature while featuring all the modern conveniences you desire.",
    features: [
      "4 bedrooms, 3 bathrooms",
      "Surrounded by natural landscape",
      "Energy-efficient smart home systems",
      "Spacious outdoor living areas",
    ],
    images: [property3, property1, property2],
  },
};

export default function PropertyDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [buyDialogOpen, setBuyDialogOpen] = useState(false);
  const { toast } = useToast();
  
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { balance: brxBalance } = useBRXToken();
  
  const property = slug ? propertyData[slug as keyof typeof propertyData] : null;
  const { data: propertyFraction, isLoading: fractionsLoading, refetch: refetchFractions } = usePropertyFractions(slug || '');
  const { data: owners, isLoading: ownersLoading, refetch: refetchOwners } = usePropertyOwners(slug || '');

  // Auto-refresh data every 10 seconds when connected
  useEffect(() => {
    if (!isConnected) return;
    
    const interval = setInterval(() => {
      refetchFractions();
      refetchOwners();
    }, 10000);

    return () => clearInterval(interval);
  }, [isConnected, refetchFractions, refetchOwners]);

  // Calculate user's ownership
  const userOwnership = owners?.find(owner => 
    owner.wallet_address.toLowerCase() === address?.toLowerCase()
  );
  const userOwnedFractions = userOwnership?.fractions_owned || 0;
  const otherOwnersFractions = (propertyFraction?.total_fractions || 0) - 
    (propertyFraction?.available_fractions || 0) - userOwnedFractions;

  if (!property) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="pt-32 pb-20">
          <div className="container mx-auto px-6 text-center">
            <h1 className="text-4xl font-bold text-foreground mb-4">Property Not Found</h1>
            <Button onClick={() => navigate("/marketplace")}>Back to Marketplace</Button>
          </div>
        </div>
      </div>
    );
  }

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % property.images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + property.images.length) % property.images.length);
  };

  const handlePurchaseSuccess = () => {
    toast({
      title: '✅ Fraction Purchased Successfully!',
      description: 'Your ownership has been updated.',
    });
    refetchFractions();
    refetchOwners();
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Animated background mesh */}
      <div className="fixed inset-0 opacity-30 pointer-events-none" style={{ background: 'var(--gradient-mesh)' }} />
      
      <Navigation />

      <div className="pt-32 pb-20 relative z-10">
        <div className="container mx-auto px-6 max-w-7xl">
          {/* Header with Back and Portfolio buttons */}
          <div className="flex items-center justify-between mb-8">
            <motion.button
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              onClick={() => navigate("/marketplace")}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Marketplace
            </motion.button>

            {isConnected && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <Button
                  variant="outline"
                  onClick={() => navigate('/portfolio')}
                  className="gap-2"
                >
                  <Briefcase className="w-4 h-4" />
                  My Portfolio
                </Button>
              </motion.div>
            )}
          </div>

          {/* Hero Section with Property Image */}
          <div className="grid lg:grid-cols-5 gap-12 mb-16">
            {/* Left: Image Gallery (3 columns) */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-3 space-y-6"
            >
              <div className="relative h-[600px] rounded-3xl overflow-hidden group glass-card">
                <img
                  src={property.images[currentImageIndex]}
                  alt={property.title}
                  className="w-full h-full object-cover"
                />
                
                {/* Navigation Arrows */}
                <button
                  onClick={prevImage}
                  className="absolute left-6 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full glass-card flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-6 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full glass-card flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>

                {/* Property Badge */}
                <div className="absolute top-6 left-6 glass-card px-4 py-2 rounded-full">
                  <span className="text-sm font-bold gradient-text">Premium Listing</span>
                </div>
              </div>

              {/* Thumbnail Gallery */}
              <div className="grid grid-cols-3 gap-4">
                {property.images.map((img, index) => (
                  <motion.button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`relative h-32 rounded-2xl overflow-hidden transition-all ${
                      currentImageIndex === index 
                        ? "ring-2 ring-primary scale-105" 
                        : "opacity-60 hover:opacity-100 hover:scale-105"
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <img src={img} alt={`View ${index + 1}`} className="w-full h-full object-cover" />
                  </motion.button>
                ))}
              </div>

              {/* Property Details */}
              <Card className="glass-card border-0">
                <CardHeader>
                  <CardTitle>Property Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="text-3xl font-bold mb-2">{property.title}</h3>
                    <p className="text-muted-foreground flex items-center gap-2">
                      {property.address}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center p-4 rounded-xl bg-muted/30">
                      <Bed className="w-6 h-6 mx-auto mb-2 text-primary" />
                      <div className="text-2xl font-bold">{property.beds}</div>
                      <div className="text-sm text-muted-foreground">Bedrooms</div>
                    </div>
                    <div className="text-center p-4 rounded-xl bg-muted/30">
                      <Bath className="w-6 h-6 mx-auto mb-2 text-secondary" />
                      <div className="text-2xl font-bold">{property.baths}</div>
                      <div className="text-sm text-muted-foreground">Bathrooms</div>
                    </div>
                    <div className="text-center p-4 rounded-xl bg-muted/30">
                      <Maximize className="w-6 h-6 mx-auto mb-2 text-accent" />
                      <div className="text-2xl font-bold">{property.sqft}</div>
                      <div className="text-sm text-muted-foreground">Sq Ft</div>
                    </div>
                  </div>

                  <div>
                    <p className="text-muted-foreground leading-relaxed">{property.longDescription}</p>
                  </div>

                  <div>
                    <h4 className="text-lg font-bold mb-3">Key Features</h4>
                    <ul className="space-y-2">
                      {property.features.map((feature, index) => (
                        <li key={index} className="flex items-start gap-3 text-muted-foreground">
                          <span className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0 glow-effect" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Right: Ownership Info (2 columns) */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-2 space-y-6"
            >
              {/* Price Card */}
              <Card className="glass-card border-0 glow-effect">
                <CardContent className="p-8">
                  <div className="mb-6">
                    <p className="text-sm text-muted-foreground mb-2">Market Value</p>
                    <h2 className="text-5xl font-bold gradient-text">{property.price}</h2>
                  </div>

                  {fractionsLoading ? (
                    <div className="space-y-4">
                      <Skeleton className="h-12 w-full" />
                      <Skeleton className="h-32 w-full" />
                    </div>
                  ) : propertyFraction && (
                    <>
                      {/* BRX Balance Display */}
                      {isConnected && (
                        <div className="p-4 rounded-xl bg-accent/10 border border-accent/20 mb-6">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Coins className="w-5 h-5 text-accent" />
                              <span className="text-sm text-muted-foreground">Your BRX Balance</span>
                            </div>
                            <span className="text-xl font-bold text-accent">
                              {brxBalance.toLocaleString()} BRX
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Quick Stats */}
                      <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
                          <p className="text-sm text-muted-foreground mb-1">Total Value</p>
                          <p className="text-2xl font-bold">{propertyFraction.total_value.toLocaleString()} BRX</p>
                        </div>
                        <div className="p-4 rounded-xl bg-secondary/10 border border-secondary/20">
                          <p className="text-sm text-muted-foreground mb-1">Per Fraction</p>
                          <p className="text-2xl font-bold">{propertyFraction.price_per_fraction} BRX</p>
                        </div>
                      </div>

                      {/* View on Blockchain Button */}
                      <Button
                        variant="outline"
                        className="w-full mb-4 gap-2"
                        onClick={() => {
                          if (propertyFraction.contract_address && 
                              propertyFraction.contract_address !== '0x0000000000000000000000000000000000000000') {
                            window.open(`https://etherscan.io/address/${propertyFraction.contract_address}`, '_blank');
                          } else {
                            toast({
                              title: 'Demo Mode',
                              description: 'Contract not yet deployed to blockchain',
                            });
                          }
                        }}
                      >
                        <ExternalLink className="w-4 h-4" />
                        View on Blockchain
                      </Button>

                      {/* Action Buttons */}
                      {!isConnected ? (
                        <Button 
                          size="lg" 
                          className="w-full glow-effect"
                          onClick={() => connect({ connector: connectors[0] })}
                        >
                          <Wallet className="mr-2 h-5 w-5" />
                          Connect Wallet to Invest
                        </Button>
                      ) : propertyFraction.available_fractions === 0 ? (
                        <Button size="lg" className="w-full" disabled>
                          Fully Tokenized
                        </Button>
                      ) : (
                        <Button 
                          size="lg" 
                          className="w-full glow-effect"
                          onClick={() => setBuyDialogOpen(true)}
                        >
                          <Coins className="mr-2 h-5 w-5" />
                          Buy with BRX Tokens
                        </Button>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>

              {/* Circular Ownership Visualization */}
              {!fractionsLoading && propertyFraction && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <Card className="glass-card border-0">
                    <CardHeader>
                      <CardTitle className="text-center">Ownership Distribution</CardTitle>
                    </CardHeader>
                    <CardContent className="flex justify-center py-8">
                      <OwnershipRing
                        userOwned={userOwnedFractions}
                        available={propertyFraction.available_fractions}
                        ownerHeld={otherOwnersFractions}
                        total={propertyFraction.total_fractions}
                      />
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* Investor Pool */}
              {!ownersLoading && owners && owners.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <Card className="glass-card border-0">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Users className="w-5 h-5 text-primary" />
                        Investor Pool ({owners.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                        {owners.map((owner, index) => {
                          const isCurrentUser = owner.wallet_address.toLowerCase() === address?.toLowerCase();
                          return (
                            <motion.div
                              key={owner.id}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.5 + index * 0.05 }}
                              className={`p-4 rounded-xl ${
                                isCurrentUser 
                                  ? 'bg-primary/10 border border-primary/30' 
                                  : 'bg-muted/30'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <p className="text-sm font-mono">
                                      {owner.wallet_address.slice(0, 6)}...{owner.wallet_address.slice(-4)}
                                    </p>
                                    {isCurrentUser && (
                                      <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">
                                        You
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-muted-foreground">
                                    {owner.fractions_owned} fraction{owner.fractions_owned !== 1 ? 's' : ''}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="text-xl font-bold gradient-text">
                                    {owner.ownership_percentage.toFixed(2)}%
                                  </p>
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </motion.div>
          </div>

        </div>
      </div>

      {/* Buy Dialog */}
      {propertyFraction && (
        <BuyFractionDialog
          open={buyDialogOpen}
          onOpenChange={(open) => {
            setBuyDialogOpen(open);
            if (!open) {
              handlePurchaseSuccess();
            }
          }}
          propertyFraction={propertyFraction}
          propertySlug={slug || ''}
        />
      )}
    </div>
  );
}
