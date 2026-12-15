import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}`);
      navigate(user.role === "admin" ? "/admin" : "/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12" data-testid="login-page">
      <div className="w-full max-w-md">
        <h1 className="text-4xl font-black tracking-tighter mb-2" style={{ fontFamily: "Outfit, sans-serif" }}>Welcome back</h1>
        <p className="text-muted-foreground mb-8">Sign in to your ShopHub account.</p>
        <form onSubmit={submit} className="space-y-4">
          <div><Label>Email</Label><Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} data-testid="login-email" /></div>
          <div><Label>Password</Label><Input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} data-testid="login-password" /></div>
          <Button type="submit" size="lg" className="w-full rounded-full" disabled={loading} data-testid="login-submit">{loading ? "Signing in..." : "Sign in"}</Button>
        </form>
        <p className="text-sm text-muted-foreground mt-6">
          New here? <Link to="/register" className="underline underline-offset-4 text-foreground">Create an account</Link>
        </p>
        <div className="mt-8 p-4 border border-border text-xs text-muted-foreground">
          <p className="font-semibold mb-1">Demo credentials</p>
          <p>Admin: admin@example.com / Admin@123</p>
          <p>User: user1@example.com / User@123</p>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error("Password must be 6+ characters");
    setLoading(true);
    try {
      await register(form);
      toast.success("Welcome to ShopHub");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12" data-testid="register-page">
      <div className="w-full max-w-md">
        <h1 className="text-4xl font-black tracking-tighter mb-2" style={{ fontFamily: "Outfit, sans-serif" }}>Create account</h1>
        <p className="text-muted-foreground mb-8">Start shopping with 20% off your first order.</p>
        <form onSubmit={submit} className="space-y-4">
          <div><Label>Name</Label><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="register-name" /></div>
          <div><Label>Email</Label><Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} data-testid="register-email" /></div>
          <div><Label>Phone (optional)</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} data-testid="register-phone" /></div>
          <div><Label>Password</Label><Input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} data-testid="register-password" /></div>
          <Button type="submit" size="lg" className="w-full rounded-full" disabled={loading} data-testid="register-submit">{loading ? "Creating..." : "Create account"}</Button>
        </form>
        <p className="text-sm text-muted-foreground mt-6">
          Already registered? <Link to="/login" className="underline underline-offset-4 text-foreground">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
