export type Level = 'beginner' | 'intermediate' | 'advanced';

export interface CourseCard {
  id: string;
  title: string;
}

export interface CatalogQuery {
  text: string;
  level: Level | 'all';
  tags: string[];
  page: number;
}

export interface CatalogPage {
  items: CourseCard[];
  totalPages: number;
}

export interface CatalogApi {
  search(query: CatalogQuery): Promise<CatalogPage>;
}
