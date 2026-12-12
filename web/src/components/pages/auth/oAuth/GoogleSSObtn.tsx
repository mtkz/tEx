'use client'
import { CustomButton } from '@/components/elements/CustomButton'
import GoogleLogo from '@/components/elements/GoogleIcon'
import useOAuthQuery from '@/queries/oAuth/useOAuthQuery'
import { useTranslation } from 'react-i18next'

export const GoogleSSObtn = () => {
  const { t } = useTranslation('auth')

  const { isError, isLoading, refetch } = useOAuthQuery('google')

  const handleClick = async () => {
    const { data, error } = await refetch();
    if (error || !data?.url) return;

    // Center the popup
    const width = 500;
    const height = 500;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;

    window.open(
      data.url,
      'googleAuthPopup',
      `width=${width},height=${height},left=${left},top=${top},` +
        'toolbar=no,location=no,status=no,menubar=no,scrollbars=yes,resizable=yes'
    );
  };

  return (
    <CustomButton
      isLoading={isLoading}
      isDisabled={isError || isLoading}
      onPress={handleClick}
      fullWidth
      startContent= {<GoogleLogo width={200} height={200} />
}
    >
      {t('continueWith', { provider: t('google') })}
    </CustomButton>
  )
}