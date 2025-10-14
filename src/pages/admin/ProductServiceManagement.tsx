import React, { useState, useEffect } from "react";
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

const LOCAL_STORAGE_KEY = "huni_kreasi_products_services";

const ProductServiceManagement = () => {
  const [productsServices, setProductsServices] = useState<ProductService[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  
  const [formState, setFormState] = useState<ProductService>({
    id: "",
    title: "",
    description: "",
    price: "",
    imageUrl: "",
    videoUrl: "",
  });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const storedItems = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (storedItems) {
      setProductsServices(JSON.parse(storedItems));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(productsServices));
  }, [productsServices]);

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
      showError(`Gagal mengunggah file: ${error.message}`);
      return null;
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

    let newImageUrl = formState.imageUrl;
    let newVideoUrl = formState.videoUrl;

    try {
        // 1. Handle Image Upload
        if (imageFile) {
            newImageUrl = await uploadFile(imageFile, 'images');
            if (!newImageUrl) throw new Error("Gagal mengunggah gambar.");
        }

        // 2. Handle Video Upload
        if (videoFile) {
            newVideoUrl = await uploadFile(videoFile, 'videos');
            if (!newVideoUrl) throw new Error("Gagal mengunggah video.");
        }

        const updatedFormState = {
            ...formState,
            imageUrl: newImageUrl || undefined,
            videoUrl: newVideoUrl || undefined,
        };

        if (isEditing) {
            setProductsServices((prev) =>
                prev.map((item) => (item.id === formState.id ? updatedFormState : item))
            );
            showSuccess("Produk/jasa berhasil diperbarui!");
        } else {
            const newItem = { ...updatedFormState, id: crypto.randomUUID() };
            setProductsServices((prev) => [...prev, newItem]);
            showSuccess("Produk/jasa berhasil ditambahkan!");
        }
        resetForm();

    } catch (error) {
        console.error(error);
        showError("Terjadi kesalahan saat menyimpan data.");
    } finally {
        dismissToast(loadingToastId);
    }
  };

  const handleEdit = (item: ProductService) => {
    setFormState(item);
    setIsEditing(true);
    setImageFile(null); // Clear file inputs on edit
    setVideoFile(null);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus produk/jasa ini?")) {
      // NOTE: Deleting files from Supabase Storage upon item deletion is complex
      // and requires server-side logic (Edge Functions) or Service Role access.
      // For this client-side implementation, we only remove the metadata from localStorage.
      setProductsServices((prev) => prev.filter((item) => item.id !== id));
      showSuccess("Produk/jasa berhasil dihapus.");
      resetForm();
    }
  };

  const resetForm = () => {
    setFormState({
      id: "",
      title: "",
      description: "",
      price: "",
      imageUrl: "",
      videoUrl: "",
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
              
              {/* Image Upload Field */}
              <div className="grid gap-2">
                <Label htmlFor="imageFile">Unggah Gambar {isEditing && formState.imageUrl && "(Ganti Gambar)"}</Label>
                <Input 
                  id="imageFile" 
                  type="file" 
                  accept="image/*" 
                  onChange={(e) => handleFileChange(e, 'image')} 
                />
                {isEditing && formState.imageUrl && !imageFile && (
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <img src={formState.imageUrl} alt="Current" className="h-12 w-12 object-cover rounded-md border" />
                        <span>Gambar saat ini akan dipertahankan.</span>
                    </div>
                )}
              </div>

              {/* Video Upload Field */}
              <div className="grid gap-2">
                <Label htmlFor="videoFile">Unggah Video {isEditing && formState.videoUrl && "(Ganti Video)"}</Label>
                <Input 
                  id="videoFile" 
                  type="file" 
                  accept="video/*" 
                  onChange={(e) => handleFileChange(e, 'video')} 
                />
                {isEditing && formState.videoUrl && !videoFile && (
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <video src={formState.videoUrl} controls className="h-12 w-20 object-cover rounded-md border" />
                        <span>Video saat ini akan dipertahankan.</span>
                    </div>
                )}
              </div>

              <div className="flex gap-4">
                <Button type="submit" className="rounded-lg px-6 py-3 text-lg">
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
            {productsServices.length === 0 ? (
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
                    {productsServices.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.title}</TableCell>
                        <TableCell>{item.price}</TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            {item.imageUrl && (
                              <img src={item.imageUrl} alt={item.title} className="h-12 w-12 object-cover rounded-md border" />
                            )}
                            {item.videoUrl && (
                              <video src={item.videoUrl} controls className="h-12 w-20 object-cover rounded-md border" />
                            )}
                            {!item.imageUrl && !item.videoUrl && <span>Tidak ada media</span>}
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