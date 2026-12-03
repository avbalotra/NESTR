/**
 * Backward-compatible bridge to the unified Tru-Nest Acoustic Sound Engine.
 */
export * from './soundEngine';
import { soundEngine } from './soundEngine';
export const soundSynthesizer = soundEngine;
