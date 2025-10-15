import React from "react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSupabaseQuery } from "@/hooks/use-supabase-data";
import { HeroSlide } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";

const HeroSlider = () => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const { data: slides, isLoading } = useSupabaseQuery<HeroSlide>("hero_slides", "hero_slides");

  const sortedSlides = slides?.sort((a, b) => a.order_index - b.order_index) || [];

  const scrollPrev = React.useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = React.useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  if (isLoading) {
    return <Skeleton className="h-[400px] md:h-[550px] w-full" />;
  }

  if (!sortedSlides || sortedSlides.length === 0) {
    return null; // Don't render anything if there are no slides
  }

  return (
    <div className="relative w-full overflow-hidden">
      <div className="embla" ref={emblaRef}>
        <div className="embla__container flex">
          {sortedSlides.map((slide) => (
            <div key={slide.id} className="embla__slide flex-shrink-0 w-full min-w-0">
              <div className="relative h-[400px] md:h-[550px] w-full">
                <img 
                  src={slide.image_url} 
                  alt={slide.title} 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 dark:bg-black/60"></div>
                <div className="absolute inset-0 flex items-center justify-center p-4 md:p-12">
                  <div className="max-w-4xl text-center text-white space-y-6">
                    <h1 className="text-4xl md:text-6xl font-extrabold leading-tight drop-shadow-lg">
                      {slide.title}
                    </h1>
                    <p className="text-lg md:text-xl drop-shadow-md">
                      {slide.description}
                    </p>
                    <Link to={slide.link_path}>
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

      <Button variant="ghost" size="icon" onClick={scrollPrev} className={cn("absolute top-1/2 left-4 -translate-y-1/2 z-10 bg-white/30 hover:bg-white/50 text-white backdrop-blur-sm rounded-full h-10 w-10")}>
        <ChevronLeft className="h-6 w-6" />
      </Button>
      <Button variant="ghost" size="icon" onClick={scrollNext} className={cn("absolute top-1/2 right-4 -translate-y-1/2 z-10 bg-white/30 hover:bg-white/50 text-white backdrop-blur-sm rounded-full h-10 w-10")}>
        <ChevronRight className="h-6 w-6" />
      </Button>
    </div>
  );
};

export default HeroSlider;