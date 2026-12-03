/**
 * Tru-Nest Pre-Launch Data Configuration
 *
 * ZERO FAKE DATA PRODUCTION POLICY:
 * In production, all discovery candidates and property listings query live Supabase tables.
 * To enable local development sample data, set `ENABLE_SAMPLE_DATA` to `true`.
 */

export const ENABLE_SAMPLE_DATA = false;

export const SAMPLE_DATA_CONFIG = {
  version: '11.0.0-production',
  primaryCity: 'Pune',
  launchReady: true,
} as const;

