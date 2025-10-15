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
import { HeroSlide } from "@/types";
import { supabase } from "@/integrations/supabase/client";
import { showSuccess, showError, showLoading, dismissToast } from "@/utils/toast";
import { Trash2, Edit, Image as ImageIcon } from "lucide-react";

const initialFormState: Omit<HeroSlide, 'id' | 'created_at'> = {
  title: "",
  description: "",
  image_url: "",
  link_path: "/",
  order_index: 0,
  is_visible: true,
};

const HeroSliderManagement = () => {
  const { data: slides, isLoading } = useSupabaseQuery<HeroSlide>("hero_slides", "hero_slides");
  
  const [formState, setFormState] = useState<Omit<HeroSlide, 'created_at'>>(initialFormState as Omit<HeroSlide, 'created_at'>);
  const [isEditing, setIsEditing] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const insertMutation = useSupabaseMutation("hero_slides", "hero_slides", "insert");
  const updateMutation = useSupabaseMutation("hero_slides", "hero_slides", "update");
  const deleteMutation = useSupabaseMutation("hero_slides", "hero_slides", "delete");

  const sortedSlides = slides?.sort((a, b) => a.order_index - b.order_index) || [];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormState((prev) => ({ ...prev, [id]: id === 'order_index' ? parseInt(value) : value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setImageFile(file);
  };

  const uploadFile = async (file: File): Promise<string | null> => {
    if (!file) return null;
    const fileExt = file.name.split('.').pop();
    const fileName = `hero_slides/${crypto.randomUUID()}.${fileExt}`;
    const { data, error } = await supabase.storage.from('product_media').upload(fileName, file, { cacheControl: '3600', upsert: false });
    if (error) throw new Error(`Gagal mengunggah file: ${error.message}`);
    const { data: publicUrlData } = supabase.storage.from('product_media').getPublicUrl(data.path);
    return publicUrlData.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.title || (!formState.image_url && !imageFile)) {
      showError("Judul dan Gambar wajib diisi.");
      return;
    }

    const loadingToastId = showLoading(isEditing ? "Memperbarui slide..." : "Menambahkan slide...");
    try {
      let newImageUrl = formState.image_url;
      if (imageFile) {
        newImageUrl = await uploadFile(imageFile);
        if (!newImageUrl) throw new Error("Gagal mengunggah gambar.");
      }

      const payload = { ...formState, image_url: newImageUrl };

      if (isEditing && 'id' in formState) {
        updateMutation.mutate(payload);
      } else {
        insertMutation.mutate(payload);
      }
      resetForm();
    } catch (error) {
      showError(`Terjadi kesalahan: ${(error as Error).message}`);
    } finally {
      dismissToast(loadingToastId);
    }
  };

  const handleEdit = (item: HeroSlide) => {
    setFormState(item);
    setIsEditing(true);
    setImageFile(null);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus slide ini?")) {
      deleteMutation.mutate({ id });
    }
  };

  const resetForm = () => {
    setFormState(initialFormState as Omit<HeroSlide, 'created_at'>);
    setIsEditing(false);
    setImageFile(null);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow container py-8">
        <Card className="w-full rounded-lg shadow-lg mb-8">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-primary">Manajemen Banner Beranda</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-lg text-muted-foreground">Kelola slide yang muncul di carousel banner halaman utama.</p>
            
            <form onSubmit={handleSubmit} className="space-y-4 p-4 border rounded-md bg-muted/10">
              <h4 className="text-xl font-semibold mb-4">{isEditing ? "Edit Slide" : "Tambah Slide Baru"}</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input id="title" value={formState.title} onChange={handleChange} placeholder="Judul Slide" required />
                <Input id="link_path" value={formState.link_path} onChange={handleChange} placeholder="Tautan Tombol (e.g., /services)" required />
              </div>
              <Textarea id="description" value={formState.description} onChange={handleChange} placeholder="Deskripsi singkat slide" />
              <div className="grid gap-2">
                <Label htmlFor="imageFile"><ImageIcon className="h-4 w-4 mr-2 inline"/>Unggah Gambar Latar</Label>
                <Input id="imageFile" type="file" accept="image/*" onChange={handleFileChange} />
                {isEditing && formState.image_url && !imageFile && (
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <img src={formState.image_url} alt="Current" className="h-12 w-20 object-cover rounded-md border" />
                        <span>Gambar saat ini akan dipertahankan.</span>
                    </div>
                )}
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                    <Switch id="is_visible" checked={formState.is_visible} onCheckedChange={(c) => setFormState(p => ({...p, is_visible: c}))} />
                    <Label htmlFor="is_visible">Tampilkan Slide</Label>
                </div>
                <div className="flex items-center gap-2">
                    <Label htmlFor="order_index">Urutan</Label>
                    <Input id="order_index" type="number" value={formState.order_index} onChange={handleChange} className="w-20" />
                </div>
              </div>
              <div className="flex gap-4 pt-2">
                <Button type="submit" disabled={insertMutation.isPending || updateMutation.isPending}>{isEditing ? "Perbarui Slide" : "Tambah Slide"}</Button>
                {isEditing && <Button type="button" variant="outline" onClick={resetForm}>Batal Edit</Button>}
              </div>
            </form>

            <h3 className="text-2xl font-bold text-primary mt-8">Daftar Slide Aktif</h3>
            {isLoading ? <p>Memuat slide...</p> : (
              <Table>
                <TableHeader><TableRow><TableHead>Gambar</TableHead><TableHead>Judul</TableHead><TableHead>Urutan</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Aksi</TableHead></TableRow></TableHeader>
                <TableBody>
                  {sortedSlides.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell><img src={item.image_url} alt={item.title} className="h-10 w-16 object-cover rounded-md border" /></TableCell>
                      <TableCell className="font-medium">{item.title}</TableCell>
                      <TableCell>{item.order_index}</TableCell>
                      <TableCell>{item.is_visible ? "Aktif" : "Nonaktif"}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm" onClick={() => handleEdit(item)} className="mr-2"><Edit className="h-4 w-4" /></Button>
                        <Button variant="destructive" size="sm" onClick={() => handleDelete(item.id)}><Trash2 className="h-4 w-4" /></Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
            <Button asChild className="rounded-lg px-6 py-3 text-lg mt-8"><Link to="/admin-dashboard">Kembali ke Dashboard</Link></Button>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default HeroSliderManagement;