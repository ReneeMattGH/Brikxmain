-- Create function to update updated_at column
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create enum for transaction types
CREATE TYPE public.transaction_type AS ENUM ('purchase', 'resale');

-- Create table for property fractions
CREATE TABLE public.property_fractions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  property_slug TEXT NOT NULL UNIQUE,
  total_value DECIMAL(15, 2) NOT NULL,
  total_fractions INTEGER NOT NULL,
  price_per_fraction DECIMAL(15, 2) NOT NULL,
  available_fractions INTEGER NOT NULL,
  contract_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for fractional ownership records
CREATE TABLE public.fractional_ownership (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  property_slug TEXT NOT NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  wallet_address TEXT NOT NULL,
  fractions_owned INTEGER NOT NULL,
  ownership_percentage DECIMAL(5, 2) NOT NULL,
  nft_token_ids INTEGER[],
  transaction_hash TEXT,
  transaction_type transaction_type NOT NULL DEFAULT 'purchase',
  purchased_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(property_slug, user_id)
);

-- Enable Row Level Security
ALTER TABLE public.property_fractions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fractional_ownership ENABLE ROW LEVEL SECURITY;

-- RLS Policies for property_fractions (everyone can view)
CREATE POLICY "Anyone can view property fractions"
ON public.property_fractions
FOR SELECT
USING (true);

-- RLS Policies for fractional_ownership (everyone can view, authenticated can insert their own)
CREATE POLICY "Anyone can view fractional ownership"
ON public.fractional_ownership
FOR SELECT
USING (true);

CREATE POLICY "Authenticated users can insert their own ownership"
ON public.fractional_ownership
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own ownership"
ON public.fractional_ownership
FOR UPDATE
USING (auth.uid() = user_id);

-- Create trigger to update timestamps
CREATE TRIGGER update_property_fractions_updated_at
BEFORE UPDATE ON public.property_fractions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample data for existing properties
INSERT INTO public.property_fractions (property_slug, total_value, total_fractions, price_per_fraction, available_fractions, contract_address) VALUES
('summit-living', 225000, 1000, 225, 1000, NULL),
('dreamscape-villas', 185000, 1000, 185, 1000, NULL),
('prime-abodes', 350000, 1000, 350, 1000, NULL),
('harmony-homes', 195000, 1000, 195, 1000, NULL),
('luxe-residences', 425000, 1000, 425, 1000, NULL),
('serene-estates', 295000, 1000, 295, 1000, NULL);