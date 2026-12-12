'use client'
import React from 'react'
import RadialSeparators from './RadialSeparators'
import { buildStyles, CircularProgressbarWithChildren } from 'react-circular-progressbar'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

type Security_LevelType = 'default' | 'low' | 'mid' | 'high'

interface SecurityLevelProgressBarProps {
  level: Security_LevelType
}

export const SecurityLevelProgressBar: React.FC<SecurityLevelProgressBarProps> = ({ level = 'default' }) => {

  const {t} = useTranslation('user')

  const confProgressBar = {
    default: {
      value: 0,
      color: '0'
    },
    low: {
      value: 33,
      color: 'danger'
    },
    mid: {
      value: 66,
      color: 'warning'
    },
    high: {
      value: 100,
      color: 'success'
    },
  }

  return (
    <div style={{ width: 80, height: 80 }} className='shrink-0'>
      <CircularProgressbarWithChildren
        value={confProgressBar[level].value}
        strokeWidth={15}
        styles={buildStyles({
          strokeLinecap: 'butt',
          pathColor: `hsl(var(--heroui-${confProgressBar[level].color}))`,
          trailColor: 'hsl(var(--heroui-default-surface))',
        })}
      >
        <RadialSeparators
          count={3}
          style={{
            width: '8px',   // smaller separator width
            height: '20%',  // shorter separator
          }}
        />
        <div className={cn("text-sm font-bold", `text-${confProgressBar[level].color}`)}>
          {level !== 'default' && t(`securityLevels.${level}`)}
        </div>
      </CircularProgressbarWithChildren>
    </div>
  )
}
