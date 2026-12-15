import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const AVATARS_BUCKET =
  import.meta.env.VITE_SUPABASE_AVATARS_BUCKET || 'avatars';
export const CHAT_MEDIA_BUCKET =
  import.meta.env.VITE_SUPABASE_MEDIA_BUCKET || 'chat-media';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    })
  : null;

/**
 * [PREPARED - REQUIRES SUPABASE STORAGE BUCKET & BACKEND PROFILE ENDPOINT]
 * Upload a profile picture to Supabase Storage and return its public URL.
 */
export async function uploadProfilePicture(file, username) {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in frontend/.env.'
    );
  }

  const ext = file.name.split('.').pop();
  const filePath = `${username}/${Date.now()}.${ext}`;

  const { error } = await supabase.storage
    .from(AVATARS_BUCKET)
    .upload(filePath, file, { upsert: true });

  if (error) throw error;

  const { data } = supabase.storage.from(AVATARS_BUCKET).getPublicUrl(filePath);
  return data.publicUrl;
}

/**
 * [PREPARED - REQUIRES SUPABASE STORAGE BUCKET & BACKEND MEDIA MESSAGE SUPPORT]
 * Upload an image or document attachment to Supabase Storage.
 */
export async function uploadChatMedia(file, conversationKey) {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in frontend/.env.'
    );
  }

  const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filePath = `${conversationKey}/${Date.now()}-${sanitizedName}`;

  const { error } = await supabase.storage
    .from(CHAT_MEDIA_BUCKET)
    .upload(filePath, file);

  if (error) throw error;

  const { data } = supabase.storage
    .from(CHAT_MEDIA_BUCKET)
    .getPublicUrl(filePath);
  return data.publicUrl;
}
