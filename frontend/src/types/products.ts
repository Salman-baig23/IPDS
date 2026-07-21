

export interface VendorPrice {
    vendor: string;
    price: number;
    link: string;
  
}

export interface ProductData { 
    id: string; 
    name: string; 
    description: string; 
    imageUrl: string; 
    avgRating: number; 
    prices: VendorPrice[]; 
     
    
    category?: string; 
}

