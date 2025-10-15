import React, { useEffect } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { useSupabaseQuery } from "@/hooks/use-supabase-data";
import { DashboardModule } from "@/types";
import { showError } from "@/utils/toast";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { role, isLoading: isAuthLoading } = useAuth();
  const { data: modules, isLoading: areModulesLoading } = useSupabaseQuery<DashboardModule>("dashboard_modules", "dashboard_modules");

  const isLoading = isAuthLoading || areModulesLoading;

  useEffect(() => {
    if (!isAuthLoading && role !== 'admin' && role !== 'super_admin') {
      showError("Akses ditolak. Anda harus login sebagai Admin atau Super Admin.");
      navigate("/login");
    }
  }, [role, isAuthLoading, navigate]);

  const visibleDashboardItems = (modules || [])
    .filter(item => {
      if (role === 'super_admin') {
        return true; // Super admin sees everything
      }
      if (role === 'admin') {
        return !item.is_super_admin_only && item.is_visible_for_admin;
      }
      return false;
    })
    .sort((a, b) => a.order_index - b.order_index);

  if (isLoading || (!role && !isAuthLoading)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Memuat...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow container py-8">
        <Card className="w-full rounded-lg shadow-lg">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-primary">
              Selamat Datang, {role === 'super_admin' ? 'Super Admin' : 'Admin'}!
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-lg text-muted-foreground">
              Ini adalah dashboard Anda. Di sini Anda dapat mengelola seluruh aktivitas aplikasi.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleDashboardItems.map((item) => (
                <Card key={item.id} className="p-4 flex flex-col justify-between">
                  <div>
                    <CardTitle className="text-xl mb-2">{item.title}</CardTitle>
                    <p className="text-muted-foreground">{item.description}</p>
                  </div>
                  <Button asChild className="mt-4 rounded-md">
                    <Link to={item.link}>{item.title}</Link>
                  </Button>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default AdminDashboard;