import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

const getSupabaseConfigError = () => {
    if (!supabaseUrl || !supabaseKey) {
        return 'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in backend/.env';
    }

    if (supabaseUrl.includes('supabase.com/dashboard')) {
        return 'SUPABASE_URL must be your project API URL (https://<project-ref>.supabase.co), not the dashboard URL';
    }

    if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(supabaseUrl)) {
        return 'SUPABASE_URL must look like https://<project-ref>.supabase.co';
    }

    if (supabaseKey.startsWith('sb_publishable_')) {
        return 'SUPABASE_SERVICE_ROLE_KEY must be the service_role secret key, not the publishable key';
    }

    return null;
};

export const supabaseConfigError = getSupabaseConfigError();

export const isSupabaseConfigured = !supabaseConfigError;

const supabaseClient = isSupabaseConfigured
    ? createClient(supabaseUrl, supabaseKey, {
    auth: {
        persistSession: false,
        autoRefreshToken: false
    }
})
    : null;

export const getSupabaseClient = () => {
    if (!supabaseClient) {
        throw new Error(supabaseConfigError);
    }

    return supabaseClient;
};
