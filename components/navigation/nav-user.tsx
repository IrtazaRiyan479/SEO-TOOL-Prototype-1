"use client";

import { useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  ChevronsUpDownIcon,
  BadgeCheckIcon,
  BellIcon,
  LogOutIcon,
  KeyRound,
  UserPlus,
  LifeBuoy,
  Sun,
  Moon,
  Monitor,
} from "lucide-react";
import { api } from "@/lib/api";

function IconBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex h-7 w-7 items-center justify-center rounded-md bg-muted [&_svg]:!size-4">
      {children}
    </span>
  );
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "OR";
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function NavUser({
  user,
}: {
  user: {
    name: string;
    email: string;
    avatar: string;
  };
}) {
  const router = useRouter();
  const { isMobile, state } = useSidebar();
  const collapsed = state === "collapsed";

  const { theme, resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false
  );

  const currentIcon = !mounted
    ? Monitor
    : resolvedTheme === "dark"
    ? Moon
    : Sun;
  const CurrentThemeIcon = currentIcon;
  const fallback = initials(user.name);

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            {collapsed ? (
              <button className="flex h-12 w-12 items-center justify-center rounded-full bg-muted mx-auto">
                <Avatar className="h-9 w-9 rounded-xl">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback>{fallback}</AvatarFallback>
                </Avatar>
              </button>
            ) : (
              <button
                className="
                h-16 w-full rounded-0 flex items-center justify-start px-4 hover:bg-muted focus:outline-none
                data-[state=open]:bg-sidebar-accent 
                data-[state=open]:text-sidebar-accent-foreground
              "
              >
                <Avatar className="h-9 w-9 rounded-xl shrink-0">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback>{fallback}</AvatarFallback>
                </Avatar>

                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{user.name}</span>
                  <span className="truncate text-xs">{user.email}</span>
                </div>

                <ChevronsUpDownIcon className="ml-auto size-4" />
              </button>
            )}
          </DropdownMenuTrigger>

          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-64 p-3 rounded-xl shadow-xl"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal border-border rounded-xl border-1 mb-3 bg-muted/50">
              <div className="flex items-center gap-2 text-left text-sm p-2">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback className="rounded-lg">{fallback}</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{user.name}</span>
                  <span className="truncate text-xs">{user.email}</span>
                </div>
              </div>
            </DropdownMenuLabel>

            <DropdownMenuGroup>
              <DropdownMenuItem className="gap-2 h-9" onClick={() => router.push("/profile")}>
                <IconBadge>
                  <BadgeCheckIcon />
                </IconBadge>
                Account
              </DropdownMenuItem>
              <DropdownMenuItem className="gap-2 h-9" onClick={() => router.push("/cost/api-keys")}>
                <IconBadge>
                  <KeyRound />
                </IconBadge>
                API Keys
              </DropdownMenuItem>
              <DropdownMenuItem className="gap-2 h-9" onClick={() => router.push("/settings/security")}>
                <IconBadge>
                  <BellIcon />
                </IconBadge>
                Security
              </DropdownMenuItem>
              <DropdownMenuItem className="gap-2 h-9" onClick={() => router.push("/team/invitations")}>
                <IconBadge>
                  <UserPlus />
                </IconBadge>
                Invite team members
              </DropdownMenuItem>
            </DropdownMenuGroup>

            <DropdownMenuSeparator className="my-2" />

            <DropdownMenuSub>
              <DropdownMenuSubTrigger className="gap-2 h-9">
                <IconBadge>
                  <CurrentThemeIcon />
                </IconBadge>
                Theme
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="p-2 rounded-xl">
                <DropdownMenuRadioGroup
                  value={mounted ? theme : "system"}
                  onValueChange={setTheme}
                >
                  <DropdownMenuRadioItem value="light" className="gap-2 h-9">
                    <Sun className="!size-4" />
                    Light
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="dark" className="gap-2 h-9">
                    <Moon className="!size-4" />
                    Dark
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="system" className="gap-2 h-9">
                    <Monitor className="!size-4" />
                    System
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            <DropdownMenuItem className="gap-2 h-9" onClick={() => router.push("/help")}>
              <IconBadge>
                <LifeBuoy />
              </IconBadge>
              Help & support
            </DropdownMenuItem>

            <DropdownMenuSeparator className="my-2" />

            <DropdownMenuItem
              className="gap-2 h-9 text-destructive focus:text-destructive"
              onClick={async () => {
                await api("/api/auth/logout", { method: "POST" });
                router.push("/sign-in");
              }}
            >
              <IconBadge>
                <LogOutIcon />
              </IconBadge>
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
