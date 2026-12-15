import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Heart, Star, Minus, Plus } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import ProductCard from "@/components/ProductCard";
import { Textarea } from "@/components/ui/textarea";

const RECENT_KEY = "recently_viewed";

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [related, setRelated] = useState([]);
  const [recent, setRecent] = useState([]);
  const [reviewText, setReviewText] = useState("");
  const [rating, setRating] = useState(5);
  const { addToCart, toggleWishlist, inWishlist } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      const { data } = await api.get(`/products/${id}`);
      setProduct(data);
      // save to recently viewed
      const existing = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
      const next = [id, ...existing.filter((x) => x !== id)].slice(0, 8);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      // related
      if (data.category?._id) {
        const r = await api.get(`/products?category=${data.category._id}&limit=4`);
        setRelated(r.data.items.filter((x) => x._id !== id).slice(0, 4));
      }
    })();
  }, [id]);

  useEffect(() => {
    const ids = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]").filter((x) => x !== id).slice(0, 4);
    if (ids.length === 0) return;
    Promise.all(ids.map((pid) => api.get(`/products/${pid}`).catch(() => null))).then((rs) => {
      setRecent(rs.filter(Boolean).map((r) => r.data));
    });
  }, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) return toast.error("Please log in");
    try {
      const { data } = await api.post(`/products/${id}/reviews`, { rating, comment: reviewText });
      setProduct(data);
      setReviewText("");
      toast.success("Review posted");
    } catch (_e) {
      toast.error("Failed to submit review");
    }
  };

  if (!product) return <div className="p-12 text-center text-muted-foreground">Loading...</div>;
  const price = product.discountPrice > 0 ? product.discountPrice : product.price;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" data-testid="product-detail-page">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* GALLERY */}
        <div>
          <div className="aspect-[4/5] bg-secondary overflow-hidden">
            <img src={product.images?.[activeImg]} alt={product.title} className="w-full h-full object-cover" data-testid="product-main-image" />
          </div>
          <div className="grid grid-cols-4 gap-2 mt-3">
            {(product.images || []).map((im, i) => (
              <button
                key={i}
                onClick={() => setActiveImg(i)}
                className={`aspect-square bg-secondary overflow-hidden ${activeImg === i ? "ring-2 ring-primary" : ""}`}
                data-testid={`thumb-${i}`}
              >
                <img src={im} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* INFO */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="text-xs uppercase tracking-[0.2em] font-semibold text-muted-foreground">{product.brand} · {product.category?.name}</p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tighter mt-3" style={{ fontFamily: "Outfit, sans-serif" }}>
            {product.title}
          </h1>
          <div className="flex items-center gap-4 mt-4">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className={`h-4 w-4 ${s <= Math.round(product.rating || 0) ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`} />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">{(product.rating || 0).toFixed(1)} · {product.reviews?.length || 0} reviews</span>
          </div>
          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-black">${price}</span>
            {product.discountPrice > 0 && <span className="text-muted-foreground line-through">${product.price}</span>}
          </div>
          <p className="mt-6 text-muted-foreground leading-relaxed">{product.description}</p>
          <p className="mt-3 text-sm">
            {product.stock > 0 ? <span className="text-green-600">In stock — {product.stock} left</span> : <span className="text-destructive">Out of stock</span>}
          </p>

          <div className="mt-8 flex items-center gap-4">
            <div className="flex items-center border border-border rounded-full">
              <Button size="icon" variant="ghost" onClick={() => setQty((q) => Math.max(1, q - 1))} data-testid="qty-dec"><Minus className="h-4 w-4" /></Button>
              <span className="w-10 text-center font-semibold" data-testid="qty-value">{qty}</span>
              <Button size="icon" variant="ghost" onClick={() => setQty((q) => q + 1)} data-testid="qty-inc"><Plus className="h-4 w-4" /></Button>
            </div>
            <Button
              size="lg"
              className="rounded-full flex-1"
              onClick={() => addToCart(product._id, qty)}
              disabled={product.stock <= 0}
              data-testid="add-to-cart-btn"
            >
              Add to cart
            </Button>
            <Button size="icon" variant="outline" className="rounded-full h-11 w-11" onClick={() => toggleWishlist(product._id)} data-testid="wishlist-toggle">
              <Heart className={`h-5 w-5 ${inWishlist(product._id) ? "fill-red-500 text-red-500" : ""}`} />
            </Button>
          </div>
          <Button
            variant="outline"
            size="lg"
            className="rounded-full w-full mt-3"
            onClick={async () => {
              await addToCart(product._id, qty);
              navigate("/checkout");
            }}
            data-testid="buy-now-btn"
          >
            Buy now
          </Button>
        </div>
      </div>

      {/* REVIEWS */}
      <section className="mt-24 grid lg:grid-cols-[1fr_2fr] gap-12" data-testid="reviews-section">
        <div>
          <h2 className="text-2xl font-black tracking-tighter" style={{ fontFamily: "Outfit, sans-serif" }}>Reviews</h2>
          <p className="text-sm text-muted-foreground mt-2">{product.reviews?.length || 0} customer reviews</p>
          {user && (
            <form onSubmit={submitReview} className="mt-6 space-y-3">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRating(s)}
                    data-testid={`star-${s}`}
                  >
                    <Star className={`h-6 w-6 ${s <= rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`} />
                  </button>
                ))}
              </div>
              <Textarea placeholder="Share your thoughts..." value={reviewText} onChange={(e) => setReviewText(e.target.value)} data-testid="review-input" />
              <Button type="submit" className="rounded-full" data-testid="submit-review">Submit review</Button>
            </form>
          )}
        </div>
        <div className="space-y-6">
          {(product.reviews || []).length === 0 && <p className="text-muted-foreground">No reviews yet — be the first.</p>}
          {(product.reviews || []).slice().reverse().map((r, i) => (
            <div key={i} className="border-b border-border pb-6">
              <div className="flex items-center gap-3">
                <div className="font-semibold">{r.userName}</div>
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className={`h-3 w-3 ${s <= r.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`} />
                  ))}
                </div>
              </div>
              <p className="mt-2 text-sm leading-relaxed">{r.comment}</p>
            </div>
          ))}
        </div>
      </section>

      {/* RELATED */}
      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="text-2xl font-black tracking-tighter mb-8" style={{ fontFamily: "Outfit, sans-serif" }}>Related products</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-12">
            {related.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}

      {/* RECENTLY VIEWED */}
      {recent.length > 0 && (
        <section className="mt-24">
          <h2 className="text-2xl font-black tracking-tighter mb-8" style={{ fontFamily: "Outfit, sans-serif" }}>Recently viewed</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-12">
            {recent.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
