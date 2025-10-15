import React from "react";
import { Home, Palette } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppSettings } from "@/hooks/use-app-settings";

interface LogoProps {
  variant?: "horizontal" | "icon";
  className?: string;
  iconClassName?: string;
  textClassName?: string;
}

const Logo: React.FC<LogoProps> = ({
  variant = "horizontal",
  className,
  iconClassName,
  textClassName,
}) => {
  const { settings } = useAppSettings();
  const logoUrl = settings.logo_url;
  const siteTitle = settings.site_title || "Huni Kreasi";

  const Icon = () => {
    if (logoUrl && logoUrl !== '/placeholder.svg') {
        return (
            <img 
                src={logoUrl} 
                alt={siteTitle} 
                className={cn("h-8 w-8 object-contain", iconClassName)}
            />
        );
    }

    // Fallback to Lucide Icon
    return (
      <div className={cn("relative h-8 w-8", iconClassName)}>
        {/* Base Home Icon (Construction) */}
        <Home className="h-full w-full text-primary" strokeWidth={1.5} />
        {/* Small Palette Icon (Creativity/Design) */}
        <Palette 
          className="absolute bottom-0 right-0 h-4 w-4 text-huni-soft-yellow dark:text-huni-soft-yellow/80" 
          strokeWidth={2} 
          fill="currentColor"
        />
      </div>
    );
  };

  if (variant === "icon") {
    return <Icon />;
  }

  return (
    <div className={cn("flex items-center space-x-2", className)}>
      <Icon />
      <span 
        className={cn(
          "text-2xl font-bold text-gray-800 dark:text-gray-200", // Using dark gray/navy feel
          textClassName
        )}
      >
        {siteTitle}
      </span>
    </div>
  );
};

export default Logo;