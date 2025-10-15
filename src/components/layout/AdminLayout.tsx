import React, { useState } from "react";
import { Menu, LogOut } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import AdminSidebar from "./AdminSidebar";
import Logo from "@/components/Logo";

interface AdminLayoutProps {
  children: React.ReactNode;
  title: string;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children, title }) => {
  const isMobile = useIsMobile();
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const closeSheet = () => setIsSheetOpen(false);

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      {!isMobile && (
        <aside className="hidden md:block w-64 flex-shrink-0">
          <AdminSidebar />
        </aside>
      )}

      <div className="flex flex-col flex-grow">
        {/* Header for Mobile/Desktop */}
        <header className="sticky top-0 z-40 w-full border-b bg-card shadow-sm">
          <div className="flex h-16 items-center justify-between px-4 md:px-8">
            {isMobile ? (
              <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu className="h-6 w-6" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-64 p-0">
                  <AdminSidebar isMobile={true} closeSheet={closeSheet} />
                </SheetContent>
              </Sheet>
            ) : (
              <div className="text-2xl font-semibold text-primary">{title}</div>
            )}
            
            <div className="md:hidden">
                <Logo variant="icon" />
            </div>

            {/* Logout button visible on desktop header (redundant if using sidebar logout, but good for consistency) */}
            {!isMobile && (
                <div className="text-2xl font-semibold text-primary">{title}</div>
            )}
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-grow p-4 md:p-8">
          {children}
        </main>
        
        {/* Admin Footer (Simplified) */}
        <footer className="border-t p-4 text-center text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Huni Kreasi Admin Panel.
        </footer>
      </div>
    </div>
  );
};

export default AdminLayout;