import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { PUBLIC_PROFILE_COLUMNS, type Database } from '../types/database.types';
import {
  SAMPLE_PROFILES,
  SAMPLE_LIFESTYLES,
  isSampleId,
  ENABLE_SAMPLE_DATA,
} from '../data/sampleData';
import { getCachedOrFetch, invalidateCache } from '../utils/queryCache';

export type ProfileRow = Database['public']['Tables']['profiles']['Row'];
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update'];
export type LifestyleRow = Database['public']['Tables']['lifestyle_preferences']['Row'];
export type LifestyleUpdate = Database['public']['Tables']['lifestyle_preferences']['Update'];

/**
 * Validates a photo before processing
 */
export function validatePhotoFile(file: File): { valid: boolean; error?: string } {
  if (!file) return { valid: false, error: 'No file provided.' };

  const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!validTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'Invalid file format. Please upload JPEG, PNG, or WebP images.',
    };
  }

  // Max 10MB before compression
  if (file.size > 10 * 1024 * 1024) {
    return {
      valid: false,
      error: 'File size too large. Maximum file size is 10MB.',
    };
  }

  return { valid: true };
}

/**
 * Compresses an image client-side using HTML5 Canvas before uploading to Supabase Storage.
 * Conserves the 1GB free tier limit by keeping files under 200KB.
 */
export async function compressImage(file: File, maxDimension = 1200, quality = 0.82): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = event => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxDimension) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          }
        } else {
          if (height > maxDimension) {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas context unavailable'));
        ctx.drawImage(img, 0, 0, width, height);

        // Compress to WebP with fallback to JPEG
        canvas.toBlob(
          blob => {
            if (blob) {
              resolve(blob);
            } else {
              canvas.toBlob(
                jpegBlob => {
                  if (jpegBlob) resolve(jpegBlob);
                  else reject(new Error('Image compression failed'));
                },
                'image/jpeg',
                quality
              );
            }
          },
          'image/webp',
          quality
        );
      };
      img.onerror = err => reject(err);
    };
    reader.onerror = err => reject(err);
  });
}

/**
 * Calculates profile completion percentage based on filled fields,
 * awarding 15% specifically when all 6 required photographs are uploaded.
 */
export function calculateCompletionPercentage(
  profile: Partial<ProfileRow> | null,
  lifestyle: Partial<LifestyleRow> | null
): number {
  if (!profile) return 0;

  let score = 0;
  // 1. Full name
  if (profile.name?.trim()) score += 10;
  // 2. City & locality
  if (profile.city?.trim() && profile.locality?.trim()) score += 10;
  // 3. Budget set
  if (profile.budget && profile.budget > 0) score += 10;

  // 4. Mandatory 6-Photo System (15% total; 2.5% per slot)
  const validPhotos = (profile.photos || []).filter(Boolean);
  if (validPhotos.length === 6) {
    score += 15;
  } else if (validPhotos.length > 0) {
    score += Math.round((validPhotos.length / 6) * 15);
  } else if (profile.image_url?.trim()) {
    score += 5;
  }

  // 5. Bio / About
  if (profile.about?.trim()) score += 15;
  // 6. Profession / College
  if (profile.profession?.trim() || profile.company?.trim()) score += 10;
  // 7. Date of birth or age
  if (profile.date_of_birth || profile.age) score += 5;
  // 8. Phone number
  if (profile.phone?.trim()) score += 5;
  // 9. Move-in date
  if (profile.move_in_date) score += 5;
  // 10. Interests tags
  if (profile.interests && profile.interests.length > 0) score += 10;
  // 11. Lifestyle preferences set
  if (lifestyle && lifestyle.sleep_schedule && lifestyle.cleanliness) score += 5;

  return Math.min(100, score);
}

