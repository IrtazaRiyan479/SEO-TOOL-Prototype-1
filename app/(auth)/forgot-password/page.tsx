"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";

import { AuthLayout } from "@/components/auth/auth-layout";
import { AuthCard } from "@/components/auth/shared/auth-card";
import { AuthFooter } from "@/components/auth/shared/auth-footer";
import { AuthHeader } from "@/components/auth/shared/auth-header";
import { AuthLogo } from "@/components/auth/shared/auth-logo";
import {
  ForgotPasswordForm,
  ForgotPasswordValues,
} from "@/components/auth/forgot-password/forgot-password-form";
import { api } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState("");
  const [resetPath, setResetPath] = useState<string | null>(null);

  async function handleSubmit(values: ForgotPasswordValues) {
    try {
      setLoading(true);
      const result = await api<{ message: string; resetPath: string | null }>("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email: values.email }),
      });
      setMessage(result.message);
      setResetPath(result.resetPath);
      setDone(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not start reset");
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
            <AuthHeader
              title={done ? "Reset requested" : "Forgot your password?"}
              description={
                done
                  ? message
                  : "Enter your email address. If SMTP is not configured, the screen will say so."
              }
            />
            {done ? (
              <div className="space-y-4">
                {resetPath ? (
                  <Link href={resetPath} className="block text-sm font-medium text-primary hover:underline">
                    Open the reset form
                  </Link>
                ) : null}
                <button
                  type="button"
                  onClick={() => setDone(false)}
                  className="w-full text-sm font-medium text-primary hover:underline"
                >
                  Request another reset
                </button>
              </div>
            ) : (
              <ForgotPasswordForm isLoading={loading} onSubmit={handleSubmit} />
            )}
            <AuthFooter text="Remember your password?" linkLabel="Sign in" href="/sign-in" />
          </div>
        </AuthCard>
      </div>
    </AuthLayout>
  );
}
