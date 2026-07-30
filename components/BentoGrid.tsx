"use client";

import { ReactNode } from "react";

interface BentoGridProps {
  children: ReactNode;
  className?: string;
  gap?: "sm" | "md" | "lg" | "xl";
  cols?: {
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
}

const gapMap = {
  sm: "gap-4",
  md: "gap-6",
  lg: "gap-8",
  xl: "gap-10",
};

const colMap = {
  sm: "grid-cols-1",
  md: "grid-cols-2",
  lg: "grid-cols-3",
  xl: "grid-cols-4",
};

export function BentoGrid({
  children,
  className = "",
  gap = "md",
  cols = {
    sm: 1,
    md: 2,
    lg: 3,
    xl: 4,
  },
}: BentoGridProps) {
  return (
    <div
      className={`
        grid w-full
        ${gapMap[gap]}
        ${colMap.sm}
        ${cols.sm ? `sm:grid-cols-${cols.sm}` : ""}
        ${colMap.md}
        ${cols.md ? `md:grid-cols-${cols.md}` : ""}
        ${colMap.lg}
        ${cols.lg ? `lg:grid-cols-${cols.lg}` : ""}
        ${colMap.xl}
        ${cols.xl ? `xl:grid-cols-${cols.xl}` : ""}
        ${className}
      `}
    >
      {children}
    </div>
  );
}