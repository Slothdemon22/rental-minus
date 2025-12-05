import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Client-side Supabase client (lazy initialization)
let supabaseClient: SupabaseClient | null = null;

export const getSupabaseClient = () => {
  if (supabaseClient) {
    return supabaseClient;
  }

  // Support multiple naming conventions
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';

  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Missing Supabase environment variables. Image upload will not work.');
    // Return a dummy client that will fail gracefully
    return createClient('https://placeholder.supabase.co', 'placeholder-key');
  }

  supabaseClient = createClient(supabaseUrl, supabaseAnonKey);
  return supabaseClient;
};

// For backward compatibility
export const supabase = getSupabaseClient();

// Server-side client for API routes
export const createServerClient = () => {
  // Support multiple naming conventions
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';
  const key = serviceKey || anonKey;
  
  console.log('Creating Supabase server client...');
  console.log('  NEXT_PUBLIC_SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL ? 'Set' : 'Missing');
  console.log('  SUPABASE_URL:', process.env.SUPABASE_URL ? 'Set' : 'Missing');
  console.log('  SUPABASE_SERVICE_ROLE_KEY:', serviceKey ? 'Set' : 'Missing');
  console.log('  NEXT_PUBLIC_SUPABASE_ANON_KEY:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'Set' : 'Missing');
  console.log('  SUPABASE_ANON_KEY:', process.env.SUPABASE_ANON_KEY ? 'Set' : 'Missing');
  console.log('  Final URL:', url ? `Set (${url.substring(0, 30)}...)` : 'Missing');
  console.log('  Final Key:', key ? 'Set' : 'Missing');
  
  if (!url || !key) {
    const missing = [];
    if (!url) missing.push('NEXT_PUBLIC_SUPABASE_URL or SUPABASE_URL');
    if (!serviceKey && !anonKey) {
      missing.push('SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY or SUPABASE_ANON_KEY');
    }
    throw new Error(`Missing Supabase environment variables: ${missing.join(', ')}. Please set these in your .env.local file.`);
  }
  
  return createClient(url, key);
};