export const profileService = {
  /**
   * Fetch the signed-in user's OWN full profile from the base table
   * (RLS: owner or admin only). Use this for AuthContext / settings.
   */
  async getOwnProfile(userId: string): Promise<ProfileRow | null> {
    if (!userId || !isSupabaseConfigured) return null;

    // Key shares the `profile:<id>` prefix so updateProfile's invalidation clears it.
    return getCachedOrFetch(`profile:${userId}:self`, async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.warn('Error fetching own profile:', error.message);
        return null;
      }
      return data;
    }, 30000);
  },

  /**
   * Fetch another resident's PUBLIC profile by ID from the PII-free
   * public_profiles view (supports pre-launch sample profiles).
   */
  async getProfile(profileId: string): Promise<ProfileRow | null> {
    if (!profileId) return null;

    // Check pre-launch sample profiles
    if (ENABLE_SAMPLE_DATA && isSampleId(profileId)) {
      return SAMPLE_PROFILES.find(p => p.id === profileId) || null;
    }

    if (!isSupabaseConfigured) return null;

    return getCachedOrFetch(`profile:${profileId}`, async () => {
      const { data, error } = await supabase
        .from('public_profiles')
        .select(PUBLIC_PROFILE_COLUMNS)
        .eq('id', profileId)
        .maybeSingle();

      if (error) {
        console.warn('Error fetching profile:', error.message);
        return null;
      }
      return data as unknown as ProfileRow | null;
    }, 30000);
  },

  /**
   * Fetch paginated profiles (seamlessly merges real registered profiles with pre-launch sample profiles).
   * Cached for instant discover tab switching.
   */
  async getDiscoverProfiles(city?: string, page = 0, pageSize = 20): Promise<ProfileRow[]> {
    const cacheKey = `discover:${city || 'All'}:${page}:${pageSize}`;

    return getCachedOrFetch(cacheKey, async () => {
      let realProfiles: ProfileRow[] = [];

      if (isSupabaseConfigured) {
        let query = supabase
          .from('public_profiles')
          .select(PUBLIC_PROFILE_COLUMNS)
          .eq('onboarding_completed', true)
          .order('created_at', { ascending: false });

        if (city && city !== 'All' && city !== 'All Cities') {
          query = query.ilike('city', city);
        }

        const { data, error } = await query;
        if (error) {
          console.warn('Error querying discover profiles:', error.message);
        } else if (data) {
          realProfiles = data as unknown as ProfileRow[];
        }
      }

      // Merge pre-launch sample profiles if enabled
      let combinedProfiles = [...realProfiles];
      if (ENABLE_SAMPLE_DATA) {
        let samplePool = SAMPLE_PROFILES;
        if (city && city !== 'All' && city !== 'All Cities') {
          samplePool = samplePool.filter(p => p.city.toLowerCase() === city.toLowerCase());
        }
        // Real registered users appear first, followed by pre-launch sample profiles
        combinedProfiles = [...realProfiles, ...samplePool];
      }

      // Paginate in-memory
      const start = page * pageSize;
      return combinedProfiles.slice(start, start + pageSize);
    }, 20000);
  },

  /**
   * Fetch lifestyle preferences for a profile (supports pre-launch sample profiles).
   * Cached with stale-while-revalidate for fast concurrent compatibility scoring.
   */
  async getLifestyle(profileId: string): Promise<LifestyleRow | null> {
    if (!profileId) return null;

    // Check pre-launch sample lifestyles
    if (ENABLE_SAMPLE_DATA && isSampleId(profileId)) {
      return SAMPLE_LIFESTYLES.find(l => l.profile_id === profileId) || null;
    }

    if (!isSupabaseConfigured) return null;

    return getCachedOrFetch(`lifestyle:${profileId}`, async () => {
      const { data, error } = await supabase
        .from('lifestyle_preferences')
        .select('*')
        .eq('profile_id', profileId)
        .maybeSingle();

      if (error) {
        console.warn('Error fetching lifestyle:', error.message);
        return null;
      }
      return data;
    }, 60000);
  },

  /**
   * Update profile details.
   * Excludes read-only or security-sensitive fields (e.g. is_verified) to satisfy RLS.
   * Syncs primary image_url from slot 1 of photos array automatically.
   */
  async updateProfile(profileId: string, updates: ProfileUpdate): Promise<boolean> {
    if (!isSupabaseConfigured) return true;

    // Sanitize updates to prevent sending protected fields
    const safeUpdates = { ...updates };
    delete safeUpdates.id;
    delete safeUpdates.is_verified;
    delete safeUpdates.verification_submitted;
    // Locked by DB trigger guard_profile_verification_columns (admin/service_role only)
    for (const k of ['is_admin', 'identity_verified', 'identity_verification_status', 'verification_status', 'verified_institution', 'institution_verified_at']) {
      delete (safeUpdates as Record<string, unknown>)[k];
    }
    delete safeUpdates.created_at;
    safeUpdates.updated_at = new Date().toISOString();

    // Ensure slot 1 of photos array is always primary image_url
    if (safeUpdates.photos && safeUpdates.photos.length > 0 && safeUpdates.photos[0]) {
      safeUpdates.image_url = safeUpdates.photos[0];
    }

    let { error } = await supabase
      .from('profiles')
      .update(safeUpdates)
      .eq('id', profileId);

    // Resilient fallback: if the 'photos' column hasn't been added to the database yet,
    // retry updating with just the other fields (including image_url)
    if (error && error.message.includes("column profiles.photos does not exist")) {
      delete safeUpdates.photos;
      const retry = await supabase.from('profiles').update(safeUpdates).eq('id', profileId);
      error = retry.error;
    }

    if (error) {
      console.error('Failed to update profile:', error.message);
      return false;
    }
    invalidateCache(`profile:${profileId}`);
    invalidateCache('discover:');
    return true;
  },

  /**
   * Upsert lifestyle preferences
   */
  async updateLifestyle(profileId: string, updates: LifestyleUpdate): Promise<boolean> {
    if (!isSupabaseConfigured) return true;

    const safeUpdates = { ...updates };
    delete safeUpdates.id;
    safeUpdates.updated_at = new Date().toISOString();

    const { error } = await supabase
      .from('lifestyle_preferences')
      .upsert(
        {
          profile_id: profileId,
          sleep_schedule: safeUpdates.sleep_schedule || 'Regular',
          cleanliness: safeUpdates.cleanliness || 'Moderate',
          cooking: safeUpdates.cooking || 'Regular',
          ...safeUpdates,
        },
        { onConflict: 'profile_id' }
      );

    if (error) {
      console.error('Failed to update lifestyle:', error.message);
      return false;
    }
    invalidateCache(`lifestyle:${profileId}`);
    invalidateCache('discover:');
    return true;
  },

  /**
   * Upload a specific photo slot (1-6) with client-side compression to Supabase Storage 'profile-photos' bucket.
   * Path: ${userId}/photo_slot_${slotNumber}_${Date.now()}.webp
   */
  async uploadPhotoSlot(userId: string, file: File, slotNumber: number): Promise<string | null> {
    if (!isSupabaseConfigured) return null;

    const validation = validatePhotoFile(file);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    try {
      const compressedBlob = await compressImage(file, 1200, 0.85);
      const fileName = `photo_slot_${slotNumber}_${Date.now()}.webp`;
      const filePath = `${userId}/${fileName}`;

      let targetBucket = 'profile-photos';
      let { error: uploadError } = await supabase.storage
        .from('profile-photos')
        .upload(filePath, compressedBlob, {
          contentType: 'image/webp',
          upsert: true,
        });

      // If 'profile-photos' bucket has not yet been applied, fallback to 'avatars'
      if (uploadError && (uploadError.message.includes('not found') || uploadError.message.includes('NoSuchBucket'))) {
        console.warn("'profile-photos' bucket not found; falling back to 'avatars' bucket...");
        const fallback = await supabase.storage
          .from('avatars')
          .upload(filePath, compressedBlob, {
            contentType: 'image/webp',
            upsert: true,
          });
        if (!fallback.error) {
          targetBucket = 'avatars';
          uploadError = null;
        } else {
          uploadError = fallback.error;
        }
      }

      if (uploadError) {
        console.error(`Photo slot ${slotNumber} upload failed:`, uploadError.message);
        throw new Error(uploadError.message || `Photo slot ${slotNumber} upload failed.`);
      }

      const { data } = supabase.storage.from(targetBucket).getPublicUrl(filePath);
      return data.publicUrl;
    } catch (err) {
      console.error(`Error uploading photo slot ${slotNumber}:`, err);
      if (err instanceof Error) {
        throw err;
      }
      return null;
    }
  },

  /**
   * Delete a photo file from Supabase Storage
   */
  async deletePhotoSlot(userId: string, photoUrl: string): Promise<boolean> {
    if (!isSupabaseConfigured || !photoUrl) return true;

    try {
      // Determine bucket and extract file path relative to bucket
      let bucket = 'profile-photos';
      let filePath = '';

      if (photoUrl.includes('/profile-photos/')) {
        bucket = 'profile-photos';
        filePath = photoUrl.split('/profile-photos/')[1]?.split('?')[0] || '';
      } else if (photoUrl.includes('/avatars/')) {
        bucket = 'avatars';
        filePath = photoUrl.split('/avatars/')[1]?.split('?')[0] || '';
      }

      if (filePath && filePath.startsWith(`${userId}/`)) {
        const { error } = await supabase.storage.from(bucket).remove([filePath]);
        if (error) {
          console.warn(`Could not remove file ${filePath} from ${bucket}:`, error.message);
          return false;
        }
        return true;
      }
      return true;
    } catch (err) {
      console.warn('Error deleting photo file:', err);
      return false;
    }
  },

  /**
   * Upload avatar with client-side compression to free tier storage.
   * Preserved for backward compatibility.
   */
  async uploadAvatar(userId: string, file: File): Promise<string | null> {
    return this.uploadPhotoSlot(userId, file, 1);
  },
};

export default profileService;
