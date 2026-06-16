/*
  # Carbon Footprint Tracking System - Initial Schema

  1. New Tables
    - `profiles`
      - User profiles with role-based access (supplier, manufacturer, distributor, auditor, admin)
      - Links to auth.users

    - `organizations`
      - Companies/entities in the supply chain
      - Contains organization details and sustainability metrics

    - `products`
      - Products being tracked through supply chain
      - Contains product metadata and total carbon footprint

    - `supply_chain_stages`
      - Defines stages in supply chain (raw material, manufacturing, transport, distribution, retail)
      - Configurable stage definitions

    - `product_journey`
      - Tracks product movement through supply chain stages
      - Records carbon emissions at each stage
      - Links to organizations and blockchain transactions

    - `blockchain_transactions`
      - Immutable record of all carbon footprint entries
      - Contains transaction hash, timestamp, and verification data
      - Simulates blockchain ledger

    - `carbon_emissions`
      - Detailed breakdown of emissions by category
      - Links to product journey entries

    - `audit_logs`
      - Tracks all system activities for compliance
      - Immutable audit trail

  2. Security
    - Enable RLS on all tables
    - Policies for role-based access control
    - Auditors get read-only access
    - Organizations can only update their own data
    - Blockchain transactions are append-only
*/

-- Create enum types for better data integrity
CREATE TYPE user_role AS ENUM ('supplier', 'manufacturer', 'distributor', 'auditor', 'admin');
CREATE TYPE stage_type AS ENUM ('raw_material', 'manufacturing', 'transport', 'distribution', 'retail', 'end_of_life');
CREATE TYPE transaction_status AS ENUM ('pending', 'verified', 'rejected');

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  role user_role NOT NULL DEFAULT 'supplier',
  organization_id uuid,
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Organizations table
CREATE TABLE IF NOT EXISTS organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL,
  address text,
  contact_email text,
  contact_phone text,
  sustainability_score numeric(3,2) DEFAULT 0.00,
  total_carbon_offset numeric(12,2) DEFAULT 0.00,
  certification_level text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  sku text UNIQUE NOT NULL,
  description text,
  category text NOT NULL,
  origin_organization_id uuid REFERENCES organizations(id),
  total_carbon_footprint numeric(12,2) DEFAULT 0.00,
  unit_of_measure text DEFAULT 'kg',
  current_stage stage_type DEFAULT 'raw_material',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Supply chain stages definition
CREATE TABLE IF NOT EXISTS supply_chain_stages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  stage_type stage_type NOT NULL,
  description text,
  typical_duration_days integer,
  order_sequence integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Product journey tracking
CREATE TABLE IF NOT EXISTS product_journey (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE NOT NULL,
  stage_id uuid REFERENCES supply_chain_stages(id) NOT NULL,
  organization_id uuid REFERENCES organizations(id) NOT NULL,
  stage_type stage_type NOT NULL,
  carbon_emissions numeric(12,2) NOT NULL DEFAULT 0.00,
  location text,
  distance_traveled numeric(10,2),
  transport_mode text,
  energy_source text,
  blockchain_tx_id uuid,
  verified_by uuid REFERENCES profiles(id),
  verification_date timestamptz,
  notes text,
  started_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Blockchain transactions (immutable ledger)
CREATE TABLE IF NOT EXISTS blockchain_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_hash text UNIQUE NOT NULL,
  block_number bigint NOT NULL,
  product_id uuid REFERENCES products(id) NOT NULL,
  journey_id uuid REFERENCES product_journey(id),
  organization_id uuid REFERENCES organizations(id) NOT NULL,
  carbon_amount numeric(12,2) NOT NULL,
  transaction_type text NOT NULL,
  status transaction_status DEFAULT 'pending',
  metadata jsonb,
  previous_hash text,
  timestamp timestamptz DEFAULT now(),
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now()
);

-- Carbon emissions breakdown
CREATE TABLE IF NOT EXISTS carbon_emissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  journey_id uuid REFERENCES product_journey(id) ON DELETE CASCADE NOT NULL,
  emission_category text NOT NULL,
  amount numeric(12,2) NOT NULL,
  unit text DEFAULT 'kg CO2e',
  calculation_method text,
  emission_factor numeric(10,6),
  source_data jsonb,
  created_at timestamptz DEFAULT now()
);

