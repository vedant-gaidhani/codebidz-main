import { ReactNode } from "react";
import { OrganizerSidebar } from "@/components/OrganizerSidebar";

export default function OrganizerLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-screen bg-cb-core">
            <OrganizerSidebar />
            <main className="flex-1 min-w-0 overflow-x-hidden pt-16">
                {children}
            </main>
        </div>
    );
}
