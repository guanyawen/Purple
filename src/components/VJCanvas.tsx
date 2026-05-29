/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { VJSettings } from '../types';
import { AudioAnalyser } from '../utils/audio';

interface VJCanvasProps {
  settings: VJSettings;
  analyser: AudioAnalyser;
}

// Full Vertex Shader Source code
const VERTEX_SHADER_SOURCE = `
  attribute vec2 position;
  varying vec2 v_uv;
  void main() {
    v_uv = position * 0.5 + 0.5;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

// Exquisite WebGL VJ Liquid Shader
const FRAGMENT_SHADER_SOURCE = `
  precision highp float;
  varying vec2 v_uv;

  // Uniforms
  uniform vec2 u_resolution;
  uniform float u_time;
  
  // Audio inputs
  uniform float u_bass;
  uniform float u_mid;
  uniform float u_treble;
  uniform float u_bass_phase;
  uniform float u_treble_phase;
  
  // Aesthetic parameters
  uniform vec3 u_primary_color;
  uniform vec3 u_secondary_color;
  uniform vec3 u_accent_color;
  uniform float u_brightness;
  uniform float u_density;
  uniform float u_flow_speed;
  uniform float u_void_size;
  uniform float u_refraction;
  
  // Camera & Projection
  uniform float u_camera_zoom;
  uniform float u_tunnel_speed;
  uniform float u_vortex_wrap;

  // Particles
  uniform float u_sparkle_size;
  uniform float u_sparkle_brightness;
  uniform float u_particle_count;

  // Pseudo-random noise values
  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 ip = floor(p);
    vec2 fp = fract(p);
    fp = fp * fp * (3.0 - 2.0 * fp); // Hermite smoothing line
    
    float d0 = hash(ip);
    float d1 = hash(ip + vec2(1.0, 0.0));
    float d2 = hash(ip + vec2(0.0, 1.0));
    float d3 = hash(ip + vec2(1.0, 1.0));
    
    return mix(mix(d0, d1, fp.x), mix(d2, d3, fp.x), fp.y);
  }

  // Fractal Brownian Motion for swirling fluids
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    float shift = 100.0;
    // Rotate to reduce axial bias
    mat2 rot = mat2(cos(0.55), sin(0.55), -sin(0.55), cos(0.55));
    for (int i = 0; i < 5; ++i) {
      v += a * noise(p);
      p = rot * p * 2.0 + shift;
      a *= 0.5;
    }
    return v;
  }

  // Draw procedural stardust particles
  float drawParticle(vec2 uv, vec2 center, float size) {
    vec2 d = uv - center;
    float dist = length(d);
    // Exponential falloff for soft halo glows
    return exp(-dist * dist * (10.0 / (size + 0.0001)));
  }

  void main() {
    // Normalise viewport coordinates custom centering [-1.0, 1.0]
    vec2 uv = (gl_FragCoord.xy / u_resolution.xy) * 2.0 - 1.0;
    uv.x *= u_resolution.x / u_resolution.y;

    // Apply vortex warp angular twisting
    if (u_vortex_wrap > 0.0) {
      float angle = atan(uv.y, uv.x);
      float dist = length(uv);
      angle += sin(dist * 2.0 - u_time * 0.5) * u_vortex_wrap * 0.4;
      uv = vec2(cos(angle), sin(angle)) * dist;
    }

    // Camera traveling zoom in 3D-space
    vec2 uv_zoom = uv / (u_camera_zoom + u_bass * 0.12);

    // Compute polar coordinates to establish organic spiral rotation movement
    float radius_polar = length(uv_zoom);
    float angle_polar = atan(uv_zoom.y, uv_zoom.x);

    // Dynamic rotation angle accelerated by flow speed and bass phase triggers
    float rotation_offset = u_time * u_flow_speed * 0.22 + u_bass_phase * 0.12;
    float swirled_angle = angle_polar + rotation_offset + sin(radius_polar * 1.5 - u_time * 0.4) * 0.3;

    // Current audio energy drives detail density in both directions:
    // quiet passages relax into wider, sparse waves; peaks tighten into denser filaments.
    float density_breath = sin(u_time * 0.15) * 0.08; 
    float audio_energy = clamp(u_bass * 0.55 + u_mid * 0.3 + u_treble * 0.15, 0.0, 1.6);
    float audio_density = mix(0.55, 1.85, smoothstep(0.05, 1.15, audio_energy));
    float reactive_density = u_density * (audio_density + density_breath);

    // Dynamically expand coordinate system outwards with bass beats
    float radial_expansion = sin(radius_polar * 4.0 - u_time * 2.5 - u_bass_phase * 2.0) * (u_bass * 0.3);

    // Fluid coordinate generation following spiral vortex coordinates
    vec2 flow_coord = vec2(cos(swirled_angle), sin(swirled_angle)) * (radius_polar * reactive_density * (1.0 + radial_expansion));
    
    // Wrapped temporal tunnel progression to prevent coordinate drift and high-density precision pixelation
    float dispersion_direction = mod(u_time * u_tunnel_speed * 0.12, 62.83) - u_bass_phase * 0.18;
    flow_coord += vec2(cos(swirled_angle), sin(swirled_angle)) * dispersion_direction;

    // Double Domain Warping - the secret to liquid chrome organic stream
    vec2 warp1 = vec2(
      fbm(flow_coord + vec2(0.0, u_time * u_flow_speed * 0.08)),
      fbm(flow_coord + vec2(5.2, u_bass_phase * 0.1))
    );

    vec2 warp2 = vec2(
      fbm(flow_coord + 3.0 * warp1 + vec2(1.7, u_time * u_flow_speed * 0.05)),
      fbm(flow_coord + 3.0 * warp1 + vec2(8.3, u_treble_phase * 0.08))
    );

    // Compute central fluid energy river density
    float fluid_noise = fbm(flow_coord + 4.0 * warp2);

    // Radial central liquid channel profile (widened on bass triggers)
    float base_width = 3.5 / (0.15 + u_void_size + u_bass * 0.55);
    // Outward radiating ripples triggered by bass waves
    float outward_wave = sin(radius_polar * 6.5 - u_bass_phase * 2.2) * (u_bass * 0.15);
    float river_profile = exp(-abs(radius_polar - 0.4 - outward_wave) * base_width);
    // Add an secondary expanding halo layer that spreads to the outer edges on heavy beats
    river_profile += exp(-abs(radius_polar - (0.85 + u_bass * 0.35)) * (base_width * 1.6)) * (u_bass * 0.45);

    // Irregular stygian black holes (voids) carved into the river
    vec2 hole_coord = vec2(cos(swirled_angle), sin(swirled_angle)) * radius_polar * 2.0;
    hole_coord.y -= u_time * 0.3;
    float hole_noise1 = noise(hole_coord);
    float hole_noise2 = noise(hole_coord * 2.3 + vec2(3.1, u_time * 0.2));
    float combined_holes = smoothstep(0.42, 0.75, (hole_noise1 * 0.6 + hole_noise2 * 0.4));
    
    // Attenuated stream containing negative empty channels (with opacity/carve-depth reduced to 0.4 for semi-transparency)
    float active_river = river_profile * (1.0 - combined_holes * 0.4);

    // WebGL Normal estimation from fluid noise for realistic glass refractions
    vec2 eps = vec2(0.025, 0.0);
    float n_val = fbm(flow_coord + 4.0 * warp2);
    float n_x = fbm(flow_coord + 4.0 * warp2 + eps.xy) - n_val;
    float n_y = fbm(flow_coord + 4.0 * warp2 + eps.yx) - n_val;
    
    // Normal vector. The Z field represents the height profile or the glass index parameter
    vec3 normal = normalize(vec3(n_x * 1.5, n_y * 1.5, 0.08 / (0.1 + u_refraction)));

    // Metallic Specular Highlights (phong approximation)
    vec3 light_direction = normalize(vec3(0.4, 0.5, 1.0));
    vec3 view_direction = vec3(0.0, 0.0, 1.0);
    vec3 reflection = reflect(-light_direction, normal);
    float spec_highlight = pow(max(0.0, dot(reflection, view_direction)), 24.0) * active_river;

    // Procedural metallic flake micro-sparkles
    float sparkle_pattern = pow(hash(floor(flow_coord * 15.0)), 18.0) * hash(floor(flow_coord * 9.0 + vec2(10.0)));
    float glittering = sparkle_pattern * (0.1 + u_treble * 1.8) * active_river;

    // Layered floating holographic stardust in dynamic spiral orbital trajectories
    float particle_layer = 0.0;
    // Render 4 major particle streams inside shader for superior performance
    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      // Speed multiplier and unique layer offset
      float speed_multiplier = 0.55 + fi * 0.22;
      
      // Orbit angle rotates dynamically over time, influenced heavily by high frequency treble peaks
      float orbital_angle = u_time * speed_multiplier * 0.65 + fi * 1.57 + u_treble_phase * 0.08;
      // Radials contract and expand in a spiral tunnel projection, propelled outwards aggressively on treble spikes
      float radial_projection = fract(fi * 0.25 + u_time * 0.08 * speed_multiplier) * (1.5 + u_treble * 1.1);
      
      // Compute final orbiting particle position
      vec2 offset_p = vec2(cos(orbital_angle), sin(orbital_angle)) * radial_projection;
      
      float p_size = (u_sparkle_size * 0.01) * (1.0 + u_treble * 0.4);
      particle_layer += drawParticle(uv, offset_p, p_size) * (0.3 + u_treble * 0.7);
    }

    // Color mixing based on the holographic palette
    // Core river dark plasma
    vec3 neon_primary = u_primary_color * n_val * (1.0 + u_bass * 0.25);
    vec3 neon_secondary = u_secondary_color * (warp1.x * 0.6 + warp2.y * 0.4) * (1.0 + u_mid * 0.2);
    vec3 neon_accent = u_accent_color * warp1.y * 0.8;
    
    // Local reflection glows (brightened fallback for high transparency black shadow areas)
    vec3 liquid_stream_color = mix(vec3(0.03, 0.012, 0.055) * (1.0 + u_bass * 0.4), neon_secondary, active_river);
    liquid_stream_color += neon_primary * active_river * 0.75;
    liquid_stream_color += neon_accent * active_river * 0.45;

    // Specular reflections represent silver metallic luster
    vec3 silver_white = vec3(1.2) * spec_highlight * 0.8;
    vec3 golden = vec3(1.0, 0.8, 1.1) * glittering * u_sparkle_brightness * 1.5;

    // Mix together
    vec3 color_out = liquid_stream_color + silver_white + golden + (u_accent_color * particle_layer * u_sparkle_brightness * 0.35);

    // Add deep dark vignette fallback
    float vignette = 1.0 - smoothstep(0.4, 1.8, length(uv));
    color_out *= vignette;

    // Global Brightness multiplier
    color_out *= u_brightness;

    // Fine grain scanlines / pixel dust for VJ texture
    float random_grain = (hash(gl_FragCoord.xy * 0.03 + vec2(fract(u_time))) - 0.5) * 0.045;
    color_out += random_grain * (0.2 + u_treble * 0.8);

    gl_FragColor = vec4(clamp(color_out, vec3(0.0), vec3(1.0)), 1.0);
  }
