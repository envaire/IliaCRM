import { createClient } from '@supabase/supabase-js'

// paste from Supabase settings
const supabaseUrl = "https://bdwwxvhkjikbihzhazxu.supabase.co"
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJkd3d4dmhramlrYmloemhhenh1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY5MjMyMjMsImV4cCI6MjA3MjQ5OTIyM30.1CqxrnpD4Yo8nkp2dDWGXKBz9N4F2AwRgzUwXrFdGjo"

export const supabase = createClient(supabaseUrl, supabaseKey)

// Contact management function
async function addContact(name, email, phone) {
  const { data, error } = await supabase
    .from("contacts")
    .insert([{ name, email, phone }])

  if (error) console.error(error)
  else console.log("Added:", data)
}

// Database types
export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  website: string;
  status: 'reserve' | 'qualified' | 'discovery-call' | 'negotiation' | 'proposal' | 'won' | 'lost';
  source: string;
  last_contact: string;
  priority: 'low' | 'medium' | 'high';
  created_at: string;
  user_id: string;
  assigned_to: string;
  assigned_at: string | null;
  last_activity: string;
  is_available: boolean;
  next_call_date: string;
}

export interface LeadStatusUpdate {
  id: string;
  lead_id: string;
  user_id: string;
  username: string;
  update_text: string;
  created_at: string;
}

export interface Demo {
  id: string;
  title: string;
  client: string;
  date: string;
  time: string;
  duration: number;
  status: 'scheduled' | 'completed' | 'cancelled' | 'in-progress';
  attendees: number;
  deadline: string;
  notes: string;
  created_at: string;
  user_id: string;
}

export interface Project {
  id: string;
  name: string;
  client: string;
  status: 'planning' | 'active' | 'review' | 'completed' | 'on-hold';
  progress: number;
  team: string[];
  priority: 'low' | 'medium' | 'high' | 'critical';
  deadline: string;
  created_at: string;
  user_id: string;
}

export interface Deal {
  id: string;
  title: string;
  client: string;
  monthly_revenue: number;
  one_time_payment: number;
  close_date: string;
  owner: string;
  last_activity: string;
  created_at: string;
  user_id: string;
}

// Helper function to get current user ID
export const getCurrentUserId = () => {
  // This will be replaced with actual Supabase auth user ID
  return 'temp-user-id';
};