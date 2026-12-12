import { useEffect, useState, useRef } from 'react'

interface CountdownProps {
  time: number                 // in seconds or minutes depending on format
  restart?: boolean
  format?: 'minute' | 'second' // optional, default 'minute'
}

interface CountdownOutput {
  isFinish: boolean
  counter: string | number     // string for 'minute', number for 'second'
}

export const useCountdown = ({ time, restart, format = 'minute' }: CountdownProps): CountdownOutput => {
  // Initialize secondsLeft based on format
  const [secondsLeft, setSecondsLeft] = useState(format === 'minute' ? time * 60 : time)
  const [isFinish, setIsFinish] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  // Format seconds into mm:ss
  const formatTime = (secs: number): string => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0')
    const s = (secs % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  const startCountdown = () => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    setSecondsLeft(format === 'minute' ? time * 60 : time)
    setIsFinish(false)

    intervalRef.current = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!)
          setIsFinish(true)
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  // Start on mount or when `restart` or `time` changes
  useEffect(() => {
    startCountdown()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restart, time, format])

  return {
    isFinish,
    counter: format === 'minute' ? formatTime(secondsLeft) : secondsLeft,
  }
}