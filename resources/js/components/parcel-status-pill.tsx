import { Badge } from '@/components/badge';
import { toneOf } from '@/lib/parcels';

interface ParcelStatusPillProps {
    label: string;
    tone: string;
    dot?: boolean;
    size?: 'sm' | 'md';
}

export function ParcelStatusPill({
    label,
    tone,
    dot = true,
    size = 'sm',
}: ParcelStatusPillProps) {
    return (
        <Badge tone={toneOf(tone)} dot={dot} size={size} outline={false}>
            {label}
        </Badge>
    );
}
