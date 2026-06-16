export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type UserRole = 'supplier' | 'manufacturer' | 'distributor' | 'auditor' | 'admin';
export type StageType = 'raw_material' | 'manufacturing' | 'transport' | 'distribution' | 'retail' | 'end_of_life';
export type TransactionStatus = 'pending' | 'verified' | 'rejected';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          role: UserRole;
          organization_id: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name: string;
          role?: UserRole;
          organization_id?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          role?: UserRole;
          organization_id?: string | null;
          avatar_url?: string | null;
          updated_at?: string;
        };
      };
      organizations: {
        Row: {
          id: string;
          name: string;
          type: string;
          address: string | null;
          contact_email: string | null;
          contact_phone: string | null;
          sustainability_score: number;
          total_carbon_offset: number;
          certification_level: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          type: string;
          address?: string | null;
          contact_email?: string | null;
          contact_phone?: string | null;
          sustainability_score?: number;
          total_carbon_offset?: number;
          certification_level?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          type?: string;
          address?: string | null;
          contact_email?: string | null;
          contact_phone?: string | null;
          sustainability_score?: number;
          total_carbon_offset?: number;
          certification_level?: string | null;
          updated_at?: string;
        };
      };
      products: {
        Row: {
          id: string;
          name: string;
          sku: string;
          description: string | null;
          category: string;
          origin_organization_id: string | null;
          total_carbon_footprint: number;
          unit_of_measure: string;
          current_stage: StageType;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          sku: string;
          description?: string | null;
          category: string;
          origin_organization_id?: string | null;
          total_carbon_footprint?: number;
          unit_of_measure?: string;
          current_stage?: StageType;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          sku?: string;
          description?: string | null;
          category?: string;
          origin_organization_id?: string | null;
          total_carbon_footprint?: number;
          unit_of_measure?: string;
          current_stage?: StageType;
          is_active?: boolean;
          updated_at?: string;
        };
      };
      supply_chain_stages: {
        Row: {
          id: string;
          name: string;
          stage_type: StageType;
          description: string | null;
          typical_duration_days: number | null;
          order_sequence: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          stage_type: StageType;
          description?: string | null;
          typical_duration_days?: number | null;
          order_sequence: number;
          created_at?: string;
        };
        Update: {
          name?: string;
          stage_type?: StageType;
          description?: string | null;
          typical_duration_days?: number | null;
          order_sequence?: number;
        };
      };
      product_journey: {
        Row: {
          id: string;
          product_id: string;
          stage_id: string;
          organization_id: string;
          stage_type: StageType;
          carbon_emissions: number;
          location: string | null;
          distance_traveled: number | null;
          transport_mode: string | null;
          energy_source: string | null;
          blockchain_tx_id: string | null;
          verified_by: string | null;
          verification_date: string | null;
          notes: string | null;
          started_at: string;
          completed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          stage_id: string;
          organization_id: string;
          stage_type: StageType;
          carbon_emissions?: number;
          location?: string | null;
          distance_traveled?: number | null;
          transport_mode?: string | null;
          energy_source?: string | null;
          blockchain_tx_id?: string | null;
          verified_by?: string | null;
          verification_date?: string | null;
          notes?: string | null;
          started_at?: string;
          completed_at?: string | null;
          created_at?: string;
        };
        Update: {
          carbon_emissions?: number;
          location?: string | null;
          distance_traveled?: number | null;
          transport_mode?: string | null;
          energy_source?: string | null;
          blockchain_tx_id?: string | null;
          verified_by?: string | null;
          verification_date?: string | null;
          notes?: string | null;
          completed_at?: string | null;
        };
      };
      blockchain_transactions: {
        Row: {
          id: string;
          transaction_hash: string;
          block_number: number;
          product_id: string;
          journey_id: string | null;
          organization_id: string;
          carbon_amount: number;
          transaction_type: string;
          status: TransactionStatus;
          metadata: Json | null;
          previous_hash: string | null;
          timestamp: string;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          transaction_hash: string;
          block_number: number;
          product_id: string;
          journey_id?: string | null;
          organization_id: string;
          carbon_amount: number;
          transaction_type: string;
          status?: TransactionStatus;
          metadata?: Json | null;
          previous_hash?: string | null;
          timestamp?: string;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          status?: TransactionStatus;
          metadata?: Json | null;
        };
      };
      carbon_emissions: {
        Row: {
          id: string;
          journey_id: string;
          emission_category: string;
          amount: number;
          unit: string;
          calculation_method: string | null;
          emission_factor: number | null;
          source_data: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          journey_id: string;
          emission_category: string;
          amount: number;
          unit?: string;
          calculation_method?: string | null;
          emission_factor?: number | null;
          source_data?: Json | null;
          created_at?: string;
        };
        Update: {
          amount?: number;
          calculation_method?: string | null;
          emission_factor?: number | null;
          source_data?: Json | null;
        };
      };
      audit_logs: {
        Row: {
          id: string;
          user_id: string | null;
          action: string;
          table_name: string;
          record_id: string | null;
          old_values: Json | null;
          new_values: Json | null;
          ip_address: string | null;
          user_agent: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          action: string;
          table_name: string;
          record_id?: string | null;
          old_values?: Json | null;
          new_values?: Json | null;
          ip_address?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
        Update: {};
      };
    };
  };
}
