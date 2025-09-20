/*
  # Add lead ownership and availability columns

  1. New Columns
    - `assigned_to` (text) - Username of the salesman who owns the lead
    - `assigned_at` (timestamptz) - When the lead was assigned to current owner
    - `last_activity` (timestamptz) - Last time the lead was updated or accessed
    - `is_available` (boolean) - Whether the lead is available for taking by other salesmen

  2. Updates
    - Set default values for existing leads
    - Make assigned_at nullable for available leads
    - Set last_activity to current timestamp for existing records

  3. Security
    - No RLS changes needed as existing policies cover new columns
*/

-- Add the missing columns to leads table
ALTER TABLE leads ADD COLUMN IF NOT EXISTS assigned_to TEXT DEFAULT '';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS assigned_at TIMESTAMPTZ NULL;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS last_activity TIMESTAMPTZ DEFAULT now();
ALTER TABLE leads ADD COLUMN IF NOT EXISTS is_available BOOLEAN DEFAULT true;

-- Update existing leads to have proper default values
UPDATE leads 
SET 
  last_activity = COALESCE(last_activity, now()),
  is_available = COALESCE(is_available, true)
WHERE last_activity IS NULL OR is_available IS NULL;