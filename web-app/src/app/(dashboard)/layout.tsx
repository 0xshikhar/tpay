import { Sidebar } from '@/components/layout/Sidebar';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-gray-100 overflow-x-hidden">
            <Sidebar />
            {/* 
        On desktop (md+), add padding-left-64 to accommodate fixed sidebar.
        On mobile, no padding needed as sidebar is hidden/overlay. 
      */}
            <div className="md:pl-64 transition-all duration-300">
                <main className="min-h-screen w-full pt-16 md:pt-0">
                    {children}
                </main>
            </div>
        </div>
    );
}
