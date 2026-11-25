import { supabase, isSupabaseConfigured } from '../lib/supabase';

export interface IdentityStatus {
  identityVerified: boolean;
  status: 'unverified' | 'pending' | 'verified' | 'rejected';
  selfiePath?: string | null;
  idProofPath?: string | null;
}

export interface PendingIdentityProfile {
  id: string;
  name: string;
  email?: string | null;
  locality?: string;
  selfie_path?: string | null;
  id_proof_path?: string | null;
  aadhaar_doc_path?: string | null;
  aadhaar_last4?: string | null;
  identity_verification_status: string;
  created_at?: string;
  photos?: string[];
  photo_urls?: string[];
}

/**
 * Compresses an image file client-side to WebP format with capped dimension and quality.
 */
export async function compressImageToWebP(
  fileOrBlob: File | Blob,
  maxWidth = 1080,
  quality = 0.82
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Failed to load image for compression'));
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas 2D context unavailable'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              // Fallback to original blob if canvas export fails
              resolve(fileOrBlob);
            }
          },
          'image/webp',
          quality
        );
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(fileOrBlob);
  });
}

export const identityService = {
  /**
   * Compresses an image client-side to WebP and uploads it to 'profile-photos' bucket.
   */
  async uploadProfilePhoto(userId: string, file: File, slotIndex: number): Promise<string | null> {
    if (!isSupabaseConfigured || !userId || !file) return null;

    try {
      // 1. Client-side WebP compression
      const compressedBlob = await compressImageToWebP(file, 1080, 0.82);
      const filePath = `${userId}/photo_${slotIndex}.webp`;

      // 2. Upload to profile-photos bucket
      const { error: uploadError } = await supabase.storage
        .from('profile-photos')
        .upload(filePath, compressedBlob, {
          contentType: 'image/webp',
          upsert: true,
        });

      if (uploadError) {
        console.error('Error uploading profile photo to storage:', uploadError);
        return null;
      }

      // 3. Obtain public URL
      const { data: { publicUrl } } = supabase.storage
        .from('profile-photos')
        .getPublicUrl(filePath);

      const urlWithCacheBust = `${publicUrl}?v=${Date.now()}`;

      // 4. Update photo_urls array on profiles
      const { data: profile } = await supabase
        .from('profiles')
        .select('photo_urls, photos')
        .eq('id', userId)
        .single();

      const existingUrls: string[] = (profile as any)?.photo_urls || profile?.photos || [];
      const updatedUrls = Array.from({ length: 6 }, (_, i) => existingUrls[i] || '');
      updatedUrls[slotIndex - 1] = urlWithCacheBust;

      const cleanedUrls = updatedUrls.map(u => u.trim());

      await supabase
        .from('profiles')
        .update({
          photo_urls: cleanedUrls,
          photos: cleanedUrls,
          image_url: cleanedUrls[0] || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);

      return urlWithCacheBust;
    } catch (err) {
      console.error('Unexpected error uploading profile photo:', err);
      return null;
    }
  },

  /**
   * Updates the user's 6-photo array in public.profiles.
   */
  async updatePhotoUrls(userId: string, photoUrls: string[]): Promise<boolean> {
    if (!isSupabaseConfigured || !userId) return false;

    try {
      const normalized = Array.from({ length: 6 }, (_, i) => photoUrls[i] || '');
      const primaryUrl = normalized[0] || null;

      const { error } = await supabase
        .from('profiles')
        .update({
          photo_urls: normalized,
          photos: normalized,
          image_url: primaryUrl,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);

      return !error;
    } catch (err) {
      console.error('Error updating photo_urls:', err);
      return false;
    }
  },

  /**
   * Deletes a profile photo slot and removes it from storage and database.
   */
  async deleteProfilePhoto(userId: string, slotIndex: number, currentUrls: string[]): Promise<string[]> {
    if (!isSupabaseConfigured || !userId) return currentUrls;

    try {
      const filePath = `${userId}/photo_${slotIndex}.webp`;
      await supabase.storage.from('profile-photos').remove([filePath]);

      const nextUrls = [...currentUrls];
      nextUrls[slotIndex - 1] = '';

      await this.updatePhotoUrls(userId, nextUrls);
      return nextUrls;
    } catch (err) {
      console.error('Error deleting profile photo:', err);
      return currentUrls;
    }
  },

  /**
   * Submits a live front-camera selfie and Masked Aadhaar ID document to the private 'kyc-verifications' bucket.
   */
  async submitIdentityVerification(params: {
    userId: string;
    selfieBlob: Blob;
    idProofFile: File;
    aadhaarLast4?: string;
  }): Promise<{ success: boolean; error?: string }> {
    const { userId, selfieBlob, idProofFile, aadhaarLast4 } = params;

    if (!isSupabaseConfigured || !userId) {
      return { success: false, error: 'Database connection not configured' };
    }

    try {
      // 1. Compress selfie client-side to WebP
      const compressedSelfie = await compressImageToWebP(selfieBlob, 1080, 0.85);
      const selfiePath = `${userId}/live_selfie.webp`;

      const { error: selfieErr } = await supabase.storage
        .from('kyc-verifications')
        .upload(selfiePath, compressedSelfie, {
          contentType: 'image/webp',
          upsert: true,
        });

      if (selfieErr) {
        console.error('Error uploading selfie:', selfieErr);
        return { success: false, error: 'Failed to upload live selfie' };
      }

      // 2. Compress Masked Aadhaar / ID proof if image, or upload directly if PDF
      const isPdf = idProofFile.type === 'application/pdf';
      const idProofExt = isPdf ? 'pdf' : 'webp';
      const idProofPath = `${userId}/masked_aadhaar.${idProofExt}`;

      let idProofUploadData: Blob = idProofFile;
      if (!isPdf) {
        idProofUploadData = await compressImageToWebP(idProofFile, 1280, 0.85);
      }

      const { error: idProofErr } = await supabase.storage
        .from('kyc-verifications')
        .upload(idProofPath, idProofUploadData, {
          contentType: isPdf ? 'application/pdf' : 'image/webp',
          upsert: true,
        });

      if (idProofErr) {
        console.error('Error uploading ID proof:', idProofErr);
        return { success: false, error: 'Failed to upload ID proof document' };
      }

      // 3. Update public.profiles with Masked Aadhaar metadata
      const { error: updateErr } = await supabase
        .from('profiles')
        .update({
          identity_verification_status: 'pending',
          selfie_path: selfiePath,
          id_proof_path: idProofPath,
          aadhaar_doc_path: idProofPath,
          aadhaar_last4: aadhaarLast4 || null,
          verification_submitted: true,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);

      if (updateErr) {
        console.error('Error updating profile identity verification status:', updateErr);
        return { success: false, error: 'Failed to update verification status' };
      }

      return { success: true };
    } catch (err: any) {
      console.error('Unexpected error submitting identity verification:', err);
      return { success: false, error: err.message || 'Verification submission failed' };
    }
  },

  /**
   * Retrieves current identity verification status for a user.
   */
  async getIdentityStatus(userId: string): Promise<IdentityStatus> {
    if (!isSupabaseConfigured || !userId) {
      return { identityVerified: false, status: 'unverified' };
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('identity_verified, identity_verification_status, selfie_path, id_proof_path')
        .eq('id', userId)
        .single();

      if (error || !data) {
        return { identityVerified: false, status: 'unverified' };
      }

      return {
        identityVerified: Boolean(data.identity_verified),
        status: (data.identity_verification_status as any) || 'unverified',
        selfiePath: data.selfie_path,
        idProofPath: data.id_proof_path,
      };
    } catch (err) {
      console.error('Error fetching identity status:', err);
      return { identityVerified: false, status: 'unverified' };
    }
  },

  /**
   * Creates a signed URL for viewing private KYC evidence in the admin review queue.
   */
  async getKycSignedUrl(storagePath: string, expiresInSeconds = 300): Promise<string | null> {
    if (!isSupabaseConfigured || !storagePath) return null;

    try {
      const { data, error } = await supabase.storage
        .from('kyc-verifications')
        .createSignedUrl(storagePath, expiresInSeconds);

      if (error || !data?.signedUrl) {
        console.error('Error generating signed KYC URL:', error);
        return null;
      }

      return data.signedUrl;
    } catch (err) {
      console.error('Unexpected error generating signed KYC URL:', err);
      return null;
    }
  },

  /**
   * Fetches all pending identity verification submissions for admin review.
   */
  async getPendingIdentityVerifications(): Promise<PendingIdentityProfile[]> {
    if (!isSupabaseConfigured) return [];

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, name, email, locality, selfie_path, id_proof_path, aadhaar_doc_path, aadhaar_last4, identity_verification_status, created_at, photos, photo_urls')
        .eq('identity_verification_status', 'pending')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching pending identity verifications:', error);
        return [];
      }

      return (data || []) as PendingIdentityProfile[];
    } catch (err) {
      console.error('Unexpected error fetching pending identity verifications:', err);
      return [];
    }
  },

  /**
   * Admin decision on identity verification.
   * STRICT DPDP AUTO-PURGE: When approved, deletes the raw selfie and Masked Aadhaar from private storage
   * and nulls out the storage paths on public.profiles to prevent storing sensitive documents!
   */
  async reviewIdentityVerification(
    userId: string,
    decision: 'verified' | 'rejected',
    _notes?: string
  ): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured || !userId) {
      return { success: false, error: 'Database not configured' };
    }

    try {
      // 1. Fetch current paths for purge
      const { data: profile } = await supabase
        .from('profiles')
        .select('selfie_path, id_proof_path, aadhaar_doc_path')
        .eq('id', userId)
        .single();

      if (decision === 'verified') {
        // Approve verification
        const { error: updateErr } = await supabase
          .from('profiles')
          .update({
            identity_verified: true,
            identity_verification_status: 'verified',
            is_verified: true, // Also set global is_verified flag
            selfie_path: null, // Purged
            id_proof_path: null, // Purged
            aadhaar_doc_path: null, // Purged
            updated_at: new Date().toISOString(),
          })
          .eq('id', userId);

        if (updateErr) {
          return { success: false, error: updateErr.message };
        }

        // DPDP Auto-Purge: Remove raw documents from kyc-verifications
        const filesToPurge: string[] = [];
        if (profile?.selfie_path) filesToPurge.push(profile.selfie_path);
        if (profile?.id_proof_path) filesToPurge.push(profile.id_proof_path);
        if (profile?.aadhaar_doc_path && !filesToPurge.includes(profile.aadhaar_doc_path)) {
          filesToPurge.push(profile.aadhaar_doc_path);
        }

        if (filesToPurge.length > 0) {
          const { error: purgeErr } = await supabase.storage
            .from('kyc-verifications')
            .remove(filesToPurge);

          if (purgeErr) {
            console.warn('DPDP Purge warning (storage remove failed):', purgeErr.message);
          }
        }

        return { success: true };
      } else {
        // Rejected
        const { error: rejectErr } = await supabase
          .from('profiles')
          .update({
            identity_verified: false,
            identity_verification_status: 'rejected',
            updated_at: new Date().toISOString(),
          })
          .eq('id', userId);

        if (rejectErr) {
          return { success: false, error: rejectErr.message };
        }

        return { success: true };
      }
    } catch (err: any) {
      console.error('Error reviewing identity verification:', err);
      return { success: false, error: err.message || 'Review failed' };
    }
  },
};
