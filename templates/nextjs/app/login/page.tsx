"use client";

import { useRouter } from "next/navigation";
import { AuthPage } from "kitebase";

export default function LoginPage() {
  const router = useRouter();
  // Replace with your real auth (NextAuth, Clerk, Supabase…). Any email/password signs in here.
  return <AuthPage mode="signin" layout="split" onSubmit={() => router.push("/dashboard")} />;
}
