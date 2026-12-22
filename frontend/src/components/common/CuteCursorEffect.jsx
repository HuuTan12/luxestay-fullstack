import React, { useEffect, useRef } from "react";

const SPARKLE_COLORS = ["#ff385c", "#ec4899", "#8b5cf6", "#f59e0b", "#fb7185"];
const SPARKLE_SYMBOLS = ["✦", "♥", "★", "✧"];

function CuteCursorEffect() {
  const containerRef = useRef(null);
  const haloRef = useRef(null);

  useEffect(() => {
    // Chỉ bật trên thiết bị có chuột thật (tránh cản trở trên điện thoại cảm ứng)
    if (window.matchMedia && !window.matchMedia("(pointer: fine)").matches) {
      return;
    }

    let lastSpawn = 0;
    let lastX = 0;
    let lastY = 0;

    const handleMouseMove = (e) => {
      if (haloRef.current) {
        haloRef.current.style.transform = `translate3d(${e.clientX - 110}px, ${
          e.clientY - 110
        }px, 0)`;
        haloRef.current.style.opacity = "1";
      }

      const now = performance.now();
      const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
      if (now - lastSpawn < 60 || dist < 20 || !containerRef.current) {
        return;
      }

      lastSpawn = now;
      lastX = e.clientX;
      lastY = e.clientY;

      const dot = document.createElement("span");
      dot.className = "cursor-magic-sparkle";
      dot.textContent =
        SPARKLE_SYMBOLS[Math.floor(Math.random() * SPARKLE_SYMBOLS.length)];
      dot.style.left = `${e.clientX}px`;
      dot.style.top = `${e.clientY}px`;
      dot.style.color =
        SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)];
      dot.style.fontSize = `${10 + Math.random() * 8}px`;
      dot.style.setProperty("--dx", `${(Math.random() - 0.5) * 28}px`);
      dot.style.setProperty("--dy", `${-16 - Math.random() * 20}px`);

      containerRef.current.appendChild(dot);
      setTimeout(() => dot.remove(), 680);
    };

    const handleMouseLeave = () => {
      if (haloRef.current) haloRef.current.style.opacity = "0";
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <div ref={containerRef} className="cute-cursor-layer" aria-hidden="true">
      <div ref={haloRef} className="cute-cursor-halo" />
    </div>
  );
}

export default CuteCursorEffect;
