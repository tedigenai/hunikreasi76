import React, { useEffect } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { useAppSettings } from "@/hooks/use-app-settings";
import { showError } from "@/utils/toast";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { role, isLoading: isAuthLoading } = useAuth();
  const { settings, isLoading: areSettingsLoading } = useAppSettings();

  const isLoading = isAuthLoading || areSettingsLoading;

  useEffect(() => {
    if (!isLoading && role !== 'admin' && role !== 'super_admin') {
      showError("Akses ditolak. Anda harus login sebagai Admin atau Super Admin.");
      navigate("/login");
    }
  }, [role, isLoading, navigate]);

  const allDashboardItems = [
    { 
      title: "Pengaturan Global", 
      description: "Kelola judul situs, logo, dan pengaturan umum lainnya.", 
      link: "/admin/global-settings",
      settingKey: 'admin_show_global_settings',
    },
    { 
      title: "Manajemen Banner Beranda", 
      description: "Ubah gambar, teks, dan tautan pada carousel.", 
      link: "/admin/hero-slider",
      settingKey: 'admin_show_hero_slider',
    },
    { 
      title: "Manajemen Konten Halaman", 
      description: "Edit judul dan deskripsi halaman publik.", 
      link: "/admin/page-content",
      settingKey: 'admin_show_page_content',
    },
    { 
      title: "Manajemen Kontak & Lokasi", 
      description: "Atur alamat, peta, dan tautan media sosial.", 
      link: "/admin/contact-location",
      settingKey: 'admin_show_office_location',
    },
    { 
      title: "Manajemen Layanan", 
      description: "Tambah, edit, dan hapus kategori layanan.", 
      link: "/admin/services",
      settingKey: 'admin_show_services',
    },
    { 
      title: "Manajemen Produk & Jasa", 
      description: "Tambah, edit, dan hapus produk atau jasa.", 
      link: "/admin/products-services",
      settingKey: 'admin_show_products',
    },
    { 
      title: "Manajemen Pengguna", 
      description: "Kelola akun pengguna dan peran mereka.", 
      link: "/admin/users",
      settingKey: 'admin_show_users',
    },
    { 
      title: "Manajemen Mitra", 
      description: "Verifikasi dan kelola mitra jasa.", 
      link: "/admin/partners",
      settingKey: 'admin_show_partners',
    },
    { 
      title: "Manajemen Transaksi", 
      description: "Pantau semua transaksi dan komisi.", 
      link: "/admin/transactions",
      settingKey: 'admin_show_transactions',
    },
  ];

  const visibleDashboardItems = allDashboardItems.filter(item => {
    if (role === 'super_admin') {
      return true;
    }
    if (role === 'admin') {
      const isVisible = settings[item.settingKey] === 'true' || settings[item.settingKey] === undefined;
      if (item.settingKey === 'admin_show_users') return settings.admin_show_users === 'true';
      return isVisible;
    }
    return false;
  });

  if (isLoading || (!role && !isLoading)) {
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
              {visibleDashboardItems.map((item, index) => (
                <Card key={index} className="p-4 flex flex-col justify-between">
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