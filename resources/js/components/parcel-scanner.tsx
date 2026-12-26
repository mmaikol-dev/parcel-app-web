import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import { router, usePage } from '@inertiajs/react';
import {
    Camera,
    CameraOff,
    CheckCircle2,
    ImageUp,
    Keyboard,
    LoaderCircle,
    Package,
    ScanLine,
    X,
} from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { StatusButton } from '@/components/status-button';
import { show as showParcel } from '@/routes/parcels';
import { store as storeEventRoute } from '@/routes/parcels/events';
import { lookup as trackingLookup } from '@/routes/tracking';

type DetectedBarcode = { rawValue: string };
type BarcodeDetectorLike = {
    detect(source: ImageBitmapSource): Promise<DetectedBarcode[]>;
};
type BarcodeDetectorCtor = {
    new (options?: { formats?: string[] }): BarcodeDetectorLike;
    getSupportedFormats?: () => Promise<string[]>;
};

const barcodeFormats = [
    'qr_code',
    'code_128',
    'code_39',
    'ean_13',
    'ean_8',
    'upc_a',
    'upc_e',
    'itf',
    'codabar',
];

type ScanResult = {
    id: number;
    trackingNumber: string;
    statusLabel: string;
    statusTone: string;
    senderCity: string;
    recipientCity: string;
    nextStatus: string | null;
    nextStatusLabel: string | null;
    currentLocation: string | null;
    canScan: boolean;
};

type ScannerContextValue = {
    openScanner: () => void;
};

const ScannerContext = createContext<ScannerContextValue>({
    openScanner: () => {},
});

export function useScanner(): ScannerContextValue {
    return useContext(ScannerContext);
}

function getBarcodeDetector(): BarcodeDetectorCtor | null {
    if (typeof window === 'undefined') {
        return null;
    }

    const candidate = (
        window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }
    ).BarcodeDetector;

    return typeof candidate === 'function' ? candidate : null;
}

export function ScannerProvider({
    children,
    mode = 'team',
}: {
    children: ReactNode;
    mode?: 'team' | 'public';
}) {
    const [open, setOpen] = useState(false);

    const openScanner = useCallback(() => setOpen(true), []);

    return (
        <ScannerContext.Provider value={{ openScanner }}>
            {children}
            <ScanDialog open={open} onOpenChange={setOpen} lookupMode={mode} />
        </ScannerContext.Provider>
    );
}

