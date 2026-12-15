import { useEffect, useState } from "react";
import { Link, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { LayoutDashboard, Package, Tags, ShoppingBag, Users, Mail, ArrowLeft, Plus, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar } from "recharts";

const NAV = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/categories", label: "Categories", icon: Tags },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/contacts", label: "Contacts", icon: Mail },
];

export default function AdminLayout() {
  const location = useLocation();
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[240px_1fr]" data-testid="admin-layout">
      <aside className="border-r border-border bg-secondary/30 p-6 lg:sticky lg:top-0 lg:h-screen">
        <Link to="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8" data-testid="admin-back-store">
          <ArrowLeft className="h-4 w-4" /> Back to store
        </Link>
        <div className="text-xl font-black tracking-tighter mb-8" style={{ fontFamily: "Outfit, sans-serif" }}>ADMIN</div>
        <nav className="space-y-1">
          {NAV.map((n) => {
            const active = n.end ? location.pathname === n.to : location.pathname.startsWith(n.to);
            return (
              <Link
                key={n.to}
                to={n.to}
                className={`flex items-center gap-3 px-3 py-2 rounded text-sm transition-colors ${active ? "bg-primary text-primary-foreground" : "hover:bg-secondary"}`}
                data-testid={`admin-nav-${n.label.toLowerCase()}`}
              >
                <n.icon className="h-4 w-4" /> {n.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className="p-6 lg:p-10 min-w-0">
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<ProductsAdmin />} />
          <Route path="categories" element={<CategoriesAdmin />} />
          <Route path="orders" element={<OrdersAdmin />} />
          <Route path="users" element={<UsersAdmin />} />
          <Route path="contacts" element={<ContactsAdmin />} />
        </Routes>
      </main>
    </div>
  );
}

function Stat({ label, value, testId }) {
  return (
    <div className="border border-border p-6" data-testid={testId}>
      <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{label}</div>
      <div className="text-3xl font-black mt-2" style={{ fontFamily: "Outfit, sans-serif" }}>{value}</div>
    </div>
  );
}

function Dashboard() {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    api.get("/admin/stats").then((r) => setStats(r.data));
  }, []);
  if (!stats) return <div className="text-muted-foreground">Loading...</div>;

  return (
    <div data-testid="admin-dashboard">
      <h1 className="text-3xl font-black tracking-tighter mb-8" style={{ fontFamily: "Outfit, sans-serif" }}>Dashboard</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Stat label="Revenue" value={`$${stats.revenue.toFixed(0)}`} testId="stat-revenue" />
        <Stat label="Orders" value={stats.totalOrders} testId="stat-orders" />
        <Stat label="Products" value={stats.totalProducts} testId="stat-products" />
        <Stat label="Users" value={stats.totalUsers} testId="stat-users" />
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="border border-border p-6">
          <div className="text-xs uppercase tracking-[0.2em] font-semibold mb-4">Revenue (7 days)</div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={stats.chart}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="amount" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="border border-border p-6">
          <div className="text-xs uppercase tracking-[0.2em] font-semibold mb-4">Recent Orders</div>
          <div className="space-y-3">
            {stats.recentOrders.map((o) => (
              <div key={o._id} className="flex justify-between text-sm">
                <span className="font-mono">#{o._id.slice(-6)}</span>
                <span className="text-muted-foreground truncate mx-4">{o.user?.name}</span>
                <span className="font-semibold">${o.totalAmount?.toFixed(0)}</span>
                <Badge variant="secondary" className="ml-2">{o.orderStatus}</Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
      {stats.lowStock.length > 0 && (
        <div className="border border-border p-6 mt-4">
          <div className="text-xs uppercase tracking-[0.2em] font-semibold mb-4">Low Stock</div>
          <div className="space-y-2 text-sm">
            {stats.lowStock.map((p) => (
              <div key={p._id} className="flex justify-between">
                <span>{p.title}</span><Badge variant="destructive">{p.stock} left</Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ProductsAdmin() {
  const [items, setItems] = useState([]);
  const [cats, setCats] = useState([]);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);

  const load = () => api.get(`/products?q=${q}&limit=100`).then((r) => setItems(r.data.items));
  useEffect(() => { load(); api.get("/categories").then((r) => setCats(r.data)); }, [q]);

  const openNew = () => { setEditing({ title: "", price: 0, discountPrice: 0, stock: 0, brand: "", description: "", images: [], category: cats[0]?._id, isFeatured: false }); setOpen(true); };
  const openEdit = (p) => { setEditing({ ...p, category: p.category?._id || p.category }); setOpen(true); };
  const save = async () => {
    try {
      if (editing._id) await api.put(`/products/${editing._id}`, editing);
      else await api.post("/products", editing);
      toast.success("Saved");
      setOpen(false);
      load();
    } catch { toast.error("Failed"); }
  };
  const del = async (id) => { if (!window.confirm("Delete?")) return; await api.delete(`/products/${id}`); toast.success("Deleted"); load(); };
  const addImg = (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    const rd = new FileReader(); rd.onload = () => setEditing({ ...editing, images: [...(editing.images || []), rd.result] }); rd.readAsDataURL(file);
  };

  return (
    <div data-testid="admin-products">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-black tracking-tighter" style={{ fontFamily: "Outfit, sans-serif" }}>Products</h1>
        <Button onClick={openNew} className="rounded-full" data-testid="admin-new-product"><Plus className="mr-2 h-4 w-4" /> New product</Button>
      </div>
      <Input placeholder="Search..." value={q} onChange={(e) => setQ(e.target.value)} className="max-w-sm mb-6" data-testid="admin-product-search" />
      <div className="border border-border overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-xs uppercase tracking-wider">
            <tr><th className="text-left p-3">Product</th><th className="text-left p-3">Category</th><th className="text-left p-3">Price</th><th className="text-left p-3">Stock</th><th className="p-3"></th></tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p._id} className="border-t border-border">
                <td className="p-3 flex items-center gap-3"><img src={p.images?.[0]} alt="" className="w-10 h-10 object-cover bg-secondary" /><span className="truncate max-w-[220px]">{p.title}</span></td>
                <td className="p-3">{p.category?.name}</td>
                <td className="p-3">${p.price}</td>
                <td className="p-3">{p.stock}</td>
                <td className="p-3 flex gap-2 justify-end">
                  <Button size="sm" variant="ghost" onClick={() => openEdit(p)} data-testid={`edit-product-${p._id}`}><Edit className="h-4 w-4" /></Button>
                  <Button size="sm" variant="ghost" onClick={() => del(p._id)} data-testid={`delete-product-${p._id}`}><Trash2 className="h-4 w-4" /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing?._id ? "Edit product" : "New product"}</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-3">
              <div><Label>Title</Label><Input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} data-testid="prod-title" /></div>
              <div><Label>Description</Label><Textarea value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} data-testid="prod-desc" /></div>
              <div className="grid grid-cols-3 gap-3">
                <div><Label>Price</Label><Input type="number" value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} data-testid="prod-price" /></div>
                <div><Label>Discount</Label><Input type="number" value={editing.discountPrice} onChange={(e) => setEditing({ ...editing, discountPrice: Number(e.target.value) })} /></div>
                <div><Label>Stock</Label><Input type="number" value={editing.stock} onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })} data-testid="prod-stock" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Brand</Label><Input value={editing.brand} onChange={(e) => setEditing({ ...editing, brand: e.target.value })} /></div>
                <div><Label>Category</Label>
                  <Select value={editing.category} onValueChange={(v) => setEditing({ ...editing, category: v })}>
                    <SelectTrigger data-testid="prod-cat"><SelectValue /></SelectTrigger>
                    <SelectContent>{cats.map((c) => <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>Images</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {(editing.images || []).map((im, i) => (
                    <div key={i} className="relative w-20 h-20 bg-secondary">
                      <img src={im} alt="" className="w-full h-full object-cover" />
                      <button className="absolute -top-2 -right-2 bg-destructive text-white text-xs rounded-full w-5 h-5" onClick={() => setEditing({ ...editing, images: editing.images.filter((_, x) => x !== i) })}>×</button>
                    </div>
                  ))}
                  <label className="w-20 h-20 border-2 border-dashed border-border flex items-center justify-center cursor-pointer">
                    <input type="file" accept="image/*" onChange={addImg} className="hidden" data-testid="prod-image-input" />
                    <Plus className="h-4 w-4" />
                  </label>
                </div>
              </div>
              <Button onClick={save} className="w-full rounded-full" data-testid="prod-save">Save</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CategoriesAdmin() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const load = () => api.get("/categories").then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);
  const save = async () => {
    try {
      if (editing._id) await api.put(`/categories/${editing._id}`, editing);
      else await api.post("/categories", editing);
      setOpen(false); toast.success("Saved"); load();
    } catch { toast.error("Failed"); }
  };
  const del = async (id) => { if (!window.confirm("Delete?")) return; await api.delete(`/categories/${id}`); load(); };

  return (
    <div data-testid="admin-categories">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-black tracking-tighter" style={{ fontFamily: "Outfit, sans-serif" }}>Categories</h1>
        <Button onClick={() => { setEditing({ name: "", description: "", image: "" }); setOpen(true); }} className="rounded-full" data-testid="admin-new-cat"><Plus className="mr-2 h-4 w-4" /> New</Button>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((c) => (
          <div key={c._id} className="border border-border p-4">
            <div className="flex gap-4 items-center">
              <img src={c.image} alt="" className="w-16 h-16 object-cover bg-secondary" />
              <div className="flex-1 min-w-0">
                <div className="font-semibold truncate">{c.name}</div>
                <div className="text-xs text-muted-foreground truncate">{c.description}</div>
              </div>
              <Button size="sm" variant="ghost" onClick={() => { setEditing(c); setOpen(true); }}><Edit className="h-4 w-4" /></Button>
              <Button size="sm" variant="ghost" onClick={() => del(c._id)}><Trash2 className="h-4 w-4" /></Button>
            </div>
          </div>
        ))}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing?._id ? "Edit" : "New"} category</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-3">
              <div><Label>Name</Label><Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} data-testid="cat-name" /></div>
              <div><Label>Description</Label><Input value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></div>
              <div><Label>Image URL</Label><Input value={editing.image} onChange={(e) => setEditing({ ...editing, image: e.target.value })} /></div>
              <Button onClick={save} className="w-full rounded-full" data-testid="cat-save">Save</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function OrdersAdmin() {
  const [items, setItems] = useState([]);
  const load = () => api.get("/orders").then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);
  const setStatus = async (id, orderStatus) => {
    await api.put(`/orders/${id}`, { orderStatus });
    toast.success("Status updated");
    load();
  };
  return (
    <div data-testid="admin-orders">
      <h1 className="text-3xl font-black tracking-tighter mb-6" style={{ fontFamily: "Outfit, sans-serif" }}>Orders</h1>
      <div className="border border-border overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-xs uppercase tracking-wider"><tr><th className="text-left p-3">Order</th><th className="text-left p-3">User</th><th className="text-left p-3">Total</th><th className="text-left p-3">Date</th><th className="text-left p-3">Status</th></tr></thead>
          <tbody>
            {items.map((o) => (
              <tr key={o._id} className="border-t border-border">
                <td className="p-3 font-mono">#{o._id.slice(-6)}</td>
                <td className="p-3">{o.user?.name}</td>
                <td className="p-3">${o.totalAmount?.toFixed(2)}</td>
                <td className="p-3">{new Date(o.createdAt).toLocaleDateString()}</td>
                <td className="p-3">
                  <Select value={o.orderStatus} onValueChange={(v) => setStatus(o._id, v)}>
                    <SelectTrigger className="w-36" data-testid={`order-status-${o._id}`}><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["Pending", "Processing", "Shipped", "Delivered", "Cancelled"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function UsersAdmin() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");
  const load = () => api.get(`/admin/users?q=${q}`).then((r) => setItems(r.data));
  useEffect(() => { load(); }, [q]);
  const setRole = async (id, role) => { await api.put(`/admin/users/${id}`, { role }); load(); };
  const del = async (id) => { if (!window.confirm("Delete user?")) return; await api.delete(`/admin/users/${id}`); load(); };
  return (
    <div data-testid="admin-users">
      <h1 className="text-3xl font-black tracking-tighter mb-6" style={{ fontFamily: "Outfit, sans-serif" }}>Users</h1>
      <Input placeholder="Search users..." value={q} onChange={(e) => setQ(e.target.value)} className="max-w-sm mb-6" />
      <div className="border border-border overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-xs uppercase tracking-wider"><tr><th className="text-left p-3">Name</th><th className="text-left p-3">Email</th><th className="text-left p-3">Role</th><th className="p-3"></th></tr></thead>
          <tbody>
            {items.map((u) => (
              <tr key={u._id} className="border-t border-border">
                <td className="p-3">{u.name}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3">
                  <Select value={u.role} onValueChange={(v) => setRole(u._id, v)}>
                    <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="user">user</SelectItem><SelectItem value="admin">admin</SelectItem></SelectContent>
                  </Select>
                </td>
                <td className="p-3 text-right"><Button size="sm" variant="ghost" onClick={() => del(u._id)}><Trash2 className="h-4 w-4" /></Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ContactsAdmin() {
  const [items, setItems] = useState([]);
  useEffect(() => { api.get("/contact").then((r) => setItems(r.data)); }, []);
  return (
    <div data-testid="admin-contacts">
      <h1 className="text-3xl font-black tracking-tighter mb-6" style={{ fontFamily: "Outfit, sans-serif" }}>Contact Messages</h1>
      <div className="space-y-4">
        {items.map((m) => (
          <div key={m._id} className="border border-border p-6">
            <div className="flex justify-between items-start gap-4">
              <div>
                <div className="font-semibold">{m.name} <span className="text-xs text-muted-foreground font-normal">· {m.email}</span></div>
                <div className="text-sm font-medium mt-1">{m.subject}</div>
              </div>
              <div className="text-xs text-muted-foreground">{new Date(m.createdAt).toLocaleString()}</div>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{m.message}</p>
          </div>
        ))}
        {items.length === 0 && <p className="text-muted-foreground">No messages yet.</p>}
      </div>
    </div>
  );
}
