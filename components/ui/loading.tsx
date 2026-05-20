import { cn } from "@/lib/utils";

interface LoadingProps {
  className?: string;
  message?: string;
}

export function Loading({ className, message = "Loading..." }: LoadingProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center py-12 text-gray-500", className)}>
      <div className="animate-spin rounded-full h-8 w-8 border-2 border-gray-300 border-t-mta-red mb-3" />
      <p className="text-sm">{message}</p>
    </div>
  );
}
