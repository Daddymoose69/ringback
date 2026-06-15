import { createClient, SupabaseClient } from '@supabase/supabase-js'

let _client: SupabaseClient | undefined

export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    if (!_client) {
      _client = createClient(
        process.env.SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_KEY!
      )
    }
    const value = (_client as unknown as Record<string, unknown>)[prop as string]
    return typeof value === 'function' ? value.bind(_client) : value
  },
})
