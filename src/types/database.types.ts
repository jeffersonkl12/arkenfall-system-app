export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '14.18'
  }
  public: {
    Tables: {
      characters: {
        Row: {
          age: string
          armor: number
          belief: string
          current_hp: number
          equipped_weapons: Json
          experience_spent: number
          experience_total: number
          eyes: string
          family_trade: string
          hair: string
          heritage: string
          homeland: string
          id: string
          image_url: string | null
          mastered_weapons: string
          max_hp: number
          name: string
          notes: string
          player_name: string
          proficiency_heavy: boolean
          proficiency_light: boolean
          proficiency_ranged: boolean
          traits: string[]
          wearing: string
        }
        ComputedFields: never
        Insert: {
          age?: string
          armor?: number
          belief?: string
          current_hp?: number
          equipped_weapons?: Json
          experience_spent?: number
          experience_total?: number
          eyes?: string
          family_trade?: string
          hair?: string
          heritage?: string
          homeland?: string
          id?: string
          image_url?: string | null
          mastered_weapons?: string
          max_hp?: number
          name: string
          notes?: string
          player_name?: string
          proficiency_heavy?: boolean
          proficiency_light?: boolean
          proficiency_ranged?: boolean
          traits?: string[]
          wearing?: string
        }
        Update: {
          age?: string
          armor?: number
          belief?: string
          current_hp?: number
          equipped_weapons?: Json
          experience_spent?: number
          experience_total?: number
          eyes?: string
          family_trade?: string
          hair?: string
          heritage?: string
          homeland?: string
          id?: string
          image_url?: string | null
          mastered_weapons?: string
          max_hp?: number
          name?: string
          notes?: string
          player_name?: string
          proficiency_heavy?: boolean
          proficiency_light?: boolean
          proficiency_ranged?: boolean
          traits?: string[]
          wearing?: string
        }
        Relationships: []
      }
      inventory_items: {
        Row: {
          character_id: string
          durability: number
          id: string
          name: string
          slots: number
        }
        ComputedFields: never
        Insert: {
          character_id: string
          durability: number
          id?: string
          name: string
          slots: number
        }
        Update: {
          character_id?: string
          durability?: number
          id?: string
          name?: string
          slots?: number
        }
        Relationships: [
          {
            foreignKeyName: 'inventory_items_character_id_fkey'
            columns: ['character_id']
            isOneToOne: false
            referencedRelation: 'characters'
            referencedColumns: ['id']
          },
        ]
      }
      npcs: {
        Row: {
          created_at: string
          id: string
          image_url: string | null
          location: string
          name: string
          role: string
          status: Database['public']['Enums']['npc_status']
          summary: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          image_url?: string | null
          location?: string
          name: string
          role?: string
          status?: Database['public']['Enums']['npc_status']
          summary?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string | null
          location?: string
          name?: string
          role?: string
          status?: Database['public']['Enums']['npc_status']
          summary?: string
          updated_at?: string
        }
        Relationships: []
      }
      places: {
        Row: {
          created_at: string
          description: string
          id: string
          image_url: string | null
          name: string
          region: string
          status: Database['public']['Enums']['place_status']
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          name: string
          region?: string
          status?: Database['public']['Enums']['place_status']
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          name?: string
          region?: string
          status?: Database['public']['Enums']['place_status']
          updated_at?: string
        }
        Relationships: []
      }
      sessions: {
        Row: {
          created_at: string
          description: string
          id: string
          status: Database['public']['Enums']['session_status']
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          status?: Database['public']['Enums']['session_status']
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          status?: Database['public']['Enums']['session_status']
          title?: string
          updated_at?: string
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
      npc_status: 'Ally' | 'Neutral' | 'Threat'
      place_status: 'Unvisited' | 'In progress' | 'Explored'
      session_status: 'active' | 'completed'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema['Enums']
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema['CompositeTypes']
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      npc_status: ['Ally', 'Neutral', 'Threat'],
      place_status: ['Unvisited', 'In progress', 'Explored'],
      session_status: ['active', 'completed'],
    },
  },
} as const
