"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { AuthSuccessCard } from "@/components/auth/shared/auth-success-card";
import { AuthLayout } from "@/components/auth/auth-layout";
import { AuthCard } from "@/components/auth/shared/auth-card";
import { AuthHeader } from "@/components/auth/shared/auth-header";
import { AuthLogo } from "@/components/auth/shared/auth-logo";
import {
  ResetPasswordForm,
  ResetPasswordValues,
} from "@/components/auth/reset-password/reset-password-form";
import { api } from "@/lib/api";

function ResetPasswordInner() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(values: ResetPasswordValues) {
    try {
      setLoading(true);
      await api("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, password: values.password }),
      });
      setSuccess(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Reset failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <div className="space-y-8">
        <AuthLogo />
        <AuthCard className="p-8">
          {success ? (
            <AuthSuccessCard
              title="Password Updated"
              description="Your password has been reset successfully. You can now sign in using your new password."
              primaryLabel="Continue to Sign In"
              primaryHref="/sign-in"
            />
          ) : (
            <div className="space-y-6">
              <AuthHeader
                title="Reset Password"
                description={token ? "Create a strong password for your account." : "This reset link is missing a token."}
              />
              {token ? <ResetPasswordForm isLoading={loading} onSubmit={handleSubmit} /> : null}
            </div>
          )}
        </AuthCard>
      </div>
    </AuthLayout>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordInner />
    </Suspense>
  );
}
