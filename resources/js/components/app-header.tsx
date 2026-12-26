import { Link, usePage } from '@inertiajs/react';
import {
    ChevronDown,
    LayoutDashboard,
    Menu,
    MessageCircle,
    Moon,
    Package,
    RadioTower,
    Route as RouteIcon,
    ScanLine,
    Sun,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { useScanner } from '@/components/parcel-scanner';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { TeamSwitcher } from '@/components/team-switcher';
import { UserMenuContent } from '@/components/user-menu-content';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { useAppearance } from '@/hooks/use-appearance';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { dashboard } from '@/routes';
import couriers from '@/routes/couriers';
import messages from '@/routes/messages';
import { index as parcelsIndex } from '@/routes/parcels';
import { index as routesIndex } from '@/routes/routes';
import { index as trackingIndex } from '@/routes/tracking';
import type { BreadcrumbItem, NavItem } from '@/types';

type Props = {
    breadcrumbs?: BreadcrumbItem[];
};

export function AppHeader({ breadcrumbs = [] }: Props) {
    const { auth, currentTeam } = usePage().props;
    const slug = currentTeam?.slug;
    const fallbackUrl = slug ? dashboard(slug) : '/';
    const { isCurrentUrl } = useCurrentUrl();
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const { openScanner } = useScanner();
    const isDark = resolvedAppearance === 'dark';

    const navItems: NavItem[] = [
        {
            title: 'Overview',
            href: slug ? dashboard(slug) : fallbackUrl,
            icon: LayoutDashboard,
        },
        {
            title: 'Parcels',
            href: slug ? parcelsIndex(slug) : fallbackUrl,
            icon: Package,
        },
        {
            title: 'Routes',
            href: slug ? routesIndex(slug) : fallbackUrl,
            icon: RouteIcon,
        },
        {
            title: 'Couriers',
            href: slug ? couriers.index(slug) : fallbackUrl,
            icon: Users,
        },
        {
            title: 'Messages',
            href: slug ? messages.index(slug) : fallbackUrl,
            icon: MessageCircle,
        },
        {
            title: 'Public tracking',
            href: trackingIndex(),
            icon: RadioTower,
        },
    ];

    const integrationItems = slug
        ? [
              {
                  title: 'SMS integration',
                  href: messages.integrations.sms(slug),
              },
              {
                  title: 'WhatsApp integration',
                  href: messages.integrations.whatsapp(slug),
              },
          ]
        : [];

    const navLinkClass = (href: NavItem['href']) =>
        `inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-semibold transition-colors ${isCurrentUrl(href) ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'}`;

    return (
        <header className="sticky top-0 z-40 shrink-0 border-b border-sidebar-border bg-sidebar text-sidebar-foreground">
            <div className="mx-auto flex min-h-14 max-w-[1440px] items-center gap-2 px-3 sm:gap-3 sm:px-5 lg:px-6">
                <Sheet>
                    <SheetTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 shrink-0 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground xl:hidden"
                            aria-label="Open navigation menu"
                        >
                            <Menu className="size-4" />
                        </Button>
                    </SheetTrigger>
                    <SheetContent
                        side="left"
                        className="flex h-full w-72 flex-col gap-0 bg-card p-0"
                    >
                        <SheetTitle className="sr-only">
                            Main navigation
                        </SheetTitle>
                        <SheetHeader className="border-b border-border px-5 py-4">
                            <AppLogo />
                        </SheetHeader>
                        <div className="border-b border-border p-3">
                            <TeamSwitcher />
                        </div>
                        <nav
                            aria-label="Main navigation"
                            className="flex flex-col gap-1 p-3"
                        >
                            {navItems.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <SheetClose asChild key={item.title}>
                                        <Link
                                            href={item.href}
                                            className={`${navLinkClass(item.href)} h-10 justify-start px-3 text-[13px]`}
                                        >
                                            {Icon && <Icon size={16} />}
                                            {item.title}
                                        </Link>
                                    </SheetClose>
                                );
                            })}
                            {integrationItems.length > 0 && (
                                <div className="mt-3 border-t border-border pt-3">
                                    <div className="px-3 pb-2 text-[10px] font-semibold tracking-[0.14em] text-sidebar-foreground/70 uppercase">
                                        Integrations
                                    </div>
                                    {integrationItems.map((item) => (
                                        <SheetClose asChild key={item.title}>
                                            <Link
                                                href={item.href}
                                                className="flex h-9 items-center rounded-lg px-3 text-[12px] font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                                            >
                                                {item.title}
                                            </Link>
                                        </SheetClose>
                                    ))}
                                </div>
                            )}
                        </nav>
                    </SheetContent>
                </Sheet>

                <Link
                    href={fallbackUrl}
                    prefetch
                    className="flex shrink-0 items-center"
                    aria-label="Go to overview"
                >
                    <AppLogo compact />
                </Link>

                <nav
                    aria-label="Main navigation"
                    className="ml-1 hidden min-w-0 flex-1 items-center gap-0.5 xl:flex"
                >
                    {navItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.title}
                                href={item.href}
                                aria-current={
                                    isCurrentUrl(item.href) ? 'page' : undefined
                                }
                                className={navLinkClass(item.href)}
                            >
                                {Icon && <Icon size={14} />}
                                <span className="whitespace-nowrap">
                                    {item.title}
                                </span>
                            </Link>
                        );
                    })}
                    {integrationItems.length > 0 && (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    type="button"
                                    className={`${navLinkClass(integrationItems[0].href)} whitespace-nowrap`}
                                >
                                    Integrations <ChevronDown size={13} />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start">
                                {integrationItems.map((item) => (
                                    <DropdownMenuItem key={item.title} asChild>
                                        <Link href={item.href}>
                                            {item.title}
                                        </Link>
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                </nav>

                <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="hidden size-8 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground md:inline-flex"
                        onClick={() => openScanner()}
                        aria-label="Scan a parcel"
                        title="Scan a parcel"
                    >
                        <ScanLine size={16} />
                    </Button>
                    <div className="hidden sm:block">
                        <TeamSwitcher inHeader />
                    </div>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button
                                type="button"
                                aria-label={`Open ${auth.user.name} account menu`}
                                className="inline-flex max-w-24 items-center gap-1 rounded-full px-2 py-1.5 text-[11px] font-semibold text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none sm:max-w-36"
                            >
                                <span className="truncate">
                                    {auth.user.name}
                                </span>
                                <ChevronDown className="size-3 shrink-0 text-sidebar-foreground/70" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56" align="end">
                            <UserMenuContent user={auth.user} />
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8 shrink-0 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        onClick={() =>
                            updateAppearance(isDark ? 'light' : 'dark')
                        }
                        aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
                        title={`Switch to ${isDark ? 'light' : 'dark'} theme`}
                    >
                        {isDark ? <Sun size={15} /> : <Moon size={15} />}
                    </Button>
                </div>
            </div>
            {breadcrumbs.length > 1 && (
                <div className="border-t border-sidebar-border/70 px-4 py-2 text-sidebar-foreground/80 sm:px-6">
                    <div className="mx-auto max-w-[1440px]">
                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    </div>
                </div>
            )}
        </header>
    );
}