`;

export default function VJCanvas({ settings, analyser }: VJCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const programRef = useRef<WebGLProgram | null>(null);
  const glRef = useRef<WebGLRenderingContext | null>(null);
  const timeRef = useRef<number>(0);
  const [shaderError, setShaderError] = useState<string | null>(null);

  // Parse Hex code into normalized RGB values
  const hexToRgb = (hex: string): [number, number, number] => {
    const cleaned = hex.replace('#', '');
    const r = parseInt(cleaned.substring(0, 2), 16) / 255.0;
    const g = parseInt(cleaned.substring(2, 4), 16) / 255.0;
    const b = parseInt(cleaned.substring(4, 6), 16) / 255.0;
    return [isNaN(r) ? 0.0 : r, isNaN(g) ? 0.0 : g, isNaN(b) ? 0.0 : b];
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Request WebGL Context
    const gl = canvas.getContext('webgl', { antialias: true, alpha: false });
    if (!gl) {
      setShaderError('Your browser or hardware does not support WebGL graphics rendering.');
      return;
    }
    glRef.current = gl;

    // Helper to compile shaders
    const compileShader = (source: string, type: number): WebGLShader | null => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const info = gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);
        console.error('Shader compilation error:', info);
        return null;
      }
      return shader;
    };

    // Compile Shader Program
    const vs = compileShader(VERTEX_SHADER_SOURCE, gl.VERTEX_SHADER);
    const fs = compileShader(FRAGMENT_SHADER_SOURCE, gl.FRAGMENT_SHADER);

    if (!vs || !fs) {
      setShaderError('Internal WebGL Program Compiler Error. Shader files did not compile correctly.');
      return;
    }

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setShaderError('WebGL linking error: ' + gl.getProgramInfoLog(program));
      return;
    }

    programRef.current = program;

    // Initialize viewport vertices setup (covering whole screen)
    const vertices = new Float32Array([
      -1.0, -1.0,
       1.0, -1.0,
      -1.0,  1.0,
      -1.0,  1.0,
       1.0, -1.0,
       1.0,  1.0,
    ]);

    const vertexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

    // Retrieve position attribute
    const positionLocation = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    // Set clear color
    gl.clearColor(0.0, 0.0, 0.0, 1.0);

    // Setup Resize Observer
    const handleResize = () => {
      const displayWidth = canvas.clientWidth;
      const displayHeight = canvas.clientHeight;

      if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
        canvas.width = displayWidth;
        canvas.height = displayHeight;
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }
    handleResize();

    setShaderError(null);

    return () => {
      resizeObserver.disconnect();
      if (vertexBuffer) gl.deleteBuffer(vertexBuffer);
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      if (program) gl.deleteProgram(program);
      glRef.current = null;
      programRef.current = null;
    };
  }, []);

  // Frame Loop
  useEffect(() => {
    const gl = glRef.current;
    const program = programRef.current;
    const canvas = canvasRef.current;
    if (!gl || !program || !canvas) return;

    let lastTimestamp = performance.now();

    const renderLoop = (timestamp: number) => {
      // Delta-time computation
      const dTime = (timestamp - lastTimestamp) / 1000.0;
      lastTimestamp = timestamp;

      // Limit jumps to prevent stuttering
      timeRef.current += Math.min(dTime, 0.05);

      // 1. Refresh audio parameters
      analyser.update(timeRef.current, settings.sensitivity);

      // 2. Adjust size if bounds changed
      const width = canvas.width;
      const height = canvas.height;

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);

      // 3. Bind uniform variables
      const setFloat = (name: string, value: number) => {
        const loc = gl.getUniformLocation(program, name);
        if (loc) gl.uniform1f(loc, value);
      };

      const setVec2 = (name: string, x: number, y: number) => {
        const loc = gl.getUniformLocation(program, name);
        if (loc) gl.uniform2f(loc, x, y);
      };

      const setVec3 = (name: string, r: number, g: number, b: number) => {
        const loc = gl.getUniformLocation(program, name);
        if (loc) gl.uniform3f(loc, r, g, b);
      };

      // Set environment parameters
      setVec2('u_resolution', width, height);
      setFloat('u_time', timeRef.current);

      // Set audio frequencies (scaled by settings reactivity variables)
      const bassVal = analyser.bass * settings.bassReactivity;
      const midVal = analyser.mid;
      const trebleVal = analyser.treble * settings.trebleReactivity;

      setFloat('u_bass', bassVal);
      setFloat('u_mid', midVal);
      setFloat('u_treble', trebleVal);
      setFloat('u_bass_phase', analyser.bassPhase);
      setFloat('u_treble_phase', analyser.treblePhase);

      // Set Aesthetic parameters
      const rgbPrimary = hexToRgb(settings.primaryColor);
      const rgbSecondary = hexToRgb(settings.secondaryColor);
      const rgbAccent = hexToRgb(settings.accentColor);

      setVec3('u_primary_color', rgbPrimary[0], rgbPrimary[1], rgbPrimary[2]);
      setVec3('u_secondary_color', rgbSecondary[0], rgbSecondary[1], rgbSecondary[2]);
      setVec3('u_accent_color', rgbAccent[0], rgbAccent[1], rgbAccent[2]);

      setFloat('u_brightness', settings.brightness);
      setFloat('u_density', settings.noiseDensity);
      setFloat('u_flow_speed', settings.flowSpeed);
      setFloat('u_void_size', settings.voidSize);
      setFloat('u_refraction', settings.refractionStrength);

      // Set projection parameters
      setFloat('u_camera_zoom', settings.cameraZoom);
      setFloat('u_tunnel_speed', settings.tunnelSpeed);
      setFloat('u_vortex_wrap', settings.vortexWrap);

      // Set particles
      setFloat('u_sparkle_size', settings.sparkleSize);
      setFloat('u_sparkle_brightness', settings.sparkleBrightness);
      setFloat('u_particle_count', settings.particleCount);

      // Execute shaders
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      animationFrameRef.current = requestAnimationFrame(renderLoop);
    };

    animationFrameRef.current = requestAnimationFrame(renderLoop);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [settings, analyser]);

  if (shaderError) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950 p-6 text-center text-zinc-400">
        <div className="max-w-md space-y-4 rounded-xl border border-rose-950/40 bg-rose-950/10 p-6 backdrop-blur-md">
          <p className="font-mono text-xs text-rose-500 uppercase tracking-widest font-semibold">
            WebGL Hardware Error
          </p>
          <p className="text-sm font-light text-zinc-300">
            {shaderError}
          </p>
          <div className="h-px bg-rose-950/40 w-full" />
          <p className="text-xs text-zinc-500 font-light leading-relaxed">
            Please make sure hardware acceleration is active in your browser settings and try refreshing.
          </p>
        </div>
      </div>
    );
  }

  return (
    <canvas
      id="vj-webgl-canvas"
      ref={canvasRef}
      className="absolute inset-0 w-full h-full block bg-black select-none pointer-events-none"
    />
  );
}
