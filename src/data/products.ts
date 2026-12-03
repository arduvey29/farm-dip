import type { Product, Variant } from "./types";
import { asset } from "@/lib/assets";

/*
  The catalogue: one ghee, Farm Dip Pure Desi Ghee made from buffalo milk, in three sizes.
  Prices are the brand's own. Photos come from scripts/product-photos.mjs: each size has its own set of
  glass-jar photos, and the gallery shows the set for the chosen size plus the nutrition chart.
  Bump ASSET_VERSION when any change.
  In Shopify this becomes one product with three variants; see SHOPIFY.md.
*/

const SLUG = "pure-desi-buffalo-ghee";
const photo = (name: string) => asset(`/images/products/${SLUG}/photo-${name}.jpg`);

// MRPs, SKUs and packaging from the team's product update (syAnasali, 2026-11-07).
// The MRP shown struck through must match the MRP printed on the pack (Legal Metrology rules).
const variants: Variant[] = [
  { id: "500-ml", label: "500 ml", volumeMl: 500, price: 1350, mrp: 1699, sku: "FD-BUF-500", packaging: "Jar", inStock: true, image: photo("500-front") },
  { id: "1-l", label: "1 L", volumeMl: 1000, price: 2210, mrp: 2799, sku: "FD-BUF-1000", packaging: "Jar", inStock: true, image: photo("front") },
  { id: "5-l", label: "5 L", volumeMl: 5000, price: 9900, mrp: 12499, sku: "FD-BUF-5000", packaging: "Jar", inStock: true, image: photo("5l-front"), bestValue: true },
];

export const products: Product[] = [
  {
    slug: SLUG,
    name: "Pure Desi Buffalo Ghee",
    shortName: "buffalo ghee",
    kind: "single",
    // About 12 to 14 litres of buffalo milk per litre of ghee, from the team's product update.
    milk: { litresPerLitre: 14, source: "buffalo milk" },
    badge: "100% natural",
    tagline: "Made from pure buffalo milk, the way we ate it as children",
    summary: "Rich, creamy desi ghee made from pure buffalo milk. 100% natural, with no preservatives or additives.",
    description: [
      "Bring home the goodness of tradition. Farm Dip Pure Desi Ghee is crafted with care to bring authentic taste and rich aroma to your everyday meals.",
      "Made from pure buffalo milk, it has a rich, creamy texture and a delicious flavour that makes every meal special. There are no preservatives or additives, just the simple goodness of nature in every spoonful.",
      "We make ghee the way we ate it in our childhood: pure, simple, rich and full of goodness. Our aim is to bring that same purity and health to every family's kitchen.",
    ],
    highlights: [
      "Pure and 100% natural",
      "Made from pure buffalo milk",
      "Rich in vitamins",
      "No preservatives or additives",
      "Perfect for everyday cooking and traditional recipes",
    ],
    facts: [
      { label: "Milk", value: "Pure buffalo milk" },
      { label: "Ingredients", value: "Ghee from buffalo milk. Nothing added." },
      { label: "Preservatives and additives", value: "None" },
      { label: "Milk per litre of ghee", value: "About 12 to 14 litres" },
      { label: "Texture", value: "Rich, creamy and danedar. Sets firm in cool weather" },
      { label: "Colour", value: "Creamy white" },
      { label: "Flavour and aroma", value: "Authentic traditional taste, rich aroma" },
      { label: "Vitamins", value: "Naturally carries the fat-soluble vitamins A, D, E and K" },
      { label: "Shelf life", value: "12 months from packing" },
      { label: "Packed in", value: "Airtight food-grade jars with freshness seal (500 ml, 1 L, 5 L)" },
    ],
    // Alt texts name the size ("1 L jar", "500 ml jar", "5 L jar"); the Shopify gallery groups photos by that.
    images: [
      { variant: "1-l", src: photo("front"), alt: "Farm Dip pure desi buffalo ghee, 1 L jar with a gold lid" },
      { variant: "1-l", src: photo("log"), alt: "Farm Dip buffalo ghee 1 L jar on a tree stump outdoors" },
      { variant: "1-l", src: photo("angle"), alt: "Farm Dip 1 L jar from above, showing the creamy white ghee and the badge on the lid" },
      { variant: "1-l", src: photo("back"), alt: "Back of the Farm Dip 1 L jar: from the heart of our farms to your home, pure goodness in every spoon" },
      { variant: "1-l", src: photo("stone"), alt: "Farm Dip buffalo ghee 1 L jar on a stone among dry herbs" },
      { variant: "1-l", src: photo("lid"), alt: "Farm Dip 1 L jar lid with the farmer resting under a banyan tree" },
      { variant: "1-l", src: photo("leaves"), alt: "Farm Dip buffalo ghee 1 L jar resting on dry leaves" },
      { variant: "500-ml", src: photo("500-front"), alt: "Farm Dip pure desi buffalo ghee, 500 ml jar with a gold lid" },
      { variant: "500-ml", src: photo("500-brass"), alt: "Farm Dip 500 ml jar outdoors beside a brass milk can and a bowl of ghee" },
      { variant: "500-ml", src: photo("500-lid"), alt: "Farm Dip 500 ml jar from above, with the badge on the lid" },
      { variant: "500-ml", src: photo("500-kitchen"), alt: "Farm Dip 500 ml jar on a kitchen board with a spoon of ghee" },
      { variant: "500-ml", src: photo("500-label"), alt: "Label of the Farm Dip 500 ml jar: 100% natural, rich in vitamins, no preservatives" },
      { variant: "500-ml", src: photo("500-back"), alt: "Side of the Farm Dip 500 ml jar with the nutrition panel" },
      { variant: "5-l", src: photo("5l-front"), alt: "Farm Dip pure desi buffalo ghee, 5 L jar with a gold lid" },
      { variant: "5-l", src: photo("5l-kitchen"), alt: "Farm Dip 5 L jar in the kitchen beside a brass bowl of ghee" },
      { variant: "5-l", src: photo("5l-angle"), alt: "Farm Dip 5 L jar from the side" },
      { variant: "5-l", src: photo("5l-garden"), alt: "Farm Dip 5 L jar on a stone in the garden" },
      { variant: "5-l", src: photo("5l-lid"), alt: "Farm Dip 5 L jar from above, with the badge on the lid" },
      { variant: "5-l", src: photo("5l-label"), alt: "Label of the Farm Dip 5 L jar: pure desi ghee, rich, natural, healthy" },
      { variant: "5-l", src: photo("5l-back"), alt: "Back of the Farm Dip 5 L jar with the nutrition panel" },
      { src: asset(`/images/products/${SLUG}/nutrition-chart.jpg`), alt: "Nutrition information for Farm Dip buffalo ghee, per 100 g and per tablespoon" },
    ],
    variants,
    defaultVariant: "1-l",
    ingredients: "Ghee made from pure buffalo milk. No preservatives, no additives, no colour.",
    shelfLife: "12 months from the date of packing",
    storage: "Store in a cool, dry place away from direct sunlight. Always use a clean, dry spoon. No refrigeration needed.",
    uses: [
      "Everyday cooking and traditional recipes",
      "Aromatic tadka for dal, sambar and curries",
      "On piping hot rotis, parathas and naan",
      "Festive sweets: halwa, ladoo and mithai",
      "Deep frying and sautéing, thanks to its high smoke point",
      "Diyas and pooja",
    ],
    faqs: [
      {
        q: "What makes Farm Dip Pure Desi Buffalo Ghee special?",
        a: "Made from pure buffalo milk, it has a rich, creamy texture, authentic taste and delicious flavour that makes every meal special. It is 100% natural with no preservatives or additives.",
      },
      {
        q: "Why is buffalo ghee white?",
        a: "Buffalo milk carries very little beta-carotene, the pigment that makes cow ghee yellow. So pure buffalo ghee is naturally creamy white. The colour is not a sign of anything added or removed.",
      },
      {
        q: "Does Farm Dip ghee have any preservatives or additives?",
        a: "No. It is ghee made from pure buffalo milk and nothing else: no preservatives, no additives, no colour.",
      },
      {
        q: "Why is my ghee solid, or grainy?",
        a: "Buffalo ghee sets firm in cool weather and softens in summer, and it is often a mix of the two. The texture changes with temperature and does not change the quality.",
      },
      {
        q: "Which pack size should I buy?",
        a: "The 500 ml jar (₹1,350) suits small families or a first try. The 1 L jar (₹2,210) is the most popular monthly staple. For joint families, the 5 L jar (₹9,900) costs the least per litre, at ₹2,220.",
      },
      {
        q: "Is buffalo ghee good for everyday cooking?",
        a: "Yes. It is rich and holds up well to high heat, which makes it good for tadka, parathas, puris and frying, and for traditional sweets like halwa and ladoo.",
      },
    ],
    related: [],
    seo: {
      title: "Pure Desi Buffalo Ghee | Rich, Creamy & 100% Natural",
      description:
        "Buy Farm Dip pure desi ghee made from buffalo milk | 100% natural, no preservatives or additives. 500 ml ₹1,350, 1 L ₹2,210, 5 L ₹9,900. Free cash on delivery across India.",
      keywords: ["buffalo ghee", "desi ghee", "pure buffalo ghee online", "buffalo ghee price", "ghee without preservatives", "bhains ka ghee"],
    },
    updatedAt: "2026-11-07",
  },
];

