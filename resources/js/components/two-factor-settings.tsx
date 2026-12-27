import { router } from '@inertiajs/react';
import { Check, Copy, Eye, EyeOff, RefreshCw, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useClipboard } from '@/hooks/use-clipboard';
import { useI18n } from '@/lib/i18n';
import {
    confirm,
    disable,
    enable,
    qrCode,
    recoveryCodes as recoveryCodesRoute,
    regenerateRecoveryCodes,
    secretKey as secretKeyRoute,
} from '@/routes/two-factor';

type Props = {
    twoFactorEnabled: boolean;
    requiresConfirmation: boolean;
};

async function fetchJson<T>(url: string): Promise<T> {
    const response = await fetch(url, {
        headers: { Accept: 'application/json' },
        credentials: 'same-origin',
    });

    if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
    }

    return (await response.json()) as T;
}

export function TwoFactorSettings({
    twoFactorEnabled,
    requiresConfirmation,
}: Props) {
    const { t } = useI18n();
    const [copiedText, copy] = useClipboard();

    const [qrSvg, setQrSvg] = useState<string | null>(null);
    const [manualKey, setManualKey] = useState<string | null>(null);
    const [code, setCode] = useState('');
    const [confirmError, setConfirmError] = useState<string | null>(null);
    const [setupActive, setSetupActive] = useState(false);

    const [codes, setCodes] = useState<string[]>([]);
    const [showCodes, setShowCodes] = useState(false);
    const [busy, setBusy] = useState(false);
    const [loadError, setLoadError] = useState<string | null>(null);

    const loadSetupData = async () => {
        setLoadError(null);
        try {
            const [qr, key] = await Promise.all([
                fetchJson<{ svg: string }>(qrCode.url()),
                fetchJson<{ secretKey: string }>(secretKeyRoute.url()),
            ]);
            setQrSvg(qr.svg);
            setManualKey(key.secretKey);
            setSetupActive(true);
        } catch {
            setLoadError(t('Could not load two-factor setup details.'));
        }
    };

    const loadRecoveryCodes = async () => {
        setLoadError(null);
        try {
            const list = await fetchJson<string[]>(recoveryCodesRoute.url());
            setCodes(Array.isArray(list) ? list : []);
            setShowCodes(true);
        } catch {
            setLoadError(t('Could not load recovery codes.'));
        }
    };

    const handleEnable = () => {
        setBusy(true);
        setConfirmError(null);
        router.post(
            enable.url(),
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    if (requiresConfirmation) {
                        void loadSetupData();
                    } else {
                        void loadRecoveryCodes();
                    }
                },
                onFinish: () => setBusy(false),
            },
        );
    };

    const handleConfirm = (event: React.FormEvent) => {
        event.preventDefault();
        setBusy(true);
        setConfirmError(null);
        router.post(
            confirm.url(),
            { code },
            {
                preserveScroll: true,
                errorBag: 'confirmTwoFactorAuthentication',
                onSuccess: () => {
                    setSetupActive(false);
                    setQrSvg(null);
                    setManualKey(null);
                    setCode('');
                    void loadRecoveryCodes();
                },
                onError: (errors) => {
                    setConfirmError(errors.code ?? null);
                },
                onFinish: () => setBusy(false),
            },
        );
    };

    const handleRegenerateCodes = () => {
        setBusy(true);
        router.post(
            regenerateRecoveryCodes.url(),
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    void loadRecoveryCodes();
                },
                onFinish: () => setBusy(false),
            },
        );
    };

    const handleDisable = () => {
        setBusy(true);
        setConfirmError(null);
        router.delete(disable.url(), {
            preserveScroll: true,
            onSuccess: () => {
                setSetupActive(false);
                setQrSvg(null);
                setManualKey(null);
                setCode('');
                setCodes([]);
                setShowCodes(false);
            },
            onFinish: () => setBusy(false),
        });
    };

    return (
        <div className="space-y-6 border-t pt-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <Heading
                    variant="small"
                    title="Two-factor authentication"
                    description="Add an extra layer of security to your account using an authenticator app."
                />
                <Badge variant={twoFactorEnabled ? 'default' : 'secondary'}>
                    {twoFactorEnabled ? t('Enabled') : t('Disabled')}
                </Badge>
            </div>

            {loadError && <InputError message={loadError} />}

            {!twoFactorEnabled && !setupActive && (
                <div>
                    <Button
                        type="button"
                        disabled={busy}
                        onClick={handleEnable}
                        data-test="enable-two-factor-button"
                    >
                        {busy ? (
                            <Spinner />
                        ) : (
                            <ShieldCheck className="size-4" />
                        )}
                        {t('Enable 2FA')}
                    </Button>
                </div>
            )}

            {!twoFactorEnabled && setupActive && (
                <div className="space-y-5 rounded-xl border bg-card p-5">
                    <p className="text-sm text-muted-foreground">
                        {t(
                            'Scan the QR code with your authenticator app, then enter the 6-digit code to confirm setup.',
                        )}
                    </p>

                    {qrSvg && (
                        <div
                            className="inline-block rounded-lg bg-white p-3"
                            dangerouslySetInnerHTML={{ __html: qrSvg }}
                        />
                    )}

                    {manualKey && (
                        <div className="space-y-1.5">
                            <p className="text-xs font-medium text-muted-foreground">
                                {t('Setup key')}
                            </p>
                            <div className="flex flex-wrap items-center gap-2">
                                <code className="rounded-md bg-muted px-2.5 py-1.5 text-xs break-all">
                                    {manualKey}
                                </code>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => void copy(manualKey)}
                                >
                                    {copiedText === manualKey ? (
                                        <Check className="size-3.5" />
                                    ) : (
                                        <Copy className="size-3.5" />
                                    )}
                                    {t('Copy')}
                                </Button>
                            </div>
                        </div>
                    )}

                    <form onSubmit={handleConfirm} className="space-y-3">
                        <div className="grid max-w-xs gap-2">
                            <Label htmlFor="two-factor-confirm-code">
                                {t('Authentication code')}
                            </Label>
                            <Input
                                id="two-factor-confirm-code"
                                type="text"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                required
                                value={code}
                                onChange={(event) =>
                                    setCode(event.target.value)
                                }
                                placeholder="123456"
                            />
                            <InputError message={confirmError ?? undefined} />
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <Button
                                type="submit"
                                disabled={busy}
                                data-test="confirm-two-factor-button"
                            >
                                {busy && <Spinner />}
                                {t('Confirm setup')}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                disabled={busy}
                                onClick={handleDisable}
                            >
                                {t('Cancel')}
                            </Button>
                        </div>
                    </form>
                </div>
            )}

            {twoFactorEnabled && (
                <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={busy}
                            onClick={() => {
                                if (showCodes) {
                                    setShowCodes(false);
                                } else {
                                    void loadRecoveryCodes();
                                }
                            }}
                        >
                            {showCodes ? (
                                <EyeOff className="size-4" />
                            ) : (
                                <Eye className="size-4" />
                            )}
                            {showCodes
                                ? t('Hide recovery codes')
                                : t('Show recovery codes')}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={busy}
                            onClick={handleRegenerateCodes}
                        >
                            <RefreshCw className="size-4" />
                            {t('Regenerate recovery codes')}
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            disabled={busy}
                            onClick={handleDisable}
                            data-test="disable-two-factor-button"
                        >
                            {t('Disable 2FA')}
                        </Button>
                    </div>

                    {showCodes && codes.length > 0 && (
                        <div className="space-y-3 rounded-xl border bg-muted/40 p-4">
                            <p className="text-xs text-muted-foreground">
                                {t(
                                    'Store these recovery codes in a safe place. Each code can only be used once.',
                                )}
                            </p>
                            <ul className="grid gap-1.5 font-mono text-xs sm:grid-cols-2">
                                {codes.map((item) => (
                                    <li
                                        key={item}
                                        className="rounded bg-card px-2.5 py-1.5"
                                    >
                                        {item}
                                    </li>
                                ))}
                            </ul>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => void copy(codes.join('\n'))}
                            >
                                {copiedText === codes.join('\n') ? (
                                    <Check className="size-3.5" />
                                ) : (
                                    <Copy className="size-3.5" />
                                )}
                                {t('Copy all codes')}
                            </Button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
