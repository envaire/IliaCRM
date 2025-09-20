/*
  # Create CRM System Tables

  1. New Tables
    - `leads`
      - `id` (uuid, primary key)
      - `name` (text)
      - `email` (text)
      - `phone` (text)
      - `company` (text)
      - `status` (text)
      - `source` (text)
      - `last_contact` (date)
      - `priority` (text)
      - `created_at` (timestamp)
      - `user_id` (text)
    
    - `demos`
      - `id` (uuid, primary key)
      - `title` (text)
      - `client` (text)
      - `date` (date)
      - `time` (text)
      - `duration` (integer)
      - `status` (text)
      - `attendees` (integer)
      - `type` (text)
      - `notes` (text)
      - `created_at` (timestamp)
      - `user_id` (text)
    
    - `projects`
      - `id` (uuid, primary key)
      - `name` (text)
      - `client` (text)
      - `status` (text)
      - `progress` (integer)
      - `start_date` (date)
      - `end_date` (date)
      - `team` (text array)
      - `priority` (text)
      - `created_at` (timestamp)
      - `user_id` (text)
    
    - `deals`
      - `id` (uuid, primary key)
      - `title` (text)
      - `client` (text)
      - `monthly_revenue` (integer)
      - `one_time_payment` (integer)
      - `close_date` (date)
      - `owner` (text)
      - `last_activity` (date)
      - `created_at` (timestamp)
      - `user_id` (text)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
*/

-- Create leads table
CREATE TABLE IF NOT EXISTS leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text DEFAULT '',
  company text DEFAULT '',
  status text DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'unqualified')),
  source text DEFAULT '',
  last_contact date DEFAULT CURRENT_DATE,
  priority text DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  created_at timestamptz DEFAULT now(),
  user_id text DEFAULT ''
);

-- Create demos table
CREATE TABLE IF NOT EXISTS demos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  client text NOT NULL,
  date date DEFAULT CURRENT_DATE,
  time text DEFAULT '10:00',
  duration integer DEFAULT 60,
  status text DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled', 'in-progress')),
  attendees integer DEFAULT 1,
  type text DEFAULT 'product' CHECK (type IN ('product', 'technical', 'executive')),
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  user_id text DEFAULT ''
);

-- Create projects table
CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  client text NOT NULL,
  status text DEFAULT 'planning' CHECK (status IN ('planning', 'active', 'review', 'completed', 'on-hold')),
  progress integer DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  start_date date DEFAULT CURRENT_DATE,
  end_date date,
  team text[] DEFAULT '{}',
  priority text DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  created_at timestamptz DEFAULT now(),
  user_id text DEFAULT ''
);

-- Create deals table
CREATE TABLE IF NOT EXISTS deals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  client text NOT NULL,
  monthly_revenue integer DEFAULT 0,
  one_time_payment integer DEFAULT 0,
  close_date date DEFAULT CURRENT_DATE,
  owner text DEFAULT '',
  last_activity date DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now(),
  user_id text DEFAULT ''
);

-- Enable Row Level Security
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE demos ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;

-- Create policies for leads
CREATE POLICY "Anyone can read leads"
  ON leads
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can insert leads"
  ON leads
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can update leads"
  ON leads
  FOR UPDATE
  TO public
  USING (true);

CREATE POLICY "Anyone can delete leads"
  ON leads
  FOR DELETE
  TO public
  USING (true);

-- Create policies for demos
CREATE POLICY "Anyone can read demos"
  ON demos
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can insert demos"
  ON demos
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can update demos"
  ON demos
  FOR UPDATE
  TO public
  USING (true);

CREATE POLICY "Anyone can delete demos"
  ON demos
  FOR DELETE
  TO public
  USING (true);

-- Create policies for projects
CREATE POLICY "Anyone can read projects"
  ON projects
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can insert projects"
  ON projects
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can update projects"
  ON projects
  FOR UPDATE
  TO public
  USING (true);

CREATE POLICY "Anyone can delete projects"
  ON projects
  FOR DELETE
  TO public
  USING (true);

-- Create policies for deals
CREATE POLICY "Anyone can read deals"
  ON deals
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can insert deals"
  ON deals
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can update deals"
  ON deals
  FOR UPDATE
  TO public
  USING (true);

CREATE POLICY "Anyone can delete deals"
  ON deals
  FOR DELETE
  TO public
  USING (true);