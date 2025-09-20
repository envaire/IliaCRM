/*
  # Remove last call date and improve call tracking

  1. Changes
    - Remove `last_call_date` column from leads table
    - Keep `next_call_date` for scheduling
    - System will track if leads progress after call dates
*/

-- Remove last_call_date column
ALTER TABLE leads DROP COLUMN IF EXISTS last_call_date;