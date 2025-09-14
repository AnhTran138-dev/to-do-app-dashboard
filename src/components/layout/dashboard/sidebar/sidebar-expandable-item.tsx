import React from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

interface SubItem {
  id: string;
  label: string;
  href: string;
  hasArrow?: boolean;
}

interface SidebarExpandableItemProps {
  id: string;
  icon: LucideIcon;
  label: string;
  isExpanded: boolean;
  onToggle: () => void;
  subItems: SubItem[];
  className?: string;
}

export const SidebarExpandableItem: React.FC<SidebarExpandableItemProps> = ({
  id,
  icon: Icon,
  label,
  isExpanded,
  onToggle,
  subItems,
  className,
}) => {
  return (
    <div className={cn("space-y-1", className)}>
      {/* Main Item */}
      <Button
        variant="ghost"
        className="flex w-full items-center justify-between px-3 py-4 text-left text-sm font-medium text-gray-300 transition-colors hover:bg-gray-800 hover:text-white"
        onClick={onToggle}
        aria-expanded={isExpanded}
        aria-controls={`${id}-submenu`}
        aria-haspopup="menu"
      >
        <div className="flex items-center space-x-3">
          <Icon className="size-5 flex-shrink-0" aria-hidden="true" />
          <span className="truncate">{label}</span>
        </div>
        <ChevronDown
          className={cn(
            "h-4 w-4 transition-transform",
            isExpanded && "rotate-180"
          )}
          aria-hidden="true"
        />
      </Button>

      {/* Sub Items */}
      {isExpanded && (
        <div
          id={`${id}-submenu`}
          className="ml-8 space-y-1"
          role="menu"
          aria-labelledby={`${id}-button`}
        >
          {subItems.map((subItem) => (
            <Button
              key={subItem.id}
              variant="ghost"
              className="flex w-full items-center justify-between px-3 py-2 text-left text-sm font-normal text-gray-400 transition-colors hover:bg-gray-900 hover:text-white"
              asChild
            >
              <Link
                to={subItem.href}
                role="menuitem"
                className="flex w-full items-center justify-between"
              >
                <span className="truncate">{subItem.label}</span>
                {subItem.hasArrow && (
                  <ChevronRight
                    className="h-4 w-4 flex-shrink-0"
                    aria-hidden="true"
                  />
                )}
              </Link>
            </Button>
          ))}
        </div>
      )}
    </div>
  );
};
