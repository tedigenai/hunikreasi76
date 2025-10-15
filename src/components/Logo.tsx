import React from "react";
import { Home, Palette } from "lucide-react";
import { cn } from "@/lib/utils";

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
  const Icon = () => (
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
        Huni Kreasi
      </span>
    </div>
  );
};

export default Logo;