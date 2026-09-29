export type Product = {
  id: string;
  slug: string;
  title: string;
  category: string;
  price: number;
  compareAt?: number | undefined;
  image: string;
  images?: string[] | undefined;
  badge?: string | undefined;
  description: string;
};

export const pkr = (n: number) => `Rs. ${n.toLocaleString("en-PK")}`;

export const sizes = [
  "1-2Y",
  "2-3Y",
  "3-4Y",
  "4-5Y",
  "5-6Y",
  "6-7Y",
  "7-8Y",
  "9-10Y",
  "11-12Y",
  "13-14Y",
];

// Catalog initialized empty so admin can manage real-time products
export const products: Product[] = [];

export const getProductBySlug = (slug: string) =>
  products.find((product) => product.slug === slug);
