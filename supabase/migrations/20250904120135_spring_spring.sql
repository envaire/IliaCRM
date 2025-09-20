/*
  # Update leads status enum for sales pipeline

  1. Changes
    - Update the status check constraint to include new sales pipeline stages
    - Ensure all new status values are properly supported

  2. New Status Values
    - reserve: Initial leads to call
    - qualified: Verified prospects  
    - discovery-call: Discovery call scheduled
    - negotiation: In negotiation phase
    - proposal: Proposal sent
    - won: Deal won
    - lost: Deal lost
*/

-- Drop the existing constraint
ALTER TABLE leads DROP CONSTRAINT IF EXISTS leads_status_check;

-- Add the new constraint with all sales pipeline stages
ALTER TABLE leads ADD CONSTRAINT leads_status_check 
  CHECK (status = ANY (ARRAY['reserve'::text, 'qualified'::text, 'discovery-call'::text, 'negotiation'::text, 'proposal'::text, 'won'::text, 'lost'::text]));

-- Update any existing records that might have old status values
UPDATE leads SET status = 'reserve' WHERE status NOT IN ('reserve', 'qualified', 'discovery-call', 'negotiation', 'proposal', 'won', 'lost');