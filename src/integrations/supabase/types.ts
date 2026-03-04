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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      brand_profiles: {
        Row: {
          company_name: string | null
          created_at: string
          id: string
          industry: string | null
          logo_url: string | null
          monthly_budget_range: string | null
          updated_at: string
          user_id: string
          website: string | null
        }
        Insert: {
          company_name?: string | null
          created_at?: string
          id?: string
          industry?: string | null
          logo_url?: string | null
          monthly_budget_range?: string | null
          updated_at?: string
          user_id: string
          website?: string | null
        }
        Update: {
          company_name?: string | null
          created_at?: string
          id?: string
          industry?: string | null
          logo_url?: string | null
          monthly_budget_range?: string | null
          updated_at?: string
          user_id?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "brand_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_applications: {
        Row: {
          brand_notes: string | null
          campaign_id: string
          cover_note: string | null
          created_at: string
          creator_id: string
          id: string
          proposed_rate: number | null
          status: Database["public"]["Enums"]["application_status"]
          updated_at: string
        }
        Insert: {
          brand_notes?: string | null
          campaign_id: string
          cover_note?: string | null
          created_at?: string
          creator_id: string
          id?: string
          proposed_rate?: number | null
          status?: Database["public"]["Enums"]["application_status"]
          updated_at?: string
        }
        Update: {
          brand_notes?: string | null
          campaign_id?: string
          cover_note?: string | null
          created_at?: string
          creator_id?: string
          id?: string
          proposed_rate?: number | null
          status?: Database["public"]["Enums"]["application_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_applications_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_applications_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creator_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          brand_id: string
          brief: string | null
          budget_per_creator: number | null
          budget_total: number | null
          campaign_type:
            | Database["public"]["Enums"]["campaign_type_enum"]
            | null
          created_at: string
          currency: string
          deadline: string | null
          description: string | null
          id: string
          is_public: boolean
          max_creators: number | null
          min_followers: number | null
          min_trust_tier: Database["public"]["Enums"]["trust_tier"] | null
          required_deliverables: Json | null
          required_niche: string[] | null
          status: Database["public"]["Enums"]["campaign_status"]
          title: string
          updated_at: string
        }
        Insert: {
          brand_id: string
          brief?: string | null
          budget_per_creator?: number | null
          budget_total?: number | null
          campaign_type?:
            | Database["public"]["Enums"]["campaign_type_enum"]
            | null
          created_at?: string
          currency?: string
          deadline?: string | null
          description?: string | null
          id?: string
          is_public?: boolean
          max_creators?: number | null
          min_followers?: number | null
          min_trust_tier?: Database["public"]["Enums"]["trust_tier"] | null
          required_deliverables?: Json | null
          required_niche?: string[] | null
          status?: Database["public"]["Enums"]["campaign_status"]
          title: string
          updated_at?: string
        }
        Update: {
          brand_id?: string
          brief?: string | null
          budget_per_creator?: number | null
          budget_total?: number | null
          campaign_type?:
            | Database["public"]["Enums"]["campaign_type_enum"]
            | null
          created_at?: string
          currency?: string
          deadline?: string | null
          description?: string | null
          id?: string
          is_public?: boolean
          max_creators?: number | null
          min_followers?: number | null
          min_trust_tier?: Database["public"]["Enums"]["trust_tier"] | null
          required_deliverables?: Json | null
          required_niche?: string[] | null
          status?: Database["public"]["Enums"]["campaign_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaigns_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brand_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      creator_profiles: {
        Row: {
          base_rate_per_post: number
          created_at: string
          engagement_rate: number
          follower_count_ig: number
          follower_count_tiktok: number
          id: string
          is_available: boolean
          niche: string[] | null
          portfolio_urls: Json
          trust_score: number
          trust_tier: Database["public"]["Enums"]["trust_tier"]
          updated_at: string
          user_id: string
        }
        Insert: {
          base_rate_per_post?: number
          created_at?: string
          engagement_rate?: number
          follower_count_ig?: number
          follower_count_tiktok?: number
          id?: string
          is_available?: boolean
          niche?: string[] | null
          portfolio_urls?: Json
          trust_score?: number
          trust_tier?: Database["public"]["Enums"]["trust_tier"]
          updated_at?: string
          user_id: string
        }
        Update: {
          base_rate_per_post?: number
          created_at?: string
          engagement_rate?: number
          follower_count_ig?: number
          follower_count_tiktok?: number
          id?: string
          is_available?: boolean
          niche?: string[] | null
          portfolio_urls?: Json
          trust_score?: number
          trust_tier?: Database["public"]["Enums"]["trust_tier"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "creator_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      deliverables: {
        Row: {
          application_id: string
          approved_at: string | null
          brand_feedback: string | null
          created_at: string
          file_url: string | null
          id: string
          status: Database["public"]["Enums"]["deliverable_status"]
          submission_notes: string | null
          submitted_at: string | null
          title: string | null
          updated_at: string
        }
        Insert: {
          application_id: string
          approved_at?: string | null
          brand_feedback?: string | null
          created_at?: string
          file_url?: string | null
          id?: string
          status?: Database["public"]["Enums"]["deliverable_status"]
          submission_notes?: string | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          application_id?: string
          approved_at?: string | null
          brand_feedback?: string | null
          created_at?: string
          file_url?: string | null
          id?: string
          status?: Database["public"]["Enums"]["deliverable_status"]
          submission_notes?: string | null
          submitted_at?: string | null
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "deliverables_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "campaign_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          is_read: boolean
          related_entity_id: string | null
          related_entity_type: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          related_entity_id?: string | null
          related_entity_type?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          related_entity_id?: string | null
          related_entity_type?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          brand_id: string
          campaign_id: string
          created_at: string
          creator_id: string
          creator_payout: number
          currency: string
          escrow_status: Database["public"]["Enums"]["escrow_status_enum"]
          funded_at: string | null
          id: string
          payment_method: string | null
          platform_fee: number
          released_at: string | null
          updated_at: string
          xendit_invoice_id: string | null
        }
        Insert: {
          amount?: number
          brand_id: string
          campaign_id: string
          created_at?: string
          creator_id: string
          creator_payout?: number
          currency?: string
          escrow_status?: Database["public"]["Enums"]["escrow_status_enum"]
          funded_at?: string | null
          id?: string
          payment_method?: string | null
          platform_fee?: number
          released_at?: string | null
          updated_at?: string
          xendit_invoice_id?: string | null
        }
        Update: {
          amount?: number
          brand_id?: string
          campaign_id?: string
          created_at?: string
          creator_id?: string
          creator_payout?: number
          currency?: string
          escrow_status?: Database["public"]["Enums"]["escrow_status_enum"]
          funded_at?: string | null
          id?: string
          payment_method?: string | null
          platform_fee?: number
          released_at?: string | null
          updated_at?: string
          xendit_invoice_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brand_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creator_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          full_name: string | null
          id: string
          is_verified: boolean
          onboarding_completed: boolean
          phone: string | null
          updated_at: string
          user_id: string
          user_role: Database["public"]["Enums"]["app_role"] | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          is_verified?: boolean
          onboarding_completed?: boolean
          phone?: string | null
          updated_at?: string
          user_id: string
          user_role?: Database["public"]["Enums"]["app_role"] | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          is_verified?: boolean
          onboarding_completed?: boolean
          phone?: string | null
          updated_at?: string
          user_id?: string
          user_role?: Database["public"]["Enums"]["app_role"] | null
        }
        Relationships: []
      }
      reviews: {
        Row: {
          campaign_id: string
          comment: string | null
          communication_score: number | null
          content_quality_score: number | null
          created_at: string
          delivery_speed_score: number | null
          id: string
          rating: number
          reviewee_id: string
          reviewer_id: string
          updated_at: string
        }
        Insert: {
          campaign_id: string
          comment?: string | null
          communication_score?: number | null
          content_quality_score?: number | null
          created_at?: string
          delivery_speed_score?: number | null
          id?: string
          rating: number
          reviewee_id: string
          reviewer_id: string
          updated_at?: string
        }
        Update: {
          campaign_id?: string
          comment?: string | null
          communication_score?: number | null
          content_quality_score?: number | null
          created_at?: string
          delivery_speed_score?: number | null
          id?: string
          rating?: number
          reviewee_id?: string
          reviewer_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewee_id_fkey"
            columns: ["reviewee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      trust_score_history: {
        Row: {
          calculated_at: string
          creator_id: string
          id: string
          reason: string | null
          score_after: number
          score_before: number
        }
        Insert: {
          calculated_at?: string
          creator_id: string
          id?: string
          reason?: string | null
          score_after?: number
          score_before?: number
        }
        Update: {
          calculated_at?: string
          creator_id?: string
          id?: string
          reason?: string | null
          score_after?: number
          score_before?: number
        }
        Relationships: [
          {
            foreignKeyName: "trust_score_history_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creator_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_profile_id: { Args: { _user_id: string }; Returns: string }
      get_profile_id_for_auth: { Args: never; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "brand" | "creator"
      application_status:
        | "pending"
        | "accepted"
        | "rejected"
        | "withdrawn"
        | "invited"
      campaign_status:
        | "draft"
        | "active"
        | "paused"
        | "completed"
        | "cancelled"
        | "open"
        | "in_progress"
      campaign_type_enum:
        | "ugc"
        | "review"
        | "unboxing"
        | "tutorial"
        | "awareness"
      deliverable_status:
        | "pending"
        | "submitted"
        | "approved"
        | "revision_requested"
        | "rejected"
      escrow_status_enum:
        | "pending"
        | "funded"
        | "held"
        | "released"
        | "refunded"
        | "disputed"
      trust_tier: "bronze" | "silver" | "gold" | "diamond"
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
    Enums: {
      app_role: ["brand", "creator"],
      application_status: [
        "pending",
        "accepted",
        "rejected",
        "withdrawn",
        "invited",
      ],
      campaign_status: [
        "draft",
        "active",
        "paused",
        "completed",
        "cancelled",
        "open",
        "in_progress",
      ],
      campaign_type_enum: [
        "ugc",
        "review",
        "unboxing",
        "tutorial",
        "awareness",
      ],
      deliverable_status: [
        "pending",
        "submitted",
        "approved",
        "revision_requested",
        "rejected",
      ],
      escrow_status_enum: [
        "pending",
        "funded",
        "held",
        "released",
        "refunded",
        "disputed",
      ],
      trust_tier: ["bronze", "silver", "gold", "diamond"],
    },
  },
} as const
