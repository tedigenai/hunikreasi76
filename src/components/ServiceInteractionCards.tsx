import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { MessageSquare, Calendar, Users } from "lucide-react";

const interactions = [
  {
    icon: MessageSquare,
    title: "Konsultasi Gratis",
    description: "Diskusikan ide dan kebutuhan proyek Anda dengan tim ahli kami tanpa biaya.",
    link: "/contact",
    buttonText: "Mulai Konsultasi",
  },
  {
    icon: Calendar,
    title: "Janji Temu Lokasi",
    description: "Jadwalkan kunjungan ke lokasi proyek Anda untuk survei dan estimasi yang akurat.",
    link: "/contact", // Assuming contact page handles scheduling
    buttonText: "Buat Janji Temu",
  },
  {
    icon: Users,
    title: "Meet & Build",
    description: "Bertemu langsung dengan arsitek dan kontraktor kami untuk merencanakan eksekusi proyek.",
    link: "/contact",
    buttonText: "Atur Pertemuan",
  },
];

const ServiceInteractionCards = () => {
  return (
    <section className="py-12 bg-huni-soft-yellow/10 dark:bg-muted/30 rounded-xl">
      <div className="container">
        <h2 className="mb-10 text-3xl font-bold text-center text-primary dark:text-foreground">
          Langkah Selanjutnya
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {interactions.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <Card 
                key={index} 
                className="flex flex-col p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 border-t-4 border-primary"
              >
                <CardHeader className="flex flex-col items-center text-center p-0 mb-4">
                  <div className="p-3 rounded-full bg-primary/10 mb-4">
                    <IconComponent className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="text-xl font-semibold text-primary dark:text-foreground">
                    {item.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground text-center p-0 flex-grow mb-6">
                  <CardDescription>{item.description}</CardDescription>
                </CardContent>
                <div className="mt-auto text-center">
                    <Link to={item.link}>
                        <Button className="w-full rounded-lg">{item.buttonText}</Button>
                    </Link>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ServiceInteractionCards;