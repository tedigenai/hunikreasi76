import React from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSupabaseQuery } from "@/hooks/use-supabase-data";
import { PageContent, OfficeLocation, SocialMediaLink } from "@/types";
import { Mail, Phone, MapPin, ExternalLink } from "lucide-react";
import * as LucideIcons from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppSettings } from "@/hooks/use-app-settings";

const Contact = () => {
  const { settings } = useAppSettings();
  const { data: pages } = useSupabaseQuery<PageContent>("pages", "pages");
  const { data: locations } = useSupabaseQuery<OfficeLocation>("office_locations", "office_locations");
  const { data: socialLinks } = useSupabaseQuery<SocialMediaLink>("social_media_links", "social_media_links");
  
  const contactPageContent = pages?.find(p => p.slug === 'contact');
  const officeLocation = locations?.[0];
  const sortedSocialLinks = socialLinks?.sort((a, b) => a.order_index - b.order_index) || [];

  const title = contactPageContent?.title || "Hubungi Kami";
  const content = contactPageContent?.content || "Kami siap membantu Anda mewujudkan proyek impian. Silakan hubungi kami melalui informasi di bawah ini.";

  const staticEmail = "info@hunikreasi.com";
  const staticPhone = "+62 812 3456 7890";

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow container py-12">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-extrabold text-primary dark:text-foreground mb-4">{title}</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">{content}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-12">
          <Card className="p-6">
            <CardHeader className="p-0 mb-4">
              <CardTitle className="flex items-center text-2xl"><Mail className="h-6 w-6 mr-3 text-primary"/> Email</CardTitle>
            </CardHeader>
            <CardContent className="p-0 text-lg">{staticEmail}</CardContent>
          </Card>
          <Card className="p-6">
            <CardHeader className="p-0 mb-4">
              <CardTitle className="flex items-center text-2xl"><Phone className="h-6 w-6 mr-3 text-primary"/> Telepon</CardTitle>
            </CardHeader>
            <CardContent className="p-0 text-lg">{staticPhone}</CardContent>
          </Card>
        </div>

        {sortedSocialLinks.length > 0 && (
          <div className="text-center mb-12">
            <h3 className="text-2xl font-bold text-primary mb-4">Temukan Kami di Media Sosial</h3>
            <div className="flex justify-center items-center gap-4">
              {sortedSocialLinks.map(link => {
                const Icon = LucideIcons[link.icon_name as keyof typeof LucideIcons] || LucideIcons.Link;
                return (
                  <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer" title={link.platform_name}>
                    <Button variant="outline" size="icon" className="rounded-full h-12 w-12">
                      <Icon className="h-6 w-6" />
                    </Button>
                  </a>
                );
              })}
            </div>
          </div>
        )}

        {settings.feature_show_contact_map === 'true' && officeLocation && (
            <section className="mt-12">
                <h2 className="text-3xl font-bold text-primary dark:text-foreground mb-6 text-center">
                    {officeLocation.name}
                </h2>
                <Card className="overflow-hidden shadow-xl">
                    <CardContent className="p-0">
                        {officeLocation.image_url && (
                            <img src={officeLocation.image_url} alt={`Foto ${officeLocation.name}`} className="w-full h-64 object-cover"/>
                        )}
                        {officeLocation.google_maps_embed_url && (
                            <div className="relative w-full h-[400px] md:h-[500px]">
                                <iframe src={officeLocation.google_maps_embed_url} width="100%" height="100%" style={{ border: 0 }} allowFullScreen={false} loading="lazy" referrerPolicy="no-referrer-when-downgrade" title={officeLocation.name}></iframe>
                            </div>
                        )}
                        <div className="p-6 space-y-4">
                            <p className="text-lg font-semibold text-foreground flex items-start"><MapPin className="h-5 w-5 mr-2 mt-1 flex-shrink-0"/>{officeLocation.address}</p>
                            {officeLocation.description && <p className="text-muted-foreground">{officeLocation.description}</p>}
                            {officeLocation.google_maps_embed_url && (
                                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(officeLocation.address)}`} target="_blank" rel="noopener noreferrer">
                                    <Button variant="outline" className="rounded-lg">Lihat di Google Maps <ExternalLink className="ml-2 h-4 w-4" /></Button>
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