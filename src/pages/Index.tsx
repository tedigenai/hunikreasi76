import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { ProductService, Service, PageContent } from "@/types";
import { useSupabaseQuery } from "@/hooks/use-supabase-data";
import * as LucideIcons from "lucide-react";
import HeroSlider from "@/components/HeroSlider";
import QuickActions from "@/components/QuickActions";
import { Palette, LayoutGrid, Zap, TreePine } from "lucide-react";

const LOCAL_STORAGE_KEY = "huni_kreasi_products_services";

// Mock data for Popular Categories
const popularCategories = [
  { icon: Palette, name: "Pengecatan Dinding", description: "Layanan cat interior dan eksterior profesional.", color: "text-red-500" },
  { icon: LayoutGrid, name: "Pemasangan Plafon", description: "Desain dan instalasi plafon modern dan minimalis.", color: "text-blue-500" },
  { icon: Zap, name: "Instalasi Listrik", description: "Pemasangan dan perbaikan instalasi listrik rumah.", color: "text-yellow-500" },
  { icon: TreePine, name: "Desain Taman", description: "Perencanaan dan pembangunan taman yang indah.", color: "text-green-500" },
];

const Index = () => {
  // Fetch dynamic services from Supabase
  const { data: services, isLoading: isLoadingServices } = useSupabaseQuery<Service>("services", "services");
  
  // Fetch dynamic page content (Hero section) - We keep this for general page content if needed later
  const { data: pages } = useSupabaseQuery<PageContent>("pages", "pages");
  const homePageContent = pages?.find(p => p.slug === 'home');

  const [featuredProductsServices, setFeaturedProductsServices] = useState<ProductService[]>([]);

  useEffect(() => {
    const storedItems = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (storedItems) {
      const allItems: ProductService[] = JSON.parse(storedItems);
      // Display latest 3 items as featured
      setFeaturedProductsServices(allItems.slice(-3).reverse()); // Reverse to show latest first
    }
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow">
        
        {/* 1. Hero Section / Banner Promosi (Slider) */}
        <HeroSlider />

        {/* 2. Quick Actions Menu */}
        <QuickActions />

        {/* 3. Kategori Populer Section (New) */}
        <section className="container py-16 bg-muted/20 dark:bg-muted/30">
          <h2 className="mb-12 text-4xl font-bold text-center text-primary dark:text-foreground">
            Kategori Populer
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {popularCategories.map((category, index) => {
              const IconComponent = category.icon;
              return (
                <Card key={index} className="flex items-start p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300">
                  <div className={`p-3 rounded-lg ${category.color} bg-opacity-10 mr-4`}>
                    <IconComponent className={`h-8 w-8 ${category.color}`} />
                  </div>
                  <div>
                    <CardTitle className="text-xl font-semibold mb-1 text-foreground">
                      {category.name}
                    </CardTitle>
                    <CardDescription className="text-muted-foreground">
                      {category.description}
                    </CardDescription>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        {/* 4. Kategori Layanan Section (Dynamic Content - Existing, moved down) */}
        <section className="container py-16">
          <h2 className="mb-12 text-4xl font-bold text-center text-primary dark:text-foreground">
            Semua Layanan Kami
          </h2>
          {isLoadingServices ? (
            <div className="text-center text-lg text-muted-foreground">Memuat layanan...</div>
          ) : services && services.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-8">
              {services.map((category) => {
                const IconComponent = LucideIcons[category.icon_name as keyof typeof LucideIcons] || LucideIcons.HelpCircle;
                return (
                  <Card key={category.id} className="flex flex-col items-center text-center p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300 bg-huni-white dark:bg-card">
                    <div className="p-4 rounded-full bg-huni-blue-pastel/20 dark:bg-huni-blue-pastel-dark/20 mb-4">
                      <IconComponent className="h-10 w-10 text-primary dark:text-huni-blue-pastel" />
                    </div>
                    <CardTitle className="text-xl font-semibold mb-2 text-primary dark:text-foreground">
                      {category.name}
                    </CardTitle>
                    <CardContent className="text-muted-foreground p-0">
                      <p>{category.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <p className="text-center text-lg text-muted-foreground">Belum ada layanan yang ditambahkan oleh admin.</p>
          )}
        </section>

        {/* 5. Featured Products/Services Section (Existing) */}
        {featuredProductsServices.length > 0 && (
          <section className="container py-16 bg-muted/20 dark:bg-muted/30">
            <h2 className="mb-12 text-4xl font-bold text-center text-primary dark:text-foreground">
              Proyek Terbaru Kami
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProductsServices.map((item) => (
                <Card key={item.id} className="overflow-hidden rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
                  {item.videoUrl ? (
                    <video src={item.videoUrl} controls className="w-full h-48 object-cover" />
                  ) : item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.title} className="w-full h-48 object-cover" />
                  ) : (
                    <div className="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-500">
                      Tidak ada media
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle className="text-2xl font-semibold text-primary dark:text-foreground">
                      {item.title}
                    </CardTitle>
                    <CardDescription className="text-lg text-muted-foreground">
                      {item.price}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{item.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="text-center mt-12">
              <Link to="/portfolio">
                <Button size="lg" className="rounded-full px-8 py-4 text-lg bg-primary text-primary-foreground hover:bg-primary/90">
                  Lihat Semua Portofolio
                </Button>
              </Link>
            </div>
          </section>
        )}

        {/* 6. CTA Section (Existing) */}
        <section className="container py-16 text-center">
          <h2 className="text-3xl font-bold text-primary dark:text-foreground mb-4">
            Siap Memulai Proyek Anda?
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Hubungi kami untuk konsultasi gratis dan dapatkan penawaran terbaik.
          </p>
          <Link to="/contact">
            <Button size="lg" className="rounded-full px-8 py-4 text-lg bg-primary text-primary-foreground hover:bg-primary/90">
              Hubungi Kami
            </Button>
          </Link>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Index;