import React from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProductService } from "@/types";
import { useSupabaseQuery } from "@/hooks/use-supabase-data";
import { Skeleton } from "@/components/ui/skeleton";

const Portfolio = () => {
  const { data: productsServices, isLoading } = useSupabaseQuery<ProductService>("products_services", "products_services");

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow container py-8">
        <h1 className="mb-12 text-4xl font-bold text-center text-primary dark:text-foreground">
          Portofolio Kami
        </h1>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="overflow-hidden rounded-lg">
                <Skeleton className="w-full h-48" />
                <CardHeader>
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full mt-2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : !productsServices || productsServices.length === 0 ? (
          <p className="text-center text-muted-foreground text-lg">
            Belum ada produk atau jasa yang tersedia di portofolio.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {productsServices.map((item) => (
              <Card key={item.id} className="overflow-hidden rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
                {item.video_url ? (
                  <video src={item.video_url} controls className="w-full h-48 object-cover" />
                ) : item.image_url ? (
                  <img src={item.image_url} alt={item.title} className="w-full h-48 object-cover" />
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
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Portfolio;