// Re-export the Supabase client from its canonical location.
// All API modules import from here, so swapping to a different backend
// only requires changing this file.
export { supabase, SUPABASE_URL, SUPABASE_ANON_KEY } from '~/utils/supabase';
