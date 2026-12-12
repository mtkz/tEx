'use client'
import { useEffect } from 'react';
import useOAuthCallbackMutation from './useOAuthCallbackMutation';
import { useLoginStore } from '../login/useLoginStore';
import { useRouter } from 'next/navigation';
import { ROUTES } from '@/utils/routes';
import { addToast, Spinner } from '@heroui/react';
import { useTranslation } from 'react-i18next';

export default function OAuthCallback() {

    const {mutate ,isPending} = useOAuthCallbackMutation()

    const {t} = useTranslation()

    const {
        setStep,
        setVerificationMethod,
        setTrackID
    } = useLoginStore()

    const {push} = useRouter()

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const state = params.get('state');
        const code = params.get('code');

        if (state && code) {
            if (window.opener && !window.opener.closed) {
                // Redirect main page to this URL (including query params)
                window.opener.location.href = window.location.href;
            }
            // Close the popup
            window.close();

            mutate(
                {
                    state,
                    code
                },
                {
                    onSuccess: (response) => {
                        setStep(3)
                        setTrackID(response.trackId)
                        setVerificationMethod({enabled2fa: response.enable2f, showEmail: response.showEmail, showMobile: response.showMobile})
                        push(ROUTES.login)
                    },
                    onError: (error) => {
                        addToast({
                            title: error.message,
                            color: 'danger'
                        })
                        push(ROUTES.login)
                    }
                }
            )
        }
    }, []);

    return (
        <div className='flex items-center justify-center w-full py-16'>
            {
                isPending ? <Spinner size='lg' label={t('common:loading')}/> : null
            }
        </div>
    )
}