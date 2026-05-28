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
    id: 'nebula-river',
    name: '星云河流 (Nebula River)',
    primary: '#043df2', // Deep cold blue
    secondary: '#8b11f7', // Deep Indigo Purple
    accent: '#ff2ad4', // Pink Purple
    description: '深海蓝紫色星云与闪耀粉紫极光'
  },
  {
    id: 'liquid-chrome',
    name: '金属液铬 (Liquid Chrome)',
    primary: '#ffffff', // High reflective silver
    secondary: '#0a0a1f', // Ultra dark background blue
    accent: '#00e1ff', // Glowing cyan highlights
    description: '液态水银折射配比电光青色反射点缀'
  },
  {
    id: 'acid-matrix',
    name: '酸性微光 (Acid Matrix)',
    primary: '#12003c', // Matrix deep purple
    secondary: '#2affb1', // Acid Mint Teal
    accent: '#0051ff', // Brilliant Azure
    description: '赛博幽灵荧光，折射薄荷青与靛蓝闪斑'
  },
  {
    id: 'hyper-void',
    name: '至暗全息 (Hyper Void)',
    primary: '#6700ec', // Ultraviolet
    secondary: '#001a4e', // Stygian Midnight
    accent: '#e6e6fa', // Silver lavender
    description: '极深邃暗场，不规则星尘高亮与淡铅白'
  }
];
