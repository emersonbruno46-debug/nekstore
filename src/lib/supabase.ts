import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://jiolfceqrpyhdnebpoav.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imppb2xmY2VxcnB5aGRuZWJwb2F2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM1MDc5NDEsImV4cCI6MjA4OTA4Mzk0MX0.oClPt0zAA_CTZUYUeu5FQkqpnUORbL7WXzZwrVidkvo';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
