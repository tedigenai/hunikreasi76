import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAppSettings, useUpdateSetting } from "@/hooks/use-app-settings";
import { Settings, Image } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { showSuccess, showError, showLoading, dismissToast } from "@/utils/toast";

const GlobalSettingsManagement = () => {
  const { settings, isLoading, refetch } = useAppSettings();
  const updateMutation = useUpdateSetting();

  const [formState, setFormState] = useState<Record<string, string>>({});
  const [logoFile, setLogoFile] = useState<File | null>(null);

  useEffect(() => {
    if (settings) {
      setFormState(settings);
    }
  }, [settings]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormState((prev) => ({ ...prev, [id]: value }));
  };

  const handleSwitchChange = (key: string, checked: boolean) => {
    setFormState((prev) => ({ ...prev, [key]: checked ? 'true' : 'false' }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setLogoFile(file);
  };

  const uploadFile = async (file: File): Promise<string | null> => {
    if (!file) return null;

    const fileExt = file.name.split('.').pop();
    const fileName = `logos/${crypto.randomUUID()}.${fileExt}`;

    const { data, error } = await supabase.storage
      .from('product_media') // Reusing existing bucket
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: true, // Allow overwriting if needed, though UUID prevents collision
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
    const loadingToastId = showLoading("Memperbarui pengaturan global...");

    try {
      let newLogoUrl = formState.logo_url;

      // 1. Handle Logo Upload
      if (logoFile) {
        newLogoUrl = await uploadFile(logoFile);
        if (!newLogoUrl) throw new Error("Gagal mengunggah logo.");
      }

      // 2. Prepare updates for database
      const updates = [
        { key: 'site_title', value: formState.site_title || 'Huni Kreasi' },
        { key: 'logo_url', value: newLogoUrl || '/placeholder.svg' },
        { key: 'enable_navigation_management', value: formState.enable_navigation_management || 'false' },
        { key: 'enable_page_content_management', value: formState.enable_page_content_management || 'false' },
        { key: 'enable_office_location_management', value: formState.enable_office_location_management || 'false' },
        { key: 'enable_services_management', value: formState.enable_services_management || 'false' },
        { key: 'enable_products_services_management', value: formState.enable_products_services_management || 'false' },
        { key: 'enable_users_management', value: formState.enable_users_management || 'false' },
        { key: 'enable_partners_management', value: formState.enable_partners_management || 'false' },
        { key: 'enable_transactions_management', value: formState.enable_transactions_management || 'false' },
      ];

      // 3. Execute mutations sequentially (or batch if supported by hook)
      for (const update of updates) {
        // We use updateMutation.mutateAsync which expects { key, value }
        await updateMutation.mutateAsync({ key: update.key, value: update.value });
      }
      
      // Refetch data to update the UI immediately
      refetch();
      setLogoFile(null);
      showSuccess("Pengaturan global berhasil disimpan!");

    } catch (error) {
      console.error(error);
      showError(`Terjadi kesalahan saat menyimpan data: ${(error as Error).message}`);
    } finally {
      dismissToast(loadingToastId);
    }
  };

  const getSettingValue = (key: string, defaultValue: string = 'false') => {
    return formState[key] === 'true' || formState[key] === 'false' ? formState[key] === 'true' : defaultValue === 'true';
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow container py-8">
        <Card className="w-full rounded-lg shadow-lg mb-8">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-primary flex items-center">
                <Settings className="h-7 w-7 mr-3" /> Manajemen Pengaturan Global
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-lg text-muted-foreground">
              Kelola elemen global aplikasi seperti judul situs, logo, dan fitur yang diaktifkan di dashboard admin.
            </p>
            
            {isLoading ? (
                <p>Memuat pengaturan...</p>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-6 p-4 border rounded-md bg-muted/10">
                    <h4 className="text-xl font-semibold mb-4">Pengaturan Branding</h4>
                    
                    <div className="grid gap-2">
                        <Label htmlFor="site_title">Judul Situs (Teks Logo)</Label>
                        <Input 
                            id="site_title" 
                            value={formState.site_title || ''} 
                            onChange={handleChange} 
                            required 
                            placeholder="Huni Kreasi"
                        />
                    </div>

                    {/* Logo Upload Field */}
                    <div className="grid gap-2">
                        <Label htmlFor="logo_url" className="flex items-center">
                            <Image className="h-4 w-4 mr-2" /> Unggah Logo (Ganti Gambar)
                        </Label>
                        <Input 
                            id="logo_file" 
                            type="file" 
                            accept="image/*" 
                            onChange={handleFileChange} 
                        />
                        {formState.logo_url && !logoFile && (
                            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                                <img src={formState.logo_url} alt="Current Logo" className="h-16 w-16 object-contain rounded-md border" />
                                <span>Logo saat ini akan dipertahankan.</span>
                            </div>
                        )}
                        {logoFile && (
                            <p className="text-sm text-primary">File baru siap diunggah: {logoFile.name}</p>
                        )}
                    </div>

                    <h4 className="text-xl font-semibold pt-4 border-t">Pengaturan Fitur Dashboard</h4>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="enable_navigation_management">Manajemen Navigasi</Label>
                            <Switch
                                id="enable_navigation_management"
                                checked={getSettingValue('enable_navigation_management')}
                                onCheckedChange={(checked) => handleSwitchChange('enable_navigation_management', checked)}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <Label htmlFor="enable_page_content_management">Manajemen Konten Halaman</Label>
                            <Switch
                                id="enable_page_content_management"
                                checked={getSettingValue('enable_page_content_management')}
                                onCheckedChange={(checked) => handleSwitchChange('enable_page_content_management', checked)}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <Label htmlFor="enable_office_location_management">Manajemen Lokasi Kantor</Label>
                            <Switch
                                id="enable_office_location_management"
                                checked={getSettingValue('enable_office_location_management')}
                                onCheckedChange={(checked) => handleSwitchChange('enable_office_location_management', checked)}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <Label htmlFor="enable_services_management">Manajemen Layanan</Label>
                            <Switch
                                id="enable_services_management"
                                checked={getSettingValue('enable_services_management')}
                                onCheckedChange={(checked) => handleSwitchChange('enable_services_management', checked)}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <Label htmlFor="enable_products_services_management">Manajemen Produk & Jasa</Label>
                            <Switch
                                id="enable_products_services_management"
                                checked={getSettingValue('enable_products_services_management')}
                                onCheckedChange={(checked) => handleSwitchChange('enable_products_services_management', checked)}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <Label htmlFor="enable_users_management">Manajemen Pengguna</Label>
                            <Switch
                                id="enable_users_management"
                                checked={getSettingValue('enable_users_management')}
                                onCheckedChange={(checked) => handleSwitchChange('enable_users_management', checked)}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <Label htmlFor="enable_partners_management">Manajemen Mitra</Label>
                            <Switch
                                id="enable_partners_management"
                                checked={getSettingValue('enable_partners_management')}
                                onCheckedChange={(checked) => handleSwitchChange('enable_partners_management', checked)}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <Label htmlFor="enable_transactions_management">Manajemen Transaksi</Label>
                            <Switch
                                id="enable_transactions_management"
                                checked={getSettingValue('enable_transactions_management')}
                                onCheckedChange={(checked) => handleSwitchChange('enable_transactions_management', checked)}
                            />
                        </div>
                    </div>

                    <div className="flex gap-4 pt-4">
                        <Button type="submit" className="rounded-lg px-6 py-3 text-lg" disabled={updateMutation.isPending}>
                          Perbarui Pengaturan
                        </Button>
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

export default GlobalSettingsManagement;