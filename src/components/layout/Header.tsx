import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { showSuccess } from "@/utils/toast";

const Header = () => {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // Check login status from localStorage
    const loggedInStatus = localStorage.getItem("isLoggedIn") === "true";
    setIsLoggedIn(loggedInStatus);
  }, [location.pathname]); // Re-check when the route changes

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn"); // Clear login status
    setIsLoggedIn(false);
    showSuccess("Anda telah logout.");
    navigate("/login");
  };

  const commonNavLinks = (
    <>
      <Link to="/" className="text-lg font-medium hover:text-primary transition-colors">
        Beranda
      </Link>
      <Link to="/services" className="text-lg font-medium hover:text-primary transition-colors">
        Layanan
      </Link>
      <Link to="/portfolio" className="text-lg font-medium hover:text-primary transition-colors">
        Portofolio
      </Link>
      <Link to="/contact" className="text-lg font-medium hover:text-primary transition-colors">
        Kontak
      </Link>
    </>
  );

  const authButton = isLoggedIn ? (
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
          <img src="/placeholder.svg" alt="Huni Kreasi Logo" className="h-8 w-8" />
          <span className="text-2xl font-bold text-primary">Huni Kreasi</span>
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
                {authButton}
              </nav>
            </SheetContent>
          </Sheet>
        ) : (
          <nav className="hidden md:flex items-center space-x-6">
            {commonNavLinks}
            {authButton}
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;