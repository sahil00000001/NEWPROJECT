interface BreadcrumbItem {
  parent: string;
  parentPath: string;
  isActive: boolean;
  children: { value: any; path: string; isActive: Boolean }[];
}

export interface CustomSeparatorProps {
  data: BreadcrumbItem[];
  bgColor?: string;
}
