import Link from "next/link";
import type { ReactNode } from "react";
import { login } from "@/app/actions/auth";
import { Field } from "@/components/field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  return (
    <AuthFrame
      title="Welcome back"
      description="Sign in to manage mentor availability, meeting requests, and upcoming coffee chats."
      footer={
        <>
          <Link className="font-medium text-primary underline-offset-4 hover:underline" href="/forgot-password">
            Forgot password?
          </Link>
          <span>Need an account? </span>
          <Link className="font-medium text-primary underline-offset-4 hover:underline" href="/signup">
            Sign up
          </Link>
        </>
      }
    >
      <form action={login} className="space-y-4">
        <ErrorMessage searchParams={searchParams} />
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Field label="Password" name="password" type="password" autoComplete="current-password" required />
        <Button className="w-full">Login</Button>
      </form>
    </AuthFrame>
  );
}

async function ErrorMessage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  if (!params.error) return null;
  return <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{params.error}</p>;
}

function AuthFrame({
  title,
  description,
  children,
  footer
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <section className="container flex min-h-[calc(100vh-4rem)] items-center justify-center py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="font-serif text-2xl text-primary">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          {children}
          <p className="mt-6 flex flex-wrap gap-x-2 gap-y-1 text-sm text-muted-foreground">{footer}</p>
        </CardContent>
      </Card>
    </section>
  );
}
