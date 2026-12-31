"use client";

import type { Row } from "@/types/row";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PageTitle } from "@/components/shared/page-title";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

export default function MembersPage() {
  const [data, setData] = useState<Row | null>(null);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const load = () => api<Row>("/api/team").then(setData);
  useEffect(() => {
    void load();
  }, []);
  if (!data) return null;
  return (
    <div className="space-y-6">
      <PageTitle title="Members" description="Invite creates a real user and shows a one-time password once." />
      <div className="flex max-w-xl flex-col gap-2 sm:flex-row">
        <Input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <Input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Button
          onClick={async () => {
            const result = await api<Row>("/api/team", {
              method: "POST",
              body: JSON.stringify({ email, name, role: "EDITOR" }),
            });
            toast.success(
              result.smtpConfigured
                ? `User created. One-time password: ${result.oneTimePassword}`
                : `SMTP is not configured, so no email was sent. One-time password: ${result.oneTimePassword}`
            );
            await load();
          }}
        >
          Invite
        </Button>
      </div>
      <DataTable
        rows={data.members}
        columns={[
          { id: "name", header: "Name", accessor: (row: Row) => row.name },
          { id: "email", header: "Email", accessor: (row: Row) => row.email },
          { id: "role", header: "Role", accessor: (row: Row) => row.role },
        ]}
      />
    </div>
  );
}
