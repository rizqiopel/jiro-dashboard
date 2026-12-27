import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useI18n } from '@/lib/i18n';
import { store } from '@/routes/two-factor/login';

export default function TwoFactorChallenge() {
    const { t } = useI18n();
    const [useRecoveryCode, setUseRecoveryCode] = useState(false);

    return (
        <>
            <Head title={t('Two-factor authentication')} />

            <Form
                {...store.form()}
                resetOnError={['code', 'recovery_code']}
                resetOnSuccess
                className="space-y-6"
            >
                {({ processing, errors, clearErrors }) => (
                    <>
                        <p className="text-sm text-muted-foreground">
                            {useRecoveryCode
                                ? t(
                                      'Enter one of your emergency recovery codes to access your account.',
                                  )
                                : t(
                                      'Enter the 6-digit verification code from your authenticator app.',
                                  )}
                        </p>

                        {useRecoveryCode ? (
                            <div className="grid gap-2">
                                <Label htmlFor="recovery_code">
                                    {t('Recovery code')}
                                </Label>
                                <Input
                                    id="recovery_code"
                                    name="recovery_code"
                                    type="text"
                                    autoComplete="one-time-code"
                                    autoFocus
                                    required
                                    placeholder="xxxx-xxxx"
                                />
                                <InputError message={errors.recovery_code} />
                            </div>
                        ) : (
                            <div className="grid gap-2">
                                <Label htmlFor="code">
                                    {t('Authentication code')}
                                </Label>
                                <Input
                                    id="code"
                                    name="code"
                                    type="text"
                                    inputMode="numeric"
                                    autoComplete="one-time-code"
                                    autoFocus
                                    required
                                    placeholder="123456"
                                />
                                <InputError message={errors.code} />
                            </div>
                        )}

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={processing}
                            data-test="two-factor-challenge-submit"
                        >
                            {processing && <Spinner />}
                            {t('Verify')}
                        </Button>

                        <div className="text-center text-sm text-muted-foreground">
                            <button
                                type="button"
                                className="cursor-pointer underline underline-offset-4 hover:text-foreground"
                                onClick={() => {
                                    setUseRecoveryCode((prev) => !prev);
                                    clearErrors();
                                }}
                            >
                                {useRecoveryCode
                                    ? t('Use an authentication code')
                                    : t('Use a recovery code')}
                            </button>
                        </div>
                    </>
                )}
            </Form>
        </>
    );
}

TwoFactorChallenge.layout = {
    title: 'Two-factor authentication',
    description: 'Confirm your identity to finish signing in.',
};
