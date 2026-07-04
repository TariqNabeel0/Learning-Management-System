// Custom type definitions to work around generated types issue

export interface Language {
  id?: string;
  name: string;
  code: string;
  native_name: string;
  flag: string;
  status: 'active' | 'inactive';
  progress: number;
  courses?: number;
  students?: number;
  created_at?: string;
  updated_at?: string;
}

export interface LanguageFilter {
  status?: string;
  search?: string;
  order_by?: string;
  order?: string;
  page?: number;
  page_size?: number;
}

export interface Category {
  id?: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  status: 'active' | 'inactive';
  courses?: number;
  students?: number;
  trending: boolean;
  order: number;
  created_at?: string;
  updated_at?: string;
}

export interface CategoryFilter {
  status?: string;
  search?: string;
  trending?: boolean;
  order_by?: string;
  order?: string;
  page?: number;
  page_size?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}