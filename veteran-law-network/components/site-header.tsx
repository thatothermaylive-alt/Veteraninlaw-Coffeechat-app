import Link from "next/link";
import { Scale, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export async function SiteHeader() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  return (
    <header className="sticky top-0 z-40 border-b bg-white/95 backdrop-blur">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 font-semibold text-primary">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-white">
            <Scale className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-base sm:text-lg">Veteran Law Network</span>
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-6 text-sm font-medium md:flex">
          <Link href="/mentors" className="text-muted-foreground hover:text-primary">
            Browse Mentors
          </Link>
          {user ? (
            <>
              <Link href="/dashboard" className="text-muted-foreground hover:text-primary">
                Dashboard
              </Link>
              <form action="/auth/signout" method="post">
                <Button variant="outline" size="sm">
                  Sign out
                </Button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="text-muted-foreground hover:text-primary">
                Login
              </Link>
              <Button asChild size="sm">
                <Link href="/signup">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Join
                </Link>
              </Button>
            </>
          )}
        </nav>
        <Button asChild size="sm" className="md:hidden">
          <Link href={user ? "/dashboard" : "/signup"}>{user ? "Dashboard" : "Join"}</Link>
        </Button>
      </div>
    </header>
  );
}
