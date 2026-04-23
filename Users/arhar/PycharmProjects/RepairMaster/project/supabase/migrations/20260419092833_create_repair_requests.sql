/*
  # Create Repair Requests Management System

  ## Summary
  This migration creates the core table for managing equipment repair requests.

  ## New Tables

  ### repair_requests
  Stores all repair request records with full lifecycle tracking.
  - `id` - UUID primary key
  - `title` - Short description of the issue
  - `description` - Detailed problem description
  - `equipment_name` - Name of the equipment needing repair
  - `equipment_serial` - Serial number or asset tag
  - `status` - Current lifecycle status (new, in_progress, waiting_parts, done, canceled)
  - `priority` - Urgency level (low, medium, high, critical)
  - `assigned_to` - Name of technician assigned
  - `requester_name` - Name of person who submitted the request
  - `requester_contact` - Contact info of requester
  - `notes` - Additional notes or comments
  - `created_at` - Timestamp of creation
  - `updated_at` - Timestamp of last update
  - `completed_at` - Timestamp when repair was completed

  ## Security
  - RLS enabled on repair_requests table
  - Public read/write access for demo purposes (no auth required for course project)
*/

CREATE TABLE IF NOT EXISTS repair_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT '',
  description text DEFAULT '',
  equipment_name text NOT NULL DEFAULT '',
  equipment_serial text DEFAULT '',
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'waiting_parts', 'done', 'canceled')),
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  assigned_to text DEFAULT '',
  requester_name text NOT NULL DEFAULT '',
  requester_contact text DEFAULT '',
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

ALTER TABLE repair_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access"
  ON repair_requests FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public insert"
  ON repair_requests FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow public update"
  ON repair_requests FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete"
  ON repair_requests FOR DELETE
  TO anon, authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_repair_requests_status ON repair_requests(status);
CREATE INDEX IF NOT EXISTS idx_repair_requests_priority ON repair_requests(priority);
CREATE INDEX IF NOT EXISTS idx_repair_requests_created_at ON repair_requests(created_at DESC);

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER repair_requests_updated_at
  BEFORE UPDATE ON repair_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