-- Audit logs (immutable)
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id),
  action text NOT NULL,
  table_name text NOT NULL,
  record_id uuid,
  old_values jsonb,
  new_values jsonb,
  ip_address text,
  user_agent text,
  created_at timestamptz DEFAULT now()
);

-- Add foreign key for profiles -> organizations
ALTER TABLE profiles
ADD CONSTRAINT fk_profiles_organization
FOREIGN KEY (organization_id) REFERENCES organizations(id);

-- Add foreign key for blockchain_transactions -> product_journey
ALTER TABLE product_journey
ADD CONSTRAINT fk_journey_blockchain
FOREIGN KEY (blockchain_tx_id) REFERENCES blockchain_transactions(id);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_profiles_organization ON profiles(organization_id);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_products_organization ON products(origin_organization_id);
CREATE INDEX IF NOT EXISTS idx_products_stage ON products(current_stage);
CREATE INDEX IF NOT EXISTS idx_journey_product ON product_journey(product_id);
CREATE INDEX IF NOT EXISTS idx_journey_organization ON product_journey(organization_id);
CREATE INDEX IF NOT EXISTS idx_journey_stage ON product_journey(stage_type);
CREATE INDEX IF NOT EXISTS idx_blockchain_product ON blockchain_transactions(product_id);
CREATE INDEX IF NOT EXISTS idx_blockchain_status ON blockchain_transactions(status);
CREATE INDEX IF NOT EXISTS idx_emissions_journey ON carbon_emissions(journey_id);
CREATE INDEX IF NOT EXISTS idx_audit_user ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_table ON audit_logs(table_name);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE supply_chain_stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_journey ENABLE ROW LEVEL SECURITY;
ALTER TABLE blockchain_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE carbon_emissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for organizations
CREATE POLICY "Authenticated users can view organizations"
  ON organizations FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Organization members can update their organization"
  ON organizations FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.organization_id = organizations.id
      AND profiles.role IN ('admin', 'manufacturer', 'supplier')
    )
  );

CREATE POLICY "Admins can insert organizations"
  ON organizations FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for products
CREATE POLICY "Authenticated users can view products"
  ON products FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Organization members can manage their products"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.organization_id = products.origin_organization_id
    )
  );

CREATE POLICY "Organization members can update their products"
  ON products FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.organization_id = products.origin_organization_id
    )
  );

-- RLS Policies for supply_chain_stages
CREATE POLICY "Anyone can view supply chain stages"
  ON supply_chain_stages FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage stages"
  ON supply_chain_stages FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for product_journey
CREATE POLICY "Authenticated users can view product journey"
  ON product_journey FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Organization members can add journey entries"
  ON product_journey FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.organization_id = product_journey.organization_id
    )
  );

CREATE POLICY "Organization members can update their journey entries"
  ON product_journey FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.organization_id = product_journey.organization_id
    )
  );

-- RLS Policies for blockchain_transactions (append-only)
CREATE POLICY "Authenticated users can view blockchain transactions"
  ON blockchain_transactions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Organization members can create blockchain transactions"
  ON blockchain_transactions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.organization_id = blockchain_transactions.organization_id
    )
  );

-- RLS Policies for carbon_emissions
CREATE POLICY "Authenticated users can view carbon emissions"
  ON carbon_emissions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Organization members can add emissions data"
  ON carbon_emissions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM product_journey pj
      JOIN profiles p ON p.organization_id = pj.organization_id
      WHERE pj.id = carbon_emissions.journey_id
      AND p.id = auth.uid()
    )
  );

-- RLS Policies for audit_logs (read-only for auditors)
CREATE POLICY "Auditors and admins can view audit logs"
  ON audit_logs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role IN ('auditor', 'admin')
    )
  );

-- Insert default supply chain stages
INSERT INTO supply_chain_stages (name, stage_type, description, typical_duration_days, order_sequence) VALUES
  ('Raw Material Extraction', 'raw_material', 'Initial extraction and processing of raw materials', 30, 1),
  ('Manufacturing', 'manufacturing', 'Product manufacturing and assembly', 45, 2),
  ('Transportation', 'transport', 'Transport between facilities', 7, 3),
  ('Distribution Center', 'distribution', 'Warehousing and distribution', 14, 4),
  ('Retail', 'retail', 'Final retail stage before consumer', 30, 5),
  ('End of Life', 'end_of_life', 'Product disposal or recycling', 0, 6);
