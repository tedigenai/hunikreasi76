import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Paintbrush, Home, TreePine, LayoutDashboard, Sparkles } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { ProductService, Service, PageContent } from "@/types";
import { useSupabaseQuery } from "@/hooks/use-supabase-data";
import * as LucideIcons from "lucide-react";

const LOCAL_STORAGE_KEY = "huni_kreasi_products_services";

const Index = () => {
  // Fetch dynamic services from Supabase
  const { data: services, isLoading: isLoadingServices } = useSupabaseQuery<Service>("services", "services");
  
  // Fetch dynamic page content (Hero section)
  const { data: pages } = useSupabaseQuery<PageContent>("pages", "pages");
  const homePageContent = pages?.find(p => p.slug === 'home');

  const heroTitle = homePageContent?.title || "Wujudkan Rumah Impian Anda Bersama Huni Kreasi";
  const heroDescription = homePageContent?.content || "Platform terpercaya untuk jasa pembangunan, interior, dan renovasi rumah yang modern dan elegan.";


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
        {/* Hero Section / Banner Promosi (Dynamic Content) */}
        <section className="relative h-[500px] w-full bg-huni-blue-pastel dark:bg-huni-blue-pastel-dark flex items-center justify-center text-center p-4">
          <div className="absolute inset-0 bg-gradient-to-r from-huni-blue-pastel/80 to-huni-soft-yellow/30 dark:from-huni-blue-pastel-dark/80 dark:to-huni-soft-yellow-dark/30"></div>
          <div className="relative z-10 max-w-3xl space-y-6">
            <h1 className="text-5xl font-extrabold text-huni-white dark:text-foreground leading-tight">
              {heroTitle}
            </h1>
            <p className="text-xl text-huni-white dark:text-muted-foreground">
              {heroDescription}
            </p>
            <Button size="lg" className="rounded-full bg-huni-soft-yellow text-primary hover:bg-huni-soft-yellow/90 dark:bg-huni-soft-yellow-dark dark:text-background dark:hover:bg-huni-soft-yellow-dark/90 px-8 py-6 text-xl font-semibold shadow-lg">
              Mulai Proyek Anda
            </Button>
          </div>
        </section>

        {/* Kategori Layanan Section (Dynamic Content) */}
        <section className="container py-16">
          <h2 className="mb-12 text-4xl font-bold text-center text-primary dark:text-foreground">
            Layanan Kami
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

        {/* Featured Products/Services Section */}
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

        {/* Placeholder for other sections like "Harga", "Detail Jasa", etc. */}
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