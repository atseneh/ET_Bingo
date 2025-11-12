// src/components/PatternPreview.tsx
"use client";

import React from "react";
import styles from "./PatternPreview.module.css";
import { PATTERN_DEFINITIONS, PatternKey } from "@/lib/patterns";

interface PatternPreviewProps {
  pattern: PatternKey;
}

export default function PatternPreview({ pattern }: PatternPreviewProps) {
  const cells = PATTERN_DEFINITIONS[pattern];
  return (
    <div className={styles.preview}>
      <div className={styles.header}>
        {["B", "I", "N", "G", "O"].map((l) => (
          <div key={l} className={styles.cell}>
            {l}
          </div>
        ))}
      </div>
      {Array.from({ length: 5 }).map((_, r) => (
        <div key={r} className={styles.row}>
          {Array.from({ length: 5 }).map((_, c) => {
         
            const dot =
              
              cells.some(([rr, cc]) => rr === r && cc === c);
            return (
              <div key={c} className={styles.cell}>
                {dot && <div className={styles.dot} />}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
