export interface CourseForCard {
  title: string;
  priceKopecks: number;
  discountPercent?: number;
}

export interface CardPrice {
  current: string;
  old: string | null;
}

export interface CartItem {
  title: string;
  priceKopecks: number;
}
