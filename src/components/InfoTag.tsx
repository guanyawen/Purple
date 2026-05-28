/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useRef } from 'react';
import { VJSettings } from '../types';
import { AudioAnalyser } from '../utils/audio';

interface InfoTagProps {
  settings: VJSettings;
  analyser: AudioAnalyser;
}

export default function InfoTag({ settings, analyser }: InfoTagProps) {
  const [fps, setFps] = useState(60);
  const [glitchActive, setGlitchActive] = useState(false);
  const [timeStr, setTimeStr] = useState('19:06:37');
  const [wavePath, setWavePath] = useState('M 0 15 L 120 15');
  const lastTimeRef = useRef(performance.now());
  const framesRef = useRef(0);

  // FPS tracking & Glitch timing simulations
  useEffect(() => {
    let active = true;

    const tick = () => {
      if (!active) return;
      framesRef.current++;
      const now = performance.now();
      
      // Update FPS every second
      if (now - lastTimeRef.current >= 1000) {
        setFps(Math.round((framesRef.current * 1000) / (now - lastTimeRef.current)));
        framesRef.current = 0;
        lastTimeRef.current = now;
      }

      // Live Time (formatted nicely)
      const date = new Date();
      const pad = (n: number) => n.toString().padStart(2, '0');
      setTimeStr(`${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`);

      // Sound reactive glitch chance
      // If treble spike occurs, occasionally trigger a brief visual micro-glitch (flicker)
      if (analyser.treble * settings.glitchStrength > 0.8 && Math.random() > 0.85) {
        setGlitchActive(true);
        setTimeout(() => setGlitchActive(false), 90 + Math.random() * 120);
      } else if (Math.random() > 0.99) {
        // Occasional ambient glitch
        setGlitchActive(true);
        setTimeout(() => setGlitchActive(false), 150);
      }

      // Fetch actual raw audio waveform from Analyser buffer and map to SVG polyline
      const rawWave = analyser.getRawWaveform();
      if (rawWave && rawWave.length > 0) {
        // Sample down to 12 points for clean mini-oscilloscope curves
        const pointsCount = 12;
        const segmentWidth = 120 / (pointsCount - 1);
        let pathStr = '';
        
        for (let i = 0; i < pointsCount; i++) {
          const arrIdx = Math.floor((i / (pointsCount - 1)) * (rawWave.length - 1));
          // normalize sample value -0.5 to 0.5 mapped to Y coordinates [2, 28] on our 30px micro-canvas
          const val = rawWave[arrIdx]; 
          const y = 15 + val * 12 * (1.0 + analyser.volume * 2.0); // expand amplitude slightly for visual effect
          const x = i * segmentWidth;
          if (i === 0) {
            pathStr += `M ${x.toFixed(1)} ${y.toFixed(1)}`;
          } else {
            pathStr += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
          }
        }
        setWavePath(pathStr);
      } else {
        // Fallback pulsing flat-line
        const yPulse = 15 + Math.sin(performance.now() * 0.015) * 1.5;
        setWavePath(`M 0 ${yPulse.toFixed(1)} L 120 ${yPulse.toFixed(1)}`);
      }

      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
    return () => {
      active = false;
    };
  }, [analyser, settings.glitchStrength]);

  const soundVolumePercent = Math.min(100, Math.round(analyser.volume * 100));

  return (
    <div
      id="vj-info-hud-floating-tag"
      className={`absolute left-6 md:left-10 bottom-8 max-w-[280px] md:max-w-[320px] font-mono text-white/90 z-20 pointer-events-none transition-all duration-300 select-none ${
        glitchActive ? 'translate-x-1.5 translate-y-[-1px] text-cyan-400 opacity-95 blur-[0.3px]' : ''
      }`}
    >
      {/* Decorative vertical scanning glow line */}
      {settings.showScanlines && (
        <div className="absolute inset-0 bg-linear-to-b from-transparent via-white/5 to-transparent bg-[size:100%_4px] pointer-events-none rounded-lg border border-white/5 text-shadow-[0_1px_4px_rgba(255,255,255,0.15)]" />
      )}

      <div className="flex flex-col gap-2 p-3.5 backdrop-blur-md bg-[rgba(0,209,255,0.05)] rounded-r-lg border-l-2 border-l-[#00d1ff] border-y border-r border-[#00d1ff]/15 shadow-2xl relative overflow-hidden">
        {/* Absolute header accent lights */}
        <div className="flex items-center justify-between border-b border-[#00d1ff]/15 pb-2">
          <div className="flex items-center gap-1.5 font-mono">
            <span className={`inline-block w-1.5 h-1.5 rounded-full ${analyser.volume > 0.5 ? 'bg-rose-500 animate-ping' : 'bg-[#00d1ff]'}`} />
            <span className="text-[9px] text-[#00d1ff] tracking-widest uppercase font-bold">SYSTEM_STATUS: ACTIVE</span>
          </div>
          <span className="text-[9px] text-white/40 tracking-wider font-mono">SR: 44.1kHz</span>
        </div>

        {/* Dynamic Title Header (With responsive sizing and slight glitch effects) */}
        <div className="py-1">
          <div className="text-[8px] text-white/50 uppercase font-mono tracking-widest leading-none mb-1">CURRENT_VISUAL_LAB</div>
          <h1
            id="vj-title-label-element"
            style={{ fontSize: `${settings.titleFontSize}px` }} 
            className="font-sans font-bold leading-tight uppercase tracking-wider break-words text-white drop-shadow-[0_2px_10px_rgba(0,209,255,0.4)]"
          >
            {settings.titleText || 'LIQUID_HOLO_VJ'}
          </h1>
        </div>

        {/* Real-time reactive Audio Oscilloscope Waveform */}
        <div className="flex flex-col gap-1.5 mt-1 border-t border-[#00d1ff]/10 pt-2">
          <div className="flex justify-between items-center text-[9px] text-white/40 font-mono">
            <span>SOUND WAVEFORM_BUFFER_1024ms</span>
            <span className="text-[10px] text-[#00d1ff] tabular-nums font-bold">AMP: {soundVolumePercent}%</span>
          </div>
          <div className="h-8 bg-black/60 rounded border border-[#00d1ff]/15 flex items-center justify-center p-1 relative overflow-hidden">
            <svg className="w-full h-full" viewBox="0 0 120 30" preserveAspectRatio="none">
              <path
                d={wavePath}
                fill="none"
                stroke={glitchActive ? '#00d1ff' : '#00d1ff'} 
                strokeWidth={glitchActive ? '1.8' : '1.2'}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-all duration-75 text-shadow-[0_0_8px_rgba(0,209,255,1)]"
              />
            </svg>
            <div className="absolute inset-0 bg-radial-gradient from-transparent to-black/30 pointer-events-none" />
          </div>
        </div>

        {/* Informational Subtitles */}
        <div className="grid grid-cols-2 gap-x-2 gap-y-1 mt-1 text-[9px] text-zinc-300 font-mono tracking-wider">
          <div className="flex flex-col">
            <span className="text-[#00d1ff]/50 text-[8px] uppercase">TIMECODE</span>
            <span className="text-white font-medium tabular-nums">{timeStr}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[#00d1ff]/50 text-[8px] uppercase">BPM REF</span>
            <span className="text-white font-medium truncate uppercase">
              {analyser.bass > 0.8 ? '124.00_BASS' : '124.00_AUTO'}
            </span>
          </div>
          <div className="flex flex-col mt-0.5">
            <span className="text-[#00d1ff]/50 text-[8px] uppercase">COORDS_MATRIX</span>
            <span className="text-white tabular-nums uppercase">ZOOM_{settings.cameraZoom.toFixed(1)}X</span>
          </div>
          <div className="flex flex-col mt-0.5">
            <span className="text-[#00d1ff]/50 text-[8px] uppercase">FLUID DYN</span>
            <span className="text-white tabular-nums">SPD_{settings.flowSpeed.toFixed(1)}</span>
          </div>
        </div>

        {/* Cyber bottom decoration index */}
        <div className="mt-1 flex justify-between items-center text-[7px] text-white/30 border-t border-[#00d1ff]/10 pt-1.5 font-mono">
          <span>HOLO-STREAM-v1.0</span>
          <span className="text-[#00d1ff] animate-pulse">VJ_ENG_CONNECTED</span>
        </div>
      </div>
    </div>
  );
}
