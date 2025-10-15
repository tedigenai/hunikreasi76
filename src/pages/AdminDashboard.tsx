import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import AdminLayout from "@/components/layout/AdminLayout";
import { Users, Handshake, DollarSign, Package, Settings, FileText } from "lucide-react";

const dashboardItems = [
  { title: "Manajemen Konten Halaman", description: "Edit judul dan deskripsi halaman publik.", link: "/admin/page-content", icon: FileText },
  { title: "Manajemen Layanan", description: "Tambah, edit, dan hapus kategori layanan.", link: "/admin/services", icon: Settings },
  { title: "Manajemen Produk & Jasa", description: "Tambah, edit, dan hapus produk atau jasa.", link: "/admin/products-services", icon: Package },
  { title: "Manajemen Pengguna", description: "Kelola akun pengguna dan peran mereka.", link: "/admin/users", icon: Users },
  { title: "Manajemen Mitra", description: "Verifikasi dan kelola mitra jasa.", link: "/admin/partners", icon: Handshake },
  { title: "Manajemen Transaksi", description: "Pantau semua transaksi dan komisi.", link: "/admin/transactions", icon: DollarSign },
];

const AdminDashboard = () => {
  return (
    <AdminLayout title="Dashboard Super Admin">
      <Card className="w-full rounded-lg shadow-lg">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-primary">Selamat Datang, Super Admin!</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-lg text-muted-foreground">
            Pilih salah satu menu di bawah atau gunakan sidebar untuk navigasi cepat.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dashboardItems.map((item) => {
                const IconComponent = item.icon;
                return (
                    <Card key={item.title} className="p-4 flex flex-col justify-between transition-shadow hover:shadow-xl">
                        <div>
                            <div className="flex items-center mb-2">
                                <IconComponent className="h-6 w-6 text-primary mr-3" />
                                <CardTitle className="text-xl">{item.title}</CardTitle>
                            </div>
                            <p className="text-muted-foreground text-sm">{item.description}</p>
                        </div>
                        <Button asChild className="mt-4 rounded-md">
                            <Link to={item.link}>Kelola</Link>
                        </Button>
                    </Card>
                );
            })}
          </div>
        </CardContent>
      </Card>
    </AdminLayout>
  );
};

export default AdminDashboard;