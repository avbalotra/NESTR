/**
 * Backward-compatible bridge to the unified NESTR Acoustic Sound Engine.
 */
export * from './soundEngine';
import { soundEngine } from './soundEngine';
export const soundSynthesizer = soundEngine;
