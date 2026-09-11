import p1 from "@/assets/p1.jpg";
import p2 from "@/assets/p2.jpg";
import p3 from "@/assets/p3.jpg";
import p4 from "@/assets/p4.jpg";
import p5 from "@/assets/p5.jpg";
import p6 from "@/assets/p6.jpg";
import p7 from "@/assets/p7.jpg";
import p8 from "@/assets/p8.jpg";

export type Product = {
  id: string;
  slug: string;
  title: string;
  category: string;
  price: number;
  compareAt?: number | undefined;
  image: string;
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

export const products: Product[] = [
  {
    id: "1",
    slug: "butterfly-embroidered-tee",
    title: "Butterfly Embroidered Tee",
    category: "Girls",
    price: 1890,
    compareAt: 2400,
    image: p1,
    badge: "New",
    description:
      "Soft 100% cotton jersey tee with hand-guided butterfly embroidery. Breathable, pre-shrunk and gentle on little shoulders.",
  },
  {
    id: "2",
    slug: "rose-garden-summer-frock",
    title: "Rose Garden Summer Frock",
    category: "Girls",
    price: 3250,
    image: p2,
    description:
      "Airy summer frock with all-over rose print, lined bodice and a twirl-friendly hem for warm afternoons.",
  },
  {
    id: "3",
    slug: "denim-dungaree-tee-set",
    title: "Denim Dungaree & Tee Set",
    category: "Boys",
    price: 3990,
    compareAt: 4600,
    image: p3,
    badge: "Sale",
    description:
      "Sturdy washed denim dungaree with adjustable straps, paired with a soft cotton tee. Built for playground adventures.",
  },
  {
    id: "4",
    slug: "happy-bear-yellow-hoodie",
    title: "Happy Bear Yellow Hoodie",
    category: "Unisex",
    price: 2750,
    image: p4,
    description:
      "Brushed fleece hoodie with a friendly bear print, ribbed cuffs and a roomy kangaroo pocket.",
  },
  {
    id: "5",
    slug: "mint-kurta-shalwar-set",
    title: "Mint Kurta Shalwar Set",
    category: "Boys",
    price: 4150,
    image: p5,
    badge: "Eid",
    description:
      "Festive mint kurta shalwar in premium cotton blend with neat placket stitching — perfect for Eid and family events.",
  },
  {
    id: "6",
    slug: "striped-polo-shorts-set",
    title: "Striped Polo & Shorts Set",
    category: "Boys",
    price: 2990,
    compareAt: 3500,
    image: p6,
    description:
      "Yarn-dyed striped polo with matching easy-pull shorts. Colour-fast and school-run ready.",
  },
  {
    id: "7",
    slug: "lavender-star-party-dress",
    title: "Lavender Star Party Dress",
    category: "Girls",
    price: 5200,
    image: p7,
    badge: "Party",
    description:
      "Layered lavender party dress with sparkle star tulle, soft cotton lining and a satin waist tie.",
  },
  {
    id: "8",
    slug: "cosy-grey-tracksuit",
    title: "Cosy Grey Tracksuit",
    category: "Unisex",
    price: 3450,
    image: p8,
    description:
      "Two-piece fleece tracksuit with elasticated waist and cuffs — warm, stretchy and everyday comfortable.",
  },
];

export const getProductBySlug = (slug: string) => products.find((product) => product.slug === slug);
