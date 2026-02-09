import { ReactNode } from "react";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { Footer } from "./Footer";
import FAQChatbot from "@/components/FAQChatbot";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import { NotificationCenter } from "@/components/NotificationCenter";
import { useNavigationMode } from "./Layout";
import { Button } from "@/components/ui/button";
import { PanelTop } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface SidebarLayoutProps {
  children: ReactNode;
  showFooter?: boolean;
}

export function SidebarLayout({ children, showFooter = true }: SidebarLayoutProps) {
  const { setMode } = useNavigationMode();

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <SidebarInset className="flex flex-col flex-1 min-w-0">
          {/* Top Bar */}
          <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
            <SidebarTrigger className="-ml-1" />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setMode("header")}
                >
                  <PanelTop className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Switch to header navigation</TooltipContent>
            </Tooltip>
            <div className="flex-1" />
            <NotificationCenter />
            <ThemeToggle />
            <LanguageSwitcher />
          </header>

          {/* Main Content */}
          <main className="flex-1 w-full overflow-x-hidden overflow-y-auto">
            {children}
          </main>

          {showFooter && <Footer />}
        </SidebarInset>
      </div>
      <FAQChatbot />
    </SidebarProvider>
  );
}
