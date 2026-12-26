import { Link, usePage } from '@inertiajs/react';
import {
    LayoutDashboard,
    Package,
    Plus,
    Route as RouteIcon,
    ScanLine,
} from 'lucide-react';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useScanner } from '@/components/parcel-scanner';
import { dashboard } from '@/routes';
import {
    index as parcelsIndex,
    create as createParcel,
} from '@/routes/parcels';
import { index as routesIndex } from '@/routes/routes';

type BottomNavItem = {
    label: string;
    href: string;
    icon: typeof Package;
    active: boolean;
    primary?: boolean;
    onClick?: () => void;
};

export function MobileBottomNav() {
    const { currentTeam } = usePage().props;
    const slug = currentTeam?.slug;
    const { isCurrentUrl } = useCurrentUrl();
    const { openScanner } = useScanner();

    if (!slug) {
        return null;
    }

    const items: BottomNavItem[] = [
        {
            label: 'Overview',
            href: dashboard(slug).url,
            icon: LayoutDashboard,
            active: isCurrentUrl(dashboard(slug)),
        },
        {
            label: 'Parcels',
            href: parcelsIndex(slug).url,
            icon: Package,
            active: isCurrentUrl(parcelsIndex(slug), undefined, true),
        },
        {
            label: 'New',
            href: createParcel(slug).url,
            icon: Plus,
            primary: true,
            active: isCurrentUrl(createParcel(slug)),
        },
        {
            label: 'Routes',
            href: routesIndex(slug).url,
            icon: RouteIcon,
            active: isCurrentUrl(routesIndex(slug), undefined, true),
        },
        {
            label: 'Scan',
            href: '#scan',
            icon: ScanLine,
            active: false,
            onClick: () => openScanner(),
        },
    ];

    return (
        <nav
            aria-label="Mobile navigation"
            className="fixed inset-x-0 bottom-0 z-40 w-full overflow-x-clip border-t border-border bg-card/95 pt-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] backdrop-blur-md md:hidden"
        >
            <div className="mx-auto grid w-full max-w-7xl min-w-0 grid-cols-[repeat(5,minmax(0,1fr))] items-end gap-0 px-2 min-[360px]:px-4 md:px-6">
                {items.map((item) => {
                    const Icon = item.icon;

                    if (item.primary) {
                        return (
                            <Link
                                key={item.label}
                                href={item.href}
                                aria-label={item.label}
                                className="flex w-full min-w-0 flex-col items-center gap-1"
                            >
                                <span className="-mt-5 grid size-9 place-items-center rounded-xl bg-[#C8F169] text-[#141B23] shadow-[0_10px_24px_-10px_rgba(20,27,35,0.7)] ring-2 ring-card min-[360px]:size-12 min-[360px]:rounded-2xl min-[360px]:ring-4">
                                    <Icon size={20} strokeWidth={2.2} />
                                </span>
                                <span className="max-w-full truncate text-center text-[8px] leading-none font-semibold text-muted-foreground min-[360px]:text-[10px]">
                                    {item.label}
                                </span>
                            </Link>
                        );
                    }

                    if (item.onClick) {
                        return (
                            <button
                                key={item.label}
                                type="button"
                                onClick={item.onClick}
                                className="flex min-h-12 w-full min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-1.5 text-center text-[8px] leading-none font-semibold text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground min-[360px]:px-1 min-[360px]:text-[10px]"
                            >
                                <Icon size={18} />
                                <span className="max-w-full truncate">
                                    {item.label}
                                </span>
                            </button>
                        );
                    }

                    return (
                        <Link
                            key={item.label}
                            href={item.href}
                            aria-current={item.active ? 'page' : undefined}
                            className={`flex min-h-12 w-full min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-1.5 text-center text-[8px] leading-none font-semibold transition-colors min-[360px]:px-1 min-[360px]:text-[10px] ${
                                item.active
                                    ? 'bg-accent text-foreground'
                                    : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
                            }`}
                        >
                            <Icon size={18} />
                            <span className="max-w-full truncate">
                                {item.label}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
