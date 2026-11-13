import React from "react";

interface ProductStepContainerProps {
  step: number;
  title: string;
  subtitle?: string;
  badgeRight?: string;
  children: React.ReactNode;
  className?: string;
}

export const ProductStepContainer = ({
  step,
  title,
  subtitle,
  badgeRight,
  children,
  className = "",
}: ProductStepContainerProps) => {
  return (
    <div
      className={`rounded-2xl bg-[#090f1d] border border-white/10 p-4 sm:p-6 shadow-[0_8px_30px_rgba(0,0,0,0.5)] ${className}`}
    >
      {/* Step Header */}
      <div className="flex items-start justify-between gap-3 mb-5">
        <div className="flex items-start gap-3">
          {/* Step Number Badge (Cyan Blue) */}
          <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-400/40 text-[#26F7FD] font-bold text-sm flex items-center justify-center shrink-0 mt-0.5 shadow-[0_0_12px_rgba(38,247,253,0.2)]">
            {step}
          </div>

          <div>
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {badgeRight && (
          <span className="text-xs font-mono font-medium text-slate-400 shrink-0 mt-1">
            {badgeRight}
          </span>
        )}
      </div>

      {/* Content */}
      <div>{children}</div>
    </div>
  );
};
