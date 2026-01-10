import { Link, useLocation } from "react-router-dom";
import { 
  Scale, 
  MessageSquare, 
  FileText, 
  BookOpen, 
  Briefcase, 
  Users, 
  Newspaper, 
  ScanSearch,
  Home,
  LogIn,
  LogOut,
  User,
  Settings
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";

export function AppSidebar() {
  const location = useLocation();
  const { user, signOut } = useAuth();
  const { t } = useLanguage();
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";

  const mainNavItems = [
    { path: "/", label: "Home", icon: Home },
    { path: "/chat", label: t('nav.chat'), icon: MessageSquare },
    { path: "/upload", label: "Analyzer", icon: ScanSearch },
    { path: "/cases", label: t('nav.cases'), icon: Briefcase },
    { path: "/find-lawyer", label: t('nav.findLawyer'), icon: Users },
  ];

  const resourceNavItems = [
    { path: "/drafts", label: t('nav.drafts'), icon: FileText },
    { path: "/explore", label: t('nav.explore'), icon: BookOpen },
    { path: "/news", label: t('nav.news'), icon: Newspaper },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <Sidebar collapsible="icon" className="border-r border-border/50">
      {/* Header with Logo */}
      <SidebarHeader className="p-3">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-hero">
            <Scale className="h-5 w-5 text-gold" />
          </div>
          <div className={cn(
            "transition-opacity duration-200",
            isCollapsed ? "opacity-0 w-0" : "opacity-100"
          )}>
            <span className="font-display text-lg font-bold text-foreground whitespace-nowrap">
              Nyaya<span className="text-gold">Sahay</span>
            </span>
            <p className="text-[10px] text-muted-foreground -mt-1">Indian Legal AI</p>
          </div>
        </Link>
      </SidebarHeader>

      <Separator className="mx-2" />

      <SidebarContent className="px-1">
        {/* Main Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel className={cn(isCollapsed && "sr-only")}>
            Main
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNavItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      tooltip={item.label}
                    >
                      <Link to={item.path}>
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Resources Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel className={cn(isCollapsed && "sr-only")}>
            Resources
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {resourceNavItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      tooltip={item.label}
                    >
                      <Link to={item.path}>
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer with User */}
      <SidebarFooter className="p-2">
        <Separator className="mb-2" />
        <SidebarMenu>
          {user ? (
            <>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip={user.email || "Profile"}>
                  <div className="h-5 w-5 rounded-full bg-gold/20 flex items-center justify-center shrink-0">
                    <User className="h-3 w-3 text-gold" />
                  </div>
                  <span className="truncate text-xs">{user.email}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => signOut()}
                  tooltip="Sign Out"
                  className="text-destructive hover:text-destructive"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </>
          ) : (
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Sign In">
                <Link to="/auth">
                  <LogIn className="h-4 w-4" />
                  <span>Sign In</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
