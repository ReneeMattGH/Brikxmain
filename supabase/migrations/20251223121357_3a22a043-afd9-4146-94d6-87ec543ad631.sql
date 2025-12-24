-- Drop existing restrictive RLS policies
DROP POLICY IF EXISTS "Authenticated users can insert their own ownership" ON public.fractional_ownership;
DROP POLICY IF EXISTS "Users can update their own ownership" ON public.fractional_ownership;

-- Create permissive policies for demo functionality (wallet-based ownership)
CREATE POLICY "Anyone can insert ownership records"
ON public.fractional_ownership
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Anyone can update ownership records"
ON public.fractional_ownership
FOR UPDATE
USING (true);

-- Also allow updates on property_fractions for demo
CREATE POLICY "Anyone can update property fractions"
ON public.property_fractions
FOR UPDATE
USING (true);