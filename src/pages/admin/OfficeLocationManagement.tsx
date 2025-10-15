import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useSupabaseQuery, useSupabaseMutation } from "@/hooks/use-supabase-data";
import { OfficeLocation } from "@/types";
import { MapPin, Image, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { showSuccess, showError, showLoading, dismissToast } from "@/utils/toast";

const initialFormState: Omit<OfficeLocation, 'id' | 'created_at'> = {
  name: "",
  address: "",
  google_maps_embed_url: "",
  description: "",
  image_url: "",
};

const OfficeLocationManagement = () => {
  const { data: locations, isLoading, refetch } = useSupabaseQuery<OfficeLocation>("office_locations", "office_locations");
  
  const [formState, setFormState] = useState<Omit<OfficeLocation, 'created_at'>>(initialFormState as Omit<OfficeLocation, 'created_at'>);
  const [currentLocationId, setCurrentLocationId] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  
  const isEditing = !!currentLocationId;

  const insertMutation = useSupabaseMutation("office_locations", "office_locations", "insert");
  const updateMutation = useSupabaseMutation("office_locations", "office_locations", "update");
  const deleteMutation = useSupabaseMutation("office_locations", "office_locations", "delete");

  useEffect(() => {
    if (locations && locations.length > 0) {
      const locationData = locations[0];
      setFormState(locationData);
      setCurrentLocationId(locationData.id);
    } else {
      setFormState(initialFormState as Omit<OfficeLocation, 'created_at'>);
      setCurrentLocationId(null);
    }
  }, [locations]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormState((prev) => ({ ...prev, [id]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setImageFile(file);
  };

  const uploadFile = async (file: File): Promise<string | null> => {
    if (!file) return null;

    const fileExt = file.name.split('.').pop();
    const fileName = `office_images/${crypto.randomUUID()}.${fileExt}`;

    const { data, error } = await supabase.storage
      .from('product_media') // Reusing existing bucket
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
    if (!formState.name || !formState.address || !formState.google_maps_embed_url) {
        showError("Nama, alamat, dan URL peta harus diisi.");
        return;
    }

    const loadingToastId = showLoading(isEditing ? "Memperbarui lokasi kantor..." : "Menambahkan lokasi kantor...");

    let newImageUrl = formState.image_url;

    try {
        // 1. Handle Image Upload
        if (imageFile) {
            newImageUrl = await uploadFile(imageFile);
            if (!newImageUrl) throw new Error("Gagal mengunggah gambar.");
        }

        const payload = {
            name: formState.name,
            address: formState.address,
            google_maps_embed_url: formState.google_maps_embed_url,
            description: formState.description,
            image_url: newImageUrl,
        };

        if (currentLocationId) {
            await updateMutation.mutateAsync({ ...payload, id: currentLocationId });
        } else {
            await insertMutation.mutateAsync(payload);
        }
        
        // Refetch data to update the form state immediately
        refetch();
        setImageFile(null);
        showSuccess("Lokasi kantor berhasil disimpan!");

    } catch (error) {
        console.error(error);
        showError(`Terjadi kesalahan saat menyimpan data: ${(error as Error).message}`);
    } finally {
        dismissToast(loadingToastId);
    }
  };

  const handleDelete = async () => {
    if (currentLocationId && window.confirm("Apakah Anda yakin ingin menghapus lokasi kantor ini?")) {
      const loadingToastId = showLoading("Menghapus lokasi kantor...");
      try {
        // Note: We are not deleting the file from storage here for simplicity, 
        // only removing the database entry.
        await deleteMutation.mutateAsync({ id: currentLocationId });
        
        setCurrentLocationId(null);
        setFormState(initialFormState as Omit<OfficeLocation, 'created_at'>);
        setImageFile(null);
        showSuccess("Lokasi kantor berhasil dihapus!");
        refetch();
      } catch (error) {
        showError(`Gagal menghapus lokasi: ${(error as Error).message}`);
      } finally {
        dismissToast(loadingToastId);
      }
    }
  };

  const resetForm = () => {
    setFormState(initialFormState as Omit<OfficeLocation, 'created_at'>);
    setCurrentLocationId(null);
    setImageFile(null);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow container py-8">
        <Card className="w-full rounded-lg shadow-lg mb-8">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-primary flex items-center">
                <MapPin className="h-7 w-7 mr-3" /> Manajemen Lokasi Kantor
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-lg text-muted-foreground">
              Kelola informasi lokasi kantor utama, termasuk URL Google Maps dan foto kantor.
            </p>
            
            {isLoading ? (
                <p>Memuat data lokasi...</p>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4 p-4 border rounded-md bg-muted/10">
                    <h4 className="text-xl font-semibold mb-4">{isEditing ? "Edit Lokasi Kantor" : "Tambah Lokasi Kantor Baru"}</h4>
                    
                    <div className="grid gap-2">
                        <Label htmlFor="name">Nama Lokasi</Label>
                        <Input 
                            id="name" 
                            value={formState.name} 
                            onChange={handleChange} 
                            required 
                            placeholder="Contoh: Kantor Pusat Huni Kreasi"
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="address">Alamat Lengkap</Label>
                        <Textarea 
                            id="address" 
                            value={formState.address} 
                            onChange={handleChange} 
                            placeholder="Masukkan alamat fisik lengkap"
                            rows={2}
                            required
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="google_maps_embed_url">URL Embed Google Maps (Iframe src)</Label>
                        <Input 
                            id="google_maps_embed_url" 
                            value={formState.google_maps_embed_url} 
                            onChange={handleChange} 
                            placeholder="Contoh: https://www.google.com/maps/embed?pb=..."
                            required 
                        />
                        <p className="text-sm text-muted-foreground">
                            Dapatkan URL ini dari Google Maps &gt; Bagikan &gt; Sematkan Peta &gt; Salin HTML. Ambil nilai 'src' dari tag iframe.
                        </p>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="description">Keterangan Tambahan (Opsional)</Label>
                        <Textarea 
                            id="description" 
                            value={formState.description || ""} 
                            onChange={handleChange} 
                            placeholder="Deskripsi singkat tentang lokasi ini."
                            rows={3}
                        />
                    </div>

                    {/* Image Upload Field */}
                    <div className="grid gap-2">
                        <Label htmlFor="imageFile" className="flex items-center">
                            <Image className="h-4 w-4 mr-2" /> Unggah Foto Kantor {isEditing && formState.image_url && "(Ganti Foto)"}
                        </Label>
                        <Input 
                            id="imageFile" 
                            type="file" 
                            accept="image/*" 
                            onChange={handleFileChange} 
                        />
                        {isEditing && formState.image_url && !imageFile && (
                            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                                <img src={formState.image_url} alt="Current Office" className="h-16 w-16 object-cover rounded-md border" />
                                <span>Foto saat ini akan dipertahankan.</span>
                            </div>
                        )}
                        {imageFile && (
                            <p className="text-sm text-primary">File baru siap diunggah: {imageFile.name}</p>
                        )}
                    </div>

                    <div className="flex gap-4 pt-4">
                        <Button type="submit" className="rounded-lg px-6 py-3 text-lg" disabled={insertMutation.isPending || updateMutation.isPending}>
                          {isEditing ? "Perbarui Lokasi" : "Simpan Lokasi"}
                        </Button>
                        {isEditing && (
                            <Button type="button" variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending}>
                                <Trash2 className="h-4 w-4 mr-2" /> Hapus Lokasi
                            </Button>
                        )}
                        {isEditing && (
                            <Button type="button" variant="outline" onClick={resetForm}>
                                Tambah Lokasi Baru
                            </Button>
                        )}
                    </div>
                </form>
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

export default OfficeLocationManagement;