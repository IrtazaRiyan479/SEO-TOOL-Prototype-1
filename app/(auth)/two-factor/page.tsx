"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { AuthLayout } from "@/components/auth/auth-layout";
import { AuthCard } from "@/components/auth/shared/auth-card";
import { AuthHeader } from "@/components/auth/shared/auth-header";
import { AuthLogo } from "@/components/auth/shared/auth-logo";
import { OTPInput } from "@/components/auth/two-factor/otp-input";
import { api } from "@/lib/api";

export default function TwoFactorPage() {
  const router = useRouter();
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleVerify() {
    const email = sessionStorage.getItem("orbit_pending_email");
    const password = sessionStorage.getItem("orbit_pending_password");
    if (!email || !password) {
      toast.error("Sign in again, then enter the authenticator code.");
      router.push("/sign-in");
      return;
    }
    try {
      setLoading(true);
      await api("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password, totp: otp }),
      });
      sessionStorage.removeItem("orbit_pending_email");
      sessionStorage.removeItem("orbit_pending_password");
      router.push("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Invalid code");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <div className="space-y-8">
        <AuthLogo />
        <AuthCard className="p-8">
          <div className="space-y-8">
            <AuthHeader
              title="Two-Factor Authentication"
              description="Enter the 6-digit verification code from your authenticator app."
            />
            <OTPInput value={otp} onChange={setOtp} onVerify={handleVerify} isLoading={loading} />
            <div className="text-center">
              <Link href="/sign-in" className="text-sm text-muted-foreground hover:text-primary hover:underline">
                Back to Sign In
              </Link>
            </div>
          </div>
        </AuthCard>
      </div>
    </AuthLayout>
  );
}
