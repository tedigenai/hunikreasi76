import React from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate, Link } from "react-router-dom";
import { showSuccess } from "@/utils/toast";
import { useAppSettings } from "@/hooks/use-app-settings";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { settings } = useAppSettings();

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn"); // Clear login status
    showSuccess("Anda telah logout.");
    navigate("/login"); // Mengarahkan ke UserLogin setelah logout
  };

  // Feature Flags based on settings
  const enableUsers = settings.enable_users_management === 'true';
  const enablePartners = settings.enable_partners_management === 'true';
  const enableTransactions = settings.enable_transactions_management === 'true';

  const dashboardItems = [
    { 
      title: "Pengaturan Global", 
      description: "Kelola judul situs, logo, dan pengaturan umum lainnya.", 
      link: "/admin/global-settings",
      enabled: true,
    },
    { 
      title: "Manajemen Navigasi", 
      description: "Kelola tautan menu utama (Header) dan Footer.", 
      link: "/admin/navigation",
      enabled: true,
    },
    { 
      title: "Manajemen Konten Halaman", 
      description: "Edit judul dan deskripsi halaman publik (Beranda, Kontak, dll).", 
      link: "/admin/page-content",
      enabled: true,
    },
    { 
      title: "Manajemen Lokasi Kantor", 
      description: "Atur alamat, peta Google Maps, dan detail kantor.", 
      link: "/admin/office-location",
      enabled: true,
    },
    { 
      title: "Manajemen Layanan", 
      description: "Tambah, edit, dan hapus kategori layanan.", 
      link: "/admin/services",
      enabled: true,
    },
    { 
      title: "Manajemen Produk & Jasa", 
      description: "Tambah, edit, dan hapus produk atau jasa.", 
      link: "/admin/products-services",
      enabled: true,
    },
    { 
      title: "Manajemen Pengguna", 
      description: "Kelola akun pengguna dan peran mereka.", 
      link: "/admin/users",
      enabled: enableUsers,
    },
    { 
      title: "Manajemen Mitra", 
      description: "Verifikasi dan kelola mitra jasa.", 
      link: "/admin/partners",
      enabled: enablePartners,
    },
    { 
      title: "Manajemen Transaksi", 
      description: "Pantau semua transaksi dan komisi.", 
      link: "/admin/transactions",
      enabled: enableTransactions,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow container py-8">
        <Card className="w-full rounded-lg shadow-lg">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-primary">Selamat Datang, Super Admin!</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-lg text-muted-foreground">
              Ini adalah dashboard Super Admin Anda. Di sini Anda dapat mengelola seluruh aktivitas aplikasi.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {dashboardItems.filter(item => item.enabled).map((item, index) => (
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