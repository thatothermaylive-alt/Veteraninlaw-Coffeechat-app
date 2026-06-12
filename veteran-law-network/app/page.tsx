import Link from "next/link";
import { ArrowRight, CalendarClock, Search, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

const steps = [
  {
    icon: Search,
    title: "Find a veteran attorney",
    text: "Search by practice area, branch, law school, and years of legal experience."
  },
  {
    icon: CalendarClock,
    title: "Request a coffee chat",
    text: "Choose an open 30-minute time slot and share what you want to discuss."
  },
  {
    icon: ShieldCheck,
    title: "Build your legal path",
    text: "Meet virtually with attorneys who understand military service and legal careers."
  }
];

export default function LandingPage() {
  return (
    <>
      <section className="border-b bg-[linear-gradient(115deg,#ffffff_0%,#ffffff_58%,#f1ead8_58%,#f1ead8_100%)]">
        <div className="container grid min-h-[calc(100vh-4rem)] items-center gap-10 py-14 lg:grid-cols-[1.08fr_0.92fr]">
          <div className="max-w-3xl">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Service. Counsel. Opportunity.
            </p>
            <h1 className="font-serif text-4xl font-bold leading-tight text-primary sm:text-5xl lg:text-6xl">
              Veteran Law Network
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
              A trusted network connecting military veterans who are attorneys with veterans
              exploring law school, legal practice, and meaningful legal careers.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/signup">
                  Create Account <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/mentors">Browse Mentors</Link>
              </Button>
            </div>
          </div>
          <div className="rounded-lg border bg-white p-6 shadow-law">
            <div className="border-l-4 border-primary pl-5">
              <p className="font-serif text-2xl font-bold text-primary">
                30-minute virtual coffee chats for veterans navigating the legal profession.
              </p>
              <p className="mt-4 leading-7 text-muted-foreground">
                Mentors control their availability and approve requests. Mentees get focused,
                practical guidance from attorneys with shared service experience.
              </p>
            </div>
            <dl className="mt-8 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-md bg-muted p-4">
                <dt className="text-2xl font-bold text-primary">30</dt>
                <dd className="text-xs text-muted-foreground">minutes</dd>
              </div>
              <div className="rounded-md bg-muted p-4">
                <dt className="text-2xl font-bold text-primary">6</dt>
                <dd className="text-xs text-muted-foreground">branches</dd>
              </div>
              <div className="rounded-md bg-muted p-4">
                <dt className="text-2xl font-bold text-primary">1:1</dt>
                <dd className="text-xs text-muted-foreground">guidance</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
      <section className="container py-16">
        <div className="grid gap-5 md:grid-cols-3">
          {steps.map((step) => (
            <article key={step.title} className="rounded-lg border bg-white p-6">
              <step.icon className="h-6 w-6 text-primary" aria-hidden="true" />
              <h2 className="mt-5 text-lg font-semibold">{step.title}</h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{step.text}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
