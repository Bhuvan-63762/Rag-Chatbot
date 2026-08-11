import { ReactNode } from "react";

type EmptyStateProps = {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
};

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-100 text-surface-400 dark:bg-surface-800 dark:text-surface-500">
        {icon}
      </div>
      <h3 className="mb-1.5 text-base font-semibold text-surface-900 dark:text-white">
        {title}
      </h3>
      <p className="mb-6 max-w-sm text-[0.8125rem] text-surface-500 dark:text-surface-400">
        {description}
      </p>
      {action}
    </div>
  );
}
