import { createClient, SupabaseClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

// Normalize URL if user accidentally included /rest/v1/
const normalizedUrl = rawUrl.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');

export const isSupabaseConfigured = Boolean(normalizedUrl && rawKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(normalizedUrl, rawKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

/**
 * Validates dynamic image/link URLs to allow only safe http(s) or relative local asset paths.
 */
export function sanitizeUrl(url: string | undefined | null, fallback = ''): string {
  if (!url || typeof url !== 'string') return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

/**
 * Uploads an image file to the Supabase Storage bucket `traspasos-media`
 * after client-side validation (MIME type + max 5MB).
 */
export async function uploadMediaFile(file: File, folder = 'listings'): Promise<{ url?: string; error?: string }> {
  if (!supabase) {
    return { error: 'Supabase no está configurado en las variables de entorno.' };
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    return { error: 'Formato no permitido. Usa JPG, PNG o WebP.' };
  }

  if (file.size > 5 * 1024 * 1024) {
    return { error: 'La imagen supera el límite de 5 MB.' };
  }

  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const safeFolder = folder.replace(/[^a-z0-9_-]/gi, '');
  const fileName = `${safeFolder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('traspasos-media')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    return { error: `Error al subir imagen: ${uploadError.message}` };
  }

  const { data } = supabase.storage.from('traspasos-media').getPublicUrl(fileName);
  return { url: data.publicUrl };
}

/**
 * Exports an array of flat records to a UTF-8 CSV file (Excel compatible).
 */
export function exportToCsv(filename: string, rows: Record<string, string | number | boolean | null | undefined>[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const escapeCell = (val: unknown) => {
    const str = String(val ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent =
    '\uFEFF' +
    [headers.join(','), ...rows.map((r) => headers.map((h) => escapeCell(r[h])).join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
