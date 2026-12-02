/**
 * Backward-compatible bridge to the unified TrueNest Acoustic Sound Engine.
 */
export * from './soundEngine';
import { soundEngine } from './soundEngine';
export const soundSynthesizer = soundEngine;
