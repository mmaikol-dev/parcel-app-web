import type { ReactNode } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface FormFieldProps {
    name: string;
    label: string;
    error?: string;
    hint?: string;
    required?: boolean;
    children?: ReactNode;
    type?: string;
    defaultValue?: string | number;
    placeholder?: string;
    step?: string;
    className?: string;
}

export function FormField({
    name,
    label,
    error,
    hint,
    required = false,
    children,
    type,
    defaultValue,
    placeholder,
    step,
    className,
}: FormFieldProps) {
    return (
        <div className={cn('min-w-0 space-y-1.5', className)}>
            <Label htmlFor={name} className="eyebrow flex items-center gap-1">
                {label}
                {required && <span className="text-destructive">*</span>}
            </Label>
            {children ?? (
                <Input
                    id={name}
                    name={name}
                    type={type ?? 'text'}
                    defaultValue={defaultValue}
                    placeholder={placeholder}
                    step={step}
                    aria-invalid={Boolean(error)}
                    className={cn(
                        'h-9 rounded-lg border-input bg-card text-[13px] shadow-none',
                        error &&
                            'border-destructive focus-visible:ring-destructive/40',
                    )}
                />
            )}
            {error ? (
                <p className="text-[11px] font-medium text-destructive">
                    {error}
                </p>
            ) : hint ? (
                <p className="text-[11px] text-muted-foreground">{hint}</p>
            ) : null}
        </div>
    );
}

interface FormSelectProps {
    name: string;
    label: string;
    error?: string;
    required?: boolean;
    defaultValue?: string | number | null;
    options: { value: string | number; label: string }[];
    placeholder?: string;
    className?: string;
}

export function FormSelect({
    name,
    label,
    error,
    required = false,
    defaultValue,
    options,
    placeholder = 'Select…',
    className,
}: FormSelectProps) {
    return (
        <FormField
            name={name}
            label={label}
            error={error}
            required={required}
            className={className}
        >
            <select
                id={name}
                name={name}
                defaultValue={defaultValue ?? ''}
                aria-invalid={Boolean(error)}
                className={cn(
                    'flex h-9 w-full items-center rounded-lg border border-input bg-card px-3 text-[13px] text-foreground shadow-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none',
                    error && 'border-destructive',
                )}
            >
                <option value="">{placeholder}</option>
                {options.map((option) => (
                    <option
                        key={String(option.value)}
                        value={String(option.value)}
                    >
                        {option.label}
                    </option>
                ))}
            </select>
        </FormField>
    );
}
