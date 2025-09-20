/*
  # Add next call date to leads table

  1. New Columns
    - `next_call_date` (date) - When the salesman should call the lead next
    - `last_call_date` (date) - When the lead was last called

  2. Changes
    - Add next_call_date column with default as current date + 3 days
    - Add last_call_date column to track when lead was last contacted
    - Update existing leads to have reasonable default values

  3. Notes
    - This enables call scheduling and overdue call notifications
    - Salesmen can set when they need to follow up with leads
    - System can automatically detect overdue calls
*/

-- Add next call date column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'leads' AND column_name = 'next_call_date'
  ) THEN
    ALTER TABLE leads ADD COLUMN next_call_date date DEFAULT (CURRENT_DATE + INTERVAL '3 days');
  END IF;
END $$;

-- Add last call date column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'leads' AND column_name = 'last_call_date'
  ) THEN
    ALTER TABLE leads ADD COLUMN last_call_date date DEFAULT NULL;
  END IF;
END $$;