"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { AuthLayout } from "@/components/auth/auth-layout";
import { AuthCard } from "@/components/auth/shared/auth-card";
import { AuthHeader } from "@/components/auth/shared/auth-header";
import { AuthLogo } from "@/components/auth/shared/auth-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";

export default function OnboardingPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "Portfolio",
    market: "United States",
    language: "en",
    monthlyCapUsd: 25,
    siteName: "",
    siteUrl: "",
    bingKey: "",
  });

  return (
    <AuthLayout>
      <div className="space-y-8">
        <AuthLogo />
        <AuthCard className="p-8">
          <AuthHeader
            title="Set up Orbit Rank"
            description="Name the workspace, set the spend cap, add the first site, and paste the Bing API key."
          />
          <div className="mt-6 space-y-3">
            {Object.entries({
              name: "Workspace name",
              market: "Market",
              language: "Language",
              siteName: "First site name",
              siteUrl: "First site URL",
              bingKey: "Bing API key",
            }).map(([key, label]) => (
              <div key={key}>
                <Label>{label}</Label>
                <Input
                  type={key === "bingKey" ? "password" : "text"}
                  value={String((form as Record<string, string | number>)[key] ?? "")}
                  onChange={(e) => setForm((current) => ({ ...current, [key]: e.target.value }))}
                />
              </div>
            ))}
            <div>
              <Label>Monthly spend cap (USD)</Label>
              <Input
                type="number"
                value={form.monthlyCapUsd}
                onChange={(e) => setForm((current) => ({ ...current, monthlyCapUsd: Number(e.target.value) }))}
              />
            </div>
            <Button
              onClick={async () => {
                try {
                  await api("/api/onboarding", { method: "POST", body: JSON.stringify(form) });
                  router.push("/dashboard");
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : "Onboarding failed");
                }
              }}
            >
              Finish setup
            </Button>
          </div>
        </AuthCard>
      </div>
    </AuthLayout>
  );
}
