import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { MapPin, TrendingUp, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface PropertyCardProps {
  id: number;
  image: string;
  title: string;
  location: string;
  price: string;
  tokenPrice: string;
  totalTokens: number;
  availableTokens: number;
  roi: string;
  rentalYield: string;
}

export const PropertyCard = ({
  image,
  title,
  location,
  price,
  tokenPrice,
  totalTokens,
  availableTokens,
  roi,
  rentalYield,
}: PropertyCardProps) => {
  const percentageAvailable = (availableTokens / totalTokens) * 100;

  return (
    <motion.div
      whileHover={{ y: -8 }}
      className="glass-card overflow-hidden group cursor-pointer"
    >
      <div className="relative h-48 overflow-hidden">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute top-4 right-4">
          <Badge variant="default" className="bg-primary/90 backdrop-blur-sm">
            NFT
          </Badge>
        </div>
      </div>

      <div className="p-6 space-y-4">
        <div>
          <h3 className="text-xl font-bold text-foreground mb-2">{title}</h3>
          <div className="flex items-center text-muted-foreground text-sm">
            <MapPin className="w-4 h-4 mr-1" />
            {location}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Total Value</p>
            <p className="text-lg font-bold text-foreground">{price}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Token Price</p>
            <p className="text-lg font-bold text-primary">{tokenPrice}</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Available</span>
            <span className="text-foreground font-medium">
              {availableTokens}/{totalTokens} tokens
            </span>
          </div>
          <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percentageAvailable}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-primary to-primary-glow"
            />
          </div>
        </div>

        <div className="flex gap-4 text-sm">
          <div className="flex items-center gap-1">
            <TrendingUp className="w-4 h-4 text-secondary" />
            <span className="text-muted-foreground">ROI:</span>
            <span className="font-semibold text-secondary">{roi}</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="w-4 h-4 text-accent" />
            <span className="text-muted-foreground">Yield:</span>
            <span className="font-semibold text-accent">{rentalYield}</span>
          </div>
        </div>

        <Button variant="default" className="w-full" size="lg">
          Invest Now
        </Button>
      </div>
    </motion.div>
  );
};
