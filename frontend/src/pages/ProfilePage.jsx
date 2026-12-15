import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    address: user?.address || "",
    profileImage: user?.profileImage || "",
    password: "",
  });
  const [saving, setSaving] = useState(false);

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm({ ...form, profileImage: reader.result });
    reader.readAsDataURL(file);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.password) delete payload.password;
      await updateProfile(payload);
      toast.success("Profile updated");
      setForm({ ...form, password: "" });
    } catch {
      toast.error("Failed to update");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12" data-testid="profile-page">
      <h1 className="text-4xl sm:text-5xl font-black tracking-tighter mb-10" style={{ fontFamily: "Outfit, sans-serif" }}>Profile</h1>
      <form onSubmit={save} className="space-y-5">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-secondary overflow-hidden">
            {form.profileImage ? <img src={form.profileImage} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-2xl font-black">{user?.name?.[0]}</div>}
          </div>
          <div>
            <input id="pic" type="file" accept="image/*" onChange={handleImage} className="hidden" data-testid="profile-image-input" />
            <label htmlFor="pic"><Button type="button" variant="outline" className="rounded-full" onClick={() => document.getElementById("pic").click()}>Upload photo</Button></label>
          </div>
        </div>
        <div><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="profile-name" /></div>
        <div><Label>Email</Label><Input value={user?.email} disabled /></div>
        <div><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} data-testid="profile-phone" /></div>
        <div><Label>Address</Label><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} data-testid="profile-address" /></div>
        <div><Label>New password (optional)</Label><Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} data-testid="profile-password" /></div>
        <Button type="submit" className="rounded-full" disabled={saving} data-testid="profile-save">{saving ? "Saving..." : "Save changes"}</Button>
      </form>
    </div>
  );
}
