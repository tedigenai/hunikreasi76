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
import { Settings, Image, Menu } from "lucide-react";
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
    const { data, error } = await supabase.storage.from('product_media').upload(fileName, file, { cacheControl: '3600', upsert: true });
    if (error) {
      console.error("Upload error:", error);
      throw new Error(`Gagal mengunggah file: ${error.message}`);
    }
    const { data: publicUrlData } = supabase.storage.from('product_media').getPublicUrl(data.path);
    return publicUrlData.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const loadingToastId = showLoading("Memperbarui pengaturan global...");
    try {
      let newLogoUrl = formState.logo_url;
      if (logoFile) {
        newLogoUrl = await uploadFile(logoFile);
        if (!newLogoUrl) throw new Error("Gagal mengunggah logo.");
      }

      const updates = Object.keys(formState).map(key => ({ key, value: formState[key] }));
      if (newLogoUrl !== formState.logo_url) {
        const logoUpdateIndex = updates.findIndex(u => u.key === 'logo_url');
        if (logoUpdateIndex > -1) {
          updates[logoUpdateIndex].value = newLogoUrl || '/placeholder.svg';
        } else {
          updates.push({ key: 'logo_url', value: newLogoUrl || '/placeholder.svg' });
        }
      }

      for (const update of updates) {
        await updateMutation.mutateAsync({ key: update.key, value: update.value });
      }
      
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

  const getSettingValue = (key: string, defaultValue: boolean = true) => {
    return formState[key] === 'true' || (formState[key] === undefined && defaultValue);
  };

  const settingGroups = {
    "Pengaturan Branding": [
      { id: 'site_title', type: 'input', label: 'Judul Situs (Teks Logo)' },
      { id: 'logo_url', type: 'file', label: 'Unggah Logo' },
    ],
    "Tampilan Fitur Publik & Menu": [
      { id: 'feature_show_services', type: 'switch', label: 'Tampilkan Halaman & Menu Layanan' },
      { id: 'feature_show_portfolio', type: 'switch', label: 'Tampilkan Halaman & Menu Portofolio' },
      { id: 'feature_show_contact', type: 'switch', label: 'Tampilkan Halaman & Menu Kontak' },
      { id: 'feature_show_contact_map', type: 'switch', label: 'Tampilkan Peta & Lokasi di Halaman Kontak' },
    ],
    "Visibilitas Modul Dasbor (untuk peran Admin)": [
      { id: 'admin_show_page_content', type: 'switch', label: 'Manajemen Konten Halaman' },
      { id: 'admin_show_office_location', type: 'switch', label: 'Manajemen Lokasi Kantor' },
      { id: 'admin_show_services', type: 'switch', label: 'Manajemen Layanan' },
      { id: 'admin_show_products', type: 'switch', label: 'Manajemen Produk & Jasa' },
      { id: 'admin_show_users', type: 'switch', label: 'Manajemen Pengguna' },
      { id: 'admin_show_partners', type: 'switch', label: 'Manajemen Mitra' },
      { id: 'admin_show_transactions', type: 'switch', label: 'Manajemen Transaksi' },
    ]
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
              Kelola elemen global, fitur publik, dan visibilitas modul untuk peran Admin.
            </p>
            
            {isLoading ? (
                <p>Memuat pengaturan...</p>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {Object.entries(settingGroups).map(([title, settingsList]) => (
                    <div key={title} className="p-4 border rounded-md bg-muted/10">
                      <h4 className="text-xl font-semibold mb-4 border-b pb-2">{title}</h4>
                      
                      {title === "Tampilan Fitur Publik & Menu" && (
                        <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg flex items-center justify-between">
                          <div>
                            <h5 className="font-semibold text-primary">Kelola Tautan Navigasi</h5>
                            <p className="text-sm text-muted-foreground">Tambah, edit, atau hapus item menu di Header dan Footer.</p>
                          </div>
                          <Button asChild>
                            <Link to="/admin/navigation">
                              <Menu className="mr-2 h-4 w-4" />
                              Buka Manajemen Navigasi
                            </Link>
                          </Button>
                        </div>
                      )}

                      <div className="space-y-4">
                        {settingsList.map(setting => {
                          if (setting.type === 'input') {
                            return (
                              <div key={setting.id} className="grid gap-2">
                                <Label htmlFor={setting.id}>{setting.label}</Label>
                                <Input id={setting.id} value={formState[setting.id] || ''} onChange={handleChange} required placeholder="Huni Kreasi" />
                              </div>
                            );
                          }
                          if (setting.type === 'file') {
                            return (
                              <div key={setting.id} className="grid gap-2">
                                <Label htmlFor="logo_file" className="flex items-center"><Image className="h-4 w-4 mr-2" /> {setting.label}</Label>
                                <Input id="logo_file" type="file" accept="image/*" onChange={handleFileChange} />
                                {formState.logo_url && !logoFile && (
                                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                                        <img src={formState.logo_url} alt="Current Logo" className="h-16 w-16 object-contain rounded-md border" />
                                        <span>Logo saat ini akan dipertahankan.</span>
                                    </div>
                                )}
                                {logoFile && <p className="text-sm text-primary">File baru siap diunggah: {logoFile.name}</p>}
                              </div>
                            );
                          }
                          if (setting.type === 'switch') {
                            return (
                              <div key={setting.id} className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50">
                                <Label htmlFor={setting.id}>{setting.label}</Label>
                                <Switch id={setting.id} checked={getSettingValue(setting.id)} onCheckedChange={(checked) => handleSwitchChange(setting.id, checked)} />
                              </div>
                            );
                          }
                          return null;
                        })}
                      </div>
                    </div>
                  ))}
                  <div className="flex gap-4 pt-4">
                      <Button type="submit" className="rounded-lg px-6 py-3 text-lg" disabled={updateMutation.isPending}>Perbarui Pengaturan</Button>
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