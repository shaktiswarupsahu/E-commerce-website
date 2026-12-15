import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

const CartCtx = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [] });
  const [wishlist, setWishlist] = useState([]);

  const refresh = useCallback(async () => {
    if (!user) {
      setCart({ items: [] });
      setWishlist([]);
      return;
    }
    try {
      const [c, w] = await Promise.all([api.get("/cart"), api.get("/wishlist")]);
      setCart(c.data || { items: [] });
      setWishlist(w.data || []);
    } catch (_e) {
      /* ignore */
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addToCart = async (productId, quantity = 1) => {
    if (!user) {
      toast.error("Please log in to add items");
      return;
    }
    const { data } = await api.post("/cart", { productId, quantity });
    setCart(data);
    toast.success("Added to cart");
  };

  const updateQty = async (productId, quantity) => {
    const { data } = await api.put(`/cart/${productId}`, { quantity });
    setCart(data);
  };

  const removeFromCart = async (productId) => {
    const { data } = await api.delete(`/cart/${productId}`);
    setCart(data);
    toast.success("Removed from cart");
  };

  const toggleWishlist = async (productId) => {
    if (!user) {
      toast.error("Please log in");
      return;
    }
    const exists = wishlist.find((w) => w.product?._id === productId);
    if (exists) {
      await api.delete(`/wishlist/${productId}`);
      setWishlist(wishlist.filter((w) => w.product?._id !== productId));
      toast.success("Removed from wishlist");
    } else {
      const { data } = await api.post("/wishlist", { productId });
      setWishlist([...wishlist, data]);
      toast.success("Added to wishlist");
    }
  };

  const inWishlist = (productId) => wishlist.some((w) => w.product?._id === productId);

  const cartCount = (cart.items || []).reduce((s, i) => s + i.quantity, 0);
  const cartTotal = (cart.items || []).reduce((s, i) => {
    const p = i.product;
    if (!p) return s;
    const price = p.discountPrice > 0 ? p.discountPrice : p.price;
    return s + price * i.quantity;
  }, 0);

  return (
    <CartCtx.Provider
      value={{
        cart,
        wishlist,
        cartCount,
        cartTotal,
        addToCart,
        updateQty,
        removeFromCart,
        toggleWishlist,
        inWishlist,
        refresh,
      }}
    >
      {children}
    </CartCtx.Provider>
  );
}

export const useCart = () => useContext(CartCtx);
