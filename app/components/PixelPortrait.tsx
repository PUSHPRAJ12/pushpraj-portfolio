"use client";

import Image from "next/image";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useCallback, useEffect, useRef } from "react";

interface PixelPortraitProps {
  src: string;
  alt: string;
  targetRef: React.RefObject<HTMLElement | null>;
}

const FLOATING_PIXELS = [
  { x: -12, y: 10, size: 12, dx: -92, dy: -58, r: -48, color: "lime", hollow: false },
  { x: 102, y: 14, size: 14, dx: 96, dy: -46, r: 54, color: "terracotta", hollow: false },
  { x: -14, y: 42, size: 9, dx: -112, dy: 14, r: 36, color: "ivory", hollow: true },
  { x: 106, y: 48, size: 11, dx: 110, dy: 28, r: -44, color: "lime", hollow: true },
  { x: -8, y: 78, size: 15, dx: -84, dy: 68, r: 62, color: "terracotta", hollow: false },
  { x: 98, y: 82, size: 12, dx: 88, dy: 74, r: -56, color: "ivory", hollow: false },
  { x: 14, y: -7, size: 10, dx: -52, dy: -88, r: 42, color: "lime", hollow: false },
  { x: 80, y: -6, size: 12, dx: 58, dy: -84, r: -52, color: "terracotta", hollow: true },
  { x: 22, y: 103, size: 10, dx: -44, dy: 92, r: 34, color: "ivory", hollow: true },
  { x: 74, y: 102, size: 9, dx: 54, dy: 94, r: -38, color: "lime", hollow: false },
  { x: -19, y: 26, size: 6, dx: -124, dy: -22, r: 72, color: "terracotta", hollow: false },
  { x: 112, y: 31, size: 7, dx: 122, dy: -16, r: -68, color: "lime", hollow: false },
  { x: 46, y: -11, size: 8, dx: 6, dy: -102, r: 45, color: "ivory", hollow: false },
  { x: 50, y: 107, size: 7, dx: -10, dy: 104, r: -45, color: "terracotta", hollow: false },
  { x: -15, y: 62, size: 7, dx: -106, dy: 42, r: -60, color: "lime", hollow: false },
  { x: 109, y: 68, size: 8, dx: 104, dy: 48, r: 64, color: "terracotta", hollow: true },
] as const;

function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function hash1d(n: number): number {
  const s = Math.sin(n * 91.3458) * 47453.5453;
  return s - Math.floor(s);
}

function FloatingPixel({
  pixel,
  progress,
}: {
  pixel: (typeof FLOATING_PIXELS)[number];
  progress: ReturnType<typeof useSpring>;
}) {
  const tx = useTransform(progress, [0, 0.2, 1], [0, pixel.dx * 0.2, pixel.dx]);
  const ty = useTransform(progress, [0, 0.2, 1], [0, pixel.dy * 0.2, pixel.dy]);
  const rotate = useTransform(progress, [0, 1], [0, pixel.r * 2.2]);
  const opacity = useTransform(progress, [0, 0.08, 0.62, 1], [0.25, 0.92, 1, 0.08]);
  const scale = useTransform(progress, [0, 0.42, 1], [0.7, 1.38, 0.35]);

  return (
    <motion.span
      aria-hidden="true"
      className={`floatingPixel pixel-${pixel.color}${pixel.hollow ? " pixel-hollow" : ""}`}
      style={{
        left: `${pixel.x}%`,
        top: `${pixel.y}%`,
        width: pixel.size,
        height: pixel.size,
        x: tx,
        y: ty,
        rotate,
        opacity,
        scale,
      }}
    />
  );
}

