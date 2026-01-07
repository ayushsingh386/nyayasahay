import { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import FAQChatbot from "@/components/FAQChatbot";

interface LayoutProps {
  children: ReactNode;
  showFooter?: boolean;
}

export function Layout({ children, showFooter = true }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden">
      <Header />
      <main className="flex-1 w-full overflow-x-hidden">{children}</main>
      {showFooter && <Footer />}
      <FAQChatbot />
    </div>
  );
}
