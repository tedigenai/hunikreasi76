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
import { showSuccess, showError } from "@/utils/toast";
import { ProductService } from "@/types";

const LOCAL_STORAGE_KEY = "huni_kreasi_products_services";

const ProductServiceManagement = () => {
  const [productsServices, setProductsServices] = useState<ProductService[]>([]);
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.title || !formState.description || !formState.price) {
      showError("Judul, deskripsi, dan harga tidak boleh kosong.");
      return;
    }

    if (isEditing) {
      setProductsServices((prev) =>
        prev.map((item) => (item.id === formState.id ? formState : item))
      );
      showSuccess("Produk/jasa berhasil diperbarui!");
    } else {
      const newItem = { ...formState, id: crypto.randomUUID() };
      setProductsServices((prev) => [...prev, newItem]);
      showSuccess("Produk/jasa berhasil ditambahkan!");
    }
    resetForm();
  };

  const handleEdit = (item: ProductService) => {
    setFormState(item);
    setIsEditing(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus produk/jasa ini?")) {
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
                <Label htmlFor="imageUrl">URL Gambar (opsional)</Label>
                <Input id="imageUrl" value={formState.imageUrl} onChange={handleChange} placeholder="https://example.com/image.jpg" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="videoUrl">URL Video (opsional)</Label>
                <Input id="videoUrl" value={formState.videoUrl} onChange={handleChange} placeholder="https://example.com/video.mp4" />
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
                      <TableHead>Gambar</TableHead>
                      <TableHead>Video</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {productsServices.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.title}</TableCell>
                        <TableCell>{item.price}</TableCell>
                        <TableCell>
                          {item.imageUrl && (
                            <img src={item.imageUrl} alt={item.title} className="h-12 w-12 object-cover rounded-md" />
                          )}
                        </TableCell>
                        <TableCell>
                          {item.videoUrl && (
                            <video src={item.videoUrl} controls className="h-12 w-20 object-cover rounded-md" />
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="outline" size="sm" onClick={() => handleEdit(item)} className="mr-2">
                            Edit
                          </Button>
                          <Button variant="destructive" size="sm" onClick={() => handleDelete(item.id)}>
                            Hapus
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