export default function PixelPortrait({ src, alt, targetRef }: PixelPortraitProps) {
  const prefersReducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const pxReadoutRef = useRef<HTMLSpanElement | null>(null);
  const gridReadoutRef = useRef<HTMLSpanElement | null>(null);
  const statusBarRef = useRef<HTMLSpanElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const stateRef = useRef({
    progress: 0,
    cursorX: 0.5,
    cursorY: 0.5,
    hover: 0,
  });

  // Scroll-linked Framer Motion progress
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start start", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 25,
    mass: 0.35,
  });

  // Interactive 3D tilt & pointer lens
  const rawPointerX = useMotionValue(0.5);
  const rawPointerY = useMotionValue(0.5);
  const rawHover = useMotionValue(0);

  const pointerX = useSpring(rawPointerX, { stiffness: 180, damping: 24 });
  const pointerY = useSpring(rawPointerY, { stiffness: 180, damping: 24 });
  const hoverSpring = useSpring(rawHover, { stiffness: 160, damping: 22 });

  const tiltY = useTransform(pointerX, [0, 1], [-8, 8]);
  const tiltX = useTransform(pointerY, [0, 1], [8, -8]);

  // Frame scroll transforms
  const frameY = useTransform(smoothProgress, [0, 1], [0, 74]);
  const frameScale = useTransform(smoothProgress, [0, 0.65, 1], [1, 0.94, 0.86]);
  const frameRotateZ = useTransform(smoothProgress, [0, 1], [0, -3.5]);

  // Seamless sharp-image -> canvas handoff
  const imageScale = useTransform(smoothProgress, [0, 1], [1.14, 1.18]);
  const imageOpacity = useTransform(smoothProgress, [0.06, 0.2], [1, 0]);
  const imageFilter = useTransform(
    smoothProgress,
    [0, 0.5, 1],
    [
      "grayscale(0.06) contrast(1.04) brightness(0.98)",
      "grayscale(0.32) contrast(1.12) brightness(0.94)",
      "grayscale(0.72) contrast(1.24) brightness(0.86)",
    ],
  );
  const canvasOpacity = useTransform(
    [smoothProgress, hoverSpring],
    ([p, h]) => {
      const pv = p as number;
      const hv = h as number;
      return Math.min(1, Math.max(pv * 9, hv * 0.96));
    },
  );

  // Orbit ring & viewfinder corners expand on scroll
  const ringRotate = useTransform(smoothProgress, [0, 1], [0, 62]);
  const ringScale = useTransform(smoothProgress, [0, 0.55, 1], [1, 1.07, 1.15]);
  const gridOpacity = useTransform(smoothProgress, [0, 0.22, 0.85], [0, 0.2, 0.45]);
  const cornerSpread = useTransform(smoothProgress, [0, 1], [0, 16]);
  const cornerNeg = useTransform(cornerSpread, (v) => -v);

  // Sweeping scan beam tied to scroll progress
  const scanTop = useTransform(smoothProgress, [0.04, 0.9], ["-8%", "108%"]);
  const scanOpacity = useTransform(
    smoothProgress,
    [0, 0.06, 0.5, 0.88, 1],
    [0, 0.92, 1, 0.65, 0],
  );

  const renderCanvas = useCallback(() => {
    rafRef.current = null;
    const canvas = canvasRef.current;
    const offscreen = offscreenRef.current;
    const img = imageRef.current;
    if (!canvas || !offscreen || !img || !img.complete || img.naturalWidth === 0) return;

    const ctx = canvas.getContext("2d");
    const offCtx = offscreen.getContext("2d", { willReadFrequently: true });
    if (!ctx || !offCtx) return;

    const { progress, cursorX, cursorY, hover } = stateRef.current;
    const size = canvas.width;
    ctx.clearRect(0, 0, size, size);

    // Block size ramps cleanly with scroll progress
    const eased = Math.pow(Math.min(Math.max((progress - 0.025) / 0.92, 0), 1), 1.3);
    const blockSize = Math.max(1, Math.round(1 + eased * 26));
    const effectiveCols =
      progress < 0.03 && hover > 0.05
        ? 42
        : Math.max(9, Math.floor(size / Math.max(blockSize, 2)));

    if (pxReadoutRef.current) {
      const displayPx = progress < 0.03 && hover > 0.15 ? "LN" : String(blockSize).padStart(2, "0");
      pxReadoutRef.current.textContent = `PX // ${displayPx}`;
    }
    if (gridReadoutRef.current) {
      gridReadoutRef.current.textContent = `${effectiveCols}×${effectiveCols}`;
    }
    if (statusBarRef.current) {
      statusBarRef.current.style.transform = `scaleX(${Math.min(Math.max(progress, hover * 0.18, 0.05), 1)})`;
    }

    if (progress < 0.02 && hover < 0.03) return;

    // Sample portrait cropped exactly to match CSS scale(1.14)
    const cropMargin = img.naturalWidth * 0.062;
    const cropSize = img.naturalWidth - cropMargin * 2;
    const cols = effectiveCols;
    const rows = cols;

    if (offscreen.width !== cols || offscreen.height !== rows) {
      offscreen.width = cols;
      offscreen.height = rows;
    }

    offCtx.imageSmoothingEnabled = true;
    offCtx.clearRect(0, 0, cols, rows);
    offCtx.drawImage(img, cropMargin, cropMargin, cropSize, cropSize, 0, 0, cols, rows);

    const data = offCtx.getImageData(0, 0, cols, rows).data;
    const cellW = size / cols;
    const cellH = size / rows;

    const disperseStart = Math.max(0, (progress - 0.18) / 0.82);
    const glitchIntensity = Math.sin(Math.min(Math.max((progress - 0.08) / 0.82, 0), 1) * Math.PI);
    const scanY = (progress - 0.04) / 0.86;

    ctx.imageSmoothingEnabled = false;

    for (let y = 0; y < rows; y++) {
      // Deterministic horizontal glitch band shift tied to scroll progress
      const bandSeed = hash1d(Math.floor(y / 2) + Math.floor(progress * 26) * 0.13);
      const isGlitchBand = glitchIntensity > 0.08 && bandSeed > 0.86;
      const bandShift = isGlitchBand
        ? (bandSeed - 0.93) * size * 0.42 * glitchIntensity
        : 0;

      const nyNorm = (y + 0.5) / rows;
      const distToScan = Math.abs(nyNorm - scanY);
      const nearScan = progress > 0.05 && progress < 0.9 && distToScan < 0.065;

      for (let x = 0; x < cols; x++) {
        const nxNorm = (x + 0.5) / cols;
        const dxCursor = nxNorm - cursorX;
        const dyCursor = nyNorm - cursorY;
        const cursorDist = Math.sqrt(dxCursor * dxCursor + dyCursor * dyCursor);
        const insideLens = hover > 0.04 && cursorDist < 0.24;

        // Hover-only mode: render crisp localized pixel lens under cursor
        if (progress < 0.03 && !insideLens) continue;

        const i = (y * cols + x) * 4;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        const nx = nxNorm - 0.5;
        const ny = nyNorm - 0.5;
        const distCenter = Math.sqrt(nx * nx + ny * ny) * 2;
        const seed = hash2d(x, y);
        const luma = 0.299 * r + 0.587 * g + 0.114 * b;

        // Hover lens displacement & lime/terracotta shimmer
        if (progress < 0.03 && insideLens) {
          const strength = (1 - cursorDist / 0.24) * hover;
          const push = strength * 12;
          const lensX = dxCursor * push;
          const lensY = dyCursor * push;
          const tint = seed > 0.88 ? (seed > 0.94 ? "#c9ff3f" : "#ff7650") : null;
          ctx.fillStyle =
            tint ?? `rgba(${r}, ${g}, ${b}, ${(0.45 + strength * 0.55).toFixed(2)})`;
          ctx.fillRect(
            Math.floor(x * cellW + lensX),
            Math.floor(y * cellH + lensY),
            Math.max(2, Math.ceil(cellW) - 1.5),
            Math.max(2, Math.ceil(cellH) - 1.5),
          );
          continue;
        }

        // Scroll dissolve: swirl + radial outward drift
        const threshold = Math.max(0, disperseStart * 1.24 - (1 - distCenter) * 0.54);
        const shiftFactor = Math.max(0, threshold - seed * 0.42);

        // Skip outer pure-white background as it dissolves so dark void shines through
        const isOuterWhite = luma > 236 && distCenter > 0.44;
        if (isOuterWhite && progress > 0.15) {
          if (seed > 0.89 && progress > 0.24) {
            const sparkleAlpha = Math.min(0.85, 0.2 + shiftFactor * 0.8);
            ctx.fillStyle =
              seed > 0.945
                ? `rgba(201, 255, 63, ${sparkleAlpha.toFixed(2)})`
                : `rgba(255, 118, 80, ${sparkleAlpha.toFixed(2)})`;
            const driftX = (nx > 0 ? 1 : -1) * shiftFactor * size * 0.34;
            const driftY = (seed - 0.65) * shiftFactor * size * 0.42;
            const pSize = Math.max(2, Math.ceil(cellW * (0.45 + seed * 0.35)));
            ctx.fillRect(Math.floor(x * cellW + driftX), Math.floor(y * cellH + driftY), pSize, pSize);
          }
          continue;
        }

        // Subtle cursor push even while scrolling
        let hoverPushX = 0;
        let hoverPushY = 0;
        if (insideLens) {
          const strength = (1 - cursorDist / 0.24) * hover;
          hoverPushX = dxCursor * strength * 26;
          hoverPushY = dyCursor * strength * 26;
        }

        // Radial vortex angle displacement
        const angle = Math.atan2(ny, nx) + shiftFactor * (seed > 0.5 ? 0.55 : -0.55);
        const radiusBoost = shiftFactor * size * (0.48 + seed * 0.62);
        const driftX =
          Math.cos(angle) * radiusBoost * 0.72 + bandShift + hoverPushX;
        const driftY =
          Math.sin(angle) * radiusBoost * 0.58 - shiftFactor * size * 0.16 + hoverPushY;

        const drawX = Math.floor(x * cellW + driftX);
        const drawY = Math.floor(y * cellH + driftY);

        // Scale blocks down slightly as they scatter away
        const shrink = Math.max(0.28, 1 - shiftFactor * 0.78);
        const gap = blockSize >= 5 ? 1.2 : 0;
        const drawW = Math.max(1.5, (Math.ceil(cellW) - gap) * shrink);
        const drawH = Math.max(1.5, (Math.ceil(cellH) - gap) * shrink);

        // Chromatic RGB split ghost slices on glitch bands or mid-scroll
        if ((isGlitchBand || nearScan) && shiftFactor < 0.3 && seed > 0.35) {
          const splitOffset = Math.max(3, 8 * glitchIntensity);
          ctx.fillStyle = "rgba(255, 118, 80, 0.38)";
          ctx.fillRect(drawX - splitOffset, drawY, drawW, drawH);
          ctx.fillStyle = "rgba(201, 255, 63, 0.34)";
          ctx.fillRect(drawX + splitOffset, drawY, drawW, drawH);
        }

        // Color grading + frontier accent flash
        const mixGray = Math.min(progress * 0.52, 0.52);
        const fr = Math.round(r * (1 - mixGray) + luma * mixGray);
        const fg = Math.round(g * (1 - mixGray) + luma * mixGray);
        const fb = Math.round(b * (1 - mixGray) + luma * mixGray);

        const isFrontier = shiftFactor > 0.04 && shiftFactor < 0.24 && seed > 0.76;
        const isScanHit = nearScan && seed > 0.7;

        if (isFrontier || isScanHit) {
          ctx.fillStyle = seed > 0.88 ? "#c9ff3f" : "#ff7650";
        } else {
          const alpha = Math.max(0.1, 1 - shiftFactor * 1.35);
          ctx.fillStyle = `rgba(${fr}, ${fg}, ${fb}, ${alpha.toFixed(2)})`;
        }

        ctx.fillRect(drawX, drawY, drawW, drawH);
      }
    }
  }, []);

  const scheduleRender = useCallback(() => {
    if (rafRef.current !== null || prefersReducedMotion) return;
    rafRef.current = window.requestAnimationFrame(renderCanvas);
  }, [renderCanvas, prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = src;
    img.onload = () => {
      imageRef.current = img;
      scheduleRender();
    };

    offscreenRef.current = document.createElement("canvas");

    return () => {
      img.onload = null;
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [src, scheduleRender, prefersReducedMotion]);

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    stateRef.current.progress = latest;
    scheduleRender();
  });

  useMotionValueEvent(pointerX, "change", (latest) => {
    stateRef.current.cursorX = latest;
    scheduleRender();
  });

  useMotionValueEvent(pointerY, "change", (latest) => {
    stateRef.current.cursorY = latest;
    scheduleRender();
  });

  useMotionValueEvent(hoverSpring, "change", (latest) => {
    stateRef.current.hover = latest;
    scheduleRender();
  });

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width;
    const ny = (event.clientY - rect.top) / rect.height;
    rawPointerX.set(Math.min(Math.max(nx, 0), 1));
    rawPointerY.set(Math.min(Math.max(ny, 0), 1));
    rawHover.set(1);
  };

  const handlePointerLeave = () => {
    rawHover.set(0);
    rawPointerX.set(0.5);
    rawPointerY.set(0.5);
  };

  return (
    <div
      ref={stageRef}
      className="pixelPortraitStage"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {!prefersReducedMotion && (
        <motion.div
          className="portraitOrbitRing"
          aria-hidden="true"
          style={{ rotate: ringRotate, scale: ringScale }}
        />
      )}

      {!prefersReducedMotion && (
        <>
          <motion.span
            className="viewfinderCorner vc-tl"
            aria-hidden="true"
            style={{ x: cornerNeg, y: cornerNeg }}
          />
          <motion.span
            className="viewfinderCorner vc-tr"
            aria-hidden="true"
            style={{ x: cornerSpread, y: cornerNeg }}
          />
          <motion.span
            className="viewfinderCorner vc-bl"
            aria-hidden="true"
            style={{ x: cornerNeg, y: cornerSpread }}
          />
          <motion.span
            className="viewfinderCorner vc-br"
            aria-hidden="true"
            style={{ x: cornerSpread, y: cornerSpread }}
          />
        </>
      )}

      {!prefersReducedMotion &&
        FLOATING_PIXELS.map((pixel, idx) => (
          <FloatingPixel key={idx} pixel={pixel} progress={smoothProgress} />
        ))}

      <motion.div
        className="heroPortraitWrap"
        style={
          prefersReducedMotion
            ? undefined
            : {
                y: frameY,
                scale: frameScale,
                rotateZ: frameRotateZ,
                rotateX: tiltX,
                rotateY: tiltY,
                transformPerspective: 900,
              }
        }
      >
        <motion.div
          className="heroPortraitInner"
          style={
            prefersReducedMotion
              ? { scale: 1.14 }
              : {
                  scale: imageScale,
                  opacity: imageOpacity,
                  filter: imageFilter,
                }
          }
        >
          <Image
            className="heroPortrait"
            src={src}
            alt={alt}
            width={1254}
            height={1254}
            priority
            sizes="(max-width: 800px) 78vw, 38vw"
          />
        </motion.div>

        {!prefersReducedMotion && (
          <motion.canvas
            ref={canvasRef}
            width={420}
            height={420}
            className="pixelCanvas"
            style={{ opacity: canvasOpacity }}
            aria-hidden="true"
          />
        )}

        {!prefersReducedMotion && (
          <motion.span
            className="pixelScanBeam"
            aria-hidden="true"
            style={{ top: scanTop, opacity: scanOpacity }}
          />
        )}

        <motion.span
          className="pixelGridOverlay"
          style={prefersReducedMotion ? { opacity: 0 } : { opacity: gridOpacity }}
          aria-hidden="true"
        />
        <span className="portraitRim" aria-hidden="true" />
      </motion.div>

      <div className="pixelTelemetry" aria-hidden="true">
        <span className="pixelTelemetryDot" />
        <span ref={pxReadoutRef}>PX // 01</span>
        <span className="telemetryDivider">|</span>
        <span ref={gridReadoutRef} className="telemetryGridVal">
          420×420
        </span>
        <span className="pixelTelemetryTrack">
          <span ref={statusBarRef} className="pixelTelemetryFill" />
        </span>
      </div>
    </div>
  );
}
