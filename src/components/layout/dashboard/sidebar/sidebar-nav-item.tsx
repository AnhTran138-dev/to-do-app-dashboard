import React from "react";
import { ChevronDown } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

interface SidebarNavItemProps {
  icon: LucideIcon;
  label: string;
  href: string;
  isActive?: boolean;
  badge?: string;
  badgeVariant?: "default" | "secondary" | "destructive" | "outline";
  hasDropdown?: boolean;
  onDropdownToggle?: () => void;
  isExpanded?: boolean;
  onClick?: () => void;
  className?: string;
}

export const SidebarNavItem: React.FC<SidebarNavItemProps> = ({
  icon: Icon,
  label,
  href,
  isActive = false,
  badge,
  badgeVariant = "default",
  hasDropdown = false,
  onDropdownToggle,
  isExpanded = false,
  onClick,
  className,
}) => {
  const handleClick = (e: React.MouseEvent): void => {
    if (hasDropdown && onDropdownToggle) {
      e.preventDefault();
      onDropdownToggle();
    } else if (onClick) {
      onClick();
    }
  };

  return (
    <Button
      variant="ghost"
      className={cn(
        "flex w-full items-center justify-between px-3 py-2 text-left text-sm font-medium transition-colors hover:bg-gray-800 hover:text-white",
        isActive && "bg-gray-800 text-white",
        !isActive && "text-gray-300",
        className
      )}
      asChild={!hasDropdown}
      onClick={handleClick}
      aria-expanded={hasDropdown ? isExpanded : undefined}
      aria-haspopup={hasDropdown ? "menu" : undefined}
    >
      {hasDropdown ? (
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center space-x-3">
            <Icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
            <span className="truncate">{label}</span>
          </div>
          <div className="flex items-center space-x-2">
            {badge && (
              <Badge
                variant={badgeVariant}
                className="h-5 min-w-[20px] px-1.5 text-xs"
                aria-label={`${badge} items`}
              >
                {badge}
              </Badge>
            )}
            <ChevronDown
              className={cn(
                "h-4 w-4 transition-transform",
                isExpanded && "rotate-180"
              )}
              aria-hidden="true"
            />
          </div>
        </div>
      ) : (
        <Link to={href} className="flex w-full items-center justify-between">
          <div className="flex items-center space-x-3">
            <Icon className="size-5 flex-shrink-0" aria-hidden="true" />
            <span className="truncate">{label}</span>
          </div>
          {badge && (
            <Badge
              variant={badgeVariant}
              className="h-5 min-w-[20px] px-1.5 text-xs"
              aria-label={`${badge} items`}
            >
              {badge}
            </Badge>
          )}
        </Link>
      )}
    </Button>
  );
};
