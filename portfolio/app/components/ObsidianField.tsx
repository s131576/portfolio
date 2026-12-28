"use client";

import { useEffect, useRef } from "react";
import { mountCanvasField, mountObsidianField } from "../lib/obsidian-field";
import styles from "../PortfolioHome.module.css";

export default function ObsidianField() {
  const gpu = useRef<HTMLCanvasElement>(null);
  const fallback = useRef<HTMLCanvasElement>(null);
  const mode = useRef<HTMLSpanElement>(null);

  // Gebruik WebGL indien beschikbaar, anders een geanimeerde Canvas 2D-versie.
  useEffect(() => {
    const primary = gpu.current;
    const secondary = fallback.current;
    if (!primary || !secondary) return;
    // De geteste Canvas-versie is standaard; zet dit op true om WebGL te proberen.
    const preferWebGL = false;
    const cleanup = preferWebGL ? mountObsidianField(primary) : null;
    let fallbackCleanup: (() => void) | undefined;

    const startFallback = () => {
      primary.style.display = "none";
      secondary.style.display = "block";
      if (mode.current) mode.current.textContent = "PROCEDURAL CANVAS / INTERACTIVE";
      if (!fallbackCleanup) fallbackCleanup = mountCanvasField(secondary);
    };

    if (!cleanup) startFallback();
    else if (mode.current) mode.current.textContent = "PROCEDURAL GPU RENDER / INTERACTIVE";
    primary.addEventListener("webglcontextlost", startFallback);

    return () => {
      primary.removeEventListener("webglcontextlost", startFallback);
      cleanup?.();
      fallbackCleanup?.();
      primary.style.display = "";
      secondary.style.display = "none";
    };
  }, []);

  return (
    <div className={styles.field} aria-hidden="true">
      <div className={styles.fallback} />
      <canvas ref={fallback} className={styles.canvas} style={{ display: "none" }} />
      <canvas ref={gpu} className={styles.canvas} />
      <div className={styles.fieldGrid} />
      <span className={styles.fieldTop}>FIG. 01 / GRAVITATIONAL FIELD</span>
      <span ref={mode} className={styles.fieldBottom}>PROCEDURAL FIELD / INTERACTIVE</span>
    </div>
  );
}