function ScanDialog({
    open,
    onOpenChange,
    lookupMode,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    lookupMode: 'team' | 'public';
}) {
    const slug = usePage().props.currentTeam?.slug ?? '';
    const [inputMode, setInputMode] = useState<'camera' | 'manual'>('camera');
    const [manualCode, setManualCode] = useState('');
    const [cameraState, setCameraState] = useState<
        'idle' | 'starting' | 'active' | 'denied' | 'unsupported'
    >('idle');
    const [lookingUp, setLookingUp] = useState(false);
    const [recording, setRecording] = useState(false);
    const [result, setResult] = useState<ScanResult | null>(null);
    const [notFound, setNotFound] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [lastCode, setLastCode] = useState('');

    const videoRef = useRef<HTMLVideoElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const detectorRef = useRef<BarcodeDetectorLike | null>(null);
    const scanTimerRef = useRef<number | null>(null);
    const fileRef = useRef<HTMLInputElement | null>(null);
    const handledCodeRef = useRef<string>('');

    const stopCamera = useCallback(() => {
        if (scanTimerRef.current !== null) {
            window.clearInterval(scanTimerRef.current);
            scanTimerRef.current = null;
        }
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
    }, []);

    useEffect(() => {
        if (!open) {
            stopCamera();
            setInputMode('camera');
            setResult(null);
            setNotFound(null);
            setError(null);
            setManualCode('');
            handledCodeRef.current = '';
        }
    }, [open, stopCamera]);

    useEffect(() => {
        return () => stopCamera();
    }, [stopCamera]);

    const lookupCode = useCallback(
        async (raw: string) => {
            const code = raw.trim().toUpperCase();
            if (!code || code === handledCodeRef.current) {
                return;
            }
            handledCodeRef.current = code;
            setLastCode(code);
            setResult(null);
            setNotFound(null);
            setError(null);
            setLookingUp(true);
            stopCamera();

            if (lookupMode === 'public') {
                onOpenChange(false);
                router.visit(trackingLookup({ query: { q: code } }).url);
                return;
            }

            try {
                const response = await fetch(
                    `/${encodeURIComponent(slug)}/parcels/lookup?code=${encodeURIComponent(code)}`,
                    {
                        headers: {
                            Accept: 'application/json',
                            'X-Requested-With': 'XMLHttpRequest',
                        },
                    },
                );

                if (!response.ok) {
                    throw new Error('Lookup failed');
                }

                const data = (await response.json()) as {
                    parcel: ScanResult | null;
                };

                if (data.parcel) {
                    setResult(data.parcel);
                } else {
                    setNotFound(code);
                    setInputMode('manual');
                    setManualCode(code);
                }
            } catch {
                setError(
                    'Could not look up that code. Check your connection and try again.',
                );
                setInputMode('manual');
                setManualCode(code);
            } finally {
                setLookingUp(false);
            }
        },
        [lookupMode, onOpenChange, slug, stopCamera],
    );

    const startCamera = useCallback(async () => {
        setError(null);
        setResult(null);
        setNotFound(null);
        handledCodeRef.current = '';

        const Detector = getBarcodeDetector();
        if (!window.isSecureContext) {
            setCameraState('unsupported');
            setError(
                'Live camera access requires HTTPS or localhost. Open this app over a secure connection to scan labels.',
            );
            return;
        }

        if (!navigator.mediaDevices?.getUserMedia) {
            setCameraState('unsupported');
            setError(
                'This browser cannot access a live camera. Use a supported browser or enter the tracking number manually.',
            );
            return;
        }

        if (!Detector) {
            setCameraState('unsupported');
            setError(
                'This browser does not support automatic barcode scanning. Enter the tracking number manually.',
            );
            return;
        }

        setCameraState('starting');

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: { ideal: 'environment' },
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                },
                audio: false,
            });

            streamRef.current = stream;
            const supportedFormats = await Detector.getSupportedFormats?.();
            const formats = supportedFormats
                ? barcodeFormats.filter((format) =>
                      supportedFormats.includes(format),
                  )
                : barcodeFormats;
            detectorRef.current = new Detector(
                formats.length > 0 ? { formats } : undefined,
            );

            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                await videoRef.current.play();
            }
            setCameraState('active');

            scanTimerRef.current = window.setInterval(async () => {
                const video = videoRef.current;
                const detector = detectorRef.current;
                if (!video || !detector || video.readyState < 2) {
                    return;
                }
                try {
                    const codes = await detector.detect(video);
                    const value = codes.find(
                        (barcode) => barcode.rawValue,
                    )?.rawValue;
                    if (value) {
                        await lookupCode(value);
                    }
                } catch {
                    /* keep scanning */
                }
            }, 380);
        } catch (cause) {
            stopCamera();
            const name = cause instanceof Error ? cause.name : '';
            if (
                name === 'NotAllowedError' ||
                name === 'PermissionDeniedError'
            ) {
                setCameraState('denied');
                setError(
                    'Camera access was blocked. Allow camera permission for this site, then try again.',
                );
            } else if (
                name === 'NotFoundError' ||
                name === 'DevicesNotFoundError'
            ) {
                setCameraState('unsupported');
                setError('No available camera was found on this device.');
            } else if (
                name === 'NotReadableError' ||
                name === 'TrackStartError'
            ) {
                setCameraState('unsupported');
                setError(
                    'The camera is being used by another app. Close it and try again.',
                );
            } else {
                setCameraState('unsupported');
                setError(
                    'Could not start the camera. Check the browser permission and try again.',
                );
            }
        }
    }, [lookupCode, stopCamera]);

    useEffect(() => {
        if (open && inputMode === 'camera') {
            void startCamera();
        } else {
            stopCamera();
        }
    }, [open, inputMode, startCamera, stopCamera]);

    const handleImageFile = useCallback(
        async (file: File) => {
            setError(null);
            const Detector = getBarcodeDetector();
            if (!Detector) {
                setError(
                    'Image scanning is not supported in this browser. Use the camera or type the tracking number.',
                );
                return;
            }

            const url = URL.createObjectURL(file);
            try {
                const image = new Image();
                image.src = url;
                await image.decode();
                const detector = new Detector();
                const codes = await detector.detect(image);
                const value = codes.find(
                    (barcode) => barcode.rawValue,
                )?.rawValue;
                if (value) {
                    await lookupCode(value);
                } else {
                    setError('No barcode or QR code found in that image.');
                }
            } catch {
                setError('Could not read that image. Try a clearer photo.');
            } finally {
                URL.revokeObjectURL(url);
            }
        },
        [lookupCode],
    );

    const recordNextScan = useCallback(() => {
        if (!result?.nextStatus) {
            return;
        }
        setRecording(true);
        router.post(
            storeEventRoute([slug, result.id]).url,
            {
                status: result.nextStatus,
                location: result.currentLocation ?? '',
            },
            {
                onFinish: () => {
                    setRecording(false);
                    onOpenChange(false);
                },
            },
        );
    }, [result, slug, onOpenChange]);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[92dvh] overflow-y-auto p-4 sm:p-6">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-[16px]">
                        <ScanLine size={18} />
                        Scan a parcel
                    </DialogTitle>
                    <DialogDescription className="text-[12px]">
                        {lookupMode === 'public'
                            ? 'Point your camera at the barcode or QR code on your shipping label to track it.'
                            : 'Point your camera at a label barcode or QR code to open the parcel or record its next scan.'}
                    </DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
                    <button
                        type="button"
                        onClick={() => {
                            setInputMode('camera');
                            setResult(null);
                            setNotFound(null);
                        }}
                        className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg text-[12px] font-semibold transition-colors ${
                            inputMode === 'camera'
                                ? 'bg-background text-foreground shadow-xs'
                                : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        <Camera size={14} /> Camera
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setInputMode('manual');
                            setResult(null);
                            setNotFound(null);
                        }}
                        className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg text-[12px] font-semibold transition-colors ${
                            inputMode === 'manual'
                                ? 'bg-background text-foreground shadow-xs'
                                : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        <Keyboard size={14} /> Enter code
                    </button>
                </div>

                {lookingUp && (
                    <div className="flex items-center justify-center gap-2 rounded-xl border border-border bg-background/60 p-6 text-[12px] text-muted-foreground">
                        <LoaderCircle className="size-4 animate-spin" />
                        Looking up {lastCode}…
                    </div>
                )}

                {!lookingUp && result && (
                    <div className="space-y-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.06] p-4">
                        <div className="flex items-start gap-3">
                            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-500/15 text-emerald-600">
                                <CheckCircle2 size={20} />
                            </span>
                            <div className="min-w-0 flex-1">
                                <div className="eyebrow">Parcel found</div>
                                <div className="num mt-0.5 truncate text-[15px] font-bold">
                                    {result.trackingNumber}
                                </div>
                                <div className="mt-1 text-[11px] text-muted-foreground">
                                    {result.senderCity} → {result.recipientCity}{' '}
                                    · {result.statusLabel}
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <button
                                type="button"
                                onClick={() => {
                                    onOpenChange(false);
                                    router.visit(
                                        showParcel([slug, result.id]).url,
                                    );
                                }}
                                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#141B23] px-4 py-2.5 text-[12px] font-semibold text-white hover:bg-[#202a35]"
                            >
                                <Package size={14} /> Open parcel
                            </button>
                            {result.nextStatus && result.canScan && (
                                <StatusButton
                                    type="button"
                                    disabled={recording}
                                    status={recording ? 'pending' : 'idle'}
                                    onClick={recordNextScan}
                                    labels={{
                                        idle: `Scan: ${result.nextStatusLabel ?? 'Next stage'}`,
                                        pending: 'Recording…',
                                        success: 'Scanned',
                                    }}
                                    icon={<ScanLine size={14} />}
                                    className="flex-1"
                                />
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                handledCodeRef.current = '';
                                setResult(null);
                                if (inputMode === 'camera') {
                                    void startCamera();
                                }
                            }}
                            className="w-full text-center text-[11px] font-medium text-muted-foreground hover:text-foreground"
                        >
                            Scan another parcel
                        </button>
                    </div>
                )}

                {!lookingUp && !result && inputMode === 'camera' && (
                    <div className="space-y-3">
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#141B23]">
                            <video
                                ref={videoRef}
                                playsInline
                                muted
                                autoPlay
                                className="size-full object-cover"
                            />
                            <div className="pointer-events-none absolute inset-0">
                                <div className="absolute top-6 left-6 size-8 rounded-tl-xl border-t-2 border-l-2 border-[#C8F169]" />
                                <div className="absolute top-6 right-6 size-8 rounded-tr-xl border-t-2 border-r-2 border-[#C8F169]" />
                                <div className="absolute bottom-6 left-6 size-8 rounded-bl-xl border-b-2 border-l-2 border-[#C8F169]" />
                                <div className="absolute right-6 bottom-6 size-8 rounded-br-xl border-r-2 border-b-2 border-[#C8F169]" />
                                {cameraState === 'active' && (
                                    <div className="scanner-line absolute inset-x-8 top-1/2 h-0.5 bg-[#C8F169] shadow-[0_0_16px_#C8F169]" />
                                )}
                            </div>
                            {cameraState !== 'active' && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center text-white/80">
                                    {cameraState === 'starting' ? (
                                        <LoaderCircle className="size-7 animate-spin text-[#C8F169]" />
                                    ) : (
                                        <CameraOff className="size-7 text-white/50" />
                                    )}
                                    <div className="text-[12px] font-semibold">
                                        {cameraState === 'starting'
                                            ? 'Starting camera…'
                                            : cameraState === 'denied'
                                              ? 'Camera permission denied'
                                              : 'Camera unavailable here'}
                                    </div>
                                    <div className="max-w-xs text-[11px] text-white/50">
                                        {cameraState === 'denied'
                                            ? 'Allow camera access in your browser settings, then try the camera again.'
                                            : 'Check the browser support and secure connection, or type the tracking number.'}
                                    </div>
                                    {cameraState === 'denied' && (
                                        <button
                                            type="button"
                                            onClick={() => void startCamera()}
                                            className="mt-1 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-white/20"
                                        >
                                            Try camera again
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => fileRef.current?.click()}
                                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2.5 text-[12px] font-semibold hover:bg-accent"
                            >
                                <ImageUp size={14} /> Scan a photo
                            </button>
                            <button
                                type="button"
                                onClick={() => setInputMode('manual')}
                                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2.5 text-[12px] font-semibold hover:bg-accent"
                            >
                                <Keyboard size={14} /> Type code
                            </button>
                        </div>
                        <input
                            ref={fileRef}
                            type="file"
                            accept="image/*"
                            capture="environment"
                            className="hidden"
                            onChange={(event) => {
                                const file = event.target.files?.[0];
                                if (file) {
                                    void handleImageFile(file);
                                }
                                event.target.value = '';
                            }}
                        />
                    </div>
                )}

                {!lookingUp && !result && inputMode === 'manual' && (
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            void lookupCode(manualCode);
                        }}
                        className="space-y-3"
                    >
                        <label className="block space-y-1.5">
                            <span className="eyebrow">Tracking number</span>
                            <input
                                value={manualCode}
                                onChange={(event) =>
                                    setManualCode(event.target.value)
                                }
                                placeholder="MP-26-XXXXXX"
                                autoFocus
                                autoCapitalize="characters"
                                autoComplete="off"
                                className="h-11 w-full rounded-xl border border-input bg-background px-3 text-[14px] font-semibold tracking-wide outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                            />
                        </label>
                        <StatusButton
                            type="submit"
                            disabled={!manualCode.trim()}
                            status="idle"
                            labels={{
                                idle: 'Find parcel',
                                pending: 'Looking up…',
                                success: 'Found',
                            }}
                            icon={<ScanLine size={14} />}
                            className="w-full"
                        />
                    </form>
                )}

                {(notFound || error) && !lookingUp && !result && (
                    <div className="flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/[0.07] p-3 text-[12px] text-amber-700 dark:text-amber-300">
                        <X size={14} className="mt-0.5 shrink-0" />
                        <span>
                            {error ??
                                (lookupMode === 'public'
                                    ? `No parcel matches “${notFound}”. Check the number and try again.`
                                    : `No parcel in this team matches “${notFound}”. Check the number and try again.`)}
                        </span>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
