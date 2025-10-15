import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

// Updated data for slides with new images
const slides = [
  {
    title: "Bangun Rumah Hemat",
    description: "Mulai proyek impian Anda dengan anggaran yang efisien dan hasil maksimal.",
    image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?q=80&w=2874&auto=format&fit=crop",
    link: "/contact",
  },
  {
    title: "Desain Interior Elegan",
    description: "Ciptakan ruang tamu, kamar, atau dapur yang modern dan berkelas.",
    image: "https://images.unsplash.com/photo-1618220179428-22790b461013?q=80&w=3027&auto=format&fit=crop",
    link: "/services",
  },
  {
    title: "Konsultasi Gratis",
    description: "Dapatkan saran ahli dari tim kami tanpa biaya. Wujudkan visi Anda.",
    image: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?q=80&w=3132&auto=format&fit=crop",
    link: "/contact",
  },
];

const HeroSlider = () => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

  const scrollPrev = React.useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = React.useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  return (
    <div className="relative w-full overflow-hidden">
      <div className="embla" ref={emblaRef}>
        <div className="embla__container flex">
          {slides.map((slide, index) => (
            <div key={index} className="embla__slide flex-shrink-0 w-full min-w-0">
              <div className="relative h-[400px] md:h-[550px] w-full">
                {/* Background Image/Illustration */}
                <img 
                  src={slide.image} 
                  alt={slide.title} 
                  className="w-full h-full object-cover"
                />
                {/* Overlay for text readability */}
                <div className="absolute inset-0 bg-black/40 dark:bg-black/60"></div>
                
                {/* Content */}
                <div className="absolute inset-0 flex items-center justify-center p-4 md:p-12">
                  <div className="max-w-4xl text-center text-white space-y-6">
                    <h1 className="text-4xl md:text-6xl font-extrabold leading-tight drop-shadow-lg">
                      {slide.title}
                    </h1>
                    <p className="text-lg md:text-xl drop-shadow-md">
                      {slide.description}
                    </p>
                    <Link to={slide.link}>
                      <Button 
                        size="lg" 
                        className="rounded-full bg-huni-soft-yellow text-gray-900 hover:bg-huni-soft-yellow/80 px-8 py-6 text-xl font-semibold shadow-xl transition-all duration-300"
                      >
                        Lihat Detail
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Buttons */}
      <Button
        variant="ghost"
        size="icon"
        onClick={scrollPrev}
        className={cn("absolute top-1/2 left-4 -translate-y-1/2 z-10 bg-white/30 hover:bg-white/50 text-white backdrop-blur-sm rounded-full h-10 w-10")}
      >
        <ChevronLeft className="h-6 w-6" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={scrollNext}
        className={cn("absolute top-1/2 right-4 -translate-y-1/2 z-10 bg-white/30 hover:bg-white/50 text-white backdrop-blur-sm rounded-full h-10 w-10")}
      >
        <ChevronRight className="h-6 w-6" />
      </B>
      </Button>
    </div>
  );
};

export default HeroSlider;