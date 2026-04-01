"use client";

import { useState } from "react";
import { createSubscription, manageBilling } from "@/actions/stripe";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { CheckCircle, Loader2 } from "lucide-react";

const PRO_FEATURES = [
  "Unlimited children",
  "Habit tracking",
  "Book management",
  "AI narration questions",
  "AI copywork generation",
  "PDF export",
];

export function BillingSection({
  isPaid,
  hasCustomer,
}: {
  isPaid: boolean;
  hasCustomer: boolean;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  async function handleUpgrade() {
    setIsLoading(true);
    try {
      const result = await createSubscription();
      if (result?.error) {
        toast({ title: "Error", description: result.error, variant: "destructive" });
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function handleManage() {
    setIsLoading(true);
    try {
      const result = await manageBilling();
      if (result?.error) {
        toast({ title: "Error", description: result.error, variant: "destructive" });
      }
    } finally {
      setIsLoading(false);
    }
  }

  if (isPaid) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-primary">
          <CheckCircle className="h-5 w-5" />
          <span className="font-medium">Pro Plan Active</span>
        </div>
        <p className="text-sm text-muted-foreground">
          You have access to all features. Manage your subscription below.
        </p>
        <Button onClick={handleManage} disabled={isLoading} variant="outline">
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Manage Subscription
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
        <h3 className="font-semibold mb-2">Pro Plan - $9/month</h3>
        <ul className="space-y-2 text-sm">
          {PRO_FEATURES.map((feature) => (
            <li key={feature} className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-primary" />
              {feature}
            </li>
          ))}
        </ul>
      </div>

      {hasCustomer ? (
        <Button onClick={handleManage} disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Reactivate Subscription
        </Button>
      ) : (
        <Button onClick={handleUpgrade} disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Upgrade to Pro
        </Button>
      )}
    </div>
  );
}
