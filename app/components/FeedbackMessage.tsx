import type { ReactNode } from "react";

type FeedbackMessageProps = {
  children: ReactNode;
  tone: "error" | "success" | "info";
  className?: string;
};

const toneStyles = {
  error: "border border-red-200 bg-red-50 text-red-800",
  success: "bg-white text-green-800",
  info: "bg-white text-muted",
} satisfies Record<FeedbackMessageProps["tone"], string>;

export default function FeedbackMessage({
  children,
  tone,
  className = "",
}: FeedbackMessageProps) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-lg px-4 py-3 text-sm ${toneStyles[tone]} ${className}`.trim()}
    >
      {children}
    </p>
  );
}
