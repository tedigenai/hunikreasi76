import React, { useState } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useSupabaseQuery, useSupabaseMutation } from "@/hooks/use-supabase-data";
import { NavigationLink } from "@/types";
import { Trash2, Edit, PlusCircle, Menu } from "lucide-react";

const initialFormState: Omit<NavigationLink, 'id' | 'created_at'> = {
  label: "",
  path: "",
  position: "header",
  order_index: 0,
  is_visible: true,
};

const NavigationManagement = () => {
  const { data: links, isLoading } = useSupabaseQuery<NavigationLink>("navigation_links", "navigation_links");
  
  const [formState, setFormState] = useState<Omit<NavigationLink, 'created_at'>>(initialFormState as Omit<NavigationLink, 'created_at'>);
  const [isEditing, setIsEditing] = useState(false);

  const insertMutation = useSupabaseMutation("navigation_links", "navigation_links", "insert");
  const updateMutation = useSupabaseMutation("navigation_links", "navigation_links", "update");
  const deleteMutation = useSupabaseMutation("navigation_links", "navigation_links", "delete");

  const sortedLinks = links?.sort((a, b) => a.order_index - b.order_index) || [];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormState((prev) => ({ ...prev, [id]: id === 'order_index' ? parseInt(value) : value }));
  };

  const handleSelectChange = (value: string) => {
    setFormState((prev) => ({ ...prev, position: value as 'header' | 'footer' }));
  };

  const handleVisibilityChange = (checked: boolean) => {
    setFormState((prev) => ({ ...prev, is_visible: checked }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.label || !formState.path) return;

    const payload = {
        label: formState.label,
        path: formState.path,
        position: formState.position,
        order_index: formState.order_index,
        is_visible: formState.is_visible,
    };

    if (isEditing && formState.id) {
      updateMutation.mutate({ ...payload, id: formState.id });
    } else {
      insertMutation.mutate(payload);
    }
    resetForm();
  };

  const handleEdit = (item: NavigationLink) => {
    setFormState(item);
    setIsEditing(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus tautan ini?")) {
      deleteMutation.mutate({ id });
    }
  };

  const resetForm = () => {
    setFormState(initialFormState as Omit<NavigationLink, 'created_at'>);
    setIsEditing(false);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow container py-8">
        <Card className="w-full rounded-lg shadow-lg mb-8">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-primary flex items-center">
                <Menu className="h-7 w-7 mr-3" /> Manajemen Navigasi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-lg text-muted-foreground">
              Kelola tautan yang muncul di Header (menu utama) dan Footer.
            </p>
            
            <form onSubmit={handleSubmit} className="space-y-4 p-4 border rounded-md bg-muted/10">
              <h4 className="text-xl font-semibold mb-4">{isEditing ? "Edit Tautan Navigasi" : "Tambah Tautan Baru"}</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="label">Label Tautan</Label>
                  <Input id="label" value={formState.label} onChange={handleChange} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="path">Path URL</Label>
                  <Input id="path" value={formState.path} onChange={handleChange} required placeholder="/services atau https://external.com" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="position">Posisi</Label>
                  <Select value={formState.position} onValueChange={handleSelectChange}>
                      <SelectTrigger id="position">
                          <SelectValue placeholder="Pilih Posisi" />
                      </SelectTrigger>
                      <SelectContent>
                          <SelectItem value="header">Header (Menu Utama)</SelectItem>
                          <SelectItem value="footer">Footer</SelectItem>
                      </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="order_index">Urutan (Index)</Label>
                  <Input id="order_index" type="number" value={formState.order_index} onChange={handleChange} />
                </div>
                <div className="flex items-center space-x-2 pt-6">
                    <Switch
                        id="is_visible"
                        checked={formState.is_visible}
                        onCheckedChange={handleVisibilityChange}
                    />
                    <Label htmlFor="is_visible">Tampilkan</Label>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <Button type="submit" className="rounded-lg px-6 py-3 text-lg" disabled={insertMutation.isPending || updateMutation.isPending}>
                  {isEditing ? "Perbarui Tautan" : "Tambah Tautan"}
                </Button>
                {isEditing && (
                  <Button type="button" variant="outline" onClick={resetForm} className="rounded-lg px-6 py-3 text-lg">
                    Batal Edit
                  </Button>
                )}
              </div>
            </form>

            <h3 className="text-2xl font-bold text-primary mt-8">Daftar Tautan Aktif</h3>
            {isLoading ? (
              <p>Memuat tautan...</p>
            ) : sortedLinks.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Urutan</TableHead>
                      <TableHead>Label</TableHead>
                      <TableHead>Path</TableHead>
                      <TableHead>Posisi</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedLinks.map((item) => (
                        <TableRow key={item.id}>
                            <TableCell>{item.order_index}</TableCell>
                            <TableCell className="font-medium">{item.label}</TableCell>
                            <TableCell className="text-sm text-muted-foreground max-w-xs truncate">{item.path}</TableCell>
                            <TableCell>{item.position.charAt(0).toUpperCase() + item.position.slice(1)}</TableCell>
                            <TableCell>
                                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${item.is_visible ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                    {item.is_visible ? 'Aktif' : 'Nonaktif'}
                                </span>
                            </TableCell>
                            <TableCell className="text-right">
                                <Button variant="outline" size="sm" onClick={() => handleEdit(item)} className="mr-2">
                                    <Edit className="h-4 w-4" />
                                </Button>
                                <Button variant="destructive" size="sm" onClick={() => handleDelete(item.id)}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <p className="text-center text-lg text-muted-foreground">Belum ada tautan navigasi yang ditambahkan.</p>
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

export default NavigationManagement;