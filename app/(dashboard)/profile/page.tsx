"use client";

import { useSession } from "@/components/rank/session-provider";
import { PageTitle } from "@/components/shared/page-title";
import { Card, CardContent } from "@/components/ui/card";

export default function ProfilePage() {
  const { user } = useSession();
  return (
    <div className="space-y-6">
      <PageTitle title="Profile" description="The signed-in operator." />
      <Card>
        <CardContent className="space-y-2 pt-6 text-sm">
          <p>Name: {user?.name ?? "Not available"}</p>
          <p>Email: {user?.email ?? "Not available"}</p>
          <p>Role: {user?.role ?? "Not available"}</p>
          <p>Workspace: {user?.workspaceName ?? "Not available"}</p>
        </CardContent>
      </Card>
    </div>
  );
}
