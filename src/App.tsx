/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { VJSettings, AudioSourceType } from './types';
import { AudioAnalyser } from './utils/audio';
import VJCanvas from './components/VJCanvas';
import InfoTag from './components/InfoTag';
import ControlPanel from './components/ControlPanel';
import { Activity, Power, HelpCircle, X } from 'lucide-react';

export default function App() {
  // 1. Initialise master settings
  const [settings, setSettings] = useState<VJSettings>({
    primaryColor: '#ffffff',     // Liquid chrome silver
    secondaryColor: '#0a0a1f',   // Deep ink
    accentColor: '#00e1ff',      // Electric cyan
    brightness: 1.0,
    noiseDensity: 1.5,
    flowSpeed: 0.85,
    voidSize: 1.3,
    refractionStrength: 3.2,
    particleCount: 600,
    sparkleSize: 1.6,
    sparkleBrightness: 1.8,
    cameraZoom: 0.8,
    tunnelSpeed: 1.0,
    vortexWrap: 0.0,
    sensitivity: 1.25,
    bassReactivity: 1.2,
    trebleReactivity: 1.4,
    titleText: 'E_NEBULA_STREAM_04',
    titleFontSize: 14,
    glitchStrength: 0.45,
    showScanlines: true,
    showHUD: false
  });

  // 2. Audio source tracking
  const [audioSource, setAudioSource] = useState<AudioSourceType>('demo');
  const [isEngineEngaged, setIsEngineEngaged] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showQuickHelp, setShowQuickHelp] = useState(false);

  // References for singleton instances
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const analyser = useMemo(() => new AudioAnalyser(), []);

  // Update full screen state listener
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, []);

  // Sync state transitions of source managers
  const handleSourceChange = (source: AudioSourceType) => {
    setAudioSource(source);
    if (source === 'demo') {
      analyser.useDemo();
    } else if (source === 'file' && audioRef.current) {
      analyser.useFile(audioRef.current);
    }
  };

  // Launch microphone permissions
  const handleMicActivate = async () => {
    const success = await analyser.useMicrophone();
    if (success) {
      setAudioSource('mic');
    } else {
      alert('Could not activate microphone. Please grant permission inside your browser address bar.');
    }
  };

  // Engaging the main contextual loops
  const engageEngine = () => {
    setIsEngineEngaged(true);
    // Unmute the context under user movement
    analyser.useDemo();
  };

  // Request fullscreen
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error('Error entering fullscreen:', err);
      });
    } else {
      document.exitFullscreen();
    }
  };

  // Cleanup Web Audio handles safely
  useEffect(() => {
    return () => {
      analyser.destroy();
    };
  }, [analyser]);

  return (
    <div id="vj-canvas-viewport" className="relative w-screen h-screen overflow-hidden bg-black text-white select-none">
      
      {/* Invisible HTML5 Audio player for uploaded sound loops */}
      <audio
        ref={audioRef}
        className="hidden"
        crossOrigin="anonymous"
        loop
        onPlay={() => setAudioSource('file')}
      />

      {/* Render the core WebGL Fluid Canvas */}
      <VJCanvas settings={settings} analyser={analyser} />

      {/* Floating HUD Information Labels on the left bottom */}
      {isEngineEngaged && settings.showHUD && (
        <InfoTag settings={settings} analyser={analyser} />
      )}

      {/* VJ Sliding Controller Dock */}
      {isEngineEngaged && (
        <ControlPanel
          settings={settings}
          setSettings={setSettings}
          audioSource={audioSource}
          setAudioSource={handleSourceChange}
          audioRef={audioRef}
          isFullscreen={isFullscreen}
          toggleFullscreen={toggleFullscreen}
          onMicActivate={handleMicActivate}
        />
      )}

      {/* Landing Entry Gate (Resolves Web Audio Autoplay blockage and adds high cyber styling) */}
      {!isEngineEngaged && (
        <div className="absolute inset-0 z-55 flex flex-col items-center justify-center bg-black/60 backdrop-blur-md">
          <div className="absolute inset-0 bg-radial-gradient from-transparent via-black/40 to-black pointer-events-none" />
          
          <div className="max-w-lg w-full px-6 flex flex-col items-center gap-6 text-center z-10 scale-95 md:scale-100 animate-fadeIn">
            {/* Cyber Sigil Icon */}
            <div className="w-16 h-16 rounded-full border border-cyan-500/20 bg-cyan-950/10 flex items-center justify-center relative shadow-[0_0_30px_rgba(6,182,212,0.15)]">
              <span className="absolute inset-0 rounded-full border border-cyan-500/10 animate-ping opacity-60" />
              <Activity className="w-7 h-7 text-cyan-400" />
            </div>

            {/* Swiss minimalist title and description */}
            <div className="space-y-2.5">
              <h1 className="font-sans font-black tracking-widest text-[22px] md:text-[28px] uppercase text-white">
                HOLOGRAPHIC VJ
              </h1>
              <div className="h-px bg-linear-to-r from-transparent via-cyan-500/40 to-transparent w-36 mx-auto" />
              <p className="text-xs text-zinc-400 font-light max-w-sm mx-auto leading-relaxed">
                现场交互式流体能谱感应机箱。主通道呈纵向“深黑背景液化星云流”，根据实时音浪频谱膨胀聚聚。
              </p>
            </div>

            {/* Click to Engage */}
            <button
              id="vj-engage-system-button"
              onClick={engageEngine}
              className="group flex items-center justify-center gap-2.5 px-8 py-3.5 bg-cyan-950/30 hover:bg-cyan-950/50 border border-cyan-500/40 hover:border-cyan-400 rounded-full text-xs font-mono font-semibold text-cyan-300 hover:text-white transition-all duration-300 shadow-[0_0_20px_rgba(6,182,212,0.1)] cursor-pointer"
            >
              <Power className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
              ENGAGE VJ SYSTEM
            </button>

            {/* Micro aesthetic specs */}
            <p className="text-[9px] text-zinc-600 font-mono tracking-widest uppercase mt-4">
              RENDER_ENGINE: WEBGL2_CORE // FRAME_LOCK: 60FPS
            </p>
          </div>
        </div>
      )}

      {/* Desktop Quick-Help Trigger Button (Top Left) */}
      {isEngineEngaged && (
        <button
          onClick={() => setShowQuickHelp(true)}
          className="absolute top-5 left-5 z-20 p-2 bg-black/40 hover:bg-black/60 border border-white/10 hover:border-white/20 rounded-lg text-white/50 hover:text-white transition-all cursor-pointer shadow-lg"
          title="Show Performance Info"
        >
          <HelpCircle className="w-4.5 h-4.5" />
        </button>
      )}

      {/* Quick Help Dialog */}
      {showQuickHelp && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="max-w-md w-full bg-zinc-950 border border-white/10 rounded-xl p-5 relative shadow-2xl space-y-4">
            <button
              onClick={() => setShowQuickHelp(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <Activity className="w-4.5 h-4.5 text-cyan-400" />
              <h3 className="font-sans font-bold text-sm tracking-wider uppercase text-white">
                VJ LIVE GUIDE // 现场演职指引
              </h3>
            </div>

            <div className="space-y-3.5 text-xs text-zinc-400 leading-relaxed font-light">
              <p>
                这款高级 VJ 动态网页支持两种主要交互控制，协助您在音乐演出现场或个人投影空间进行实时视觉控制。
              </p>
              
              <div className="bg-black/40 border border-white/5 rounded-lg p-3 space-y-2">
                <p className="font-mono text-[10px] text-cyan-400 font-semibold uppercase">● 音频同步逻辑</p>
                <p className="text-[11px]">
                  <strong>低频 (Bass / 0-200Hz):</strong> 膨胀与收缩中央星云液态通道，使流体力学跟随着大提琴、鼓点实时变大或回缩。
                </p>
                <p className="text-[11px]">
                  <strong>中高频 (Treble / 1.5kHz+):</strong> 激发微观闪烁金属碎粒、并加强粒子的飞散速度与 HUD 高度闪烁。
                </p>
              </div>

              <div className="bg-black/40 border border-white/5 rounded-lg p-3 space-y-2">
                <p className="font-mono text-[10px] text-cyan-400 font-semibold uppercase">● 控台手势技巧</p>
                <p className="text-[11px]">
                  1. 利用<strong>折叠栏 (Collapse)</strong> 彻底隐藏控制台，以便最大化屏幕投影。
                </p>
                <p className="text-[11px]">
                  2. 支持上传任何本地电子乐 MP3 音轨；或直接使用<strong>星云河流</strong>等 4 个高雅预设板，自适应适配电脑和手机全屏投影。
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowQuickHelp(false)}
              className="w-full py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-mono text-xs rounded-lg transition-all cursor-pointer"
            >
              ACKNOWLEDGE // 收到
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
