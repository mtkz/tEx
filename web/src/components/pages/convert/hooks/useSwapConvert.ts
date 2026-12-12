import { useFormContext } from "react-hook-form"
import { useConvertStore } from "../hooks/useConvertStore"
import { useEffect, useRef, useCallback } from "react"

export function useSwapCurrency() {
  const { watch, setValue } = useFormContext()
  const { setPrevToCoin } = useConvertStore()

  const didSet = useRef(false)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  const receivedSymbol = watch("receivedSymbol")
  const consumeSymbol = watch("consumeSymbol")

  // Cleanup function
  const cleanupTimeout = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }, [])

  // Swap handler with delay
  const swapHandler = useCallback(() => {
    // Clear any existing timeout
    cleanupTimeout()
    
    // Set new timeout
    timeoutRef.current = setTimeout(() => {
      setPrevToCoin(consumeSymbol)
      setValue("consumeSymbol", receivedSymbol)
      timeoutRef.current = null
    }, 500)
  }, [consumeSymbol, receivedSymbol, setPrevToCoin, setValue, cleanupTimeout])

  // Initial setup effect
  useEffect(() => {
    if (!didSet.current && receivedSymbol) {
      setPrevToCoin(receivedSymbol)
      didSet.current = true
    }
  }, [receivedSymbol, setPrevToCoin])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanupTimeout()
    }
  }, [cleanupTimeout])

  return { swapHandler }
}