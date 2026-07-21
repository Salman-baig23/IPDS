"use client";
import { useSession } from "next-auth/react";
import { useEffect } from "react";

export default function SessionSync() {
    const { status } = useSession();

  useEffect(() => {
    const handleSync = (event: StorageEvent) => {
      
        console.log("Storage Event Triggered:", event.key, event.newValue);

        if (event.key === "force-logout") {
            console.log("🔥 LOGOUT SIGNAL DETECTED! Redirecting...");
            window.location.href = "/";
        }
    };
    window.addEventListener("storage", handleSync);
    return () => window.removeEventListener("storage", handleSync);
}, []);
    useEffect(() => {
        
        if (status === "unauthenticated") {
            const currentPath = window.location.pathname;
            
          
            const protectedRoutes = ["/admin", "/profile", "/cart", "/recommendations"];
            
            
            const isProtected = protectedRoutes.some(route => currentPath.startsWith(route));
            
            if (isProtected) {
                window.location.href = "/";
            }
        }
    }, [status]);

    return null;
}