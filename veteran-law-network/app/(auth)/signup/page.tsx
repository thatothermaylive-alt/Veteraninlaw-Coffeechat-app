import Link from "next/link";
import { signup } from "@/app/actions/auth";
import { Field } from "@/components/field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export default async function SignupPage({
  searchParams
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <section className="container flex min-h-[calc(100vh-4rem)] items-center justify-center py-12">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle className="font-serif text-2xl text-primary">Join the network</CardTitle>
          <CardDescription>Select your role at signup. You can complete your profile from the dashboard.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={signup} className="space-y-4">
            {params.error ? (
              <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                {params.error}
              </p>
            ) : null}
            <Field label="Full name" name="full_name" autoComplete="name" required />
            <Field label="Email" name="email" type="email" autoComplete="email" required />
            <Field label="Password" name="password" type="password" autoComplete="new-password" minLength={8} required />
            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <select id="role" name="role" required className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                <option value="mentee">Mentee seeking guidance</option>
                <option value="mentor">Mentor attorney</option>
              </select>
            </div>
            <Button className="w-full">Create Account</Button>
          </form>
          <p className="mt-6 text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link className="font-medium text-primary underline-offset-4 hover:underline" href="/login">
              Login
            </Link>
          </p>
        </CardContent>
      </Card>
    </section>
  );
}
