export interface ProductService {
  id: string;
  title: string;
  description: string;
  price: string; // Store as string for flexibility (e.g., "Rp 1.000.000")
  imageUrl?: string;
  videoUrl?: string;
}