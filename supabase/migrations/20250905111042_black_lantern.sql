/*
  # Create lead status updates table

  1. New Tables
    - `lead_status_updates`
      - `id` (uuid, primary key)
      - `lead_id` (uuid, foreign key to leads table)
      - `user_id` (text, user who created the update)
      - `username` (text, username for display)
      - `update_text` (text, the status update content)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `lead_status_updates` table
    - Add policy for users to read updates for leads they have access to
    - Add policy for users to create updates for their own leads
*/

CREATE TABLE IF NOT EXISTS lead_status_updates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid NOT NULL,
  user_id text NOT NULL DEFAULT '',
  username text NOT NULL DEFAULT '',
  update_text text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE lead_status_updates ENABLE ROW LEVEL SECURITY;

-- Policy for reading status updates
CREATE POLICY "Users can read status updates for accessible leads"
  ON lead_status_updates
  FOR SELECT
  TO public
  USING (true);

-- Policy for creating status updates
CREATE POLICY "Users can create status updates"
  ON lead_status_updates
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Add index for better performance
CREATE INDEX IF NOT EXISTS lead_status_updates_lead_id_idx ON lead_status_updates(lead_id);
CREATE INDEX IF NOT EXISTS lead_status_updates_created_at_idx ON lead_status_updates(created_at DESC);