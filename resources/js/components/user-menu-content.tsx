import { useEffect, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { Download, LogOut, Settings } from 'lucide-react';
import {
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { UserInfo } from '@/components/user-info';
import { useMobileNavigation } from '@/hooks/use-mobile-navigation';
import { logout } from '@/routes';
import { edit } from '@/routes/profile';
import type { User } from '@/types';

type Props = {
    user: User;
};

type InstallPromptEvent = Event & {
    prompt: () => Promise<void>;
    userChoice: Promise<{
        outcome: 'accepted' | 'dismissed';
        platform: string;
    }>;
};

function PwaInstallAction() {
    const [installPrompt, setInstallPrompt] =
        useState<InstallPromptEvent | null>(null);
    const [isInstalled, setIsInstalled] = useState(false);
    const [isIos, setIsIos] = useState(false);
    const [instructionsOpen, setInstructionsOpen] = useState(false);

    useEffect(() => {
        const standalone = window.matchMedia('(display-mode: standalone)');
        const navigatorWithStandalone = navigator as Navigator & {
            standalone?: boolean;
        };

        setIsInstalled(
            standalone.matches || navigatorWithStandalone.standalone === true,
        );
        setIsIos(
            /iphone|ipad|ipod/i.test(navigator.userAgent) ||
                (navigator.platform === 'MacIntel' &&
                    navigator.maxTouchPoints > 1),
        );

        const handleBeforeInstall = (event: Event) => {
            event.preventDefault();
            setInstallPrompt(event as InstallPromptEvent);
        };
        const handleInstalled = () => {
            setIsInstalled(true);
            setInstallPrompt(null);
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstall);
        window.addEventListener('appinstalled', handleInstalled);

        return () => {
            window.removeEventListener(
                'beforeinstallprompt',
                handleBeforeInstall,
            );
            window.removeEventListener('appinstalled', handleInstalled);
        };
    }, []);

    const handleInstall = async () => {
        if (!installPrompt) {
            setInstructionsOpen(true);
            return;
        }

        try {
            await installPrompt.prompt();
            const choice = await installPrompt.userChoice;

            if (choice.outcome === 'accepted') {
                setIsInstalled(true);
            }
        } catch {
            setInstructionsOpen(true);
        } finally {
            setInstallPrompt(null);
        }
    };

    return (
        <>
            {!isInstalled && (
                <DropdownMenuItem onSelect={() => void handleInstall()}>
                    <Download className="mr-2 size-4" />
                    {isIos ? 'Add to Home Screen' : 'Install app'}
                </DropdownMenuItem>
            )}

            <Dialog open={instructionsOpen} onOpenChange={setInstructionsOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Install Meridian Dispatch</DialogTitle>
                        <DialogDescription>
                            {isIos
                                ? 'In Safari, tap Share, then choose Add to Home Screen.'
                                : 'Open your browser menu and choose Install app or Add to Home screen.'}
                        </DialogDescription>
                    </DialogHeader>
                </DialogContent>
            </Dialog>
        </>
    );
}

export function UserMenuContent({ user }: Props) {
    const cleanup = useMobileNavigation();

    const handleLogout = () => {
        cleanup();
        router.flushAll();
    };

    return (
        <>
            <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <UserInfo user={user} showEmail={true} />
                </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
                <PwaInstallAction />
                <DropdownMenuItem asChild>
                    <Link
                        className="block w-full cursor-pointer"
                        href={edit()}
                        prefetch
                        onClick={cleanup}
                    >
                        <Settings className="mr-2" />
                        Settings
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
                <Link
                    className="block w-full cursor-pointer"
                    href={logout()}
                    as="button"
                    onClick={handleLogout}
                    data-test="logout-button"
                >
                    <LogOut className="mr-2" />
                    Log out
                </Link>
            </DropdownMenuItem>
        </>
    );
}
