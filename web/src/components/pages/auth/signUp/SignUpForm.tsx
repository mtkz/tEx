'use client';

import { useForm, FormProvider } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { SignUpSchemaShape } from './signupSchema';
import { EmailInput } from '../EmailInput';
import { PasswordInput } from '../PasswordInput';
import { MobileInput } from '../MobileInput';
import { CustomTabs } from '@/components/elements';
import { addToast } from '@heroui/react';
import { useEffect, useState } from 'react';
import { PrivacyCheckbox } from '../PrivacyCheckbox';
import FormTitle from '../FormTitle';
import { useTranslation } from 'react-i18next';
import { useSignUpMutation } from './useSignUpMutation';
import { ReferralInput } from './ReferralInput';
import { AuthFooter } from '../AuthFooter';
import { CustomButton } from '@/components/elements/CustomButton';

type TabKeysT = 'email' | 'mobile';

export type SignUpMethodT = { method: TabKeysT; value: string };

export type OnStepDataT = {
  signUpMethod: SignUpMethodT;
  trackID: string;
};

interface SignUpFormProps {
  onStep: (step: number, data: OnStepDataT) => void;
}

export default function SignUpForm({ onStep }: SignUpFormProps) {
  const { mutate, isPending } = useSignUpMutation();

  const [tab, setTab] = useState<TabKeysT>('mobile');
  const { t } = useTranslation('auth');

  const methods = useForm({
    resolver: yupResolver(SignUpSchemaShape(tab)),
    mode: 'onChange',
  });

  const onSubmit = methods.handleSubmit((formData) => {
    const isEmailTab = tab === 'email' && formData.email;
    const isMobileTab = tab === 'mobile' && formData.mobile;

    const signUpMethod: SignUpMethodT | undefined = isEmailTab
      ? { method: 'email', value: formData.email! }
      : isMobileTab
        ? { method: 'mobile', value: formData.mobile! }
        : undefined;

    if (!signUpMethod) {
      console.warn('No valid sign up method provided');
      return;
    }

    const payload = {
      password: formData.password,
      captcha: "string",
      ...(tab === 'email' ? { email: formData.email ?? undefined } : {}),
      ...(tab === 'mobile' ? { mobile: `+98${formData.mobile}` } : {}),
      ...(formData.referralCode ? { referralCode: formData.referralCode ?? undefined } : {}),
    };

    mutate(payload, {
      onSuccess: (response) => {
        console.log('trackId', response.trackId);
        onStep(2, { signUpMethod, trackID: response.trackId });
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
      key: 'mobile',
      title: t('mobile'),
      content: tab === 'mobile' && <MobileInput />,
    },
    {
      key: 'email',
      title: t('email'),
      content: tab === 'email' && <EmailInput />,
    }
  ];

  useEffect(() => {
    // Clear opposite field when switching tab
    if (tab === 'email') {
      methods.setValue('mobile', '');
      methods.clearErrors('mobile');
    } else {
      methods.setValue('email', '');
      methods.clearErrors('email');
    }
  }, [tab, methods]);

  return (
    <>
      <FormTitle title="auth:createAccount" />
      <FormProvider {...methods}>
        <form onSubmit={onSubmit} className="flex flex-col gap-6">
          <div className="space-y-2">
            <CustomTabs
              items={tabs}
              selectedKey={tab}
              onChange={(key) => setTab(key as TabKeysT)}
            />
          </div>

          <PasswordInput />
          <ReferralInput />
          <PrivacyCheckbox />

          <CustomButton color="primary" type="submit" isLoading={isPending}>
            {t('signUp')}
          </CustomButton>
        </form>
      </FormProvider>
      <AuthFooter route='LOGIN' />
    </>
  );
}