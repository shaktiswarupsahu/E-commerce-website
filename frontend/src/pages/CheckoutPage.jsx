import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";

export default function CheckoutPage() {
  const { cart, cartTotal, refresh } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [addr, setAddr] = useState({
    fullName: user?.name || "",
    address: user?.address || "",
    city: "",
    postalCode: "",
    country: "",
    phone: user?.phone || "",
  });
  const [paymentMethod, setPaymentMethod] = useState("cod");

  const items = cart.items || [];

  const placeOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0) return toast.error("Cart is empty");
    setLoading(true);
    try {
      const { data } = await api.post("/orders", { shippingAddress: addr, paymentMethod });
      toast.success("Order placed!");
      await refresh();
      navigate(`/orders/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12" data-testid="checkout-page">
      <h1 className="text-4xl sm:text-5xl font-black tracking-tighter mb-10" style={{ fontFamily: "Outfit, sans-serif" }}>Checkout</h1>
      <form onSubmit={placeOrder} className="grid lg:grid-cols-[1fr_400px] gap-12">
        <div className="space-y-8">
          <section>
            <h2 className="text-xs uppercase tracking-[0.2em] font-semibold mb-4">Shipping Address</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2"><Label>Full name</Label><Input required value={addr.fullName} onChange={(e) => setAddr({ ...addr, fullName: e.target.value })} data-testid="checkout-fullname" /></div>
              <div className="sm:col-span-2"><Label>Address</Label><Input required value={addr.address} onChange={(e) => setAddr({ ...addr, address: e.target.value })} data-testid="checkout-address" /></div>
              <div><Label>City</Label><Input required value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} data-testid="checkout-city" /></div>
              <div><Label>Postal code</Label><Input required value={addr.postalCode} onChange={(e) => setAddr({ ...addr, postalCode: e.target.value })} data-testid="checkout-postal" /></div>
              <div><Label>Country</Label><Input required value={addr.country} onChange={(e) => setAddr({ ...addr, country: e.target.value })} data-testid="checkout-country" /></div>
              <div><Label>Phone</Label><Input required value={addr.phone} onChange={(e) => setAddr({ ...addr, phone: e.target.value })} data-testid="checkout-phone" /></div>
            </div>
          </section>

          <section>
            <h2 className="text-xs uppercase tracking-[0.2em] font-semibold mb-4">Payment Method (Mock)</h2>
            <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-3">
              <label className="flex items-center gap-3 border border-border p-4 cursor-pointer">
                <RadioGroupItem value="cod" data-testid="pay-cod" /> Cash on delivery
              </label>
              <label className="flex items-center gap-3 border border-border p-4 cursor-pointer">
                <RadioGroupItem value="card" data-testid="pay-card" /> Card (mock)
              </label>
              <label className="flex items-center gap-3 border border-border p-4 cursor-pointer">
                <RadioGroupItem value="upi" data-testid="pay-upi" /> UPI (mock)
              </label>
            </RadioGroup>
          </section>
        </div>

        <aside className="border border-border p-6 lg:sticky lg:top-24 lg:self-start h-fit">
          <h2 className="font-semibold mb-4">Order summary</h2>
          <div className="space-y-3 max-h-64 overflow-auto pr-2">
            {items.map((it) => {
              const p = it.product;
              if (!p) return null;
              const price = p.discountPrice > 0 ? p.discountPrice : p.price;
              return (
                <div key={p._id} className="flex gap-3 text-sm">
                  <img src={p.images?.[0]} alt="" className="w-12 h-16 object-cover bg-secondary" />
                  <div className="flex-1 min-w-0">
                    <div className="truncate">{p.title}</div>
                    <div className="text-muted-foreground text-xs">Qty {it.quantity}</div>
                  </div>
                  <div className="font-semibold">${(price * it.quantity).toFixed(2)}</div>
                </div>
              );
            })}
          </div>
          <div className="border-t border-border mt-4 pt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>${cartTotal.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>Free</span></div>
            <div className="flex justify-between font-bold pt-2 border-t border-border"><span>Total</span><span data-testid="checkout-total">${cartTotal.toFixed(2)}</span></div>
          </div>
          <Button type="submit" className="rounded-full w-full mt-6" size="lg" disabled={loading} data-testid="place-order-btn">
            {loading ? "Placing..." : "Place order"}
          </Button>
        </aside>
      </form>
    </div>
  );
}
