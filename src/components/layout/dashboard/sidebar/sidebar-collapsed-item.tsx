import React from "react";
import { ChevronRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { SubNavigationItem } from "./types.ts";
import { Link } from "react-router-dom";

interface SidebarCollapsedItemProps {
  icon: LucideIcon;
  label: string;
  href?: string;
  isActive?: boolean;
  badge?: string;
  badgeVariant?: "default" | "secondary" | "destructive" | "outline";
  subItems?: SubNavigationItem[];
  onClick?: () => void;
  onSubItemClick?: (subItemId: string) => void;
  className?: string;
}

export const SidebarCollapsedItem: React.FC<SidebarCollapsedItemProps> = ({
  icon: Icon,
  label,
  href,
  isActive = false,
  badge,
  badgeVariant = "default",
  subItems,
  onClick,
  onSubItemClick,
  className,
}) => {
  const [isOpen, setIsOpen] = React.useState<boolean>(false);

  const ItemContent = () => (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          "h-12 w-12 flex items-center justify-center transition-colors hover:bg-gray-800 hover:text-white",
          isActive && "bg-gray-800 text-white",
          !isActive && "text-gray-300",
          className
        )}
        aria-label={label}
        onClick={onClick}
      >
        <Icon className="size-5" aria-hidden="true" />
      </Button>
      {badge && (
        <Badge
          variant={badgeVariant}
          className="absolute -right-1 -top-1 h-5 min-w-[20px] px-1.5 text-xs"
          aria-label={`${badge} items`}
        >
          {badge}
        </Badge>
      )}
    </div>
  );

  // If no sub-items, render as simple link
  if (!subItems || subItems.length === 0) {
    return href ? (
      <Link to={href} className="block">
        <ItemContent />
      </Link>
    ) : (
      <ItemContent />
    );
  }

  // If has sub-items, render with popover
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <div>
          <ItemContent />
        </div>
      </PopoverTrigger>
      <PopoverContent
        side="right"
        align="start"
        className="w-48 p-2 bg-gray-800 border-gray-700 text-white"
        sideOffset={8}
      >
        <div className="space-y-1">
          <div className="px-2 py-1 text-sm font-medium text-gray-200 border-b border-gray-700 mb-2">
            {label}
          </div>
          {subItems.map((subItem) => (
            <Button
              key={subItem.id}
              variant="ghost"
              className="w-full justify-start text-left text-sm font-normal text-gray-300 hover:bg-gray-700 hover:text-white"
              onClick={() => onSubItemClick?.(subItem.id)}
              asChild
            >
              <Link to={subItem.href}>
                <span className="truncate">{subItem.label}</span>
                {subItem.hasArrow && (
                  <ChevronRight
                    className="ml-auto h-4 w-4"
                    aria-hidden="true"
                  />
                )}
              </Link>
            </Button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};
