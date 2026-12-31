"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";

export function TwoFactorDialog({ onEnable }: { onEnable?: () => void }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"scan" | "verify">("scan");
  const [code, setCode] = useState("");
  const [secret, setSecret] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");

  async function startSetup() {
    try {
      const data = await api<{ secret: string; qrDataUrl: string }>("/api/auth/totp/setup", {
        method: "POST",
      });
      setSecret(data.secret);
      setQrDataUrl(data.qrDataUrl);
      setStep("scan");
      setOpen(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not start two-factor setup");
    }
  }

  async function handleContinue() {
    if (step === "scan") {
      setStep("verify");
      return;
    }
    try {
      await api("/api/auth/totp/enable", {
        method: "POST",
        body: JSON.stringify({ code }),
      });
      onEnable?.();
      setStep("scan");
      setCode("");
      setOpen(false);
      toast.success("Two-factor authentication enabled");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not enable two-factor");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" onClick={() => void startSetup()}>
          Enable 2FA
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm rounded-2xl">
        <DialogHeader>
          <DialogTitle>Two-factor authentication</DialogTitle>
          <DialogDescription>
            {step === "scan"
              ? "Scan this QR code with your authenticator app."
              : "Enter the 6-digit code from your app."}
          </DialogDescription>
        </DialogHeader>
        {step === "scan" ? (
          <div className="flex flex-col items-center gap-3 py-4">
            {qrDataUrl ? (
              // QR codes are generated as data URLs, so a plain image tag is the honest renderer here.
              <img src={qrDataUrl} alt="Two-factor QR code" className="h-40 w-40 rounded-xl border" />
            ) : (
              <div className="flex h-40 w-40 items-center justify-center rounded-xl border-2 border-dashed bg-muted/30" />
            )}
            <p className="text-center text-xs text-muted-foreground">
              Cannot scan? Enter this code manually: <code className="font-mono">{secret || "Not available"}</code>
            </p>
          </div>
        ) : (
          <div className="space-y-2 py-4">
            <Label htmlFor="totp-code">Verification code</Label>
            <Input
              id="totp-code"
              placeholder="123456"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="text-center text-lg tracking-widest"
            />
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={() => void handleContinue()} disabled={step === "verify" && code.length !== 6}>
            {step === "scan" ? "Continue" : "Verify and enable"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
