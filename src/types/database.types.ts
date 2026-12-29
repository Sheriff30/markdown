export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  markdown: {
    Tables: {
      docs: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          content: string;
          revision: number;
          is_shared: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          content?: string;
          revision?: number;
          is_shared?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          content?: string;
          revision?: number;
          is_shared?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      versions: {
        Row: {
          doc: string;
          revision: number;
          name: string;
          content: string;
          saved_at: string;
        };
        Insert: {
          doc: string;
          revision: number;
          name: string;
          content: string;
          saved_at?: string;
        };
        Update: {
          doc?: string;
          revision?: number;
          name?: string;
          content?: string;
          saved_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'versions_doc_fkey';
            columns: ['doc'];
            isOneToOne: false;
            referencedRelation: 'docs';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      make: {
        Args: { p_name: string; p_content: string };
        Returns: string;
      };
      open_drawer: {
        Args: { p_lang: string };
        Returns: Database['markdown']['Tables']['docs']['Row'][];
      };
      read_shared: {
        Args: { p_id: string };
        Returns: {
          name: string;
          content: string;
          updated_at: string;
        }[];
      };
      save: {
        Args: { p_id: string; p_name: string; p_content: string; p_from: number };
        Returns: number;
      };
      share: {
        Args: { p_id: string; p_is_shared: boolean };
        Returns: undefined;
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
