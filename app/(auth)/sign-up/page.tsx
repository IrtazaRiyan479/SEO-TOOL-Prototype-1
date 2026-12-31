"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { AuthLayout } from "@/components/auth/auth-layout";
import { AuthCard } from "@/components/auth/shared/auth-card";
import { AuthFooter } from "@/components/auth/shared/auth-footer";
import { AuthHeader } from "@/components/auth/shared/auth-header";
import { AuthLogo } from "@/components/auth/shared/auth-logo";
import { SignUpForm, type SignUpValues } from "@/components/auth/sign-up/sign-up-form";
import { api } from "@/lib/api";

export default function SignUpPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((response) => response.json())
      .then((data) => setClosed(data.signupOpen === false))
      .catch(() => undefined);
  }, []);

  async function handleSignUp(values: SignUpValues) {
    try {
      setLoading(true);
      await api("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          name: values.name ?? values.email,
          email: values.email,
          password: values.password,
        }),
      });
      router.push("/onboarding");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Sign up failed");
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
              title={closed ? "Sign-up is closed" : "Create the owner account"}
              description={
                closed
                  ? "An owner already exists. Ask them to invite you from Team."
                  : "The first account becomes the workspace owner."
              }
            />
            {closed ? null : <SignUpForm isLoading={loading} onSubmit={handleSignUp} />}
            <AuthFooter text="Already have an account?" linkLabel="Sign in" href="/sign-in" />
          </div>
        </AuthCard>
      </div>
    </AuthLayout>
  );
}
