"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { AuthLayout } from "@/components/auth/auth-layout";
import { AuthCard } from "@/components/auth/shared/auth-card";
import { AuthFooter } from "@/components/auth/shared/auth-footer";
import { AuthHeader } from "@/components/auth/shared/auth-header";
import { AuthLogo } from "@/components/auth/shared/auth-logo";
import { SignInForm, type SignInValues } from "@/components/auth/sign-in/sign-in-form";
import { api, ApiError } from "@/lib/api";

export default function SignInPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSignIn(values: SignInValues) {
    try {
      setLoading(true);
      await api("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: values.email, password: values.password }),
      });
      router.push("/dashboard");
    } catch (error) {
      if (error instanceof ApiError && error.code === "TOTP_REQUIRED") {
        sessionStorage.setItem("orbit_pending_email", values.email);
        sessionStorage.setItem("orbit_pending_password", values.password);
        router.push("/two-factor");
        return;
      }
      toast.error(error instanceof Error ? error.message : "Sign in failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <div className="space-y-8">
        <AuthLogo />
        <AuthCard className="p-8">
          <div className="space-y-6">
            <AuthHeader title="Sign in to Orbit Rank" description="Use the owner account from setup." />
            <SignInForm isLoading={loading} onSubmit={handleSignIn} />
            <AuthFooter text="Need an account?" linkLabel="Sign up" href="/sign-up" />
          </div>
        </AuthCard>
      </div>
    </AuthLayout>
  );
}
