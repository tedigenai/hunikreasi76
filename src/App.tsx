import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import UserLogin from "./pages/UserLogin";
import AdminLogin from "./pages/AdminLogin";
import ForgotPassword from "./pages/ForgotPassword";
import AdminDashboard from "./pages/AdminDashboard";
import UserManagement from "./pages/admin/UserManagement";
import PartnerManagement from "./pages/admin/PartnerManagement";
import TransactionManagement from "./pages/admin/TransactionManagement";
import ProductServiceManagement from "./pages/admin/ProductServiceManagement";
import ServiceManagement from "./pages/admin/ServiceManagement"; // New admin page
import PageContentManagement from "./pages/admin/PageContentManagement"; // New admin page
import OfficeLocationManagement from "./pages/admin/OfficeLocationManagement"; // New admin page
import GlobalSettingsManagement from "./pages/admin/GlobalSettingsManagement"; // New admin page
import NavigationManagement from "./pages/admin/NavigationManagement"; // New admin page
import Portfolio from "./pages/Portfolio";
import Services from "./pages/Services"; // New public page
import Contact from "./pages/Contact"; // New public page
import { AuthProvider } from "./hooks/use-auth"; // Import AuthProvider

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider> {/* Wrap with AuthProvider */}
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<UserLogin />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<UserManagement />} />
            <Route path="/admin/partners" element={<PartnerManagement />} />
            <Route path="/admin/transactions" element={<TransactionManagement />} />
            <Route path="/admin/products-services" element={<ProductServiceManagement />} />
            <Route path="/admin/services" element={<ServiceManagement />} /> {/* New admin route */}
            <Route path="/admin/page-content" element={<PageContentManagement />} /> {/* New admin route */}
            <Route path="/admin/office-location" element={<OfficeLocationManagement />} /> {/* New admin route */}
            <Route path="/admin/global-settings" element={<GlobalSettingsManagement />} /> {/* New admin route */}
            <Route path="/admin/navigation" element={<NavigationManagement />} /> {/* New admin route */}
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/services" element={<Services />} /> {/* New public route */}
            <Route path="/contact" element={<Contact />} /> {/* New public route */}
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;