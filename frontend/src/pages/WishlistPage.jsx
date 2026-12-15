import { useCart } from "@/context/CartContext";
import ProductCard from "@/components/ProductCard";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function WishlistPage() {
  const { wishlist } = useCart();
  const products = wishlist.map((w) => w.product).filter(Boolean);
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" data-testid="wishlist-page">
      <h1 className="text-4xl sm:text-5xl font-black tracking-tighter mb-10" style={{ fontFamily: "Outfit, sans-serif" }}>Wishlist</h1>
      {products.length === 0 ? (
        <div className="py-24 text-center">
          <p className="text-muted-foreground mb-6">Nothing saved yet.</p>
          <Link to="/products"><Button className="rounded-full">Discover products</Button></Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12">
          {products.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      )}
    </div>
  );
}
