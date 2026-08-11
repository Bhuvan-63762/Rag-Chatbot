"use client";

import { InputHTMLAttributes, forwardRef, ReactNode } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
  hint?: string;
  icon?: ReactNode;
};

export const Input = forwardRef<HTMLInputElement, Props>(
  ({ label, error, hint, icon, className = "", id, ...props }, ref) => {
    const inputId = id || props.name;
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-[0.8125rem] font-medium text-surface-600 dark:text-surface-400"
          >
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-surface-400 dark:text-surface-500">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={[
              "w-full rounded-xl border bg-white px-4 py-2.5",
              "text-[0.9375rem] text-surface-900 placeholder:text-surface-400",
              "transition-all duration-150 ease-out",
              "focus:outline-none focus:ring-2 focus:ring-offset-0",
              "dark:bg-surface-900 dark:text-surface-100 dark:placeholder:text-surface-500",
              icon ? "pl-10" : "",
              error
                ? "border-red-300 focus:border-red-500 focus:ring-red-500/20 dark:border-red-700"
                : "border-surface-200 hover:border-surface-300 focus:border-brand-500 focus:ring-brand-500/20 dark:border-surface-700 dark:hover:border-surface-600 dark:focus:border-brand-500",
              className,
            ].join(" ")}
            {...props}
          />
        </div>
        {error && (
          <p className="text-[0.8125rem] text-red-600 dark:text-red-400" role="alert">
            {error}
          </p>
        )}
        {hint && !error && (
          <p className="text-[0.8125rem] text-surface-400 dark:text-surface-500">
            {hint}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
