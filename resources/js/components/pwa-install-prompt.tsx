import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

type InstallPromptEvent = Event & {
    prompt: () => Promise<void>;
    userChoice: Promise<{
        outcome: 'accepted' | 'dismissed';
        platform: string;
    }>;
};

export function PwaInstallPrompt() {
    const [installPrompt, setInstallPrompt] =
        useState<InstallPromptEvent | null>(null);
    const [isInstalled, setIsInstalled] = useState(false);
    const [isDismissed, setIsDismissed] = useState(false);

    useEffect(() => {
        const standalone = window.matchMedia('(display-mode: standalone)');
        const navigatorWithStandalone = navigator as Navigator & {
            standalone?: boolean;
        };

        setIsInstalled(
            standalone.matches || navigatorWithStandalone.standalone === true,
        );
        const handleInstallAvailable = () => {
            setInstallPrompt(window.deferredInstallPrompt ?? null);
        };
        const handleInstalled = () => {
            setIsInstalled(true);
            setInstallPrompt(null);
        };

        window.addEventListener(
            'pwa-install-available',
            handleInstallAvailable,
        );
        window.addEventListener('appinstalled', handleInstalled);
        handleInstallAvailable();

        return () => {
            window.removeEventListener(
                'pwa-install-available',
                handleInstallAvailable,
            );
            window.removeEventListener('appinstalled', handleInstalled);
        };
    }, []);

    const install = async () => {
        if (!installPrompt) {
            return;
        }

        try {
            await installPrompt.prompt();
            const choice = await installPrompt.userChoice;

            if (choice.outcome === 'accepted') {
                setIsInstalled(true);
            } else {
                setIsDismissed(true);
            }
        } catch {
            setIsDismissed(true);
        } finally {
            setInstallPrompt(null);
            window.deferredInstallPrompt = undefined;
        }
    };

    if (isInstalled || isDismissed || !installPrompt) {
        return null;
    }

    return (
        <>
            <aside
                aria-label="Install Meridian Dispatch"
                className="fixed inset-x-4 bottom-4 z-[70] mx-auto flex w-auto max-w-md items-center gap-3 rounded-2xl border border-border bg-background/95 p-3 pr-12 shadow-[0_16px_48px_-16px_rgba(0,0,0,0.32)] backdrop-blur-xl sm:inset-x-auto sm:bottom-6 sm:w-[min(28rem,calc(100vw-2rem))] sm:p-4 sm:pr-14"
            >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--signal)]/25 bg-[var(--signal-soft)] text-[var(--ink)] dark:text-[var(--signal)]">
                    <Download className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-foreground">
                        Install Meridian Dispatch
                    </p>
                    <p className="mt-0.5 text-[11.5px] leading-snug text-muted-foreground">
                        Get quick access from your home screen.
                    </p>
                </div>
                <Button
                    type="button"
                    size="sm"
                    className="shrink-0 bg-[var(--ink)] text-background hover:bg-[var(--ink)]/90 dark:bg-[var(--signal)] dark:text-[var(--ink)] dark:hover:bg-[var(--signal)]/90"
                    onClick={() => void install()}
                >
                    Install
                </Button>
                <button
                    type="button"
                    aria-label="Hide install prompt"
                    title="Hide install prompt"
                    onClick={() => setIsDismissed(true)}
                    className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                    <X className="size-4" />
                </button>
            </aside>
        </>
    );
}
