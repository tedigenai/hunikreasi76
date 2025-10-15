import React, { useState } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSupabaseQuery, useSupabaseMutation } from "@/hooks/use-supabase-data";
import { Service } from "@/types";
import * as LucideIcons from "lucide-react";
import { Trash2, Edit } from "lucide-react";

const initialFormState: Omit<Service, 'id' | 'created_at'> = {
  name: "",
  description: "",
  icon_name: "Sparkles",
};

// Optimize icon list loading by defining it outside the component
const availableIcons = Object.keys(LucideIcons).filter(key => /^[A-Z]/.test(key) && key !== 'createReactComponent');

const ServiceManagement = () => {
  const { data: services, isLoading } = useSupabaseQuery<Service>("services", "services");

  const [formState, setFormState] = useState<Omit<Service, 'created_at'>>(initialFormState as Omit<Service, 'created_at'>);
  const [isEditing, setIsEditing] = useState(false);

  const insertMutation = useSupabaseMutation("services", "services", "insert");
  const updateMutation = useSupabaseMutation("services", "services", "update");
  const deleteMutation = useSupabaseMutation("services", "services", "delete");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormState((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name || !formState.description || !formState.icon_name) return;

    const payload = {
        name: formState.name,
        description: formState.description,
        icon_name: formState.icon_name,
    };

    if (isEditing && formState.id) {
      updateMutation.mutate({ ...payload, id: formState.id });
    } else {
      insertMutation.mutate(payload);
    }
    resetForm();
  };

  const handleEdit = (item: Service) => {
    setFormState(item);
    setIsEditing(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus layanan ini?")) {
      deleteMutation.mutate({ id });
    }
  };

  const resetForm = () => {
    setFormState(initialFormState as Omit<Service, 'created_at'>);
    setIsEditing(false);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow container py-8">
        <Card className="w-full rounded-lg shadow-lg mb-8">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-primary">Manajemen Layanan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-lg text-muted-foreground">
              Kelola kategori layanan yang ditampilkan di halaman Beranda dan Layanan.
            </p>
            
            <form onSubmit={handleSubmit} className="space-y-4 p-4 border rounded-md bg-muted/10">
              <h4 className="text-xl font-semibold mb-4">{isEditing ? "Edit Layanan" : "Tambah Layanan Baru"}</h4>
              <div className="grid gap-2">
                <Label htmlFor="name">Nama Layanan</Label>
                <Input id="name" value={formState.name} onChange={handleChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Deskripsi Singkat</Label>
                <Textarea id="description" value={formState.description} onChange={handleChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="icon_name">Pilih Ikon</Label>
                <Select
                  value={formState.icon_name}
                  onValueChange={(value) => setFormState((prev) => ({ ...prev, icon_name: value }))}
                >
                  <SelectTrigger id="icon_name">
                    <SelectValue placeholder="Pilih sebuah ikon" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableIcons.map((iconName) => (
                      <SelectItem key={iconName} value={iconName}>
                        <div className="flex items-center">
                          {React.createElement(LucideIcons[iconName as keyof typeof LucideIcons], { className: "inline h-4 w-4 mr-2" })}
                          {iconName}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground">
                    Ikon saat ini: {formState.icon_name && LucideIcons[formState.icon_name as keyof typeof LucideIcons] ? 
                        React.createElement(LucideIcons[formState.icon_name as keyof typeof LucideIcons], { className: "inline h-4 w-4 ml-1" }) : 
                        "Ikon tidak ditemukan"
                    }
                </p>
              </div>

              <div className="flex gap-4">
                <Button type="submit" className="rounded-lg px-6 py-3 text-lg" disabled={insertMutation.isPending || updateMutation.isPending}>
                  {isEditing ? "Perbarui Layanan" : "Tambah Layanan"}
                </Button>
                {isEditing && (
                  <Button type="button" variant="outline" onClick={resetForm} className="rounded-lg px-6 py-3 text-lg">
                    Batal Edit
                  </Button>
                )}
              </div>
            </form>

            <h3 className="text-2xl font-bold text-primary mt-8">Daftar Layanan Aktif</h3>
            {isLoading ? (
              <p>Memuat layanan...</p>
            ) : services && services.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ikon</TableHead>
                      <TableHead>Nama</TableHead>
                      <TableHead>Deskripsi</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {services.map((item) => {
                        const IconComponent = LucideIcons[item.icon_name as keyof typeof LucideIcons] || LucideIcons.HelpCircle;
                        return (
                            <TableRow key={item.id}>
                                <TableCell>
                                    <IconComponent className="h-5 w-5 text-primary" />
                                </TableCell>
                                <TableCell className="font-medium">{item.name}</TableCell>
                                <TableCell className="text-sm text-muted-foreground max-w-xs truncate">{item.description}</TableCell>
                                <TableCell className="text-right">
                                    <Button variant="outline" size="sm" onClick={() => handleEdit(item)} className="mr-2">
                                        <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button variant="destructive" size="sm" onClick={() => handleDelete(item.id)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        );
                    })}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <p className="text-center text-lg text-muted-foreground">Belum ada layanan yang ditambahkan.</p>
            )}
            
            <Button asChild className="rounded-lg px-6 py-3 text-lg mt-8">
              <Link to="/admin-dashboard">Kembali ke Dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default ServiceManagement;