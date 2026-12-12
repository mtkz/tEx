import React from 'react'
import RecordData from '@/components/elements/RecordData'
import { useTranslation } from 'react-i18next'
import { CurrencyInfoT } from './useCurrencyInfoQuery'
import { Link as HeroLink } from '@heroui/react'
import Link from 'next/link'

interface CurrencyDetailsProps {
  data: CurrencyInfoT | undefined
}

const CurrencyDetails: React.FC<CurrencyDetailsProps> = ({ data }) => {
  const { t } = useTranslation('spot')

  const detailsList = [
    { id: 1, label: t('releaseDate'), value: data?.releaseDate },
    { id: 2, label: t('supplyLimit'), value: data?.supplyMax },
    { id: 3, label: t('marketCap'), value: data?.marketCap },
    { id: 4, label: t('website'), value: <HeroLink isExternal showAnchorIcon as={Link} href={data?.website}>{data?.website}</HeroLink>},
    { id: 5, label: t('whitePaper'), value: <HeroLink isExternal showAnchorIcon as={Link} href={data?.whitePaper}>{data?.whitePaper}</HeroLink>},
  ]

  return (
    <div className='space-y-4'>
      {detailsList.map((item) => (
        <RecordData key={item.id} label={item.label} value={item.value as string} isSlot={item.value instanceof HTMLElement} slot={item.value}/>
      ))}
    </div>
  )
}

export default CurrencyDetails