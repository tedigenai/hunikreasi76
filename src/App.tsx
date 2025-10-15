import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import AuthPage from "./pages/AuthPage";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import UserManagement from "./pages/admin/UserManagement";
import PartnerManagement from "./pages/admin/PartnerManagement";
import TransactionManagement from "./pages/admin/TransactionManagement";
import ProductServiceManagement from "./pages/admin/ProductServiceManagement";
import ServiceManagement from "./pages/admin/ServiceManagement";
import PageContentManagement from "./pages/admin/PageContentManagement";
import OfficeLocationManagement from "./pages/admin/OfficeLocationManagement";
import GlobalSettingsManagement from "./pages/admin/GlobalSettingsManagement";
import NavigationManagement from "./pages/admin/NavigationManagement";
import DashboardManagement from "./pages/admin/DashboardManagement"; // Import the new page
import Portfolio from "./pages/Portfolio";
import Services from "./pages/Services";
import Contact from "./pages/Contact";
import { AuthProvider } from "./hooks/use-auth";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<AuthPage />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<UserManagement />} />
            <Route path="/admin/partners" element={<PartnerManagement />} />
            <Route path="/admin/transactions" element={<TransactionManagement />} />
            <Route path="/admin/products-services" element={<ProductServiceManagement />} />
            <Route path="/admin/services" element={<ServiceManagement />} />
            <Route path="/admin/page-content" element={<PageContentManagement />} />
            <Route path="/admin/office-location" element={<OfficeLocationManagement />} />
            <Route path="/admin/global-settings" element={<GlobalSettingsManagement />} />
            <Route path="/admin/navigation" element={<NavigationManagement />} />
            <Route path="/admin/dashboard-management" element={<DashboardManagement />} /> {/* Add the new route */}
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/services" element={<Services />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;