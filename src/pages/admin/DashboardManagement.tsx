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
import { Switch } from "@/components/ui/switch";
import { useSupabaseQuery, useSupabaseMutation } from "@/hooks/use-supabase-data";
import { DashboardModule } from "@/types";
import { Trash2, Edit, PlusCircle, Settings2 } from "lucide-react";
import * as LucideIcons from "lucide-react";

const initialFormState: Omit<DashboardModule, 'id' | 'created_at'> = {
  title: "",
  description: "",
  link: "",
  icon_name: "Box",
  is_visible_for_admin: true,
  is_super_admin_only: false,
  order_index: 99,
};

const DashboardManagement = () => {
  const { data: modules, isLoading } = useSupabaseQuery<DashboardModule>("dashboard_modules", "dashboard_modules");
  
  const [formState, setFormState] = useState<Omit<DashboardModule, 'created_at'>>(initialFormState as Omit<DashboardModule, 'created_at'>);
  const [isEditing, setIsEditing] = useState(false);

  const insertMutation = useSupabaseMutation("dashboard_modules", "dashboard_modules", "insert");
  const updateMutation = useSupabaseMutation("dashboard_modules", "dashboard_modules", "update");
  const deleteMutation = useSupabaseMutation("dashboard_modules", "dashboard_modules", "delete");

  const sortedModules = modules?.sort((a, b) => a.order_index - b.order_index) || [];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormState((prev) => ({ ...prev, [id]: id === 'order_index' ? parseInt(value) : value }));
  };

  const handleSwitchChange = (key: 'is_visible_for_admin' | 'is_super_admin_only', checked: boolean) => {
    setFormState((prev) => ({ ...prev, [key]: checked }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.title || !formState.link) return;

    if (isEditing && formState.id) {
      updateMutation.mutate(formState);
    } else {
      insertMutation.mutate(formState);
    }
    resetForm();
  };

  const handleEdit = (item: DashboardModule) => {
    setFormState(item);
    setIsEditing(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus modul ini?")) {
      deleteMutation.mutate({ id });
    }
  };

  const resetForm = () => {
    setFormState(initialFormState as Omit<DashboardModule, 'created_at'>);
    setIsEditing(false);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow container py-8">
        <Card className="w-full rounded-lg shadow-lg mb-8">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-primary flex items-center">
                <Settings2 className="h-7 w-7 mr-3" /> Manajemen Modul Dasbor
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-lg text-muted-foreground">
              Tambah, edit, hapus, dan atur visibilitas item yang muncul di Dasbor Admin.
            </p>
            
            <form onSubmit={handleSubmit} className="space-y-4 p-4 border rounded-md bg-muted/10">
              <h4 className="text-xl font-semibold mb-4">{isEditing ? "Edit Modul" : "Tambah Modul Baru"}</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="title">Judul</Label>
                  <Input id="title" value={formState.title} onChange={handleChange} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="link">Path URL</Label>
                  <Input id="link" value={formState.link} onChange={handleChange} required placeholder="/admin/..." />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Deskripsi</Label>
                <Textarea id="description" value={formState.description} onChange={handleChange} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="icon_name">Nama Ikon (Lucide)</Label>
                  <Input id="icon_name" value={formState.icon_name} onChange={handleChange} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="order_index">Urutan</Label>
                  <Input id="order_index" type="number" value={formState.order_index} onChange={handleChange} />
                </div>
              </div>
              <div className="flex items-center space-x-6 pt-2">
                <div className="flex items-center space-x-2">
                    <Switch id="is_visible_for_admin" checked={formState.is_visible_for_admin} onCheckedChange={(c) => handleSwitchChange('is_visible_for_admin', c)} />
                    <Label htmlFor="is_visible_for_admin">Tampilkan untuk Admin</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <Switch id="is_super_admin_only" checked={formState.is_super_admin_only} onCheckedChange={(c) => handleSwitchChange('is_super_admin_only', c)} />
                    <Label htmlFor="is_super_admin_only">Hanya Super Admin</Label>
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <Button type="submit" disabled={insertMutation.isPending || updateMutation.isPending}>
                  {isEditing ? "Perbarui Modul" : "Tambah Modul"}
                </Button>
                {isEditing && <Button type="button" variant="outline" onClick={resetForm}>Batal</Button>}
              </div>
            </form>

            <h3 className="text-2xl font-bold text-primary mt-8">Daftar Modul Dasbor</h3>
            {isLoading ? <p>Memuat...</p> : (
              <Table>
                <TableHeader><TableRow><TableHead>Urutan</TableHead><TableHead>Judul</TableHead><TableHead>Visibilitas</TableHead><TableHead className="text-right">Aksi</TableHead></TableRow></TableHeader>
                <TableBody>
                  {sortedModules.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.order_index}</TableCell>
                      <TableCell className="font-medium">{item.title}</TableCell>
                      <TableCell>
                        {item.is_super_admin_only ? <span className="text-red-600 font-bold">Super Admin</span> : (item.is_visible_for_admin ? 'Admin' : 'Nonaktif')}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm" onClick={() => handleEdit(item)} className="mr-2"><Edit className="h-4 w-4" /></Button>
                        <Button variant="destructive" size="sm" onClick={() => handleDelete(item.id)}><Trash2 className="h-4 w-4" /></Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
            <Button asChild className="mt-8"><Link to="/admin-dashboard">Kembali ke Dashboard</Link></Button>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default DashboardManagement;