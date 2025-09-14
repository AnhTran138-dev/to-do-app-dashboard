import React from "react";
import {
  Home,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Calendar,
  LayoutList,
  UndoDot,
} from "lucide-react";
import { useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { SidebarNavItem } from "./sidebar-nav-item.tsx";
import { SidebarLogo } from "./sidebar-logo.tsx";
import { SidebarExpandableItem } from "./sidebar-expandable-item.tsx";
import { SidebarCollapsedItem } from "./sidebar-collapsed-item.tsx";
import type { NavigationSection } from "./types.ts";

interface SidebarProps {
  className?: string;
  isCollapsed: boolean;
  setIsCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
}

const Sidebar: React.FC<SidebarProps> = ({
  className,
  isCollapsed,
  setIsCollapsed,
}) => {
  const location = useLocation();
  const [expandedItems, setExpandedItems] = React.useState<string[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] =
    React.useState<boolean>(false);

  const toggleExpanded = (itemId: string): void => {
    setExpandedItems((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
  };

  const toggleMobileMenu = (): void => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  const toggleSidebar = (): void => {
    setIsCollapsed((prev) => !prev);
    // Close all expanded items when collapsing
    if (!isCollapsed) {
      setExpandedItems([]);
    }
  };

  // Static navigation structure - no changing values to prevent re-renders
  const navigationSections: NavigationSection[] = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: Home,
      href: "/dashboard",
    },
    {
      id: "tasks",
      label: "Tasks",
      icon: LayoutList,
      href: "/dashboard/tasks",
    },
    {
      id: "calendar",
      label: "Calendar",
      icon: Calendar,
      href: "/dashboard/calendar",
    },
  ];

  // Get active item based on current URL
  const getActiveItemFromUrl = (pathname: string): string => {
    if (pathname === "/dashboard") return "dashboard";
    if (pathname.startsWith("/dashboard/tasks")) return "tasks";
    if (pathname.startsWith("/dashboard/calendar")) return "calendar";
    return "dashboard"; // default fallback
  };

  const activeItem = getActiveItemFromUrl(location.pathname);

  const isActive = (sectionId: string): boolean => {
    return activeItem === sectionId || activeItem.startsWith(`${sectionId}.`);
  };



  return (
    <>
      {/* Mobile Menu Button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed left-4 top-4 z-50 md:hidden"
        onClick={toggleMobileMenu}
        aria-label="Toggle navigation menu"
      >
        {isMobileMenuOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <Menu className="h-6 w-6" />
        )}
      </Button>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 md:hidden"
          onClick={toggleMobileMenu}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 flex h-screen flex-col bg-gray-900 text-white transition-all duration-600 ease-in-out  ",
          // Mobile behavior
          isMobileMenuOpen
            ? "translate-x-0"
            : "-translate-x-full md:translate-x-0",
          // Desktop width based on collapsed state
          isCollapsed ? "w-16" : "w-64",
          className
        )}
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Logo Section */}
        <div className="flex h-16 items-center justify-center border-b border-gray-800 relative">
          <SidebarLogo isCollapsed={isCollapsed} />

          <div
            className={cn(
              "absolute top-0  translate-y-1/2 transition-all duration-400 ease-in-out hidden md:block ",
              !isCollapsed ? "-right-4" : "-right-20"
            )}
          >
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSidebar}
              className="h-8 w-8 text-gray-400 bg-gray-800 rounded-full hover:bg-gray-800 hover:text-white "
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isCollapsed ? (
                <ChevronRight className="h-4 w-4 " />
              ) : (
                <ChevronLeft className="h-4 w-4 " />
              )}
            </Button>
          </div>
        </div>

        {/* Navigation Section */}
        <nav
          className={cn("flex-1 space-y-1 py-4", isCollapsed ? "px-2" : "px-3")}
        >
          {isCollapsed
            ? // Collapsed view with icons only
              navigationSections.map((section) => {
                return (
                  <SidebarCollapsedItem
                    key={section.id}
                    icon={section.icon}
                    label={section.label}
                    href={section.href}
                    isActive={isActive(section.id)}
                    //  badge={badgeInfo.badge}
                    //  badgeVariant={badgeInfo.variant}
                    subItems={section.subItems}
                 
                  />
                );
              })
            : // Expanded view with full navigation
              navigationSections.map((section) => {
                //  const badgeInfo = getBadge(section.id);

                if (section.subItems) {
                  return (
                    <SidebarExpandableItem
                      key={section.id}
                      id={section.id}
                      label={section.label}
                      icon={section.icon}
                      isExpanded={expandedItems.includes(section.id)}
                      onToggle={() => toggleExpanded(section.id)}
                      subItems={section.subItems}
                    />
                  );
                }

                return (
                  <SidebarNavItem
                    key={section.id}
                    icon={section.icon}
                    label={section.label}
                    href={section.href || "#"}
                    isActive={isActive(section.id)}
                    //  badge={badgeInfo.badge}
                    //  badgeVariant={badgeInfo.variant}
                  />
                );
              })}
        </nav>

        <nav className={cn("py-4", isCollapsed ? "px-2" : "px-3")}>
          {isCollapsed ? (
            <SidebarCollapsedItem icon={UndoDot} label="Trở về" href="/" />
          ) : (
            <SidebarNavItem icon={UndoDot} label="Trở về" href="/" />
          )}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
