import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const STATUS_COLORS = {
  Pending: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  Processing: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  Shipped: "bg-purple-500/10 text-purple-700 dark:text-purple-400",
  Delivered: "bg-green-500/10 text-green-700 dark:text-green-400",
  Cancelled: "bg-red-500/10 text-red-700 dark:text-red-400",
};

export function OrdersPage() {
  const [orders, setOrders] = useState([]);
  useEffect(() => {
    api.get("/orders").then((r) => setOrders(r.data));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12" data-testid="orders-page">
      <h1 className="text-4xl sm:text-5xl font-black tracking-tighter mb-10" style={{ fontFamily: "Outfit, sans-serif" }}>My Orders</h1>
      {orders.length === 0 ? (
        <div className="py-24 text-center">
          <p className="text-muted-foreground mb-6">No orders yet.</p>
          <Link to="/products"><Button className="rounded-full">Start shopping</Button></Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <Link
              to={`/orders/${o._id}`}
              key={o._id}
              className="block border border-border p-6 hover:bg-secondary/50 transition-colors"
              data-testid={`order-row-${o._id}`}
            >
              <div className="flex flex-wrap justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Order</p>
                  <p className="font-mono text-sm mt-1">#{o._id.slice(-8)}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Date</p>
                  <p className="text-sm mt-1">{new Date(o.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Items</p>
                  <p className="text-sm mt-1">{o.products.length}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Total</p>
                  <p className="text-sm mt-1 font-semibold">${o.totalAmount?.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Status</p>
                  <Badge className={`mt-1 ${STATUS_COLORS[o.orderStatus] || ""}`} variant="secondary">{o.orderStatus}</Badge>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  useEffect(() => {
    api.get(`/orders/${id}`).then((r) => setOrder(r.data));
  }, [id]);
  if (!order) return <div className="p-12 text-center text-muted-foreground">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12" data-testid="order-detail-page">
      <Link to="/orders" className="text-sm underline underline-offset-4">← Back to orders</Link>
      <div className="mt-6 flex flex-wrap justify-between items-start gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tighter" style={{ fontFamily: "Outfit, sans-serif" }}>Order #{order._id.slice(-8)}</h1>
          <p className="text-muted-foreground mt-2">{new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <Badge className={STATUS_COLORS[order.orderStatus] || ""} variant="secondary">{order.orderStatus}</Badge>
      </div>

      <div className="mt-10 grid md:grid-cols-2 gap-8">
        <section className="border border-border p-6">
          <h2 className="text-xs uppercase tracking-[0.2em] font-semibold mb-3">Shipping</h2>
          <p className="text-sm">{order.shippingAddress?.fullName}</p>
          <p className="text-sm text-muted-foreground">{order.shippingAddress?.address}</p>
          <p className="text-sm text-muted-foreground">{order.shippingAddress?.city}, {order.shippingAddress?.postalCode}</p>
          <p className="text-sm text-muted-foreground">{order.shippingAddress?.country}</p>
          <p className="text-sm text-muted-foreground mt-2">{order.shippingAddress?.phone}</p>
        </section>
        <section className="border border-border p-6">
          <h2 className="text-xs uppercase tracking-[0.2em] font-semibold mb-3">Payment</h2>
          <p className="text-sm capitalize">{order.paymentMethod}</p>
          <p className="text-sm text-muted-foreground">{order.paymentStatus}</p>
          <div className="mt-4 pt-4 border-t border-border flex justify-between font-bold">
            <span>Total</span><span>${order.totalAmount?.toFixed(2)}</span>
          </div>
        </section>
      </div>

      <section className="mt-10">
        <h2 className="text-xs uppercase tracking-[0.2em] font-semibold mb-4">Items</h2>
        <div className="space-y-4">
          {order.products.map((it, i) => (
            <div key={i} className="flex gap-4 border-b border-border pb-4">
              <img src={it.image} alt="" className="w-20 h-24 object-cover bg-secondary" />
              <div className="flex-1">
                <div className="font-medium">{it.title}</div>
                <div className="text-sm text-muted-foreground">Qty {it.quantity} · ${it.price}</div>
              </div>
              <div className="font-semibold">${(it.price * it.quantity).toFixed(2)}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
