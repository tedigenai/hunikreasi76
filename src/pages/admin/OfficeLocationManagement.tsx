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
import { MapPin } from "lucide-react";

const initialFormState: Omit<OfficeLocation, 'id' | 'created_at'> = {
  name: "",
  address: "",
  google_maps_embed_url: "",
  description: "",
};

const OfficeLocationManagement = () => {
  const { data: locations, isLoading } = useSupabaseQuery<OfficeLocation>("office_locations", "office_locations");
  
  const [formState, setFormState] = useState<Omit<OfficeLocation, 'created_at'>>(initialFormState as Omit<OfficeLocation, 'created_at'>);
  const [currentLocationId, setCurrentLocationId] = useState<string | null>(null);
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name || !formState.address || !formState.google_maps_embed_url) return;

    const payload = {
        name: formState.name,
        address: formState.address,
        google_maps_embed_url: formState.google_maps_embed_url,
        description: formState.description,
    };

    if (currentLocationId) {
      updateMutation.mutate({ ...payload, id: currentLocationId });
    } else {
      insertMutation.mutate(payload);
    }
  };

  const handleDelete = () => {
    if (currentLocationId && window.confirm("Apakah Anda yakin ingin menghapus lokasi kantor ini?")) {
      deleteMutation.mutate({ id: currentLocationId });
      setCurrentLocationId(null);
      setFormState(initialFormState as Omit<OfficeLocation, 'created_at'>);
    }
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
              Kelola informasi lokasi kantor utama, termasuk URL Google Maps yang akan ditampilkan di halaman Kontak.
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

                    <div className="flex gap-4">
                        <Button type="submit" className="rounded-lg px-6 py-3 text-lg" disabled={insertMutation.isPending || updateMutation.isPending}>
                          {isEditing ? "Perbarui Lokasi" : "Simpan Lokasi"}
                        </Button>
                        {isEditing && (
                            <Button type="button" variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending}>
                                Hapus Lokasi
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