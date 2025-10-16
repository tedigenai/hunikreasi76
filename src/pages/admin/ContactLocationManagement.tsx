import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSupabaseQuery, useSupabaseMutation } from "@/hooks/use-supabase-data";
import { OfficeLocation, SocialMediaLink } from "@/types";
import { MapPin, Image, Trash2, Edit, Share2, Link as LinkIcon, Loader2, HelpCircle, ExternalLink } from "lucide-react";
import { icons } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { showError, showLoading, dismissToast, showSuccess } from "@/utils/toast";

// Office Location Management
const initialLocationFormState: Omit<OfficeLocation, 'id' | 'created_at'> = {
  name: "", address: "", google_maps_embed_url: "", description: "", image_url: "",
};

// Social Media Management
const initialSocialFormState: Omit<SocialMediaLink, 'id' | 'created_at'> = {
  platform_name: "", url: "", icon_name: "Link", order_index: 0, is_visible: true,
};

const availableIcons = Object.keys(icons);

const ContactLocationManagement = () => {
  // Office Location State
  const { data: locations, isLoading: isLoadingLocations } = useSupabaseQuery<OfficeLocation>("office_locations", "office_locations");
  const [locationForm, setLocationForm] = useState<Omit<OfficeLocation, 'created_at'>>(initialLocationFormState as Omit<OfficeLocation, 'created_at'>);
  const [currentLocationId, setCurrentLocationId] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isUploadingFile, setIsUploadingFile] = useState(false); // Dedicated state for file upload
  const isEditingLocation = !!currentLocationId;

  // Social Media State
  const { data: socialLinks, isLoading: isLoadingSocials } = useSupabaseQuery<SocialMediaLink>("social_media_links", "social_media_links");
  const [socialForm, setSocialForm] = useState<Omit<SocialMediaLink, 'created_at'>>(initialSocialFormState as Omit<SocialMediaLink, 'created_at'>);
  const [isEditingSocial, setIsEditingSocial] = useState(false);

  // Mutations
  const locationInsert = useSupabaseMutation("office_locations", "office_locations", "insert");
  const locationUpdate = useSupabaseMutation("office_locations", "office_locations", "update");
  const locationDelete = useSupabaseMutation("office_locations", "office_locations", "delete");
  const socialInsert = useSupabaseMutation("social_media_links", "social_media_links", "insert");
  const socialUpdate = useSupabaseMutation("social_media_links", "social_media_links", "update");
  const socialDelete = useSupabaseMutation("social_media_links", "social_media_links", "delete");

  const iconOptions = useMemo(() => {
    return availableIcons.map(iconName => {
        const Icon = icons[iconName as keyof typeof icons];
        return (
            <SelectItem key={iconName} value={iconName}>
                <div className="flex items-center">
                    <Icon className="inline h-4 w-4 mr-2" />
                    {iconName}
                </div>
            </SelectItem>
        );
    });
  }, []);

  useEffect(() => {
    // If there is an existing location, load it into the form for editing
    if (locations && locations.length > 0) {
      const locationData = locations[0];
      setLocationForm(locationData);
      setCurrentLocationId(locationData.id);
    } else {
      // If no location exists, reset to initial state for insertion
      setLocationForm(initialLocationFormState as Omit<OfficeLocation, 'created_at'>);
      setCurrentLocationId(null);
    }
  }, [locations]);

  // Handlers for Office Location
  const handleLocationChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setLocationForm(prev => ({ ...prev, [e.target.id]: e.target.value }));
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setImageFile(file);
  };
  
  const handleLocationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!locationForm.name || !locationForm.address || !locationForm.google_maps_embed_url) {
        showError("Nama, Alamat, dan URL Embed Google Maps wajib diisi.");
        return;
    }

    const actionText = isEditingLocation ? "Memperbarui lokasi..." : "Menyimpan lokasi baru...";
    let loadingToastId: string | number | undefined;

    try {
      let newImageUrl = locationForm.image_url;
      
      if (imageFile) {
        loadingToastId = showLoading("Mengunggah gambar...");
        setIsUploadingFile(true);
        
        // 1. Upload file
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `office_images/${crypto.randomUUID()}.${fileExt}`;
        
        const { data, error: uploadError } = await supabase.storage.from('product_media').upload(fileName, imageFile, {
            cacheControl: '3600',
            upsert: true,
        });
        
        if (uploadError) throw new Error(`Upload gagal: ${uploadError.message}`);
        
        const { data: publicUrlData } = supabase.storage.from('product_media').getPublicUrl(data.path);
        newImageUrl = publicUrlData.publicUrl;
        
        dismissToast(loadingToastId);
        setIsUploadingFile(false);
      }
      
      // 2. Execute database mutation
      loadingToastId = showLoading(actionText);
      const payload = { ...locationForm, image_url: newImageUrl || undefined };
      
      if (isEditingLocation && currentLocationId) {
        await locationUpdate.mutateAsync({ ...payload, id: currentLocationId });
      } else {
        const { id, ...insertPayload } = payload;
        await locationInsert.mutateAsync(insertPayload);
      }
      
      // Success feedback and cleanup is handled by useSupabaseMutation onSettled
      setImageFile(null);
      
    } catch (error) {
      showError(`Gagal menyimpan lokasi: ${(error as Error).message}`);
    } finally {
      if (loadingToastId) dismissToast(loadingToastId);
      setIsUploadingFile(false);
    }
  };

  const handleEditLocation = (location: OfficeLocation) => {
    setLocationForm(location);
    setCurrentLocationId(location.id);
    setImageFile(null);
  };

  const handleDeleteLocation = () => {
    if (currentLocationId && window.confirm("Apakah Anda yakin ingin menghapus lokasi kantor ini? Ini akan menghapus semua data lokasi.")) {
        locationDelete.mutate({ id: currentLocationId });
        // Reset form state immediately after deletion attempt
        setCurrentLocationId(null);
        setLocationForm(initialLocationFormState as Omit<OfficeLocation, 'created_at'>);
    }
  };

  const resetLocationForm = () => {
    setLocationForm(initialLocationFormState as Omit<OfficeLocation, 'created_at'>);
    setCurrentLocationId(null);
    setImageFile(null);
  };

  // Handlers for Social Media
  const handleSocialChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setSocialForm(prev => ({ ...prev, [id]: id === 'order_index' ? parseInt(value) : value }));
  };
  const handleSocialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...socialForm };
    if (isEditingSocial && 'id' in socialForm) {
      socialUpdate.mutate(payload);
    } else {
      socialInsert.mutate(payload);
    }
    resetSocialForm();
  };
  const handleEditSocial = (item: SocialMediaLink) => {
    setSocialForm(item);
    setIsEditingSocial(true);
  };
  const handleDeleteSocial = (id: string) => {
    if (window.confirm("Yakin ingin menghapus tautan ini?")) {
      socialDelete.mutate({ id });
    }
  };
  const resetSocialForm = () => {
    setSocialForm(initialSocialFormState as Omit<SocialMediaLink, 'created_at'>);
    setIsEditingSocial(false);
  };
  
  // Combine file uploading state with mutation pending states for the button
  const isLocationSubmitting = isUploadingFile || locationInsert.isPending || locationUpdate.isPending || locationDelete.isPending;
  const CurrentSocialIcon = icons[socialForm.icon_name as keyof typeof icons] || HelpCircle;

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow container py-8">
        <Card className="w-full rounded-lg shadow-lg mb-8">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-primary flex items-center">
                <MapPin className="h-7 w-7 mr-3" /> Manajemen Kontak & Lokasi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-8">
            
            {/* Office Location Section */}
            <div className="p-4 border rounded-md bg-muted/10">
              <h3 className="text-2xl font-semibold mb-4 border-b pb-2">Lokasi Kantor</h3>
              
              {/* Location Form */}
              <form onSubmit={handleLocationSubmit} className="space-y-4 mb-6">
                <h4 className="text-lg font-medium text-muted-foreground">
                  {isEditingLocation ? "Perbarui Lokasi Kantor Utama" : "Tambahkan Lokasi Kantor Utama"}
                </h4>
                
                {/* Location form fields */}
                <div className="grid gap-2">
                  <Label htmlFor="name">Nama Lokasi</Label>
                  <Input id="name" value={locationForm.name} onChange={handleLocationChange} placeholder="Nama Lokasi" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="address">Alamat Lengkap</Label>
                  <Textarea id="address" value={locationForm.address} onChange={handleLocationChange} placeholder="Alamat Lengkap" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="google_maps_embed_url">URL Embed Google Maps</Label>
                  <Input id="google_maps_embed_url" value={locationForm.google_maps_embed_url} onChange={handleLocationChange} placeholder="URL Embed Google Maps" required />
                  <p className="text-xs text-muted-foreground">Dapatkan URL embed dari Google Maps (Share -&gt; Embed a map).</p>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Keterangan Tambahan</Label>
                  <Textarea id="description" value={locationForm.description || ""} onChange={handleLocationChange} placeholder="Keterangan Tambahan" />
                </div>
                
                <div className="grid gap-2">
                  <Label htmlFor="imageFile"><Image className="h-4 w-4 mr-2 inline"/>Unggah Foto Kantor</Label>
                  <Input id="imageFile" type="file" accept="image/*" onChange={handleFileChange} />
                  
                  {/* Visual feedback for current/new image */}
                  {(locationForm.image_url && !imageFile) && (
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                          <img src={locationForm.image_url} alt="Current Office" className="h-16 w-16 object-cover rounded-md border" />
                          <span>Foto saat ini akan dipertahankan.</span>
                      </div>
                  )}
                  {imageFile && <p className="text-sm text-primary">File baru siap diunggah: {imageFile.name}</p>}
                </div>
                
                <div className="flex gap-4 pt-2">
                  <Button type="submit" disabled={isLocationSubmitting}>
                    {isLocationSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isEditingLocation ? "Perbarui Lokasi" : "Simpan Lokasi"}
                  </Button>
                  {isEditingLocation && (
                      <Button type="button" variant="outline" onClick={resetLocationForm} disabled={isLocationSubmitting}>
                          Batal Edit
                      </Button>
                  )}
                </div>
              </form>

              {/* Display Existing Location */}
              <h3 className="text-xl font-semibold mt-8 mb-4 border-t pt-4">Lokasi Kantor Saat Ini</h3>
              {isLoadingLocations ? (
                <p>Memuat data lokasi...</p>
              ) : locations && locations.length > 0 ? (
                <Card className="shadow-lg border-l-4 border-primary">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-xl">{locations[0].name}</CardTitle>
                        <div className="space-x-2">
                            <Button variant="outline" size="sm" onClick={() => handleEditLocation(locations[0])}>
                                <Edit className="h-4 w-4 mr-2" /> Edit
                            </Button>
                            <Button variant="destructive" size="sm" onClick={handleDeleteLocation}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {locations[0].image_url && (
                            <img src={locations[0].image_url} alt={`Foto ${locations[0].name}`} className="w-full h-48 object-cover rounded-md mb-2"/>
                        )}
                        <CardDescription className="flex items-start text-base font-medium text-foreground">
                            <MapPin className="h-5 w-5 mr-2 mt-1 flex-shrink-0 text-primary"/>
                            {locations[0].address}
                        </CardDescription>
                        {locations[0].description && <p className="text-sm text-muted-foreground">{locations[0].description}</p>}
                        <a href={locations[0].google_maps_embed_url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline flex items-center">
                            Lihat URL Embed Maps <ExternalLink className="ml-1 h-3 w-3" />
                        </a>
                    </CardContent>
                </Card>
              ) : (
                <p className="text-muted-foreground">Belum ada lokasi kantor yang ditambahkan.</p>
              )}
            </div>

            {/* Social Media Section */}
            <div className="p-4 border rounded-md bg-muted/10">
              <h3 className="text-2xl font-semibold mb-4 border-b pb-2 flex items-center"><Share2 className="h-6 w-6 mr-2"/>Media Sosial</h3>
              <form onSubmit={handleSocialSubmit} className="space-y-4 mb-6">
                <h4 className="text-lg font-medium">{isEditingSocial ? "Edit Tautan" : "Tambah Tautan Baru"}</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="platform_name">Nama Platform</Label>
                    <Input id="platform_name" value={socialForm.platform_name} onChange={handleSocialChange} placeholder="e.g., Instagram" required />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="url">URL Lengkap</Label>
                    <Input id="url" value={socialForm.url} onChange={handleSocialChange} placeholder="URL Lengkap" required />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="icon_name">Pilih Ikon</Label>
                    <Select value={socialForm.icon_name} onValueChange={value => setSocialForm(p => ({...p, icon_name: value}))}>
                      <SelectTrigger><SelectValue placeholder="Pilih Ikon" /></SelectTrigger>
                      <SelectContent>
                        {iconOptions}
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-muted-foreground">
                        Ikon saat ini: <CurrentSocialIcon className="inline h-4 w-4 ml-1" />
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                    <Button type="submit" disabled={socialInsert.isPending || socialUpdate.isPending}>{isEditingSocial ? "Perbarui" : "Tambah"}</Button>
                    {isEditingSocial && <Button type="button" variant="outline" onClick={resetSocialForm}>Batal</Button>}
                </div>
              </form>

              {isLoadingSocials ? <p>Memuat tautan media sosial...</p> : (
                <Table>
                  <TableHeader><TableRow><TableHead>Ikon</TableHead><TableHead>Platform</TableHead><TableHead>URL</TableHead><TableHead className="text-right">Aksi</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {socialLinks?.map(link => {
                      const Icon = icons[link.icon_name as keyof typeof icons] || LinkIcon;
                      return (
                        <TableRow key={link.id}>
                          <TableCell><Icon className="h-5 w-5"/></TableCell>
                          <TableCell>{link.platform_name}</TableCell>
                          <TableCell className="truncate max-w-xs">{link.url}</TableCell>
                          <TableCell className="text-right">
                            <Button variant="outline" size="sm" onClick={() => handleEditSocial(link)} className="mr-2"><Edit className="h-4 w-4"/></Button>
                            <Button variant="destructive" size="sm" onClick={() => handleDeleteSocial(link.id)}><Trash2 className="h-4 w-4"/></Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </div>
            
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

export default ContactLocationManagement;