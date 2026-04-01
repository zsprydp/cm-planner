import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BookOpen, Calendar, CheckCircle, Sparkles, PenTool, FileText } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl">CM Planner</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost">Log in</Button>
            </Link>
            <Link href="/signup">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">
            Charlotte Mason Homeschool Planning Made Simple
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Create schedules, track habits, manage books, and generate AI-powered narration and copywork exercises for your children.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/signup">
              <Button size="lg">Start Free</Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline">Log in</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 bg-muted/50">
        <div className="container mx-auto max-w-5xl">
          <h2 className="text-3xl font-bold text-center mb-12">Everything You Need</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Calendar className="h-8 w-8 text-primary" />}
              title="Schedule Generator"
              description="Create flexible daily schedules based on Charlotte Mason principles with customizable time blocks."
            />
            <FeatureCard
              icon={<CheckCircle className="h-8 w-8 text-primary" />}
              title="Habit Tracking"
              description="Build character through consistent habit training with visual progress tracking."
              isPaid
            />
            <FeatureCard
              icon={<BookOpen className="h-8 w-8 text-primary" />}
              title="Book Management"
              description="Track reading progress across multiple children and subjects."
              isPaid
            />
            <FeatureCard
              icon={<Sparkles className="h-8 w-8 text-primary" />}
              title="AI Narration"
              description="Generate age-appropriate narration questions for any passage using AI."
              isPaid
            />
            <FeatureCard
              icon={<PenTool className="h-8 w-8 text-primary" />}
              title="AI Copywork"
              description="Create beautiful copywork passages tailored to your child's level."
              isPaid
            />
            <FeatureCard
              icon={<FileText className="h-8 w-8 text-primary" />}
              title="PDF Export"
              description="Export schedules and copywork to printable PDF format."
              isPaid
            />
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <h2 className="text-3xl font-bold text-center mb-12">Simple Pricing</h2>
          <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
            <div className="border rounded-lg p-6">
              <h3 className="font-bold text-xl mb-2">Free</h3>
              <p className="text-3xl font-bold mb-4">$0<span className="text-sm font-normal text-muted-foreground">/month</span></p>
              <ul className="space-y-2 mb-6 text-sm">
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-primary" /> 1 child profile</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-primary" /> Schedule generator</li>
                <li className="flex items-center gap-2 text-muted-foreground"><span className="h-4 w-4">-</span> No AI features</li>
                <li className="flex items-center gap-2 text-muted-foreground"><span className="h-4 w-4">-</span> No PDF export</li>
              </ul>
              <Link href="/signup">
                <Button variant="outline" className="w-full">Get Started</Button>
              </Link>
            </div>
            <div className="border-2 border-primary rounded-lg p-6 relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-3 py-1 rounded-full text-xs font-medium">
                Most Popular
              </div>
              <h3 className="font-bold text-xl mb-2">Pro</h3>
              <p className="text-3xl font-bold mb-4">$9<span className="text-sm font-normal text-muted-foreground">/month</span></p>
              <ul className="space-y-2 mb-6 text-sm">
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-primary" /> Unlimited children</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-primary" /> All free features</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-primary" /> Habit tracking</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-primary" /> Book management</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-primary" /> AI narration & copywork</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-primary" /> PDF export</li>
              </ul>
              <Link href="/signup">
                <Button className="w-full">Start Free Trial</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-4">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} CM Planner. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
  isPaid = false,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  isPaid?: boolean;
}) {
  return (
    <div className="bg-background p-6 rounded-lg border">
      <div className="mb-4">{icon}</div>
      <h3 className="font-semibold mb-2 flex items-center gap-2">
        {title}
        {isPaid && (
          <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">Pro</span>
        )}
      </h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
