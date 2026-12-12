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
import { useResetPassMutation } from './useResetPassMutation';
import { ResetPassMethodT, useResetPassStore } from './useResetPassStore';
import { resetPassSchema } from './resetPassSchema';
import { CustomButton } from '@/components/elements/CustomButton';

type TabKeysT = 'EMAIL' | 'PHONE';

export default function ResetPassForm() {
  const { mutate, isPending } = useResetPassMutation();

  const {
    setStep,
    setResetPassMethod,
    setTrackID,
    setVerificationMethod: setVerifyMethod
  } = useResetPassStore();

  const [tab, setTab] = useState<TabKeysT>('PHONE');
  const { t } = useTranslation('auth');

  const methods = useForm({
    resolver: yupResolver(resetPassSchema(tab)),
    mode: 'onChange',
  });

  const onSubmit = methods.handleSubmit((formData) => {
    const isEmailTab = tab === 'EMAIL' && formData.email;
    const isMobileTab = tab === 'PHONE' && formData.mobile;

    const resetPassMethod: ResetPassMethodT | undefined = isEmailTab
      ? { method: 'EMAIL', value: formData.email! }
      : isMobileTab
        ? { method: 'PHONE', value: formData.mobile! }
        : undefined;

    if (!resetPassMethod) {
      console.warn('No valid reset pass method provided');
      return;
    }

    const payload = {
      captcha: "string",
      ...(tab === 'EMAIL' ? { email: formData.email ?? undefined } : {}),
      ...(tab === 'PHONE' ? { mobile: `+98${formData.mobile}` } : {}),
    };

    mutate(payload, {
      onSuccess: (response) => {
        setResetPassMethod({ ...resetPassMethod });
        setTrackID(response.trackId)
        setVerifyMethod({ enable2f: response.enable2f, showEmail: response.showEmail, showMobile: response.showMobile })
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
      <FormTitle title="auth:resetPass" />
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
    </>
  );
}