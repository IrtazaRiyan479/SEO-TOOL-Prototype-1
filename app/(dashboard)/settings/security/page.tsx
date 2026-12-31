"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { SettingsSection } from "@/components/settings/settings-section";
import { SessionRow, type Session } from "@/components/settings/security/session-row";
import { TwoFactorDialog } from "@/components/settings/security/two-factor-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";

export default function SecuritySettingsPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [disableCode, setDisableCode] = useState("");

  useEffect(() => {
    api<{
      user: { totpEnabled: boolean };
      sessions: Array<{ id: string; userAgent: string | null; ip: string | null; lastSeenAt: string }>;
    }>("/api/settings")
      .then((data) => {
        setTwoFactorEnabled(data.user.totpEnabled);
        setSessions(
          data.sessions.map((session, index) => ({
            id: session.id,
            device: session.userAgent || "Unknown device",
            deviceType: "desktop",
            location: session.ip || "Not available",
            lastActive: session.lastSeenAt,
            isCurrent: index === 0,
          }))
        );
      })
      .catch((error: Error) => toast.error(error.message));
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Security</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage two-factor authentication and active sessions.
        </p>
      </div>

      <SettingsSection title="Two-factor authentication" description="Optional TOTP using an authenticator app.">
        <div className="flex items-center justify-between rounded-lg border p-4">
          <div>
            <p className="text-sm font-medium">Authenticator app</p>
            <p className="text-xs text-muted-foreground">Use an app like Google Authenticator or 1Password.</p>
          </div>
          {twoFactorEnabled ? (
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="border-0 bg-emerald-500/10 text-emerald-600">
                Enabled
              </Badge>
              <Input
                value={disableCode}
                onChange={(e) => setDisableCode(e.target.value)}
                placeholder="123456"
                className="w-24"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  await api("/api/auth/totp/disable", {
                    method: "POST",
                    body: JSON.stringify({ code: disableCode }),
                  });
                  setTwoFactorEnabled(false);
                  toast.success("Two-factor disabled");
                }}
              >
                Disable
              </Button>
            </div>
          ) : (
            <TwoFactorDialog onEnable={() => setTwoFactorEnabled(true)} />
          )}
        </div>
      </SettingsSection>

      <SettingsSection title="Active sessions" description="Devices currently signed in to your account.">
        <div className="divide-y">
          {sessions.map((session) => (
            <SessionRow
              key={session.id}
              session={session}
              onRevoke={async (id) => {
                await api(`/api/sessions/${id}`, { method: "DELETE" });
                setSessions((prev) => prev.filter((item) => item.id !== id));
              }}
            />
          ))}
        </div>
      </SettingsSection>
    </div>
  );
}
