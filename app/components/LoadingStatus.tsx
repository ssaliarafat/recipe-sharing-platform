import type { ReactNode } from "react";

type LoadingStatusProps = {
  children: ReactNode;
  className?: string;
};

export default function LoadingStatus({
  children,
  className = "",
}: LoadingStatusProps) {
  return (
    <div
      aria-busy="true"
      role="status"
      className={`px-6 py-12 text-center ${className}`.trim()}
    >
      {children}
    </div>
  );
}
