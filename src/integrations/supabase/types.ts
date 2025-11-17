export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      tree_species: {
        Row: {
          average_yield_per_year: number | null
          calories_per_100g: number | null
          category: string
          common_name: string
          cost_per_tree: number
          created_at: string | null
          fertilizer_needs: string | null
          hardiness_zone: string | null
          harvest_hours_per_year: number | null
          health_benefits: string | null
          id: string
          ideal_rainfall_max_mm: number | null
          ideal_rainfall_min_mm: number | null
          ideal_soil_ph_max: number | null
          ideal_soil_ph_min: number | null
          ideal_soil_type: string | null
          ideal_temperature_max: number | null
          ideal_temperature_min: number | null
          key_nutrients: string | null
          maintenance_hours_per_year: number | null
          pest_disease_notes: string | null
          planting_cost_per_tree: number
          pollination_notes: string | null
          price_per_kg_fruit: number | null
          scientific_name: string
          sunlight_requirement: string | null
          time_to_first_harvest_years: number | null
          updated_at: string | null
          water_consumption_liters_per_year: number | null
          yield_by_year: Json | null
        }
        Insert: {
          average_yield_per_year?: number | null
          calories_per_100g?: number | null
          category: string
          common_name: string
          cost_per_tree: number
          created_at?: string | null
          fertilizer_needs?: string | null
          hardiness_zone?: string | null
          harvest_hours_per_year?: number | null
          health_benefits?: string | null
          id?: string
          ideal_rainfall_max_mm?: number | null
          ideal_rainfall_min_mm?: number | null
          ideal_soil_ph_max?: number | null
          ideal_soil_ph_min?: number | null
          ideal_soil_type?: string | null
          ideal_temperature_max?: number | null
          ideal_temperature_min?: number | null
          key_nutrients?: string | null
          maintenance_hours_per_year?: number | null
          pest_disease_notes?: string | null
          planting_cost_per_tree: number
          pollination_notes?: string | null
          price_per_kg_fruit?: number | null
          scientific_name: string
          sunlight_requirement?: string | null
          time_to_first_harvest_years?: number | null
          updated_at?: string | null
          water_consumption_liters_per_year?: number | null
          yield_by_year?: Json | null
        }
        Update: {
          average_yield_per_year?: number | null
          calories_per_100g?: number | null
          category?: string
          common_name?: string
          cost_per_tree?: number
          created_at?: string | null
          fertilizer_needs?: string | null
          hardiness_zone?: string | null
          harvest_hours_per_year?: number | null
          health_benefits?: string | null
          id?: string
          ideal_rainfall_max_mm?: number | null
          ideal_rainfall_min_mm?: number | null
          ideal_soil_ph_max?: number | null
          ideal_soil_ph_min?: number | null
          ideal_soil_type?: string | null
          ideal_temperature_max?: number | null
          ideal_temperature_min?: number | null
          key_nutrients?: string | null
          maintenance_hours_per_year?: number | null
          pest_disease_notes?: string | null
          planting_cost_per_tree?: number
          pollination_notes?: string | null
          price_per_kg_fruit?: number | null
          scientific_name?: string
          sunlight_requirement?: string | null
          time_to_first_harvest_years?: number | null
          updated_at?: string | null
          water_consumption_liters_per_year?: number | null
          yield_by_year?: Json | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
