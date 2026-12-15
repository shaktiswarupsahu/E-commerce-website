import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { ArrowRight, Truck, ShieldCheck, RotateCcw } from "lucide-react";

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [latest, setLatest] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    (async () => {
      const [f, l, c] = await Promise.all([
        api.get("/products?featured=true&limit=8"),
        api.get("/products?sort=newest&limit=8"),
        api.get("/categories"),
      ]);
      setFeatured(f.data.items || []);
      setLatest(l.data.items || []);
      setCategories(c.data || []);
    })();
  }, []);

  return (
    <div data-testid="home-page">
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="relative h-[85vh] min-h-[600px]">
          <img
            src="https://images.unsplash.com/photo-1677358678832-7e5aea3bc42b?w=1600"
            alt="Hero"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
            <div className="max-w-xl text-white">
              <p className="text-xs uppercase tracking-[0.3em] font-semibold mb-6 opacity-80">New Season · Vol 03</p>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tighter leading-none mb-6" style={{ fontFamily: "Outfit, sans-serif" }}>
                Objects, considered.
              </h1>
              <p className="text-base sm:text-lg opacity-80 mb-10 max-w-md leading-relaxed">
                A curated shop of considered goods — from wardrobe staples to daily rituals. Free returns, everywhere.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/products">
                  <Button size="lg" className="rounded-full bg-white text-black hover:bg-white/90" data-testid="hero-shop-btn">
                    Shop the collection <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/products?featured=true">
                  <Button size="lg" variant="outline" className="rounded-full bg-transparent border-white text-white hover:bg-white hover:text-black" data-testid="hero-featured-btn">
                    See what's new
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* USP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { icon: Truck, title: "Free shipping", desc: "On every order over $50" },
          { icon: RotateCcw, title: "30-day returns", desc: "No questions asked" },
          { icon: ShieldCheck, title: "Secure checkout", desc: "Your data stays yours" },
        ].map((f) => (
          <div key={f.title} className="flex items-start gap-4">
            <f.icon className="h-6 w-6 mt-1" />
            <div>
              <div className="font-semibold">{f.title}</div>
              <div className="text-sm text-muted-foreground">{f.desc}</div>
            </div>
          </div>
        ))}
      </section>

      {/* CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] font-semibold text-muted-foreground mb-2">01 — Browse</p>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tighter" style={{ fontFamily: "Outfit, sans-serif" }}>Shop by category</h2>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.slice(0, 10).map((c) => (
            <Link
              key={c._id}
              to={`/products?category=${c._id}`}
              className="group relative aspect-square overflow-hidden bg-secondary"
              data-testid={`category-tile-${c._id}`}
            >
              <img src={c.image} alt={c.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-4 left-4 text-white">
                <div className="text-sm font-semibold">{c.name}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] font-semibold text-muted-foreground mb-2">02 — Featured</p>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tighter" style={{ fontFamily: "Outfit, sans-serif" }}>Best sellers</h2>
          </div>
          <Link to="/products?featured=true" className="text-sm underline underline-offset-4 hover:opacity-70" data-testid="link-view-featured">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12">
          {featured.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      </section>

      {/* OFFER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="relative overflow-hidden bg-primary text-primary-foreground p-12 lg:p-20 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] font-semibold opacity-70 mb-4">Members only</p>
            <h2 className="text-4xl lg:text-5xl font-black tracking-tighter mb-4" style={{ fontFamily: "Outfit, sans-serif" }}>
              20% off your first order.
            </h2>
            <p className="opacity-80 mb-8 max-w-md">Join the list and get a welcome code, plus early access to new drops.</p>
            <Link to="/register">
              <Button variant="secondary" size="lg" className="rounded-full" data-testid="offer-cta">Create account</Button>
            </Link>
          </div>
          <div className="hidden md:block relative aspect-[4/3]">
            <img src="https://images.unsplash.com/photo-1735777192397-547ef596c2dd?w=800" alt="Offer" className="w-full h-full object-cover" />
          </div>
        </div>
      </section>

      {/* LATEST */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] font-semibold text-muted-foreground mb-2">03 — Latest</p>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tighter" style={{ fontFamily: "Outfit, sans-serif" }}>Just landed</h2>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12">
          {latest.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { q: "Genuinely the best fit and finish I've had in years.", a: "Amelia R." },
            { q: "Fast shipping, honest photos, no drama.", a: "Marcus L." },
            { q: "The wishlist feature is dangerously good.", a: "Priya S." },
          ].map((t, i) => (
            <div key={i} className="border border-border p-8">
              <p className="text-lg leading-relaxed">"{t.q}"</p>
              <p className="text-xs uppercase tracking-[0.2em] mt-6 text-muted-foreground">— {t.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
