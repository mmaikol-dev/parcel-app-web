import { Link, usePage } from '@inertiajs/react';
import {
    BookOpen,
    FolderGit2,
    LayoutDashboard,
    MessageCircle,
    Package,
    Route as RouteIcon,
    RadioTower,
    Smartphone,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { TeamSwitcher } from '@/components/team-switcher';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import couriers from '@/routes/couriers';
import { dashboard } from '@/routes';
import { index as parcelsIndex } from '@/routes/parcels';
import { index as routesIndex } from '@/routes/routes';
import { index as trackingIndex } from '@/routes/tracking';
import messages from '@/routes/messages';
import type { NavItem } from '@/types';

export function AppSidebar() {
    const page = usePage();
    const slug = page.props.currentTeam?.slug;
    const dashboardUrl = slug ? dashboard(slug) : '/';

    const mainNavItems: NavItem[] = [
        {
            title: 'Overview',
            href: dashboardUrl,
            icon: LayoutDashboard,
        },
        {
            title: 'Parcels',
            href: slug ? parcelsIndex(slug) : dashboardUrl,
            icon: Package,
        },
        {
            title: 'Routes',
            href: slug ? routesIndex(slug) : dashboardUrl,
            icon: RouteIcon,
        },
        {
            title: 'Couriers',
            href: slug ? couriers.index(slug) : dashboardUrl,
            icon: Users,
        },
        {
            title: 'Messages',
            href: slug ? messages.index(slug) : dashboardUrl,
            icon: MessageCircle,
        },
        {
            title: 'SMS integration',
            href: slug ? messages.integrations.sms(slug) : dashboardUrl,
            icon: Smartphone,
        },
        {
            title: 'WhatsApp integration',
            href: slug ? messages.integrations.whatsapp(slug) : dashboardUrl,
            icon: MessageCircle,
        },
        {
            title: 'Public tracking',
            href: trackingIndex(),
            icon: RadioTower,
        },
    ];

    const footerNavItems: NavItem[] = [
        {
            title: 'Repository',
            href: 'https://github.com/laravel/react-starter-kit',
            icon: FolderGit2,
        },
        {
            title: 'Documentation',
            href: 'https://laravel.com/docs/starter-kits#react',
            icon: BookOpen,
        },
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader className="border-b border-sidebar-border/60">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboardUrl} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <TeamSwitcher />
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} label="Dispatch" />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
