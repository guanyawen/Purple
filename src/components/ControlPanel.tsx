/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { VJSettings, AudioSourceType, COLOR_PRESETS, ColorPreset } from '../types';
import { AudioAnalyser } from '../utils/audio';
import { 
  Sliders, 
  Palette, 
  Sparkles, 
  Camera, 
  Music, 
  Tv, 
  Volume2, 
  FileAudio, 
  Mic2, 
  Play, 
  Pause, 
  ChevronRight, 
  Maximize2, 
  Minimize2,
  FolderOpen,
  Info
} from 'lucide-react';

interface ControlPanelProps {
  settings: VJSettings;
  setSettings: React.Dispatch<React.SetStateAction<VJSettings>>;
  audioSource: AudioSourceType;
  setAudioSource: (src: AudioSourceType) => void;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  isFullscreen: boolean;
  toggleFullscreen: () => void;
  onMicActivate: () => void;
}

export default function ControlPanel({
  settings,
  setSettings,
  audioSource,
  setAudioSource,
  audioRef,
  isFullscreen,
  toggleFullscreen,
  onMicActivate
}: ControlPanelProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'visual' | 'audio' | 'overlay'>('visual');
  const [fileName, setFileName] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to update specific setting
  const updateSetting = (key: keyof VJSettings, value: any) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Switch Color Presets
  const applyPreset = (preset: ColorPreset) => {
    setSettings(prev => ({
      ...prev,
      primaryColor: preset.primary,
      secondaryColor: preset.secondary,
      accentColor: preset.accent
    }));
  };

  // Local File Upload trigger
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && audioRef.current) {
      setFileName(file.name);
      const url = URL.createObjectURL(file);
      audioRef.current.src = url;
      audioRef.current.load();
      audioRef.current.play()
        .then(() => {
          setIsPlaying(true);
          setAudioSource('file');
        })
        .catch(err => {
          console.error('Playback error:', err);
        });
    }
  };

  // Play Pause local Upload file
  const togglePlayFile = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().then(() => setIsPlaying(true));
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  return (
    <div
      id="vj-control-sidebar-root"
      className={`fixed top-0 right-0 h-full z-30 transition-all duration-300 flex select-none ${
        isOpen ? 'w-[340px] md:w-[380px]' : 'w-0'
      }`}
    >
      {/* Drawer Toggle Handle Button */}
      <button
        id="vj-control-panel-toggle-button"
        onClick={() => setIsOpen(!isOpen)}
        className="absolute top-1/2 left-0 -translate-x-full -translate-y-1/2 bg-zinc-950/80 hover:bg-zinc-900 border-l border-y border-white/10 hover:border-white/20 text-white/50 hover:text-white p-2.5 rounded-l-xl backdrop-blur-md shadow-2xl transition-all cursor-pointer pointer-events-auto"
        title={isOpen ? 'Collapse Controls' : 'Open Controls'}
      >
        <ChevronRight className={`w-5 h-5 transition-transform duration-300 ${isOpen ? 'rotate-0' : 'rotate-180'}`} />
      </button>

      {/* Main Panel Content */}
      <div className="w-full h-full bg-zinc-950/70 backdrop-blur-xl border-l border-white/10 flex flex-col items-stretch text-zinc-200 shadow-2xl overflow-hidden pointer-events-auto">
        
        {/* Desk Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Sliders className="w-4.5 h-4.5 text-cyan-400" />
            <h2 className="font-sans font-semibold tracking-wider text-sm text-white/90 uppercase">
              VJ CONTROL DESK
            </h2>
          </div>
          
          {/* Fullscreen Toggle */}
          <button
            id="vj-fullscreen-trigger"
            onClick={toggleFullscreen}
            className="p-1.5 hover:bg-white/10 rounded-lg text-white/50 hover:text-white transition-all cursor-pointer"
            title={isFullscreen ? 'Exit Full Screen' : 'Full Screen Play'}
          >
            {isFullscreen ? <Minimize2 className="w-4.5 h-4.5" /> : <Maximize2 className="w-4.5 h-4.5" />}
          </button>
        </div>

        {/* Tab Selection */}
        <div className="grid grid-cols-3 border-b border-white/10 bg-black/30 shrink-0 text-[10px] tracking-widest font-mono">
          <button
            onClick={() => setActiveTab('visual')}
            className={`py-3 text-center border-b-2 font-medium cursor-pointer transition-all ${
              activeTab === 'visual' ? 'border-cyan-500 text-white bg-white/5' : 'border-transparent text-white/40 hover:text-white/70'
            }`}
          >
            VISUALS
          </button>
          <button
            onClick={() => setActiveTab('audio')}
            className={`py-3 text-center border-b-2 font-medium cursor-pointer transition-all ${
              activeTab === 'audio' ? 'border-cyan-500 text-white bg-white/5' : 'border-transparent text-white/40 hover:text-white/70'
            }`}
          >
            AUDIO SYNC
          </button>
          <button
            onClick={() => setActiveTab('overlay')}
            className={`py-3 text-center border-b-2 font-medium cursor-pointer transition-all ${
              activeTab === 'overlay' ? 'border-cyan-500 text-white bg-white/5' : 'border-transparent text-white/40 hover:text-white/70'
            }`}
          >
            HUD OVERLAY
          </button>
        </div>

        {/* Scrollable Control Container */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/10">
          
          {/* TAB 1: VISUAL PARAMETERS */}
          {activeTab === 'visual' && (
            <div className="space-y-5 animate-fadeIn">
              
              {/* Presets Grid */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-mono text-zinc-400">
                  <Palette className="w-3.5 h-3.5" />
                  <span>COLOR PRESET MAP</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {COLOR_PRESETS.map(preset => {
                    const isSelected = 
                      settings.primaryColor.toLowerCase() === preset.primary.toLowerCase() &&
                      settings.secondaryColor.toLowerCase() === preset.secondary.toLowerCase() &&
                      settings.accentColor.toLowerCase() === preset.accent.toLowerCase();
                    return (
                      <button
                        key={preset.id}
                        onClick={() => applyPreset(preset)}
                        className={`p-2.5 rounded-lg border text-left flex flex-col items-stretch gap-1.5 cursor-pointer hover:bg-white/5 transition-all text-ellipsis overflow-hidden ${
                          isSelected ? 'border-cyan-500/80 bg-cyan-950/20' : 'border-white/5 bg-black/40'
                        }`}
                      >
                        <span className="text-[10px] font-sans font-semibold text-white truncate">
                          {preset.name.split(' ')[0]}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <span className="w-2.5 h-2.5 rounded-full border border-white/10" style={{ backgroundColor: preset.primary }} />
                          <span className="w-2.5 h-2.5 rounded-full border border-white/10" style={{ backgroundColor: preset.secondary }} />
                          <span className="w-2.5 h-2.5 rounded-full border border-white/10" style={{ backgroundColor: preset.accent }} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Advanced Color Finetuning */}
              <div className="p-3 bg-black/40 border border-white/5 rounded-xl space-y-2.5">
                <span className="text-[10px] text-zinc-400 font-mono tracking-wider block">CUSTOM PALETTE FINE-TUNING</span>
                <div className="grid grid-cols-3 gap-2">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[8px] text-white/40">PRIMARY</span>
                    <input
                      type="color"
                      value={settings.primaryColor}
                      onChange={e => updateSetting('primaryColor', e.target.value)}
                      className="w-full h-8 bg-zinc-900 border border-white/10 rounded cursor-pointer p-0.5"
                    />
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[8px] text-white/40">SECONDARY</span>
                    <input
                      type="color"
                      value={settings.secondaryColor}
                      onChange={e => updateSetting('secondaryColor', e.target.value)}
                      className="w-full h-8 bg-zinc-900 border border-white/10 rounded cursor-pointer p-0.5"
                    />
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[8px] text-white/40">ACCENT</span>
                    <input
                      type="color"
                      value={settings.accentColor}
                      onChange={e => updateSetting('accentColor', e.target.value)}
                      className="w-full h-8 bg-zinc-900 border border-white/10 rounded cursor-pointer p-0.5"
                    />
                  </div>
                </div>
              </div>

              {/* Sliders: Fluid Controls */}
              <div className="space-y-4">
                <div className="flex items-center gap-1.5 text-xs font-mono text-cyan-400 tracking-wider font-semibold border-b border-white/5 pb-1">
                  <Sliders className="w-3.5 h-3.5" />
                  <span>FLUID ENGINE PARAMETERS</span>
                </div>

                {/* Brightness */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-zinc-400">GLOBAL BRIGHTNESS</span>
                    <span className="text-white font-medium">{settings.brightness.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.30"
                    max="2.00"
                    step="0.05"
                    value={settings.brightness}
                    onChange={e => updateSetting('brightness', parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
                </div>

                {/* Flow Speed */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-zinc-400">TURBULENCE SPEED</span>
                    <span className="text-white font-medium">{settings.flowSpeed.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.05"
                    max="3.00"
                    step="0.05"
                    value={settings.flowSpeed}
                    onChange={e => updateSetting('flowSpeed', parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
                </div>

                {/* Void Size */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-zinc-400">CENTER VOID DIAMETER</span>
                    <span className="text-white font-medium">{settings.voidSize.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.05"
                    max="4.00"
                    step="0.05"
                    value={settings.voidSize}
                    onChange={e => updateSetting('voidSize', parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
                </div>

                {/* Refraction Strength */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-zinc-400">GLASS GEOMETRY REFRACTION</span>
                    <span className="text-white font-medium">{settings.refractionStrength.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.0"
                    max="8.0"
                    step="0.1"
                    value={settings.refractionStrength}
                    onChange={e => updateSetting('refractionStrength', parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
                </div>

                {/* Noise density */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-zinc-400">FLUID NOISE GRAIN DENSITY</span>
                    <span className="text-white font-medium">{settings.noiseDensity.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.40"
                    max="3.00"
                    step="0.05"
                    value={settings.noiseDensity}
                    onChange={e => updateSetting('noiseDensity', parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
                </div>
              </div>

              {/* Sliders: Particles */}
              <div className="space-y-4">
                <div className="flex items-center gap-1.5 text-xs font-mono text-cyan-400 tracking-wider font-semibold border-b border-white/5 pb-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>METALLIC FLAKES & SPARKLES</span>
                </div>

                {/* Sparkle brightness */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-zinc-400">SPARKLE INCIDENCE REFRACTION</span>
                    <span className="text-white font-medium">{settings.sparkleBrightness.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.10"
                    max="3.00"
                    step="0.05"
                    value={settings.sparkleBrightness}
                    onChange={e => updateSetting('sparkleBrightness', parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
                </div>

                {/* Sparkle size */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-zinc-400">GLARE APERTURE DIAMETER</span>
                    <span className="text-white font-medium">{settings.sparkleSize.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.20"
                    max="4.50"
                    step="0.10"
                    value={settings.sparkleSize}
                    onChange={e => updateSetting('sparkleSize', parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
                </div>
              </div>

              {/* Camera zoom & Distortion */}
              <div className="space-y-4">
                <div className="flex items-center gap-1.5 text-xs font-mono text-cyan-400 tracking-wider font-semibold border-b border-white/5 pb-1">
                  <Camera className="w-3.5 h-3.5" />
                  <span>OPTICAL PROJECTIONS</span>
                </div>

                {/* Camera zoom */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-zinc-400">FIELD-OF-VIEW ZOOM</span>
                    <span className="text-white font-medium">{settings.cameraZoom.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.25"
                    max="3.00"
                    step="0.05"
                    value={settings.cameraZoom}
                    onChange={e => updateSetting('cameraZoom', parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
                </div>

                {/* Tunnel travel speed */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-zinc-400">DEPTH TUNNEL PROGRESSION</span>
                    <span className="text-white font-medium">{settings.tunnelSpeed.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.00"
                    max="4.00"
                    step="0.05"
                    value={settings.tunnelSpeed}
                    onChange={e => updateSetting('tunnelSpeed', parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
                </div>

                {/* Vortex Twist */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-zinc-400">COORDINATE ANGULAR TWIST</span>
                    <span className="text-white font-medium">{settings.vortexWrap.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.00"
                    max="3.00"
                    step="0.05"
                    value={settings.vortexWrap}
                    onChange={e => updateSetting('vortexWrap', parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: AUDIO SYNC & ANALYSIS */}
          {activeTab === 'audio' && (
            <div className="space-y-5 animate-fadeIn">
              
              {/* Select Audio Source */}
              <div className="space-y-3">
                <span className="text-[10px] text-zinc-400 font-mono tracking-wider block">CHOOSE LIVE SIGNAL SOURCE</span>
                <div className="flex flex-col gap-2">
                  
                  {/* Demo Autopilot Input */}
                  <button
                    onClick={() => setAudioSource('demo')}
                    className={`p-3 rounded-xl border flex items-center justify-between text-left cursor-pointer transition-all ${
                      audioSource === 'demo' ? 'border-cyan-500 bg-cyan-950/20' : 'border-white/5 bg-black/40 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Tv className="w-4 h-4 text-cyan-400" />
                      <div>
                        <p className="text-xs font-semibold text-white">AUTOPILOT PREVIEW</p>
                        <p className="text-[9px] text-white/40 font-mono mt-0.5">Procedural oscillator (Recommended default)</p>
                      </div>
                    </div>
                  </button>

                  {/* Microphone Input */}
                  <button
                    onClick={onMicActivate}
                    className={`p-3 rounded-xl border flex items-center justify-between text-left cursor-pointer transition-all ${
                      audioSource === 'mic' ? 'border-cyan-500 bg-cyan-950/20' : 'border-white/5 bg-black/40 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Mic2 className="w-4 h-4 text-rose-400 animate-pulse" />
                      <div>
                        <p className="text-xs font-semibold text-white">LIVE MICROPHONE</p>
                        <p className="text-[9px] text-white/40 font-mono mt-0.5">Capture laptop/room acoustics via Web Audio</p>
                      </div>
                    </div>
                  </button>

                  {/* File Upload Input */}
                  <div
                    className={`p-3 rounded-xl border flex flex-col gap-3 transition-all ${
                      audioSource === 'file' ? 'border-cyan-500 bg-cyan-950/20' : 'border-white/5 bg-black/40'
                    }`}
                  >
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-2.5 cursor-pointer hover:opacity-80 transition-all"
                    >
                      <FileAudio className="w-4 h-4 text-emerald-400" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-white flex items-center gap-1.5">
                          UPLOAD VJ SOUNDTRACK
                          <FolderOpen className="w-3 h-3 text-white/40" />
                        </p>
                        <p className="text-[9px] text-white/40 font-mono mt-0.5 truncate">
                          {fileName || 'Select high-quality MP3 / FLAC audio file'}
                        </p>
                      </div>
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="audio/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />

                    {/* Integrated mini music player controls */}
                    {fileName && (
                      <div className="flex items-center gap-2.5 border-t border-white/10 pt-2.5 justify-between">
                        <button
                          onClick={togglePlayFile}
                          className="flex items-center justify-center w-7 h-7 rounded-lg bg-white/10 hover:bg-white/15 text-white transition-all cursor-pointer select-none border border-white/10 shrink-0"
                          title="Play / Pause File"
                        >
                          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-white" />}
                        </button>
                        <div className="flex-1 min-w-0">
                          <marquee className="text-[9px] text-white/60 font-mono tracking-wider whitespace-nowrap overflow-hidden">
                            PLAYING: {fileName}
                          </marquee>
                        </div>
                      </div>
                    )}
                  </div>

                </div>
              </div>

              {/* Reactivity Parameters */}
              <div className="space-y-4">
                <div className="flex items-center gap-1.5 text-xs font-mono text-cyan-400 tracking-wider font-semibold border-b border-white/5 pb-1">
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>SPECTRUM SENSITIVITY SCALE</span>
                </div>

                {/* Master Sensitivity */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-zinc-400">MASTER AUDIO GAIN SENSITIVITY</span>
                    <span className="text-white font-medium">{settings.sensitivity.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.10"
                    max="3.00"
                    step="0.05"
                    value={settings.sensitivity}
                    onChange={e => updateSetting('sensitivity', parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
                </div>

                {/* Bass Reactivity */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-zinc-400">BASS STRETCH REACTIVITY (FLUID WIDTH)</span>
                    <span className="text-white font-medium">{settings.bassReactivity.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.10"
                    max="2.50"
                    step="0.05"
                    value={settings.bassReactivity}
                    onChange={e => updateSetting('bassReactivity', parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
                </div>

                {/* Treble Reactivity */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-zinc-400">TREBLE SPARKS REACTIVITY (BURSTS)</span>
                    <span className="text-white font-medium">{settings.trebleReactivity.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.10"
                    max="3.00"
                    step="0.05"
                    value={settings.trebleReactivity}
                    onChange={e => updateSetting('trebleReactivity', parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: OVERLAYS */}
          {activeTab === 'overlay' && (
            <div className="space-y-5 animate-fadeIn">
              
              <div className="space-y-4">
                <div className="flex items-center gap-1.5 text-xs font-mono text-cyan-400 tracking-wider font-semibold border-b border-white/5 pb-1">
                  <Sliders className="w-3.5 h-3.5" />
                  <span>HUD CARD ADJUSTERS</span>
                </div>

                {/* Title Text input */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-zinc-400 tracking-wider">CUSTOM TEXT TITLE</label>
                  <input
                    type="text"
                    maxLength={32}
                    value={settings.titleText}
                    onChange={e => updateSetting('titleText', e.target.value)}
                    className="w-full bg-black/60 border border-white/10 focus:border-cyan-500 outline-none rounded-lg px-3 py-2 text-xs font-mono text-white transition-all"
                    placeholder="E.g., LIQUID STAR_STATION_04"
                  />
                </div>

                {/* Title Font Size */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-zinc-400">OVERLAY FONT SIZE</span>
                    <span className="text-white font-medium">{settings.titleFontSize}px</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="22"
                    step="1"
                    value={settings.titleFontSize}
                    onChange={e => updateSetting('titleFontSize', parseInt(e.target.value))}
                    className="w-full h-1.5 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
                </div>

                {/* Glitch Strength */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-zinc-400">STOCHASTIC GLITCH TENSION</span>
                    <span className="text-white font-medium">{settings.glitchStrength.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.00"
                    max="1.00"
                    step="0.05"
                    value={settings.glitchStrength}
                    onChange={e => updateSetting('glitchStrength', parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
                </div>

                {/* Show/Hide HUD Toggle */}
                <div className="flex items-center justify-between p-3 bg-cyan-950/10 border border-[#00d1ff]/20 rounded-xl shadow-[0_0_15px_rgba(0,209,255,0.05)]">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] text-[#00d1ff] font-mono tracking-wider font-bold">SHOW HUD OVERLAY CARD</span>
                    <span className="text-[8px] text-zinc-400 font-mono">Control-deck frequency feedback card overlay</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.showHUD}
                    onChange={e => updateSetting('showHUD', e.target.checked)}
                    className="w-4 h-4 rounded text-cyan-600 focus:ring-cyan-500 border-zinc-700 bg-zinc-900 cursor-pointer"
                  />
                </div>

                {/* Scanline CRT FX Toggle */}
                <div className="flex items-center justify-between p-3 bg-black/40 border border-white/5 rounded-xl">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] text-white font-mono tracking-wider">CRT DESTRUCTIVE SCANLINES</span>
                    <span className="text-[8px] text-zinc-500 font-mono">Impose digital noise overlays on Left tag</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.showScanlines}
                    onChange={e => updateSetting('showScanlines', e.target.checked)}
                    className="w-4 h-4 rounded text-cyan-600 focus:ring-cyan-500 border-zinc-700 bg-zinc-900 cursor-pointer"
                  />
                </div>
              </div>

              {/* Swiss design tip box */}
              <div className="p-3.5 bg-cyan-950/10 border border-cyan-500/10 rounded-xl space-y-1.5 flex gap-2.5">
                <Info className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="text-[10px] font-mono font-semibold text-white/90 block uppercase">VJ LIVE TIP</span>
                  <p className="text-[9px] text-zinc-400 leading-relaxed font-light">
                    For high-friction sensory synchronization, switch to <span className="text-cyan-400">Live Microphone</span> inside a loud room or hook up an auxiliary mixer input directly to capture and refract custom kickdrums live on stage!
                  </p>
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Footer info brand */}
        <div className="p-3 bg-black border-t border-white/5 text-[8px] font-mono text-white/20 shrink-0 flex justify-between items-center">
          <span>SPECIFICATION TYPE: LIQUID_VJ_01</span>
          <span>SYSTEM_OK</span>
        </div>

      </div>
    </div>
  );
}
