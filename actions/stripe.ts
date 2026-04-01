"use server";

import { createClient } from "@/lib/supabase/server";
import { createCheckoutSession, createBillingPortalSession } from "@/lib/stripe";
import { redirect } from "next/navigation";

export async function createSubscription() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  try {
    const session = await createCheckoutSession(
      user.id,
      user.email!,
      `${appUrl}/dashboard/settings`
    );

    if (session.url) {
      redirect(session.url);
    }

    return { error: "Failed to create checkout session" };
  } catch (error) {
    console.error("Stripe checkout error:", error);
    return { error: "Failed to create checkout session" };
  }
}

export async function manageBilling() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("stripe_customer_id")
    .eq("id", user.id)
    .single();

  if (!profile?.stripe_customer_id) {
    return { error: "No billing information found" };
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  try {
    const session = await createBillingPortalSession(
      profile.stripe_customer_id,
      `${appUrl}/dashboard/settings`
    );

    if (session.url) {
      redirect(session.url);
    }

    return { error: "Failed to create portal session" };
  } catch (error) {
    console.error("Stripe portal error:", error);
    return { error: "Failed to create portal session" };
  }
}
