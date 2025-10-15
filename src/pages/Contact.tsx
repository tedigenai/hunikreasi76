import React from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSupabaseQuery } from "@/hooks/use-supabase-data";
import { PageContent, OfficeLocation } from "@/types";
import { Mail, Phone, MapPin, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

const Contact = () => {
  const { data: pages } = useSupabaseQuery<PageContent>("pages", "pages");
  const { data: locations, isLoading: isLoadingLocations } = useSupabaseQuery<OfficeLocation>("office_locations", "office_locations");
  
  const contactPageContent = pages?.find(p => p.slug === 'contact');
  const officeLocation = locations?.[0];

  const title = contactPageContent?.title || "Hubungi Kami";
  const content = contactPageContent?.content || "Kami siap membantu Anda mewujudkan proyek impian. Silakan hubungi kami melalui informasi di bawah ini.";

  // Static/Fallback Contact Info
  const staticEmail = "info@hunikreasi.com";
  const staticPhone = "+62 812 3456 7890";
  const staticAddress = "Jl. Kreasi Indah No. 10, Jakarta";

  const addressDisplay = officeLocation?.address || staticAddress;
  const locationName = officeLocation?.name || "Lokasi Kantor Utama";

  // Function to extract clickable URL from embed URL (if possible)
  const getClickableMapUrl = (embedUrl: string) => {
    // Google Maps embed URLs often contain a link to the full map in the 'q' parameter or similar.
    // Since we only store the iframe src, we'll try to construct a basic search link.
    if (officeLocation?.address) {
        return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(officeLocation.address)}`;
    }
    return "https://maps.google.com/";
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow container py-12">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-extrabold text-primary dark:text-foreground mb-4">{title}</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">{content}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-12">
          <Card className="text-center p-6">
            <Mail className="h-10 w-10 text-primary mx-auto mb-4" />
            <CardTitle className="mb-2">Email</CardTitle>
            <CardContent className="p-0">{staticEmail}</CardContent>
          </Card>
          <Card className="text-center p-6">
            <Phone className="h-10 w-10 text-primary mx-auto mb-4" />
            <CardTitle className="mb-2">Telepon</CardTitle>
            <CardContent className="p-0">{staticPhone}</CardContent>
          </Card>
          <Card className="text-center p-6">
            <MapPin className="h-10 w-10 text-primary mx-auto mb-4" />
            <CardTitle className="mb-2">{locationName}</CardTitle>
            <CardContent className="p-0">{addressDisplay}</CardContent>
          </Card>
        </div>

        {/* Google Maps Section */}
        {officeLocation && (officeLocation.google_maps_embed_url || officeLocation.image_url) && (
            <section className="mt-12">
                <h2 className="text-3xl font-bold text-primary dark:text-foreground mb-6 text-center">
                    {locationName}
                </h2>
                <Card className="overflow-hidden shadow-xl">
                    <CardContent className="p-0">
                        {officeLocation.image_url && (
                            <img 
                                src={officeLocation.image_url} 
                                alt={`Foto ${locationName}`} 
                                className="w-full h-64 object-cover"
                            />
                        )}
                        {officeLocation.google_maps_embed_url && (
                            <div className="relative w-full h-[400px] md:h-[500px]">
                                <iframe
                                    src={officeLocation.google_maps_embed_url}
                                    width="100%"
                                    height="100%"
                                    style={{ border: 0 }}
                                    allowFullScreen={false}
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    title={locationName}
                                ></iframe>
                            </div>
                        )}
                        <div className="p-6 space-y-4">
                            <p className="text-lg font-semibold text-foreground">{officeLocation.address}</p>
                            {officeLocation.description && (
                                <p className="text-muted-foreground">{officeLocation.description}</p>
                            )}
                            {officeLocation.google_maps_embed_url && (
                                <a 
                                    href={getClickableMapUrl(officeLocation.google_maps_embed_url)} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                >
                                    <Button variant="outline" className="rounded-lg">
                                        Lihat di Google Maps <ExternalLink className="ml-2 h-4 w-4" />
                                    </Button>
                                </a>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </section>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Contact;