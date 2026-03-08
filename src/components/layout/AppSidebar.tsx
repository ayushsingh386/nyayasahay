import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { 
  MessageSquare, 
  FileText, 
  BookOpen, 
  Briefcase, 
  Users, 
  Newspaper, 
  ScanSearch,
  LayoutDashboard,
  Home,
  LogIn,
  LogOut,
  User,
  Settings,
  Shield,
  UserPlus,
  CalendarDays
} from "lucide-react";
import { Scale as ScaleLogo } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useLanguage } from "@/hooks/useLanguage";
import { useAdmin } from "@/hooks/useAdmin";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";

export function AppSidebar() {
  const location = useLocation();
  const { user, signOut } = useAuth();
  const { profile } = useProfile();
  const { t } = useLanguage();
  const { isAdmin } = useAdmin();
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";
  const [isLawyer, setIsLawyer] = useState(false);

  useEffect(() => {
    if (!user) { setIsLawyer(false); return; }
    supabase
      .from('lawyers')
      .select('id')
      .eq('registered_by', user.id)
      .eq('status', 'approved')
      .maybeSingle()
      .then(({ data }) => setIsLawyer(!!data));
  }, [user]);

  const getInitials = () => {
    if (profile?.display_name) {
      return profile.display_name.slice(0, 2).toUpperCase();
    }
    if (profile?.email) {
      return profile.email.slice(0, 2).toUpperCase();
    }
    if (user?.email) {
      return user.email.slice(0, 2).toUpperCase();
    }
    return 'U';
  };

  const mainNavItems = [
    { path: "/", label: "Home", icon: Home },
    { path: "/chat", label: t('nav.chat'), icon: MessageSquare },
    { path: "/upload", label: "Analyzer", icon: ScanSearch },
    { path: "/cases", label: t('nav.cases'), icon: Briefcase },
    { path: "/find-lawyer", label: t('nav.findLawyer'), icon: Users },
    { path: "/appointments", label: "My Appointments", icon: CalendarDays },
    ...(!isLawyer ? [{ path: "/register-lawyer", label: "Register as Lawyer", icon: UserPlus }] : []),
    ...(isLawyer ? [{ path: "/lawyer-dashboard", label: "Lawyer Dashboard", icon: LayoutDashboard }] : []),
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
            <ScaleLogo className="h-5 w-5 text-primary-foreground" />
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
                <SidebarMenuButton asChild tooltip={profile?.display_name || user.email || "Profile"}>
                  <Link to="/profile" className="flex items-center gap-2">
                    <Avatar className="h-6 w-6 shrink-0">
                      <AvatarImage src={profile?.avatar_url || ''} alt="Profile" />
                      <AvatarFallback className="text-xs bg-gold/20 text-gold">
                        {getInitials()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="truncate text-xs">
                      {profile?.display_name || user.email}
                    </span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {isAdmin && (
                <SidebarMenuItem>
                  <SidebarMenuButton asChild tooltip="Admin Panel">
                    <Link to="/admin">
                      <Shield className="h-4 w-4" />
                      <span>Admin Panel</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Settings">
                  <Link to="/profile">
                    <Settings className="h-4 w-4" />
                    <span>Settings</span>
                  </Link>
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
