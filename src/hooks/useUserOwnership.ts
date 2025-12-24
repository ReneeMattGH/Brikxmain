import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAccount } from 'wagmi';

export interface OwnedProperty {
  id: string;
  property_slug: string;
  fractions_owned: number;
  ownership_percentage: number;
  purchased_at: string;
  wallet_address: string;
  // Calculated fields
  invested_brx: number;
  current_value_brx: number;
  profit_brx: number;
  profit_percentage: number;
  price_per_fraction: number;
}

// Appreciation rates for demo (simulated market gains)
const appreciationRates: Record<string, number> = {
  'summit-living': 1.15,
  'dreamscape-villas': 1.12,
  'prime-abodes': 1.18,
  'harmony-homes': 1.10,
  'luxe-residences': 1.22,
  'serene-estates': 1.14,
};

export function useUserOwnership() {
  const { address, isConnected } = useAccount();

  return useQuery({
    queryKey: ['user-ownership', address],
    queryFn: async () => {
      if (!address) return [];

      // Fetch ownership records
      const { data: ownerships, error: ownershipError } = await supabase
        .from('fractional_ownership')
        .select('*')
        .eq('wallet_address', address.toLowerCase())
        .order('purchased_at', { ascending: false });

      if (ownershipError) throw ownershipError;
      if (!ownerships || ownerships.length === 0) return [];

      // Fetch property fractions to get actual prices
      const propertySlugs = [...new Set(ownerships.map(o => o.property_slug))];
      const { data: propertyFractions, error: fractionsError } = await supabase
        .from('property_fractions')
        .select('property_slug, price_per_fraction')
        .in('property_slug', propertySlugs);

      if (fractionsError) throw fractionsError;

      // Create a map for quick lookup
      const priceMap: Record<string, number> = {};
      propertyFractions?.forEach(pf => {
        priceMap[pf.property_slug] = Number(pf.price_per_fraction);
      });

      // Calculate investment values and profits
      return ownerships.map((ownership): OwnedProperty => {
        const pricePerFraction = priceMap[ownership.property_slug] || 200;
        const appreciation = appreciationRates[ownership.property_slug] || 1.10;
        const invested = ownership.fractions_owned * pricePerFraction;
        const currentValue = invested * appreciation;
        const profit = currentValue - invested;
        const profitPercentage = invested > 0 ? ((currentValue - invested) / invested) * 100 : 0;

        return {
          id: ownership.id,
          property_slug: ownership.property_slug,
          fractions_owned: ownership.fractions_owned,
          ownership_percentage: Number(ownership.ownership_percentage),
          purchased_at: ownership.purchased_at,
          wallet_address: ownership.wallet_address,
          invested_brx: invested,
          current_value_brx: currentValue,
          profit_brx: profit,
          profit_percentage: profitPercentage,
          price_per_fraction: pricePerFraction,
        };
      });
    },
    enabled: isConnected && !!address,
  });
}

export function useUserTotalStats() {
  const { data: ownedProperties, isLoading } = useUserOwnership();

  const stats = {
    totalInvested: 0,
    currentValue: 0,
    totalProfit: 0,
    profitPercentage: 0,
    totalProperties: 0,
    totalFractions: 0,
  };

  if (ownedProperties && ownedProperties.length > 0) {
    stats.totalInvested = ownedProperties.reduce((sum, p) => sum + p.invested_brx, 0);
    stats.currentValue = ownedProperties.reduce((sum, p) => sum + p.current_value_brx, 0);
    stats.totalProfit = stats.currentValue - stats.totalInvested;
    stats.profitPercentage = stats.totalInvested > 0 ? ((stats.currentValue - stats.totalInvested) / stats.totalInvested) * 100 : 0;
    stats.totalProperties = ownedProperties.length;
    stats.totalFractions = ownedProperties.reduce((sum, p) => sum + p.fractions_owned, 0);
  }

  return { stats, isLoading };
}
