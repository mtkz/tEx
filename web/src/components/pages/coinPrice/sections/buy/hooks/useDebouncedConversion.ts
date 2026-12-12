import { useEffect, useRef } from "react"
import { addToast } from "@heroui/react"
import { useBuyCoinPriceStore } from "../store/useBuyCoinPriceStore"
import { useConvertCountdownStore } from "@/components/pages/convert/hooks/useConvertCountdownStore"
import useConvertRateMutation from "@/components/pages/convert/hooks/useConvertRateMutation"

export function useDebouncedConversion({
  fieldName,
  debounceMs = 1000,
}: {
  fieldName: "Buy" | "Spend"
  debounceMs?: number
}) {
  const refreshTimer = useRef<NodeJS.Timeout | null>(null)
  const { startCountdown, clearCountdown } = useConvertCountdownStore.getState()
  const { isClearRate, setConvertRate, setTrackId, fromMaximum, fromMinimum, spendCoinSymbol, buyCoinSymbol, buyCoinAmount } = useBuyCoinPriceStore()
  const { mutate } = useConvertRateMutation()

  useEffect(() => {
    const amount = (buyCoinAmount === '' || buyCoinAmount === '0' || !buyCoinAmount) ? 0 : Number(buyCoinAmount)

    if (!amount || amount < fromMinimum || amount > fromMaximum || !buyCoinSymbol || !spendCoinSymbol || isClearRate) return

    const handler = () => {

      if (fieldName === "Spend") return

      mutate(
        { consumeSymbol:buyCoinSymbol, receivedSymbol:spendCoinSymbol, amount: amount.toString() },
        {
          onSuccess: (response) => {
            if (
              fieldName === "Buy"
            ) {
              setConvertRate({
                price: response.price,
                rate: response.rate,
                receivedAmount: response.receivedAmount,
              })
              setTrackId(response.trackId)
            }

            // use ttl for countdown + auto refresh
            if (refreshTimer.current) clearTimeout(refreshTimer.current)
            clearCountdown()

            if (response.ttl) {
              startCountdown(response.ttl)
              refreshTimer.current = setTimeout(
                handler,
                response.ttl * 1000 // trigger again when ttl expires
              )
            }
          },
          onError: (err) => {
            addToast({
              title: err.message,
              color: "danger",
            })
          },
        }
      )
    }

    // Debounce before first execution
    const debounceTimeout = setTimeout(handler, debounceMs)

    return () => {
      clearTimeout(debounceTimeout)
      if (refreshTimer.current) clearTimeout(refreshTimer.current)
      clearCountdown()
      setConvertRate({
        price: '',
        rate: '',
        receivedAmount: '',
      })
      setTrackId('')
    }
  }, [
    fieldName,
    buyCoinAmount,
    buyCoinSymbol,
    spendCoinSymbol,
    mutate,
    setConvertRate,
    debounceMs,
    startCountdown,
    clearCountdown,
    setTrackId,
    isClearRate
  ])
}