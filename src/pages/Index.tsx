import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Paintbrush, Home, TreePine, LayoutDashboard, Sparkles } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const Index = () => {
  const serviceCategories = [
    { name: "Jasa Cat", icon: Paintbrush, description: "Pengecatan interior & eksterior." },
    { name: "Jasa Interior", icon: LayoutDashboard, description: "Desain & penataan ruang modern." },
    { name: "Bangun Rumah", icon: Home, description: "Pembangunan rumah impian Anda." },
    { name: "Taman & Lanskap", icon: TreePine, description: "Desain & perawatan taman indah." },
    { name: "Plafon & Partisi", icon: Sparkles, description: "Pemasangan plafon & partisi." },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow">
        {/* Hero Section / Banner Promosi */}
        <section className="relative h-[500px] w-full bg-huni-blue-pastel dark:bg-huni-blue-pastel-dark flex items-center justify-center text-center p-4">
          <div className="absolute inset-0 bg-gradient-to-r from-huni-blue-pastel/80 to-huni-soft-yellow/30 dark:from-huni-blue-pastel-dark/80 dark:to-huni-soft-yellow-dark/30"></div>
          <div className="relative z-10 max-w-3xl space-y-6">
            <h1 className="text-5xl font-extrabold text-huni-white dark:text-foreground leading-tight">
              Wujudkan Rumah Impian Anda Bersama Huni Kreasi
            </h1>
            <p className="text-xl text-huni-white dark:text-muted-foreground">
              Platform terpercaya untuk jasa pembangunan, interior, dan renovasi rumah yang modern dan elegan.
            </p>
            <Button size="lg" className="rounded-full bg-huni-soft-yellow text-primary hover:bg-huni-soft-yellow/90 dark:bg-huni-soft-yellow-dark dark:text-background dark:hover:bg-huni-soft-yellow-dark/90 px-8 py-6 text-xl font-semibold shadow-lg">
              Mulai Proyek Anda
            </Button>
          </div>
        </section>

        {/* Kategori Layanan Section */}
        <section className="container py-16">
          <h2 className="mb-12 text-4xl font-bold text-center text-primary dark:text-foreground">
            Layanan Kami
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-8">
            {serviceCategories.map((category, index) => (
              <Card key={index} className="flex flex-col items-center text-center p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300 bg-huni-white dark:bg-card">
                <div className="p-4 rounded-full bg-huni-blue-pastel/20 dark:bg-huni-blue-pastel-dark/20 mb-4">
                  <category.icon className="h-10 w-10 text-primary dark:text-huni-blue-pastel" />
                </div>
                <CardTitle className="text-xl font-semibold mb-2 text-primary dark:text-foreground">
                  {category.name}
                </CardTitle>
                <CardContent className="text-muted-foreground p-0">
                  <p>{category.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Placeholder for other sections like "Harga", "Detail Jasa", etc. */}
        <section className="container py-16 text-center">
          <h2 className="text-3xl font-bold text-primary dark:text-foreground mb-4">
            Siap Memulai Proyek Anda?
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Hubungi kami untuk konsultasi gratis dan dapatkan penawaran terbaik.
          </p>
          <Button size="lg" className="rounded-full px-8 py-4 text-lg bg-primary text-primary-foreground hover:bg-primary/90">
            Hubungi Kami
          </Button>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Index;