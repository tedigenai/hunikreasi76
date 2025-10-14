import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSupabaseQuery, useSupabaseMutation } from "@/hooks/use-supabase-data";
import { PageContent } from "@/types";
import { showSuccess } from "@/utils/toast";

const PAGE_SLUGS: PageContent['slug'][] = ['home', 'services', 'portfolio', 'contact'];

const PageContentManagement = () => {
  const { data: pages, isLoading } = useSupabaseQuery<PageContent>("pages", "pages");
  
  const [selectedSlug, setSelectedSlug] = useState<PageContent['slug']>('home');
  const [formState, setFormState] = useState({
    title: "",
    content: "",
  });
  const [currentPageId, setCurrentPageId] = useState<string | null>(null);

  useEffect(() => {
    if (pages) {
      const pageData = pages.find(p => p.slug === selectedSlug);
      if (pageData) {
        setFormState({
          title: pageData.title,
          content: pageData.content || "",
        });
        setCurrentPageId(pageData.id);
      } else {
        // Reset form if page doesn't exist yet
        setFormState({ title: "", content: "" });
        setCurrentPageId(null);
      }
    }
  }, [selectedSlug, pages]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormState((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.title) return;

    const payload = {
        slug: selectedSlug,
        title: formState.title,
        content: formState.content,
    };

    if (currentPageId) {
      updateMutation.mutate({ ...payload, id: currentPageId });
    } else {
      insertMutation.mutate(payload);
    }
  };

  const insertMutation = useSupabaseMutation("pages", "pages", "insert");
  const updateMutation = useSupabaseMutation("pages", "pages", "update");

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow container py-8">
        <Card className="w-full rounded-lg shadow-lg mb-8">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-primary">Manajemen Konten Halaman</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-lg text-muted-foreground">
              Kelola judul, deskripsi, dan konten utama untuk halaman publik.
            </p>
            
            <div className="grid gap-2 max-w-sm">
                <Label htmlFor="page-select">Pilih Halaman yang Akan Diedit</Label>
                <Select value={selectedSlug} onValueChange={(value) => setSelectedSlug(value as PageContent['slug'])}>
                    <SelectTrigger id="page-select">
                        <SelectValue placeholder="Pilih Halaman" />
                    </SelectTrigger>
                    <SelectContent>
                        {PAGE_SLUGS.map(slug => (
                            <SelectItem key={slug} value={slug}>
                                {slug.charAt(0).toUpperCase() + slug.slice(1)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {isLoading ? (
                <p>Memuat konten...</p>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4 p-4 border rounded-md bg-muted/10">
                    <h4 className="text-xl font-semibold mb-4">Edit Konten Halaman: {selectedSlug.toUpperCase()}</h4>
                    
                    <div className="grid gap-2">
                        <Label htmlFor="title">Judul Utama / Hero Title</Label>
                        <Input 
                            id="title" 
                            value={formState.title} 
                            onChange={handleChange} 
                            required 
                            placeholder={`Judul untuk halaman ${selectedSlug}`}
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="content">Konten / Deskripsi Utama</Label>
                        <Textarea 
                            id="content" 
                            value={formState.content} 
                            onChange={handleChange} 
                            placeholder={`Deskripsi atau konten utama untuk halaman ${selectedSlug}`}
                            rows={5}
                        />
                    </div>

                    <Button type="submit" className="rounded-lg px-6 py-3 text-lg" disabled={insertMutation.isPending || updateMutation.isPending}>
                      {currentPageId ? "Perbarui Konten" : "Simpan Konten Baru"}
                    </Button>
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

export default PageContentManagement;