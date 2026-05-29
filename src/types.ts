/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface VJSettings {
  // Colors & Aesthetic
  primaryColor: string;     // Primary neon (cold blue/indigo)
  secondaryColor: string;   // Secondary neon (cyan)
  accentColor: string;      // Accent highlights (magenta/pink-purple)
  brightness: number;       // Global brightness multiplier (0.5 to 2.0)
  noiseDensity: number;     // Detail multiplier for the fluid (0.5 to 3.0)

  // Fluid Dynamics
  flowSpeed: number;        // Rate of FBM and warping movement (0.1 to 3.0)
  voidSize: number;         // Diameter profile of the central negative channels (0.1 to 4.0)
  refractionStrength: number; // Glass refraction index emulation (0.0 to 8.0)

  // Particles / Metal Sparkles
  particleCount: number;    // Number of interactive metal flake particles (50 to 1500)
  sparkleSize: number;      // Individual flare particle diameter/scale (0.5 to 5.0)
  sparkleBrightness: number;// Accent particle intensity bloom (0.1 to 3.0)

  // Camera & Dimensional Movement
  cameraZoom: number;       // Camera scaling and lens depth focal distortion (0.2 to 3.0)
  tunnelSpeed: number;      // Speed of deep space longitudinal progression (0.0 to 5.0)
  vortexWrap: number;       // Angular rotation twist in coordinates (0.0 to 5.0)

  // Audio Reactivity
  sensitivity: number;      // Master frequency response scaler (0.1 to 3.0)
  bassReactivity: number;   // Weight multiplier for low frequencies on fluid expansion (0.1 to 3.0)
  trebleReactivity: number; // Weight multiplier for highs on particle speeds and glitches (0.1 to 3.0)

  // Information Overlay Tag
  titleText: string;        // Text of the live VJ information label
  titleFontSize: number;    // Floating tag title text font size in pixels (10 to 24)
  glitchStrength: number;   // Cyber glitch flickering activity (0.0 to 1.0)
  showScanlines: boolean;   // Enable aesthetic CRT scanline filter on overlay
  showHUD: boolean;         // Hide/Show the HUD card block
}

export type AudioSourceType = 'mic' | 'file' | 'demo';

export interface ColorPreset {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  description: string;
}

export const COLOR_PRESETS: ColorPreset[] = [
  {
    id: 'liquid-chrome',
    name: '金属液铬 (Liquid Chrome)',
    primary: '#ffffff', // High reflective silver
    secondary: '#0a0a1f', // Ultra dark background blue
    accent: '#00e1ff', // Glowing cyan highlights
    description: '液态水银折射配比电光青色反射点缀'
  }
];
