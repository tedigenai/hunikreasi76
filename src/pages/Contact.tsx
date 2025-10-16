import React from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSupabaseQuery } from "@/hooks/use-supabase-data";
import { PageContent, OfficeLocation, SocialMediaLink } from "@/types";
import { MapPin, ExternalLink, Link as LinkIcon, Loader2 } from "lucide-react";
import { icons } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppSettings } from "@/hooks/use-app-settings";
import { Skeleton } from "@/components/ui/skeleton";

const Contact = () => {
  const { settings, isLoading: isLoadingSettings } = useAppSettings();
  const { data: pages, isLoading: isLoadingPages } = useSupabaseQuery<PageContent>("pages", "pages");
  const { data: locations, isLoading: isLoadingLocations } = useSupabaseQuery<OfficeLocation>("office_locations", "office_locations");
  const { data: socialLinks, isLoading: isLoadingSocials } = useSupabaseQuery<SocialMediaLink>("social_media_links", "social_media_links");
  
  const contactPageContent = pages?.find(p => p.slug === 'contact');
  const officeLocation = locations?.[0];
  const sortedSocialLinks = socialLinks?.sort((a, b) => a.order_index - b.order_index) || [];

  const title = contactPageContent?.title || "Hubungi Kami";
  const content = contactPageContent?.content || "Kami siap membantu Anda mewujudkan proyek impian. Silakan hubungi kami melalui informasi di bawah ini.";

  const getDisplayUrl = (platform: string, url: string) => {
    switch (platform.toLowerCase()) {
      case 'whatsapp':
        return url.replace('https://wa.me/', '+');
      case 'email':
        return url.replace('mailto:', '');
      case 'telepon':
        return url.replace('tel:', '');
      default:
        return url.replace(/^(https?:\/\/)?(www\.)?/, '');
    }
  };

  const showMapFeature = settings.feature_show_contact_map === 'true';

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow container py-12">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-extrabold text-primary dark:text-foreground mb-4">{title}</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">{content}</p>
        </div>

        {/* START: Office Location Section */}
        <section className="mt-12 mb-16">
            <h2 className="text-3xl font-bold text-primary dark:text-foreground mb-6 text-center">
                Lokasi Kantor Kami
            </h2>
            
            {isLoadingLocations ? (
                <Card className="p-6"><Skeleton className="h-6 w-1/3 mb-4" /><Skeleton className="h-64 w-full" /></Card>
            ) : officeLocation ? (
                <Card className="overflow-hidden shadow-xl">
                    <CardContent className="p-0">
                        {officeLocation.image_url && (
                            <img src={officeLocation.image_url} alt={`Foto ${officeLocation.name}`} className="w-full h-64 object-cover"/>
                        )}
                        
                        {/* Only show map iframe if the feature is enabled AND the URL exists */}
                        {showMapFeature && officeLocation.google_maps_embed_url && (
                            <div className="relative w-full h-[400px] md:h-[500px]">
                                <iframe src={officeLocation.google_maps_embed_url} width="100%" height="100%" style={{ border: 0 }} allowFullScreen={false} loading="lazy" referrerPolicy="no-referrer-when-downgrade" title={officeLocation.name}></iframe>
                            </div>
                        )}
                        
                        <div className="p-6 space-y-4">
                            <h3 className="text-2xl font-bold text-foreground">{officeLocation.name}</h3>
                            <p className="text-lg font-semibold text-foreground flex items-start"><MapPin className="h-5 w-5 mr-2 mt-1 flex-shrink-0"/>{officeLocation.address}</p>
                            {officeLocation.description && <p className="text-muted-foreground">{officeLocation.description}</p>}
                            
                            {/* Only show Google Maps link if the URL exists */}
                            {officeLocation.google_maps_embed_url && (
                                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(officeLocation.address)}`} target="_blank" rel="noopener noreferrer">
                                    <Button variant="outline" className="rounded-lg">Lihat di Google Maps <ExternalLink className="ml-2 h-4 w-4" /></Button>
                                </a>
                            )}
                        </div>
                    </CardContent>
                </Card>
            ) : (
                <p className="text-center text-muted-foreground">Lokasi kantor belum diatur oleh administrator.</p>
            )}
        </section>
        {/* END: Office Location Section */}

        {/* START: Social Media Links */}
        <h2 className="text-3xl font-bold text-primary dark:text-foreground mb-6 text-center">
            Media Sosial & Kontak Lain
        </h2>
        {isLoadingSocials ? (
            <div className="flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        ) : sortedSocialLinks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {sortedSocialLinks.map(link => {
              const Icon = icons[link.icon_name as keyof typeof icons] || LinkIcon;
              return (
                <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer" className="group">
                  <Card className="h-full p-6 flex flex-col items-center text-center rounded-xl shadow-md hover:shadow-lg hover:border-primary transition-all duration-300">
                    <div className="p-3 rounded-full bg-primary/10 mb-4">
                      <Icon className="h-8 w-8 text-primary" />
                    </div>
                    <CardTitle className="text-xl font-semibold text-primary dark:text-foreground group-hover:text-primary/90">
                      {link.platform_name}
                    </CardTitle>
                    <CardContent className="p-0 mt-2 text-muted-foreground">
                      <p>{getDisplayUrl(link.platform_name, link.url)}</p>
                    </CardContent>
                  </Card>
                </a>
              );
            })}
          </div>
        ) : (
            <p className="text-center text-muted-foreground">Belum ada tautan media sosial yang ditambahkan.</p>
        )}
        {/* END: Social Media Links */}
      </main>
      <Footer />
    </div>
  );
};

export default Contact;