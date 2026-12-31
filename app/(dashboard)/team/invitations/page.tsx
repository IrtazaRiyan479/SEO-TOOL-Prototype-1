"use client";

import type { Row } from "@/types/row";

import { useEffect, useState } from "react";

import { PageTitle } from "@/components/shared/page-title";
import { DataTable } from "@/components/tables/data-table";
import { api } from "@/lib/api";

export default function InvitationsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  useEffect(() => {
    api<{ members: Row[] }>("/api/team").then((data) =>
      setRows(data.members.map((member) => ({ ...member, id: member.id })))
    );
  }, []);
  return (
    <div className="space-y-6">
      <PageTitle title="Invitations" description="Invited users appear here after the owner creates them." />
      <DataTable
        rows={rows}
        columns={[
          { id: "email", header: "Email", accessor: (row) => row.email },
          { id: "role", header: "Role", accessor: (row) => row.role },
        ]}
        emptyTitle="No invitations"
        emptyDescription="Invite a teammate from Members. SMTP status is shown if mail cannot be sent."
      />
    </div>
  );
}
