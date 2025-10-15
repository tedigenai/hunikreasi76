import React from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate, Link } from "react-router-dom";
import { showSuccess } from "@/utils/toast";

const AdminDashboard = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn"); // Clear login status
    showSuccess("Anda telah logout.");
    navigate("/login"); // Mengarahkan ke UserLogin setelah logout
  };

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
              {/* Global Settings Management (New) */}
              <Card className="p-4 flex flex-col justify-between">
                <div>
                  <CardTitle className="text-xl mb-2">Pengaturan Global</CardTitle>
                  <p className="text-muted-foreground">Kelola judul situs, logo, dan pengaturan umum lainnya.</p>
                </div>
                <Button asChild className="mt-4 rounded-md">
                  <Link to="/admin/global-settings">Kelola Pengaturan</Link>
                </Button>
              </Card>
              {/* Content Management */}
              <Card className="p-4 flex flex-col justify-between">
                <div>
                  <CardTitle className="text-xl mb-2">Manajemen Konten Halaman</CardTitle>
                  <p className="text-muted-foreground">Edit judul dan deskripsi halaman publik (Beranda, Kontak, dll).</p>
                </div>
                <Button asChild className="mt-4 rounded-md">
                  <Link to="/admin/page-content">Kelola Konten</Link>
                </Button>
              </Card>
              {/* Office Location Management (Existing) */}
              <Card className="p-4 flex flex-col justify-between">
                <div>
                  <CardTitle className="text-xl mb-2">Manajemen Lokasi Kantor</CardTitle>
                  <p className="text-muted-foreground">Atur alamat, peta Google Maps, dan detail kantor.</p>
                </div>
                <Button asChild className="mt-4 rounded-md">
                  <Link to="/admin/office-location">Kelola Lokasi</Link>
                </Button>
              </Card>
              {/* Service Management */}
              <Card className="p-4 flex flex-col justify-between">
                <div>
                  <CardTitle className="text-xl mb-2">Manajemen Layanan</CardTitle>
                  <p className="text-muted-foreground">Tambah, edit, dan hapus kategori layanan.</p>
                </div>
                <Button asChild className="mt-4 rounded-md">
                  <Link to="/admin/services">Kelola Layanan</Link>
                </Button>
              </Card>
              {/* Product/Service Management (Existing) */}
              <Card className="p-4 flex flex-col justify-between">
                <div>
                  <CardTitle className="text-xl mb-2">Manajemen Produk & Jasa</CardTitle>
                  <p className="text-muted-foreground">Tambah, edit, dan hapus produk atau jasa.</p>
                </div>
                <Button asChild className="mt-4 rounded-md">
                  <Link to="/admin/products-services">Kelola Produk & Jasa</Link>
                </Button>
              </Card>
              {/* User Management (Existing) */}
              <Card className="p-4 flex flex-col justify-between">
                <div>
                  <CardTitle className="text-xl mb-2">Manajemen Pengguna</CardTitle>
                  <p className="text-muted-foreground">Kelola akun pengguna dan peran mereka.</p>
                </div>
                <Button asChild className="mt-4 rounded-md">
                  <Link to="/admin/users">Kelola Pengguna</Link>
                </Button>
              </Card>
              {/* Partner Management (Existing) */}
              <Card className="p-4 flex flex-col justify-between">
                <div>
                  <CardTitle className="text-xl mb-2">Manajemen Mitra</CardTitle>
                  <p className="text-muted-foreground">Verifikasi dan kelola mitra jasa.</p>
                </div>
                <Button asChild className="mt-4 rounded-md">
                  <Link to="/admin/partners">Kelola Mitra</Link>
                </Button>
              </Card>
              {/* Transaction Management (Existing) */}
              <Card className="p-4 flex flex-col justify-between">
                <div>
                  <CardTitle className="text-xl mb-2">Manajemen Transaksi</CardTitle>
                  <p className="text-muted-foreground">Pantau semua transaksi dan komisi.</p>
                </div>
                <Button asChild className="mt-4 rounded-md">
                  <Link to="/admin/transactions">Kelola Transaksi</Link>
                </Button>
              </Card>
            </div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default AdminDashboard;