-- Remove the foreign key constraint on user_id since we're using wallet-based demo authentication
ALTER TABLE public.fractional_ownership 
DROP CONSTRAINT IF EXISTS fractional_ownership_user_id_fkey;