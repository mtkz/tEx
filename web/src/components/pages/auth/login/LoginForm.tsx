'use client';

import { useForm, FormProvider } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { EmailInput } from '../EmailInput';
import { MobileInput } from '../MobileInput';
import { CustomTabs } from '@/components/elements';
import { addToast } from '@heroui/react';
import { useEffect, useState } from 'react';
import FormTitle from '../FormTitle';
import { useTranslation } from 'react-i18next';
import { loginSchema } from './loginSchema';
import { useLoginMutation } from './useLoginMutation';
import { LoginMethodT, useLoginStore } from './useLoginStore';
import SSOQRTooltip from './SSOQRTooltip';
import { AuthFooter } from '../AuthFooter';
import { CustomButton } from '@/components/elements/CustomButton';

type TabKeysT = 'EMAIL' | 'PHONE';

export default function LoginForm() {
  const { mutate, isPending } = useLoginMutation();

  const setStep = useLoginStore(state => state.setStep)
  const setLoginMethod = useLoginStore(state => state.setLoginMethod)
  const setTrackID = useLoginStore(state => state.setTrackID)

  const [tab, setTab] = useState<TabKeysT>('PHONE');
  const { t } = useTranslation('auth');

  const methods = useForm({
    resolver: yupResolver(loginSchema(tab)),
    mode: 'onChange',
  });

  const onSubmit = methods.handleSubmit((formData) => {
    const isEmailTab = tab === 'EMAIL' && formData.email;
    const isMobileTab = tab === 'PHONE' && formData.mobile;

    const loginMethod: LoginMethodT | undefined = isEmailTab
      ? { method: 'EMAIL', value: formData.email! }
      : isMobileTab
        ? { method: 'PHONE', value: formData.mobile! }
        : undefined;

    if (!loginMethod) {
      console.warn('No valid login method provided');
      return;
    }

    const payload = {
      captcha: "string",
      ...(tab === 'EMAIL' ? { email: formData.email ?? undefined } : {}),
      ...(tab === 'PHONE' ? { mobile: `+98${formData.mobile}` } : {}),
    };

    mutate(payload, {
      onSuccess: (response) => {
        setLoginMethod({ ...loginMethod });
        setTrackID(response.trackId)
        setStep(2)
      },
      onError: (error) => {
        addToast({
          title: error.message,
          color: "danger",
        });
      }
    });
  });



  const tabs = [
    {
      key: 'PHONE',
      title: t('mobile'),
      content: tab === 'PHONE' && <MobileInput />,
    },
    {
      key: 'EMAIL',
      title: t('email'),
      content: tab === 'EMAIL' && <EmailInput />,
    }
  ];

  useEffect(() => {
    // Clear opposite field when switching tab
    if (tab === 'EMAIL') {
      methods.setValue('mobile', '');
      methods.clearErrors('mobile');
    } else {
      methods.setValue('email', '');
      methods.clearErrors('email');
    }
  }, [tab, methods]);

  return (
    <>
      <FormTitle title="auth:login" endContent={<SSOQRTooltip />} />
      <FormProvider {...methods}>
        <form onSubmit={onSubmit} className="flex flex-col gap-6">
          <div className="space-y-2">
            <CustomTabs
              items={tabs}
              selectedKey={tab}
              onChange={(key) => setTab(key as TabKeysT)}
            />
          </div>
          <CustomButton color="primary" type="submit" isLoading={isPending}>
            {t('common:next')}
          </CustomButton>
        </form>
      </FormProvider>
      <AuthFooter route='SIGNUP' />
    </>
  );
}