import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, LayoutDashboard } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import Logo from "@/components/Logo";
import { useSupabaseQuery } from "@/hooks/use-supabase-data";
import { NavigationLink } from "@/types";
import { useAuth } from "@/hooks/use-auth";
import { useAppSettings } from "@/hooks/use-app-settings";

const Header = () => {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const { user, role, signOut } = useAuth();
  const { settings } = useAppSettings();

  const { data: links } = useSupabaseQuery<NavigationLink>("navigation_links", "navigation_links");

  const headerLinks = links
    ?.filter(link => {
      if (link.path === '/services' && settings.feature_show_services === 'false') return false;
      if (link.path === '/portfolio' && settings.feature_show_portfolio === 'false') return false;
      if (link.path === '/contact' && settings.feature_show_contact === 'false') return false;
      return link.position === 'header' && link.is_visible;
    })
    .sort((a, b) => a.order_index - b.order_index) || [];

  const handleLogout = async () => {
    // Call signOut which handles Supabase logout and state cleanup
    await signOut();
    // Navigate to login page after successful sign out (or if an error occurred, the toast handles feedback)
    navigate("/login");
  };

  const commonNavLinks = (
    <>
      {headerLinks.map((link) => (
        <Link 
          key={link.id} 
          to={link.path} 
          className="text-lg font-medium hover:text-primary transition-colors"
        >
          {link.label}
        </Link>
      ))}
    </>
  );

  const adminDashboardButton = (role === 'admin' || role === 'super_admin') ? (
    <Link to="/admin-dashboard">
      <Button variant="secondary" className="rounded-lg px-4 py-3 text-lg flex items-center space-x-2">
        <LayoutDashboard className="h-5 w-5" />
        <span className="hidden md:inline">Admin Dashboard</span>
      </Button>
    </Link>
  ) : null;

  const authButton = user ? (
    <Button onClick={handleLogout} className="rounded-lg px-6 py-3 text-lg">
      Logout
    </Button>
  ) : (
    <Link to="/login">
      <Button className="rounded-lg px-6 py-3 text-lg">Login</Button>
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-huni-white/90 backdrop-blur-sm dark:bg-background/90">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center space-x-2">
          <Logo variant="horizontal" />
        </Link>

        {isMobile ? (
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px]">
              <nav className="flex flex-col gap-4 p-6">
                {commonNavLinks}
                {adminDashboardButton}
                {authButton}
              </nav>
            </SheetContent>
          </Sheet>
        ) : (
          <nav className="hidden md:flex items-center space-x-6">
            {commonNavLinks}
            {adminDashboardButton}
            {authButton}
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;