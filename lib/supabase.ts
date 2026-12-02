import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://vzbzlcfwvphbzgyaezco.supabase.co';
const supabaseAnonKey = 'sb_publishable_5S3F77nsNM3JKQmUUobNvg_yGD1oc6q';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);