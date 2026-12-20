import { createClient } from '@supabase/supabase-js'
import type { Database } from '@typings/database.types'

// Not a Vue plugin: services import this instance directly.
export const supabase = createClient<Database>(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
)
