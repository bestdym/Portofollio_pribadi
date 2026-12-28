import React from 'react';
import { cn } from './FloatingCard';

export default function SkeletonCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "w-full max-w-sm mx-auto relative overflow-hidden",
        "border-4 border-pixel-ink bg-white",
        "p-6 flex flex-col items-center justify-center animate-pulse",
        className
      )}
    >
      <div className="w-full h-36 bg-tint-blue mb-4"></div>
      <div className="w-3/4 h-5 bg-tint-blue mb-2.5"></div>
      <div className="w-1/2 h-3.5 bg-tint-blue"></div>
    </div>
  );
}
