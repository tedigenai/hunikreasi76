import React from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { showSuccess } from "@/utils/toast";

const AdminDashboard = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Implement logout logic here (e.g., clear session, token)
    showSuccess("Anda telah logout.");
    navigate("/login");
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
              <Card className="p-4">
                <CardTitle className="text-xl mb-2">Manajemen Pengguna</CardTitle>
                <p className="text-muted-foreground">Kelola akun pengguna dan peran mereka.</p>
              </Card>
              <Card className="p-4">
                <CardTitle className="text-xl mb-2">Manajemen Mitra</CardTitle>
                <p className="text-muted-foreground">Verifikasi dan kelola mitra jasa.</p>
              </Card>
              <Card className="p-4">
                <CardTitle className="text-xl mb-2">Manajemen Transaksi</CardTitle>
                <p className="text-muted-foreground">Pantau semua transaksi dan komisi.</p>
              </Card>
            </div>
            <Button onClick={handleLogout} className="mt-6 rounded-lg px-6 py-3 text-lg bg-destructive hover:bg-destructive/90">
              Logout
            </Button>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default AdminDashboard;