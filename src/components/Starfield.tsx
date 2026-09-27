import { useEffect, useRef } from "react";

type Star = {
  x: number;
  y: number;
  z: number;
  size: number;
  phase: number;
};

export function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let animationFrame = 0;
    let stars: Star[] = [];
    let motionProgress = 0;
    let motionVelocity = 0;
    let smoothedVelocity = 0;

    const onMotion = (event: Event) => {
      const detail = (event as CustomEvent<{ progress?: number; velocity?: number }>).detail;
      motionProgress = detail?.progress ?? motionProgress;
      motionVelocity = detail?.velocity ?? motionVelocity;
    };

    const reset = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      const count = Math.min(coarse ? 420 : 950, Math.round((width * height) / (coarse ? 2800 : 1700)));
      stars = Array.from({ length: count }, () => ({
        x: (Math.random() - 0.5) * width,
        y: (Math.random() - 0.5) * height,
        z: Math.random() * width,
        size: Math.random() * 1.35 + 0.15,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const render = (time = 0) => {
      context.clearRect(0, 0, width, height);
      const styles = getComputedStyle(document.documentElement);
      const star = styles.getPropertyValue("--star").trim();
      const line = styles.getPropertyValue("--cosmic-line").trim();
      const cx = width / 2;
      const cy = height / 2;
      const focal = Math.max(width, height) * 0.62;
      smoothedVelocity += (motionVelocity - smoothedVelocity) * 0.08;
      const speed = reducedMotion ? 0 : 0.38 + Math.min(Math.abs(smoothedVelocity) * 125, 7.5);
      const swayX = reducedMotion ? 0 : Math.sin(motionProgress * Math.PI * 9) * width * 0.035;
      const swayY = reducedMotion ? 0 : Math.cos(motionProgress * Math.PI * 7) * height * 0.025;
      const cameraX = cx + swayX;
      const cameraY = cy + swayY;

      context.strokeStyle = line;
      context.lineWidth = 1;
      context.globalAlpha = 0.52;
      for (let i = 0; i < 30; i += 1) {
        const angle = (Math.PI * 2 * i) / 30 + 0.04;
        context.beginPath();
        context.moveTo(cameraX + Math.cos(angle) * 70, cameraY + Math.sin(angle) * 70);
        context.lineTo(cameraX + Math.cos(angle) * Math.max(width, height), cameraY + Math.sin(angle) * Math.max(width, height));
        context.stroke();
      }

      context.fillStyle = star;
      stars.forEach((item) => {
        item.z -= speed;
        if (item.z < 1) item.z = width;
        const scale = focal / item.z;
        const x = cameraX + item.x * scale;
        const y = cameraY + item.y * scale;
        if (x < -20 || x > width + 20 || y < -20 || y > height + 20) {
          item.z = width;
          return;
        }
        const radius = Math.min(2.6, item.size * scale);
        context.globalAlpha = 0.24 + Math.sin(time * 0.0015 + item.phase) * 0.22 + Math.min(scale / 3, 0.45);
        if (speed > 1.2) {
          const previousScale = focal / (item.z + speed * 4.5);
          context.strokeStyle = star;
          context.lineWidth = Math.max(0.25, radius * 0.6);
          context.beginPath();
          context.moveTo(cameraX + item.x * previousScale, cameraY + item.y * previousScale);
          context.lineTo(x, y);
          context.stroke();
        } else {
          context.beginPath();
          context.arc(x, y, Math.max(0.25, radius), 0, Math.PI * 2);
          context.fill();
        }
      });
      context.globalAlpha = 1;
      animationFrame = window.requestAnimationFrame(render);
    };

    reset();
    render();
    window.addEventListener("resize", reset);
    window.addEventListener("singularity-motion", onMotion);
    return () => {
      window.removeEventListener("resize", reset);
      window.removeEventListener("singularity-motion", onMotion);
      window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  return <canvas ref={canvasRef} className="cosmos-canvas" aria-hidden="true" />;
}