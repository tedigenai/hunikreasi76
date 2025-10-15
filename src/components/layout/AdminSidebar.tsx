import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Users, Handshake, DollarSign, Package, Settings, FileText, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Logo from "@/components/Logo";
import { showSuccess } from "@/utils/toast";

const navItems = [
  { name: "Dashboard", href: "/admin-dashboard", icon: LayoutDashboard },
  { name: "Konten Halaman", href: "/admin/page-content", icon: FileText },
  { name: "Layanan", href: "/admin/services", icon: Settings },
  { name: "Produk & Jasa", href: "/admin/products-services", icon: Package },
  { name: "Pengguna", href: "/admin/users", icon: Users },
  { name: "Mitra", href: "/admin/partners", icon: Handshake },
  { name: "Transaksi", href: "/admin/transactions", icon: DollarSign },
];

const AdminSidebar = ({ isMobile = false, closeSheet }: { isMobile?: boolean, closeSheet?: () => void }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    showSuccess("Anda telah logout.");
    if (closeSheet) closeSheet();
    navigate("/login");
  };

  return (
    <div className={cn(
        "flex flex-col h-full bg-sidebar text-sidebar-foreground border-r",
        !isMobile && "w-64 p-4"
    )}>
      <div className="mb-8 px-2">
        <Link to="/admin-dashboard" className="flex items-center space-x-2">
          <Logo variant="horizontal" textClassName="text-xl text-sidebar-foreground" iconClassName="h-7 w-7 text-sidebar-primary" />
        </Link>
      </div>

      <nav className="flex-grow space-y-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.href;
          const IconComponent = item.icon;
          return (
            <Link
              key={item.name}
              to={item.href}
              onClick={closeSheet}
              className={cn(
                "flex items-center space-x-3 p-3 rounded-lg transition-colors",
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-md"
                  : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <IconComponent className="h-5 w-5" />
              <span className="font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-4 border-t border-sidebar-border">
        <Button 
          onClick={handleLogout} 
          variant="ghost" 
          className="w-full justify-start text-destructive hover:bg-destructive/10"
        >
          <LogOut className="h-5 w-5 mr-3" />
          Logout
        </Button>
      </div>
    </div>
  );
};

export default AdminSidebar;