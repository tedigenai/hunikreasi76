import React from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSupabaseQuery } from "@/hooks/use-supabase-data";
import { PageContent } from "@/types";
import { Mail, Phone, MapPin } from "lucide-react";

const Contact = () => {
  const { data: pages, isLoading } = useSupabaseQuery<PageContent>("pages", "pages");
  const contactPageContent = pages?.find(p => p.slug === 'contact');
  
  const title = contactPageContent?.title || "Hubungi Kami";
  const content = contactPageContent?.content || "Kami siap membantu Anda mewujudkan proyek impian. Silakan hubungi kami melalui informasi di bawah ini.";

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow container py-12">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-extrabold text-primary dark:text-foreground mb-4">{title}</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">{content}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <Card className="text-center p-6">
            <Mail className="h-10 w-10 text-primary mx-auto mb-4" />
            <CardTitle className="mb-2">Email</CardTitle>
            <CardContent className="p-0">info@hunikreasi.com</CardContent>
          </Card>
          <Card className="text-center p-6">
            <Phone className="h-10 w-10 text-primary mx-auto mb-4" />
            <CardTitle className="mb-2">Telepon</CardTitle>
            <CardContent className="p-0">+62 812 3456 7890</CardContent>
          </Card>
          <Card className="text-center p-6">
            <MapPin className="h-10 w-10 text-primary mx-auto mb-4" />
            <CardTitle className="mb-2">Alamat</CardTitle>
            <CardContent className="p-0">Jl. Kreasi Indah No. 10, Jakarta</CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Contact;