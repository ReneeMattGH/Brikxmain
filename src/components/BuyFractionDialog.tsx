import { useState } from 'react';
import { useAccount } from 'wagmi';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Wallet, Coins } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useBuyFractions, PropertyFraction } from '@/hooks/usePropertyFractions';
import { useBRXToken } from '@/hooks/useBRXToken';
import { supabase } from '@/integrations/supabase/client';

interface BuyFractionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  propertyFraction: PropertyFraction;
  propertySlug: string;
  onSuccess?: () => void;
}

export function BuyFractionDialog({ open, onOpenChange, propertyFraction, propertySlug, onSuccess }: BuyFractionDialogProps) {
  const [fractionsCount, setFractionsCount] = useState(1);
  const { address, isConnected } = useAccount();
  const { toast } = useToast();
  const buyFractions = useBuyFractions();
  const { balance: brxBalance, spendBRX, addBRX } = useBRXToken();

  const totalCostBRX = propertyFraction.price_per_fraction * fractionsCount;
  const maxFractions = Math.min(propertyFraction.available_fractions, 100);
  const canAfford = brxBalance >= totalCostBRX;

  const handleBuy = async () => {
    if (!isConnected || !address) {
      toast({
        title: 'Wallet Not Connected',
        description: 'Please connect your wallet first.',
        variant: 'destructive',
      });
      return;
    }

    if (fractionsCount < 1 || fractionsCount > maxFractions) {
      toast({
        title: 'Invalid Amount',
        description: `Please enter a value between 1 and ${maxFractions}`,
        variant: 'destructive',
      });
      return;
    }

    if (!canAfford) {
      toast({
        title: 'Insufficient BRX Balance',
        description: `You need ${totalCostBRX.toLocaleString()} BRX but only have ${brxBalance.toLocaleString()} BRX`,
        variant: 'destructive',
      });
      return;
    }

    // Spend BRX tokens
    const spent = spendBRX(
      totalCostBRX,
      `Purchased ${fractionsCount} fraction(s) of ${propertySlug}`,
      propertySlug
    );

    if (!spent) {
      toast({
        title: 'Transaction Failed',
        description: 'Failed to process BRX payment',
        variant: 'destructive',
      });
      return;
    }

    // Generate mock NFT token IDs
    const mockTokenIds = Array.from({ length: fractionsCount }, (_, i) => 
      Math.floor(Math.random() * 10000) + 1
    );

    // Get or create a persistent UUID for this wallet
    const walletLower = address.toLowerCase();
    const storageKey = `user_uuid_${walletLower}`;
    let finalUserId = localStorage.getItem(storageKey);
    
    if (!finalUserId) {
      // Generate a new UUID for this wallet
      finalUserId = crypto.randomUUID();
      localStorage.setItem(storageKey, finalUserId);
    }

    try {
      // Save to database
      await buyFractions.mutateAsync({
        propertySlug,
        userId: finalUserId,
        walletAddress: address.toLowerCase(),
        fractionsCount,
        transactionHash: `0x${Math.random().toString(16).substring(2)}`,
        nftTokenIds: mockTokenIds,
      });

      toast({
        title: '🎉 Purchase Successful!',
        description: `You spent ${totalCostBRX.toLocaleString()} BRX for ${fractionsCount} fraction(s)`,
      });

      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      // Refund BRX if database save fails
      addBRX(totalCostBRX, `Refund: Failed purchase of ${propertySlug}`);
      toast({
        title: 'Transaction Failed',
        description: 'Failed to record purchase. Your BRX has been refunded.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md glass-card border-0">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            <span className="gradient-text">Buy Property Fractions</span>
          </DialogTitle>
          <DialogDescription>
            Purchase fractional ownership using BRX tokens
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {!isConnected ? (
            <div className="text-center space-y-4">
              <Wallet className="w-12 h-12 mx-auto text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Please connect your wallet to purchase fractions
              </p>
            </div>
          ) : (
            <>
              {/* BRX Balance */}
              <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Coins className="w-5 h-5 text-primary" />
                    <span className="text-sm text-muted-foreground">Your BRX Balance</span>
                  </div>
                  <span className="text-xl font-bold text-primary">
                    {brxBalance.toLocaleString()} BRX
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fractions">Number of Fractions</Label>
                <Input
                  id="fractions"
                  type="number"
                  min="1"
                  max={maxFractions}
                  value={fractionsCount}
                  onChange={(e) => setFractionsCount(parseInt(e.target.value) || 1)}
                />
                <p className="text-xs text-muted-foreground">
                  Available: {propertyFraction.available_fractions} / {propertyFraction.total_fractions}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Price per fraction:</span>
                  <span className="font-medium">{propertyFraction.price_per_fraction} BRX</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Ownership:</span>
                  <span className="font-medium">
                    {((fractionsCount / propertyFraction.total_fractions) * 100).toFixed(2)}%
                  </span>
                </div>
                <div className="flex justify-between text-lg font-bold pt-2 border-t">
                  <span>Total Cost:</span>
                  <span className={canAfford ? 'text-primary' : 'text-destructive'}>
                    {totalCostBRX.toLocaleString()} BRX
                  </span>
                </div>
                {!canAfford && (
                  <p className="text-xs text-destructive">
                    Insufficient balance. You need {(totalCostBRX - brxBalance).toLocaleString()} more BRX.
                  </p>
                )}
              </div>

              <Button
                onClick={handleBuy}
                disabled={!canAfford || buyFractions.isPending}
                className="w-full glow-effect"
                size="lg"
              >
                {buyFractions.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {buyFractions.isPending ? 'Processing...' : `Pay ${totalCostBRX.toLocaleString()} BRX`}
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
