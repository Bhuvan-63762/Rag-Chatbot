import { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  hover?: boolean;
};

export function Card({ children, className = "", hover = false }: Props) {
  return (
    <div
      className={[
        "rounded-2xl bg-white p-6",
        "border border-surface-100 shadow-soft",
        "dark:bg-surface-900 dark:border-surface-800",
        hover
          ? "transition-all duration-200 hover:shadow-medium hover:border-surface-200 dark:hover:border-surface-700"
          : "",
        className,
      ].join(" ")}
    >
      {children}
    </div>
  );
}
