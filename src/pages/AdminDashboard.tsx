import React, { useEffect } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { useAppSettings } from "@/hooks/use-app-settings";
import { showError } from "@/utils/toast";
import {
  Settings,
  GalleryHorizontal,
  FileText,
  MapPin,
  Briefcase,
  Package,
  Users,
  Handshake,
  CreditCard,
  ArrowRight,
} from "lucide-react";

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
      description: "Kelola judul situs, logo, dan fitur.", 
      link: "/admin/global-settings",
      icon: Settings,
      settingKey: 'admin_show_global_settings',
    },
    { 
      title: "Manajemen Banner", 
      description: "Ubah gambar dan teks di beranda.", 
      link: "/admin/hero-slider",
      icon: GalleryHorizontal,
      settingKey: 'admin_show_hero_slider',
    },
    { 
      title: "Konten Halaman", 
      description: "Edit judul dan deskripsi halaman.", 
      link: "/admin/page-content",
      icon: FileText,
      settingKey: 'admin_show_page_content',
    },
    { 
      title: "Kontak & Lokasi", 
      description: "Atur alamat, peta, dan media sosial.", 
      link: "/admin/contact-location",
      icon: MapPin,
      settingKey: 'admin_show_office_location',
    },
    { 
      title: "Manajemen Layanan", 
      description: "Kelola kategori layanan yang ditawarkan.", 
      link: "/admin/services",
      icon: Briefcase,
      settingKey: 'admin_show_services',
    },
    { 
      title: "Produk & Jasa", 
      description: "Kelola item portofolio Anda.", 
      link: "/admin/products-services",
      icon: Package,
      settingKey: 'admin_show_products',
    },
    { 
      title: "Manajemen Pengguna", 
      description: "Kelola akun dan peran pengguna.", 
      link: "/admin/users",
      icon: Users,
      settingKey: 'admin_show_users',
    },
    { 
      title: "Manajemen Mitra", 
      description: "Verifikasi dan kelola mitra jasa.", 
      link: "/admin/partners",
      icon: Handshake,
      settingKey: 'admin_show_partners',
    },
    { 
      title: "Manajemen Transaksi", 
      description: "Pantau semua transaksi dan komisi.", 
      link: "/admin/transactions",
      icon: CreditCard,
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
    <div className="flex min-h-screen flex-col bg-muted/20">
      <Header />
      <main className="flex-grow container py-8">
        <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">
                Admin Dashboard
            </h1>
            <p className="text-muted-foreground">
                Selamat Datang, {role === 'super_admin' ? 'Super Admin' : 'Admin'}! Kelola aplikasi Anda dari sini.
            </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleDashboardItems.map((item) => {
                const Icon = item.icon;
                return (
                    <Link to={item.link} key={item.link} className="group">
                        <Card className="h-full p-6 rounded-xl shadow-sm hover:shadow-lg hover:border-primary transition-all duration-300 flex flex-col">
                            <div className="flex justify-between items-start">
                                <div className="p-3 rounded-lg bg-primary/10">
                                    <Icon className="h-6 w-6 text-primary" />
                                </div>
                                <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-transform duration-300 group-hover:translate-x-1" />
                            </div>
                            <div className="mt-4 flex-grow">
                                <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
                                <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                            </div>
                        </Card>
                    </Link>
                );
            })}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AdminDashboard;