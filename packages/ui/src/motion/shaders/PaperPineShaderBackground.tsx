"use client";

import React, { useEffect, useRef, useState } from "react";
import { useMotion } from "../MotionProvider";

const VERTEX_SHADER = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision mediump float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_pointer;
uniform float u_intensity;
uniform float u_variant;

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i + vec2(0.0, 0.0));
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    value += amp * noise(p);
    p = rot * p * 2.02;
    amp *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

  // Neutral Black/Gray + Cool Blue + Emerald + Amber Accent
  vec3 colBlack    = vec3(0.035, 0.035, 0.043); // #09090B
  vec3 colSlate    = vec3(0.095, 0.102, 0.125); // #181A20
  vec3 colBlue     = vec3(0.231, 0.510, 0.965); // #3B82F6
  vec3 colEmerald  = vec3(0.063, 0.725, 0.506); // #10B981
  vec3 colAmber    = vec3(0.961, 0.620, 0.043); // #F59E0B

  float speed = u_variant > 0.5 ? 0.13 : 0.07;
  float t = u_time * speed;

  vec2 q = vec2(
    fbm(p * 1.6 + vec2(0.0, t)),
    fbm(p * 1.6 + vec2(4.2, -t * 0.8))
  );
  float wash = fbm(p * 1.9 + q * 1.3 + vec2(t * 0.5, 0.0));

  // Pointer blue + amber aura
  vec2 ptr = vec2((u_pointer.x - 0.5) * aspect, (1.0 - u_pointer.y) - 0.5);
  float ptrDist = length(p - ptr);
  float ptrGlow = exp(-ptrDist * ptrDist * 4.5) * 0.24 * u_intensity;

  vec3 color = mix(colBlack, colSlate, smoothstep(0.20, 0.72, wash));
  color = mix(color, colBlue, smoothstep(0.55, 0.96, wash) * (u_variant > 0.5 ? 0.24 : 0.14));
  color += colEmerald * smoothstep(0.68, 0.98, wash) * (u_variant > 0.5 ? 0.12 : 0.06);

  // Pointer glow
  color = mix(color, colBlue, ptrGlow * 0.45);
  color += colAmber * exp(-ptrDist * ptrDist * 10.0) * 0.08 * u_intensity;

  // Crisp 32px coordinate grid
  vec2 pixelCoord = gl_FragCoord.xy;
  vec2 gridCell = mod(pixelCoord, 32.0);
  float gridLine = step(gridCell.x, 1.0) + step(gridCell.y, 1.0);
  float gridNode = step(gridCell.x, 2.0) * step(gridCell.y, 2.0);
  float gridMask = clamp(gridLine, 0.0, 1.0) * (1.0 - smoothstep(0.2, 1.0, length(p)));
  color = mix(color, colBlue, gridMask * (u_variant > 0.5 ? 0.12 : 0.07));
  color += colEmerald * gridNode * (u_variant > 0.5 ? 0.11 : 0.05) * (0.5 + 0.5 * sin(u_time * 1.6 + pixelCoord.x * 0.05));

  // Subtle floating amber/blue pixel sparks
  vec2 emberCell = floor((pixelCoord + vec2(0.0, -u_time * 24.0)) / 48.0);
  float emberRand = hash21(emberCell);
  if (emberRand > 0.984 && u_variant > 0.5) {
    vec2 local = fract((pixelCoord + vec2(0.0, -u_time * 24.0)) / 48.0);
    float spark = step(0.42, local.x) * step(local.x, 0.54) * step(0.42, local.y) * step(local.y, 0.54);
    color += colAmber * spark * 0.55 * u_intensity;
  }

  float edge = smoothstep(0.45, 1.25, length(p));
  color = mix(color, colBlack, edge * 0.58);

  float grain = (hash21(floor(pixelCoord * 0.5)) - 0.5) * 0.015;
  color += grain;
  color = mix(colBlack, color, u_intensity);

  gl_FragColor = vec4(color, 1.0);
}
`;

export function PaperPineShaderBackground({
  variant = "auth",
  className = "",
}: {
  variant?: "auth" | "landing" | "idle";
  className?: string;
}) {
  const { shadersEnabled } = useMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    if (!shadersEnabled || contextLost) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      powerPreference: "low-power",
    });
    if (!gl) {
      setContextLost(true);
      return;
    }

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return null;
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      setContextLost(true);
      return;
    }

    const prog = gl.createProgram();
    if (!prog) {
      setContextLost(true);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setContextLost(true);
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(prog, "a_position");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, "u_time");
    const uRes = gl.getUniformLocation(prog, "u_resolution");
    const uPtr = gl.getUniformLocation(prog, "u_pointer");
    const uInt = gl.getUniformLocation(prog, "u_intensity");
    const uVar = gl.getUniformLocation(prog, "u_variant");

    const variantNum = variant === "landing" ? 1.0 : variant === "idle" ? 2.0 : 0.0;
    let pointerX = 0.5;
    let pointerY = 0.5;
    let targetX = 0.5;
    let targetY = 0.5;
    let inView = true;
    let rafId = 0;
    let lastDraw = 0;
    const startTime = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };
    resize();

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX / Math.max(window.innerWidth, 1);
      targetY = e.clientY / Math.max(window.innerHeight, 1);
    };
    const onLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };

    const obs = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    obs.observe(canvas);

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    canvas.addEventListener("webglcontextlost", onLost);

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (document.hidden || !inView) return;
      if (now - lastDraw < 33) return;
      lastDraw = now;

      pointerX += (targetX - pointerX) * 0.05;
      pointerY += (targetY - pointerY) * 0.05;
      const elapsed = (now - startTime) / 1000;
      const intensity = Math.min(1, elapsed / 0.6);

      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uPtr, pointerX, pointerY);
      gl.uniform1f(uInt, intensity);
      gl.uniform1f(uVar, variantNum);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [shadersEnabled, contextLost, variant]);

  if (!shadersEnabled || contextLost) {
    return (
      <div
        aria-hidden="true"
        className={`paper-pine-fallback pointer-events-none fixed inset-0 -z-10 ${className}`}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 -z-10 h-full w-full ${className}`}
    />
  );
}
