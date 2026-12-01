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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      orders: {
        Row: {
          address: string
          customer_name: string
          customer_notes: string | null
          discount: number
          email: string | null
          id: string
          order_date: string
          order_status: string
          payment_method: string
          phone: string
          postal_code: string | null
          present_address: NonNullable<Json>
          product_list: NonNullable<Json>
          shipping_address: NonNullable<Json>
          shipping_fee: number
          total_price: number
          transaction_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          address: string
          customer_name: string
          customer_notes?: string | null
          discount?: number
          email?: string | null
          id?: string
          order_date?: string
          order_status?: string
          payment_method?: string
          phone: string
          postal_code?: string | null
          present_address?: NonNullable<Json>
          product_list?: NonNullable<Json>
          shipping_address?: NonNullable<Json>
          shipping_fee?: number
          total_price?: number
          transaction_id?: string | null
          user_id?: string | null
        }
        Update: {
          address?: string
          customer_name?: string
          customer_notes?: string | null
          discount?: number
          email?: string | null
          id?: string
          order_date?: string
          order_status?: string
          payment_method?: string
          phone?: string
          postal_code?: string | null
          present_address?: NonNullable<Json>
          product_list?: NonNullable<Json>
          shipping_address?: NonNullable<Json>
          shipping_fee?: number
          total_price?: number
          transaction_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      products: {
        Row: {
          bestseller: boolean
          category: string
          created_at: string
          description: string | null
          discount_percentage: number
          featured: boolean
          id: string
          image_url: string | null
          name: string
          original_price: number | null
          price: number
          sale_active: boolean
          sale_price: number | null
          stock: number
        }
        ComputedFields: never
        Insert: {
          bestseller?: boolean
          category?: string
          created_at?: string
          description?: string | null
          discount_percentage?: number
          featured?: boolean
          id?: string
          image_url?: string | null
          name: string
          original_price?: number | null
          price?: number
          sale_active?: boolean
          sale_price?: number | null
          stock?: number
        }
        Update: {
          bestseller?: boolean
          category?: string
          created_at?: string
          description?: string | null
          discount_percentage?: number
          featured?: boolean
          id?: string
          image_url?: string | null
          name?: string
          original_price?: number | null
          price?: number
          sale_active?: boolean
          sale_price?: number | null
          stock?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          phone: string | null
          present_address: NonNullable<Json>
          saved_shipping_addresses: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          phone?: string | null
          present_address?: NonNullable<Json>
          saved_shipping_addresses?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          present_address?: NonNullable<Json>
          saved_shipping_addresses?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          approved: boolean
          created_at: string
          customer_name: string
          featured: boolean
          id: string
          image_url: string | null
          product_id: string
          rating: number
          review_text: string | null
          user_id: string | null
          verified_purchase: boolean
        }
        ComputedFields: never
        Insert: {
          approved?: boolean
          created_at?: string
          customer_name: string
          featured?: boolean
          id?: string
          image_url?: string | null
          product_id: string
          rating: number
          review_text?: string | null
          user_id?: string | null
          verified_purchase?: boolean
        }
        Update: {
          approved?: boolean
          created_at?: string
          customer_name?: string
          featured?: boolean
          id?: string
          image_url?: string | null
          product_id?: string
          rating?: number
          review_text?: string | null
          user_id?: string | null
          verified_purchase?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_settings: {
        Row: {
          easypaisa_account_name: string
          easypaisa_account_number: string
          id: boolean
          jazzcash_account_name: string
          jazzcash_account_number: string
          max_discount: number
          retailer_email: string
          sale_enabled: boolean
          sale_end_date: string
          sale_start_date: string
          shipping_fee: number
          updated_at: string
          whatsapp_number: string
        }
        ComputedFields: never
        Insert: {
          easypaisa_account_name?: string
          easypaisa_account_number?: string
          id?: boolean
          jazzcash_account_name?: string
          jazzcash_account_number?: string
          max_discount?: number
          retailer_email?: string
          sale_enabled?: boolean
          sale_end_date?: string
          sale_start_date?: string
          shipping_fee?: number
          updated_at?: string
          whatsapp_number?: string
        }
        Update: {
          easypaisa_account_name?: string
          easypaisa_account_number?: string
          id?: boolean
          jazzcash_account_name?: string
          jazzcash_account_number?: string
          max_discount?: number
          retailer_email?: string
          sale_enabled?: boolean
          sale_end_date?: string
          sale_start_date?: string
          shipping_fee?: number
          updated_at?: string
          whatsapp_number?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      wishlist_items: {
        Row: {
          created_at: string
          id: string
          product_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wishlist_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      get_public_shop_settings: {
        Args: Record<PropertyKey, never>
        Returns: {
          easypaisa_account_name: string
          easypaisa_account_number: string
          jazzcash_account_name: string
          jazzcash_account_number: string
          max_discount: number
          sale_enabled: boolean
          sale_end_date: string
          sale_start_date: string
          shipping_fee: number
          whatsapp_number: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      track_order: {
        Args: { _order_id: string; _phone: string }
        Returns: {
          id: string
          order_date: string
          order_status: string
          product_list: Json
          total_price: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
