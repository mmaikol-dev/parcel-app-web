import AuthSplitLayout from '@/layouts/auth/auth-split-layout';
import type { AuthLayoutProps } from '@/types';

export default function AuthLayout({
    title = '',
    description = '',
    mode,
    eyebrow,
    panelTitle,
    panelDescription,
    children,
}: AuthLayoutProps) {
    return (
        <AuthSplitLayout
            title={title}
            description={description}
            mode={mode}
            eyebrow={eyebrow}
            panelTitle={panelTitle}
            panelDescription={panelDescription}
        >
            {children}
        </AuthSplitLayout>
    );
}
