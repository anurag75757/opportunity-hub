import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://ojrsxaksiaqsmuchkufg.supabase.co';
const supabaseKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9qcnN4YWtzaWFxc211Y2hrdWZnIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc5ODIzNjIzMSwiZXhwIjoyMTEzODEyMjMxfQ.aidipmXAO3vBxLPbR0shlt7uV2EV-loXM9JuJcIQd1U';

export const supabase = createClient(supabaseUrl, supabaseKey);