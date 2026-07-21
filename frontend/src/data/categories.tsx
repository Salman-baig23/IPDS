// src/data/categories.ts

export interface Category {
    name: string;
    icon: string;
    slug: string;
}

export const ALL_CATEGORIES: Category[] = [
    { name: "Electronics & Gadgets", icon: "bi-tv", slug: "electronics" },
    { name: "Smart Home & Security", icon: "bi-lightbulb", slug: "smart_home" },
    { name: "Fashion & Apparel", icon: "bi-hanger", slug: "fashion" },
    { name: "Computers & Laptops", icon: "bi-laptop", slug: "computers" },
    { name: "Photography & Drones", icon: "bi-camera", slug: "photography" },
    { name: "Home & Kitchen", icon: "bi-house-door", slug: "home_kitchen" },
    { name: "Audio & Gaming", icon: "bi-controller", slug: "gaming_audio" },
    { name: "Health & Fitness", icon: "bi-heart-pulse", slug: "health" },
];