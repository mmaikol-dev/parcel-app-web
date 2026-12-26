import { AppContent } from '@/components/app-content';
import { AppHeader } from '@/components/app-header';
import { AppShell } from '@/components/app-shell';
import { MobileBottomNav } from '@/components/mobile-bottom-nav';
import { ScannerProvider } from '@/components/parcel-scanner';
import type { AppLayoutProps } from '@/types';

export default function AppHeaderLayout({
    children,
    breadcrumbs,
}: AppLayoutProps) {
    return (
        <ScannerProvider>
            <AppShell variant="header">
                <AppHeader breadcrumbs={breadcrumbs} />
                <AppContent variant="header">{children}</AppContent>
                <MobileBottomNav />
            </AppShell>
        </ScannerProvider>
    );
}
