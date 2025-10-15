import React from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useSupabaseQuery } from "@/hooks/use-supabase-data";
import { Service, PageContent } from "@/types";
import * as LucideIcons from "lucide-react";
import ServiceInteractionCards from "@/components/ServiceInteractionCards";

const Services = () => {
  const { data: services, isLoading: isLoadingServices } = useSupabaseQuery<Service>("services", "services");
  const { data: pages, isLoading: isLoadingPages } = useSupabaseQuery<PageContent>("pages", "pages");

  const servicePageContent = pages?.find(p => p.slug === 'services');
  const title = servicePageContent?.title || "Layanan Kami";
  const description = servicePageContent?.content || "Temukan berbagai layanan pembangunan, interior, dan renovasi yang kami tawarkan.";

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow">
        <div className="container py-12">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-extrabold text-primary dark:text-foreground mb-4">{title}</h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">{description}</p>
          </div>

          {isLoadingServices ? (
            <div className="text-center text-lg text-muted-foreground">Memuat daftar layanan...</div>
          ) : services && services.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
              {services.map((service) => {
                const IconComponent = LucideIcons[service.icon_name as keyof typeof LucideIcons] || LucideIcons.HelpCircle;
                return (
                  <Card key={service.id} className="flex flex-col p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300">
                    <CardHeader className="flex flex-row items-center space-x-4 p-0 mb-4">
                      <div className="p-3 rounded-full bg-huni-blue-pastel/20 dark:bg-huni-blue-pastel-dark/20">
                        <IconComponent className="h-8 w-8 text-primary dark:text-huni-blue-pastel" />
                      </div>
                      <CardTitle className="text-2xl font-semibold text-primary dark:text-foreground">
                        {service.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="text-muted-foreground p-0">
                      <p>{service.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <p className="text-center text-lg text-muted-foreground mb-16">Belum ada layanan yang tersedia saat ini.</p>
          )}
        </div>
        
        {/* New Interaction Section */}
        <ServiceInteractionCards />

      </main>
      <Footer />
    </div>
  );
};

export default Services;