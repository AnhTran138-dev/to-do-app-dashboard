import type { LucideIcon } from 'lucide-react';

export interface SubNavigationItem {
  id: string;
  label: string;
  href: string;
  hasArrow?: boolean;
}

export interface NavigationSection {
  id: string;
  label: string;
  icon: LucideIcon;
  href?: string; // Only for items without subItems
  subItems?: SubNavigationItem[];
}

export interface SidebarProps {
  className?: string;
}
