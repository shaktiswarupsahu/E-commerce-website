import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, inWishlist } = useCart();
  const p = product;
  const price = p.discountPrice > 0 ? p.discountPrice : p.price;
  const hasDiscount = p.discountPrice > 0;

  return (
    <div className="group relative" data-testid={`product-card-${p._id}`}>
      <Link to={`/products/${p._id}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-secondary">
          {p.images?.[0] && (
            <img
              src={p.images[0]}
              alt={p.title}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          )}
          {p.images?.[1] && (
            <img
              src={p.images[1]}
              alt={p.title}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            />
          )}
          {hasDiscount && (
            <span className="absolute top-3 left-3 bg-primary text-primary-foreground text-[10px] uppercase tracking-widest font-bold px-2.5 py-1 rounded-full">
              Sale
            </span>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleWishlist(p._id);
            }}
            className="absolute top-3 right-3 h-9 w-9 rounded-full bg-background/90 backdrop-blur flex items-center justify-center hover:scale-110 transition-transform"
            data-testid={`wishlist-btn-${p._id}`}
            aria-label="Toggle wishlist"
          >
            <Heart className={`h-4 w-4 ${inWishlist(p._id) ? "fill-red-500 text-red-500" : ""}`} />
          </button>
        </div>
      </Link>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{p.brand}</p>
          <Link to={`/products/${p._id}`}>
            <h3 className="text-sm font-medium mt-1 truncate hover:opacity-70 transition-opacity">{p.title}</h3>
          </Link>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-sm font-semibold">${price}</span>
            {hasDiscount && (
              <span className="text-xs text-muted-foreground line-through">${p.price}</span>
            )}
          </div>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={() => addToCart(p._id, 1)}
          data-testid={`add-cart-btn-${p._id}`}
        >
          Add
        </Button>
      </div>
    </div>
  );
}
