import { useCountdown } from '@/hooks';
import { Button } from '@heroui/react';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

export type SendCodeHandlerChangeT = {
  hasSent?: boolean,
  isFinish: boolean
}

interface ResendBtnProps {
  sendHandler: () => void;
  isSend?: boolean;
  onSendCodeHandlerChange?: ({hasSent, isFinish}:SendCodeHandlerChangeT) => void
}

export const ResendBtn = ({ sendHandler, isSend, onSendCodeHandlerChange }: ResendBtnProps) => {
  const { t } = useTranslation('common');
  const [restart, setRestart] = useState(false);
  const [hasSent, setHasSent] = useState(!isSend); // if isSend is false or undefined, assume it's already sent

  const { isFinish, counter } = useCountdown({ time: 1, restart });

  // 👇 notify parent whenever isFinish changes
  useEffect(() => {
    onSendCodeHandlerChange?.({hasSent, isFinish});
  }, [isFinish, hasSent]);

  const handleClick = async () => {
    try {
      await sendHandler();
      setHasSent(true);
      setRestart(prev => !prev); // start countdown only on success
    } catch {
      // ❌ ignore error — countdown won’t start
    }
  };

  let buttonContent;
  if (!hasSent && isSend) {
    buttonContent = t('send');
  } else if (!isFinish) {
    buttonContent = `${t('resend')} ${counter}`;
  } else {
    buttonContent = t('resend');
  }

  return (
    <Button
      onPress={handleClick}
      variant="light"
      isDisabled={hasSent && !isFinish}
      color={hasSent && !isFinish ? 'default' : 'primary'}
    >
      {buttonContent}
    </Button>
  );
};