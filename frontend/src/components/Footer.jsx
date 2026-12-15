import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t border-border mt-24" data-testid="app-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
          <div className="col-span-2">
            <div className="text-2xl font-black tracking-tighter mb-3" style={{ fontFamily: "Outfit, sans-serif" }}>
              SHOP<span className="opacity-60">HUB</span>
            </div>
            <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
              Considered goods for considered living. Curated across fashion, beauty, tech and home.
            </p>
          </div>
          <div>
            <div className="text-xs uppercase tracking-[0.2em] font-semibold mb-4">Shop</div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/products" className="hover:text-foreground">All Products</Link></li>
              <li><Link to="/products?featured=true" className="hover:text-foreground">Featured</Link></li>
              <li><Link to="/wishlist" className="hover:text-foreground">Wishlist</Link></li>
            </ul>
          </div>
          <div>
            <div className="text-xs uppercase tracking-[0.2em] font-semibold mb-4">Company</div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/contact" className="hover:text-foreground">Contact</Link></li>
              <li><Link to="/orders" className="hover:text-foreground">Order Status</Link></li>
              <li><Link to="/profile" className="hover:text-foreground">Profile</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-16 pt-8 border-t border-border text-xs text-muted-foreground flex justify-between">
          <span>© {new Date().getFullYear()} ShopHub. All rights reserved.</span>
          <span>Crafted with intention.</span>
        </div>
      </div>
    </footer>
  );
}
