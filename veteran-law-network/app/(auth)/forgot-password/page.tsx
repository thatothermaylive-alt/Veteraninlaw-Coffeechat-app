import Link from "next/link";
import { forgotPassword } from "@/app/actions/auth";
import { Field } from "@/components/field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function ForgotPasswordPage({
  searchParams
}: {
  searchParams: Promise<{ error?: string; sent?: string }>;
}) {
  const params = await searchParams;

  return (
    <section className="container flex min-h-[calc(100vh-4rem)] items-center justify-center py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="font-serif text-2xl text-primary">Reset password</CardTitle>
          <CardDescription>Enter your email and Supabase will send a secure reset link.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={forgotPassword} className="space-y-4">
            {params.error ? <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{params.error}</p> : null}
            {params.sent ? <p className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">Reset email sent.</p> : null}
            <Field label="Email" name="email" type="email" autoComplete="email" required />
            <Button className="w-full">Send Reset Link</Button>
          </form>
          <Link className="mt-6 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline" href="/login">
            Back to login
          </Link>
        </CardContent>
      </Card>
    </section>
  );
}
