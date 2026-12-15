import { Link, useNavigate } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2 } from "lucide-react";

export default function CartPage() {
  const { cart, cartTotal, updateQty, removeFromCart } = useCart();
  const navigate = useNavigate();
  const items = cart.items || [];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12" data-testid="cart-page">
      <h1 className="text-4xl sm:text-5xl font-black tracking-tighter mb-10" style={{ fontFamily: "Outfit, sans-serif" }}>Cart</h1>

      {items.length === 0 ? (
        <div className="py-24 text-center">
          <p className="text-muted-foreground mb-6">Your cart is empty.</p>
          <Link to="/products"><Button className="rounded-full" data-testid="cart-continue-empty">Continue shopping</Button></Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-[1fr_360px] gap-12">
          <div className="space-y-6">
            {items.map((it) => {
              const p = it.product;
              if (!p) return null;
              const price = p.discountPrice > 0 ? p.discountPrice : p.price;
              return (
                <div key={p._id} className="flex gap-6 border-b border-border pb-6" data-testid={`cart-item-${p._id}`}>
                  <Link to={`/products/${p._id}`} className="w-24 h-32 bg-secondary shrink-0">
                    <img src={p.images?.[0]} alt={p.title} className="w-full h-full object-cover" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{p.brand}</p>
                    <Link to={`/products/${p._id}`} className="font-medium hover:opacity-70">{p.title}</Link>
                    <p className="mt-1 font-semibold">${price}</p>
                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex items-center border border-border rounded-full">
                        <Button size="icon" variant="ghost" onClick={() => updateQty(p._id, it.quantity - 1)} data-testid={`cart-dec-${p._id}`}><Minus className="h-3 w-3" /></Button>
                        <span className="w-8 text-center text-sm" data-testid={`cart-qty-${p._id}`}>{it.quantity}</span>
                        <Button size="icon" variant="ghost" onClick={() => updateQty(p._id, it.quantity + 1)} data-testid={`cart-inc-${p._id}`}><Plus className="h-3 w-3" /></Button>
                      </div>
                      <Button size="sm" variant="ghost" onClick={() => removeFromCart(p._id)} data-testid={`cart-remove-${p._id}`}>
                        <Trash2 className="h-4 w-4 mr-1" /> Remove
                      </Button>
                    </div>
                  </div>
                  <div className="text-right font-semibold">${(price * it.quantity).toFixed(2)}</div>
                </div>
              );
            })}
          </div>

          <div className="lg:sticky lg:top-24 lg:self-start border border-border p-8 space-y-4">
            <h2 className="text-xl font-semibold">Summary</h2>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span data-testid="cart-subtotal">${cartTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Shipping</span>
              <span>Free</span>
            </div>
            <div className="border-t border-border pt-4 flex justify-between font-bold">
              <span>Total</span>
              <span data-testid="cart-total">${cartTotal.toFixed(2)}</span>
            </div>
            <Button className="rounded-full w-full" size="lg" onClick={() => navigate("/checkout")} data-testid="cart-checkout-btn">
              Checkout
            </Button>
            <Link to="/products" className="block text-center text-sm underline underline-offset-4">Continue shopping</Link>
          </div>
        </div>
      )}
    </div>
  );
}
