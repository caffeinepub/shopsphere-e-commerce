// Local product image map -- used as fallback when backend imageUrl is missing or broken
const productImageMap: Record<string, string> = {
  "iphone 14": "/assets/generated/iphone14.dim_400x400.png",
  "wireless headphones":
    "/assets/generated/wireless-headphones.dim_400x400.png",
  "smart watch": "/assets/generated/smart-watch.dim_400x400.png",
  "bluetooth speaker": "/assets/generated/bluetooth-speaker.dim_400x400.png",
  "men's casual shirt": "/assets/generated/mens-casual-shirt.dim_400x400.png",
  sneakers: "/assets/generated/sneakers.dim_400x400.png",
  "women's floral dress": "/assets/generated/womens-dress.dim_400x400.png",
  "women's handbag": "/assets/generated/womens-handbag.dim_400x400.png",
  sunglasses: "/assets/generated/sunglasses.dim_400x400.png",
  backpack: "/assets/generated/backpack.dim_400x400.png",
  "laptop bag": "/assets/generated/laptop-bag.dim_400x400.png",
  "table lamp": "/assets/generated/table-lamp.dim_400x400.png",
  "wall clock": "/assets/generated/wall-clock.dim_400x400.png",
  "bedsheet set": "/assets/generated/bedsheet-set.dim_400x400.png",
  "decorative throw pillow": "/assets/generated/throw-pillow.dim_400x400.png",
};

/**
 * Returns the best image URL for a product.
 * Prefers the backend imageUrl, but falls back to local map by product name.
 */
export function getProductImage(name: string, imageUrl: string): string {
  if (imageUrl && imageUrl.trim() !== "") return imageUrl;
  const key = name.toLowerCase();
  return (
    productImageMap[key] ??
    `https://placehold.co/400x400/e9e8ff/4f46e5?text=${encodeURIComponent(name)}`
  );
}
