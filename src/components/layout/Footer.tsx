import React from "react";
import { MadeWithDyad } from "@/components/made-with-dyad";

const Footer = () => {
  return (
    <footer className="border-t bg-huni-white py-8 dark:bg-background">
      <div className="container text-center text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Huni Kreasi. All rights reserved.</p>
        <MadeWithDyad />
      </div>
    </footer>
  );
};

export default Footer;