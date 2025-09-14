import React from "react";
import { Target } from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarLogoProps {
  className?: string;
  isCollapsed?: boolean;
}

export const SidebarLogo: React.FC<SidebarLogoProps> = ({
  className,
  isCollapsed,
}) => {
  return (
    <div className={cn("flex items-center justify-center", className)}>
      <div className="flex size-8 items-center justify-center rounded-full bg-white">
        <Target className="size-6 text-gray-900" aria-hidden="true" />
      </div>
      <span
        className={cn(
          "text-white text-sm font-medium transition-all duration-900 ease-in-out",
          isCollapsed
            ? "opacity-0 scale-95 w-0 overflow-hidden "
            : "opacity-100 scale-100 w-auto ml-2"
        )}
      >
        Deadline Detector
      </span>
    </div>
  );
};