/**
 * Nutrition from the printed Farm Dip label (Farm Dip Ghee.cdr, 2026-12-03). The label heads the panel
 * "Serving size 1 Tbsp (14 g)", but the figures are per 100 g (99.86 g of fat cannot fit in 14 g),
 * so they are shown per 100 g here, with a tablespoon worked out from them.
 */
export const gheeNutrition = [
  { label: "Energy", value: "898.74 kcal", perTbsp: "126 kcal" },
  { label: "Energy from fat", value: "898.74 kcal", perTbsp: "126 kcal" },
  { label: "Total fat", value: "99.86 g", perTbsp: "14.0 g" },
  { label: "Saturated fat", value: "68.04 g", perTbsp: "9.5 g", sub: true },
  { label: "Monounsaturated fat", value: "28.06 g", perTbsp: "3.9 g", sub: true },
  { label: "Polyunsaturated fat", value: "2.35 g", perTbsp: "0.3 g", sub: true },
  { label: "Trans fat", value: "1.41 g", perTbsp: "0.2 g", sub: true },
  { label: "Cholesterol", value: "213.78 mg", perTbsp: "30 mg" },
  { label: "Vitamin A", value: "528.30 mcg", perTbsp: "74 mcg" },
];

/** The store sells one ghee. Pages that link to "the product" use this. */
export const mainProduct = products[0];

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function getVariant(product: Product, id?: string | null) {
  return product.variants.find((v) => v.id === id) ?? product.variants.find((v) => v.id === product.defaultVariant) ?? product.variants[0];
}

export function getProducts(slugs: string[]) {
  return slugs.map(getProduct).filter((p): p is Product => Boolean(p));
}

export function lowestPrice(product: Product) {
  return Math.min(...product.variants.map((v) => v.price));
}
