import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4" data-testid="notfound-page">
      <p className="text-xs uppercase tracking-[0.3em] font-semibold text-muted-foreground">Error</p>
      <h1 className="text-8xl sm:text-9xl font-black tracking-tighter mt-4" style={{ fontFamily: "Outfit, sans-serif" }}>404</h1>
      <p className="text-muted-foreground max-w-md mt-4">This page took a wrong turn. Let's get you back.</p>
      <Link to="/" className="mt-8"><Button size="lg" className="rounded-full">Back to home</Button></Link>
    </div>
  );
}
