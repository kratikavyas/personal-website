"use client";

import { useEffect, useRef, useState } from "react";

interface Point {
  x: number;
  y: number;
}

function sampleRoundedRectPerimeter(
  x0: number,
  y0: number,
  w: number,
  h: number,
  r: number,
  count: number,
): Point[] {
  const straightW = Math.max(0, w - 2 * r);
  const straightH = Math.max(0, h - 2 * r);
  const arcLen = (Math.PI / 2) * r;
  const totalLen = 2 * straightW + 2 * straightH + 4 * arcLen;

  const points: Point[] = [];

  for (let i = 0; i < count; i++) {
    let d = (i / count) * totalLen;

    // Top edge: (x0 + r, y0) -> (x0 + r + straightW, y0)
    if (d <= straightW) {
      points.push({ x: x0 + r + d, y: y0 });
      continue;
    }
    d -= straightW;

    // Top-right corner
    if (d <= arcLen) {
      const a = -Math.PI / 2 + (d / arcLen) * (Math.PI / 2);
      points.push({
        x: x0 + w - r + Math.cos(a) * r,
        y: y0 + r + Math.sin(a) * r,
      });
      continue;
    }
    d -= arcLen;

    // Right edge
    if (d <= straightH) {
      points.push({ x: x0 + w, y: y0 + r + d });
      continue;
    }
    d -= straightH;

    // Bottom-right corner
    if (d <= arcLen) {
      const a = (d / arcLen) * (Math.PI / 2);
      points.push({
        x: x0 + w - r + Math.cos(a) * r,
        y: y0 + h - r + Math.sin(a) * r,
      });
      continue;
    }
    d -= arcLen;

    // Bottom edge: right -> left
    if (d <= straightW) {
      points.push({ x: x0 + w - r - d, y: y0 + h });
      continue;
    }
    d -= straightW;

    // Bottom-left corner
    if (d <= arcLen) {
      const a = Math.PI / 2 + (d / arcLen) * (Math.PI / 2);
      points.push({
        x: x0 + r + Math.cos(a) * r,
        y: y0 + h - r + Math.sin(a) * r,
      });
      continue;
    }
    d -= arcLen;

    // Left edge: bottom -> top
    if (d <= straightH) {
      points.push({ x: x0, y: y0 + h - r - d });
      continue;
    }
    d -= straightH;

    // Top-left corner
    const a = Math.PI + (d / arcLen) * (Math.PI / 2);
    points.push({
      x: x0 + r + Math.cos(a) * r,
      y: y0 + r + Math.sin(a) * r,
    });
  }

  return points;
}

const ORGANIC_FACTORS = [0.95, 1.12, 0.92, 1.08, 0.98, 1.1, 0.94, 1.06];

function buildCloudPath(width: number, height: number): string {
  const inset = 24;
  const iw = Math.max(80, width - inset * 2);
  const ih = Math.max(80, height - inset * 2);
  const radius = Math.min(34, iw * 0.14, ih * 0.18);

  const perimeter = 2 * iw + 2 * ih;
  const lobeCount = Math.max(12, Math.round(perimeter / 72));
  const anchors = sampleRoundedRectPerimeter(
    inset,
    inset,
    iw,
    ih,
    radius,
    lobeCount,
  );

  if (anchors.length < 3) return "";

  const commands: string[] = [
    `M ${anchors[0].x.toFixed(1)} ${anchors[0].y.toFixed(1)}`,
  ];

  for (let i = 0; i < anchors.length; i++) {
    const p1 = anchors[i];
    const p2 = anchors[(i + 1) % anchors.length];

    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const chord = Math.hypot(dx, dy);

    // Outward normal for clockwise traversal on screen coordinates (x right, y down):
    // tangent (dx, dy) rotated -90deg -> (dy, -dx)
    const nx = dy / (chord || 1);
    const ny = -dx / (chord || 1);

    const factor = ORGANIC_FACTORS[i % ORGANIC_FACTORS.length];
    const puff = Math.min(24, chord * 0.36 * factor);

    const c1x = p1.x + dx * 0.14 + nx * puff;
    const c1y = p1.y + dy * 0.14 + ny * puff;
    const c2x = p2.x - dx * 0.14 + nx * puff;
    const c2y = p2.y - dy * 0.14 + ny * puff;

    commands.push(
      `C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`,
    );
  }

  commands.push("Z");
  return commands.join(" ");
}

export function CloudNote({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ width: number; height: number }>({
    width: 540,
    height: 290,
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nextW = Math.round(rect.width);
        const nextH = Math.round(rect.height);
        setSize((prev) =>
          prev.width === nextW && prev.height === nextH
            ? prev
            : { width: nextW, height: nextH },
        );
      }
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const cloudPath = buildCloudPath(size.width, size.height);

  return (
    <div ref={containerRef} className="relative max-w-[540px] w-full">
      <svg
        viewBox={`0 0 ${size.width} ${size.height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
      >
        <path
          d={cloudPath}
          fill="var(--cloud-bg)"
          stroke="var(--border)"
          strokeWidth="1"
          strokeLinejoin="round"
        />
      </svg>

      <div className="relative z-10 px-9 py-9 sm:px-11 sm:py-10 text-[14.5px] leading-[1.65] text-[var(--cloud-text)] space-y-3">
        {children}
      </div>
    </div>
  );
}
