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
import { showSuccess, showError, showLoading, dismissToast } from "@/utils/toast";
import { ProductService } from "@/types";
import { supabase } from "@/integrations/supabase/client";
import { Trash2 } from "lucide-react";
import { useSupabaseQuery, useSupabaseMutation } from "@/hooks/use-supabase-data";

const ProductServiceManagement = () => {
  const { data: productsServices, isLoading } = useSupabaseQuery<ProductService>("products_services", "products_services");
  const insertMutation = useSupabaseMutation("products_services", "products_services", "insert");
  const updateMutation = useSupabaseMutation("products_services", "products_services", "update");
  const deleteMutation = useSupabaseMutation("products_services", "products_services", "delete");

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  
  const [formState, setFormState] = useState<Partial<ProductService>>({
    title: "",
    description: "",
    price: "",
    image_url: "", // Updated
    video_url: "", // Updated
  });
  const [isEditing, setIsEditing] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormState((prev) => ({ ...prev, [id]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    const file = e.target.files?.[0] || null;
    if (type === 'image') {
      setImageFile(file);
    } else {
      setVideoFile(file);
    }
  };

  const uploadFile = async (file: File, path: string): Promise<string | null> => {
    if (!file) return null;

    const fileExt = file.name.split('.').pop();
    const fileName = `${path}/${crypto.randomUUID()}.${fileExt}`;

    const { data, error } = await supabase.storage
      .from('product_media')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      console.error("Upload error:", error);
      throw new Error(`Gagal mengunggah file: ${error.message}`);
    }

    const { data: publicUrlData } = supabase.storage
      .from('product_media')
      .getPublicUrl(data.path);

    return publicUrlData.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.title || !formState.description || !formState.price) {
      showError("Judul, deskripsi, dan harga tidak boleh kosong.");
      return;
    }

    if (!isEditing && !imageFile && !videoFile) {
        showError("Harap unggah setidaknya satu Gambar atau Video baru.");
        return;
    }

    const loadingToastId = showLoading(isEditing ? "Memperbarui produk/jasa..." : "Menambahkan produk/jasa...");

    try {
        let newImageUrl = formState.image_url; // Updated
        let newVideoUrl = formState.video_url; // Updated

        if (imageFile) {
            newImageUrl = await uploadFile(imageFile, 'images');
            if (!newImageUrl) throw new Error("Gagal mengunggah gambar.");
        }

        if (videoFile) {
            newVideoUrl = await uploadFile(videoFile, 'videos');
            if (!newVideoUrl) throw new Error("Gagal mengunggah video.");
        }

        const payload = {
            ...formState,
            image_url: newImageUrl || undefined, // Updated
            video_url: newVideoUrl || undefined, // Updated
        };

        if (isEditing) {
            updateMutation.mutate(payload);
        } else {
            const { id, ...insertPayload } = payload;
            insertMutation.mutate(insertPayload);
        }
        resetForm();

    } catch (error) {
        console.error(error);
        showError(`Terjadi kesalahan saat menyimpan data: ${(error as Error).message}`);
    } finally {
        dismissToast(loadingToastId);
    }
  };

  const handleEdit = (item: ProductService) => {
    setFormState(item);
    setIsEditing(true);
    setImageFile(null);
    setVideoFile(null);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus produk/jasa ini?")) {
      deleteMutation.mutate({ id });
      resetForm();
    }
  };

  const resetForm = () => {
    setFormState({
      title: "",
      description: "",
      price: "",
      image_url: "", // Updated
      video_url: "", // Updated
    });
    setIsEditing(false);
    setImageFile(null);
    setVideoFile(null);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow container py-8">
        <Card className="w-full rounded-lg shadow-lg mb-8">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-primary">Manajemen Produk & Jasa</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-lg text-muted-foreground">
              Di sini Anda dapat menambah, mengedit, dan menghapus produk atau jasa yang akan ditampilkan di beranda dan portofolio.
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="title">Judul</Label>
                <Input id="title" value={formState.title} onChange={handleChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Deskripsi</Label>
                <Textarea id="description" value={formState.description} onChange={handleChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="price">Harga (contoh: Rp 1.500.000)</Label>
                <Input id="price" value={formState.price} onChange={handleChange} required />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="imageFile">Unggah Gambar {isEditing && formState.image_url && "(Ganti Gambar)"}</Label>
                <Input id="imageFile" type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'image')} />
                {isEditing && formState.image_url && !imageFile && (
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <img src={formState.image_url} alt="Current" className="h-12 w-12 object-cover rounded-md border" />
                        <span>Gambar saat ini akan dipertahankan.</span>
                    </div>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="videoFile">Unggah Video {isEditing && formState.video_url && "(Ganti Video)"}</Label>
                <Input id="videoFile" type="file" accept="video/*" onChange={(e) => handleFileChange(e, 'video')} />
                {isEditing && formState.video_url && !videoFile && (
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <video src={formState.video_url} controls className="h-12 w-20 object-cover rounded-md border" />
                        <span>Video saat ini akan dipertahankan.</span>
                    </div>
                )}
              </div>

              <div className="flex gap-4">
                <Button type="submit" className="rounded-lg px-6 py-3 text-lg" disabled={insertMutation.isPending || updateMutation.isPending}>
                  {isEditing ? "Perbarui Produk/Jasa" : "Tambah Produk/Jasa"}
                </Button>
                {isEditing && (
                  <Button type="button" variant="outline" onClick={resetForm} className="rounded-lg px-6 py-3 text-lg">
                    Batal Edit
                  </Button>
                )}
              </div>
            </form>

            <h3 className="text-2xl font-bold text-primary mt-8">Daftar Produk & Jasa</h3>
            {isLoading ? <p>Memuat data...</p> : (productsServices || []).length === 0 ? (
              <p className="text-muted-foreground">Belum ada produk atau jasa yang ditambahkan.</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Judul</TableHead>
                      <TableHead>Harga</TableHead>
                      <TableHead>Media</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {productsServices?.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.title}</TableCell>
                        <TableCell>{item.price}</TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            {item.image_url && (
                              <img src={item.image_url} alt={item.title} className="h-12 w-12 object-cover rounded-md border" />
                            )}
                            {item.video_url && (
                              <video src={item.video_url} controls className="h-12 w-20 object-cover rounded-md border" />
                            )}
                            {!item.image_url && !item.video_url && <span>Tidak ada media</span>}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="outline" size="sm" onClick={() => handleEdit(item)} className="mr-2">
                            Edit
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

export default ProductServiceManagement;