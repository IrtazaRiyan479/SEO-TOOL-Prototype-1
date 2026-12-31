"use client";

import AppLogo from "@/components/layout/app-logo";
import { NavMain } from "./nav-main";
import { NavUser } from "./nav-user";
import { SidebarToggle } from "./SidebarToggle";
import { SearchTrigger } from "./search-trigger";
import { NavWorkspace } from "./nav-workspace";
import { useSession } from "@/components/rank/session-provider";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function AppSidebar() {
  const { user } = useSession();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 bg-background p-0 dark:bg-muted/10">
        <div className="flex h-full items-center justify-between px-4 group-data-[collapsible=icon]:hidden">
          <AppLogo />
          <div className="flex items-center gap-1">
            <SearchTrigger />
            <SidebarToggle />
          </div>
        </div>
        <div className="hidden h-full items-center justify-center group-data-[collapsible=icon]:flex">
          <SidebarToggle />
        </div>
      </SidebarHeader>

      <SidebarContent className="bg-background p-0 dark:bg-muted/10">
        <ScrollArea className="h-full [&>div>div]:!block">
          <div className="px-2">
            <NavWorkspace name={user?.workspaceName ?? "Workspace"} />
            <NavMain />
          </div>
        </ScrollArea>
      </SidebarContent>

      <SidebarFooter className="border-t bg-background p-0 dark:bg-muted">
        <NavUser
          user={{
            name: user?.name ?? "Operator",
            email: user?.email ?? "",
            avatar: "",
          }}
        />
      </SidebarFooter>
    </Sidebar>
  );
}
