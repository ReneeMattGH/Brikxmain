import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface PropertyFraction {
  id: string;
  property_slug: string;
  total_value: number;
  total_fractions: number;
  price_per_fraction: number;
  available_fractions: number;
  contract_address: string | null;
}

export interface FractionalOwnership {
  id: string;
  property_slug: string;
  user_id: string;
  wallet_address: string;
  fractions_owned: number;
  ownership_percentage: number;
  nft_token_ids: number[];
  transaction_hash: string | null;
  purchased_at: string;
}

export function usePropertyFractions(propertySlug: string) {
  return useQuery({
    queryKey: ['property-fractions', propertySlug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('property_fractions')
        .select('*')
        .eq('property_slug', propertySlug)
        .maybeSingle();

      if (error) throw error;
      return data as PropertyFraction | null;
    },
    enabled: !!propertySlug,
  });
}

export function usePropertyOwners(propertySlug: string) {
  return useQuery({
    queryKey: ['property-owners', propertySlug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('fractional_ownership')
        .select('*')
        .eq('property_slug', propertySlug)
        .order('fractions_owned', { ascending: false });

      if (error) throw error;
      return data as FractionalOwnership[];
    },
  });
}

export function useBuyFractions() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({
      propertySlug,
      userId,
      walletAddress,
      fractionsCount,
      transactionHash,
      nftTokenIds,
    }: {
      propertySlug: string;
      userId: string;
      walletAddress: string;
      fractionsCount: number;
      transactionHash: string;
      nftTokenIds: number[];
    }) => {
      // Check if user already owns fractions (by wallet address for demo)
      const { data: existing } = await supabase
        .from('fractional_ownership')
        .select('*')
        .eq('property_slug', propertySlug)
        .eq('wallet_address', walletAddress)
        .maybeSingle();

      // Get property fractions info
      const { data: propertyFractions } = await supabase
        .from('property_fractions')
        .select('*')
        .eq('property_slug', propertySlug)
        .maybeSingle();

      if (!propertyFractions) throw new Error('Property not found');

      const ownershipPercentage = (fractionsCount / propertyFractions.total_fractions) * 100;

      if (existing) {
        // Update existing ownership
        const newFractionsOwned = existing.fractions_owned + fractionsCount;
        const newOwnershipPercentage = (newFractionsOwned / propertyFractions.total_fractions) * 100;
        const existingTokenIds = existing.nft_token_ids || [];
        const newTokenIds = [...existingTokenIds, ...nftTokenIds];

        const { error } = await supabase
          .from('fractional_ownership')
          .update({
            fractions_owned: newFractionsOwned,
            ownership_percentage: newOwnershipPercentage,
            nft_token_ids: newTokenIds,
          })
          .eq('id', existing.id);

        if (error) throw error;
      } else {
        // Insert new ownership record
        const { error } = await supabase
          .from('fractional_ownership')
          .insert({
            property_slug: propertySlug,
            user_id: userId,
            wallet_address: walletAddress,
            fractions_owned: fractionsCount,
            ownership_percentage: ownershipPercentage,
            nft_token_ids: nftTokenIds,
            transaction_hash: transactionHash,
          });

        if (error) throw error;
      }

      // Update available fractions
      const { error: updateError } = await supabase
        .from('property_fractions')
        .update({
          available_fractions: propertyFractions.available_fractions - fractionsCount,
        })
        .eq('property_slug', propertySlug);

      if (updateError) throw updateError;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['property-fractions', variables.propertySlug] });
      queryClient.invalidateQueries({ queryKey: ['property-owners', variables.propertySlug] });
      queryClient.invalidateQueries({ queryKey: ['user-ownership'] });
    },
    onError: (error) => {
      toast({
        title: 'Purchase Failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}
