import React from "react";
import { Link } from "react-router-dom";
import { Home, Paintbrush, TreePine, Wrench, MessageSquare, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

const actions = [
  { icon: Home, label: "Bangun Rumah", link: "/services", color: "bg-huni-blue-pastel/30 text-primary" },
  { icon: Paintbrush, label: "Interior & Eksterior", link: "/services", color: "bg-huni-soft-yellow/50 text-yellow-700" },
  { icon: TreePine, label: "Bangun Taman", link: "/services", color: "bg-green-300/50 text-green-700" },
  { icon: Wrench, label: "Renovasi Rumah & Toko", link: "/services", color: "bg-red-300/50 text-red-700" },
  { icon: MessageSquare, label: "Konsultasi Gratis", link: "/contact", color: "bg-purple-300/50 text-purple-700" },
  { icon: Zap, label: "Layanan Lainnya", link: "/services", color: "bg-gray-300/50 text-gray-700" },
];

const QuickActions = () => {
  return (
    <section className="container py-12">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
        {actions.map((action, index) => {
          const IconComponent = action.icon;
          return (
            <Link 
              key={index} 
              to={action.link} 
              className="flex flex-col items-center text-center group transition-transform duration-300 hover:scale-105"
            >
              <div 
                className={cn(
                  "p-5 rounded-full shadow-lg transition-all duration-300",
                  action.color,
                  "group-hover:shadow-xl group-hover:ring-4 group-hover:ring-primary/20"
                )}
              >
                <IconComponent className="h-8 w-8" />
              </div>
              <p className="mt-3 text-sm font-medium text-foreground group-hover:text-primary">
                {action.label}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export default QuickActions;