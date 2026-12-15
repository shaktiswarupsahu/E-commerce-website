import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "@/lib/api";
import ProductCard from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProductsPage() {
  const [params, setParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [minRating, setMinRating] = useState("");

  const q = params.get("q") || "";
  const category = params.get("category") || "";
  const sort = params.get("sort") || "newest";
  const featured = params.get("featured") || "";
  const page = Number(params.get("page") || 1);

  useEffect(() => {
    api.get("/categories").then((r) => setCategories(r.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    const query = new URLSearchParams();
    if (q) query.set("q", q);
    if (category) query.set("category", category);
    if (sort) query.set("sort", sort);
    if (featured) query.set("featured", featured);
    query.set("minPrice", String(priceRange[0]));
    query.set("maxPrice", String(priceRange[1]));
    if (minRating) query.set("minRating", minRating);
    query.set("page", String(page));
    query.set("limit", "12");
    api.get(`/products?${query}`).then((r) => {
      setData(r.data);
      setLoading(false);
    });
  }, [q, category, sort, featured, priceRange, minRating, page]);

  const setParam = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    next.delete("page");
    setParams(next);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" data-testid="products-page">
      <div className="mb-10">
        <p className="text-xs uppercase tracking-[0.2em] font-semibold text-muted-foreground mb-2">Shop</p>
        <h1 className="text-4xl sm:text-5xl font-black tracking-tighter" style={{ fontFamily: "Outfit, sans-serif" }}>
          {featured ? "Featured" : category ? categories.find((c) => c._id === category)?.name || "Products" : "All Products"}
        </h1>
        {q && <p className="mt-3 text-muted-foreground">Results for "{q}"</p>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-12">
        {/* FILTERS */}
        <aside className="space-y-8">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] font-semibold mb-4">Category</div>
            <div className="space-y-2">
              <button
                onClick={() => setParam("category", "")}
                className={`block text-sm text-left ${!category ? "font-semibold" : "text-muted-foreground hover:text-foreground"}`}
                data-testid="filter-cat-all"
              >
                All
              </button>
              {categories.map((c) => (
                <button
                  key={c._id}
                  onClick={() => setParam("category", c._id)}
                  className={`block text-sm text-left ${category === c._id ? "font-semibold" : "text-muted-foreground hover:text-foreground"}`}
                  data-testid={`filter-cat-${c._id}`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs uppercase tracking-[0.2em] font-semibold mb-4">Price</div>
            <Slider value={priceRange} min={0} max={1000} step={10} onValueChange={setPriceRange} data-testid="filter-price" />
            <div className="flex justify-between text-xs text-muted-foreground mt-2">
              <span>${priceRange[0]}</span><span>${priceRange[1]}</span>
            </div>
          </div>

          <div>
            <div className="text-xs uppercase tracking-[0.2em] font-semibold mb-4">Rating</div>
            <div className="space-y-2">
              {["", "4", "3"].map((r) => (
                <button
                  key={r}
                  onClick={() => setMinRating(r)}
                  className={`block text-sm text-left ${minRating === r ? "font-semibold" : "text-muted-foreground hover:text-foreground"}`}
                  data-testid={`filter-rating-${r || "all"}`}
                >
                  {r ? `${r}+ stars` : "Any rating"}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* GRID */}
        <div>
          <div className="flex items-center justify-between mb-8 pb-6 border-b border-border">
            <p className="text-sm text-muted-foreground">{data.total} products</p>
            <Select value={sort} onValueChange={(v) => setParam("sort", v)}>
              <SelectTrigger className="w-48" data-testid="sort-select"><SelectValue placeholder="Sort" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="popular">Popularity</SelectItem>
                <SelectItem value="price_asc">Price: Low to High</SelectItem>
                <SelectItem value="price_desc">Price: High to Low</SelectItem>
                <SelectItem value="rating">Top rated</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-12">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i}>
                  <Skeleton className="aspect-[4/5] w-full" />
                  <Skeleton className="h-4 w-2/3 mt-4" />
                  <Skeleton className="h-4 w-1/3 mt-2" />
                </div>
              ))}
            </div>
          ) : data.items.length === 0 ? (
            <div className="py-24 text-center text-muted-foreground" data-testid="empty-products">
              No products match your filters.
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-12">
              {data.items.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          )}

          {data.pages > 1 && (
            <div className="flex justify-center gap-2 mt-16">
              <Button variant="outline" disabled={page === 1} onClick={() => setParam("page", String(page - 1))} data-testid="page-prev">
                Previous
              </Button>
              <span className="flex items-center px-4 text-sm">Page {page} of {data.pages}</span>
              <Button variant="outline" disabled={page === data.pages} onClick={() => setParam("page", String(page + 1))} data-testid="page-next">
                Next
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
