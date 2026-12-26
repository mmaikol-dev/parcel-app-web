export default function AppLogo({ compact = false }: { compact?: boolean }) {
    return (
        <>
            <div className="relative flex aspect-square size-8 shrink-0 items-center justify-center rounded-xl bg-sidebar-primary text-[18px] leading-none font-black tracking-[-0.09em] text-sidebar-primary-foreground shadow-[0_6px_22px_-10px_var(--signal)]">
                M
                <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-[#FF8A5B] ring-2 ring-sidebar" />
            </div>
            {!compact && (
                <div className="ml-1 grid flex-1 text-left text-sm">
                    <span className="mb-0.5 truncate leading-tight font-semibold tracking-[-0.02em]">
                        Meridian Dispatch
                    </span>
                    <span className="truncate text-[10px] font-medium tracking-[0.14em] text-sidebar-foreground/45 uppercase">
                        Parcel operations
                    </span>
                </div>
            )}
        </>
    );
}
