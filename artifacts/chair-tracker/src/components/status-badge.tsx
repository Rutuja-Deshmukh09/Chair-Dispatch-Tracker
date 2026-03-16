import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  isOverdue?: boolean;
  className?: string;
}

export function StatusBadge({ status, isOverdue, className }: StatusBadgeProps) {
  if (isOverdue && status !== 'received_back') {
    return (
      <span className={cn("inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-destructive/10 text-destructive border border-destructive/20 shadow-sm whitespace-nowrap", className)}>
        <span className="w-1.5 h-1.5 rounded-full bg-destructive mr-1.5 animate-pulse" />
        Overdue
      </span>
    );
  }

  const styles: Record<string, string> = {
    dispatched: "bg-blue-500/10 text-blue-700 border-blue-500/20",
    with_client: "bg-amber-500/10 text-amber-700 border-amber-500/20",
    return_initiated: "bg-orange-500/10 text-orange-700 border-orange-500/20",
    received_back: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
  };

  const labels: Record<string, string> = {
    dispatched: "Dispatched",
    with_client: "With Client",
    return_initiated: "Return Initiated",
    received_back: "Received Back",
  };

  const dots: Record<string, string> = {
    dispatched: "bg-blue-500",
    with_client: "bg-amber-500",
    return_initiated: "bg-orange-500",
    received_back: "bg-emerald-500",
  };

  return (
    <span className={cn(
      "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border shadow-sm whitespace-nowrap transition-colors",
      styles[status] || "bg-gray-100 text-gray-800 border-gray-200",
      className
    )}>
      <span className={cn("w-1.5 h-1.5 rounded-full mr-1.5", dots[status] || "bg-gray-400")} />
      {labels[status] || status}
    </span>
  );
}
