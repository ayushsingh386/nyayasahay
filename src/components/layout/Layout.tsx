import { ReactNode, useState, createContext, useContext, useEffect } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import FAQChatbot from "@/components/FAQChatbot";
import { SidebarLayout } from "./SidebarLayout";
import { LegalDisclaimer } from "@/components/LegalDisclaimer";

type NavigationMode = "header" | "sidebar";

interface NavigationContextType {
  mode: NavigationMode;
  setMode: (mode: NavigationMode) => void;
}

const NavigationContext = createContext<NavigationContextType | null>(null);

export function useNavigationMode() {
  const context = useContext(NavigationContext);
  if (!context) {
    return { mode: "header" as NavigationMode, setMode: () => {} };
  }
  return context;
}

interface LayoutProps {
  children: ReactNode;
  showFooter?: boolean;
}

export function Layout({ children, showFooter = true }: LayoutProps) {
  const [mode, setMode] = useState<NavigationMode>(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("nav-mode") as NavigationMode) || "header";
    }
    return "header";
  });

  useEffect(() => {
    localStorage.setItem("nav-mode", mode);
  }, [mode]);

  if (mode === "sidebar") {
    return (
      <NavigationContext.Provider value={{ mode, setMode }}>
        <div className="min-h-screen flex flex-col overflow-x-hidden">
          <LegalDisclaimer />
          <SidebarLayout showFooter={showFooter}>
            {children}
          </SidebarLayout>
        </div>
      </NavigationContext.Provider>
    );
  }

  return (
    <NavigationContext.Provider value={{ mode, setMode }}>
      <div className="min-h-screen flex flex-col overflow-x-hidden">
        <Header />
        <LegalDisclaimer />
        <main className="flex-1 w-full overflow-x-hidden">{children}</main>
        {showFooter && <Footer />}
        <FAQChatbot />
      </div>
    </NavigationContext.Provider>
  );
}
