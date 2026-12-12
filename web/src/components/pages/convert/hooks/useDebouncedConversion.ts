import { useEffect, useRef } from "react"
import { useConvertCountdownStore } from "./useConvertCountdownStore"
import { useConvertStore } from "./useConvertStore"
import { useFormContext, useWatch } from "react-hook-form"
import useConvertRateMutation from "./useConvertRateMutation"
import { addToast } from "@heroui/react"

export function useDebouncedConversion({
  fieldName,
  debounceMs = 1000,
}: {
  fieldName: "consumeAmount" | "receivedAmount"
  debounceMs?: number
}) {
  const refreshTimer = useRef<NodeJS.Timeout | null>(null)
  const { startCountdown, clearCountdown } = useConvertCountdownStore.getState()
  const { isClearRate, setConvertRate, setTrackId, fromMaximum, fromMinimum } = useConvertStore()
  const {control, setValue } = useFormContext()
  const consumeSymbol = useWatch({ control, name: 'consumeSymbol' })
  const receivedSymbol = useWatch({ control, name: 'receivedSymbol' })
  const consumeAmount = useWatch({ control, name: 'consumeAmount' })
  const { mutate } = useConvertRateMutation()

  useEffect(() => {
    const amount = (consumeAmount === '' || consumeAmount === '0' || !consumeAmount) ? 0 : Number(consumeAmount)

    if (!amount) {
      setValue("receivedAmount", "")
    }

    if (!amount || amount < fromMinimum || amount > fromMaximum || !consumeSymbol || !receivedSymbol || isClearRate) return

    const handler = () => {

      if (fieldName === "receivedAmount") return

      mutate(
        { consumeSymbol, receivedSymbol, amount: amount.toString() },
        {
          onSuccess: (response) => {
            if (
              fieldName === "consumeAmount"
            ) {
              setValue("receivedAmount", response.receivedAmount, {
                shouldValidate: true,
              })
              setConvertRate({
                consumeCurrencyIcon: response.consumeCurrency.iconUrl,
                price: response.price,
                rate: response.rate,
                receivedAmount: response.receivedAmount,
                receivedCurrencyIcon: response.receivedCurrency.iconUrl,
                fee: response.fee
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
        consumeCurrencyIcon: '',
        price: '',
        rate: '',
        receivedAmount: '',
        receivedCurrencyIcon: '',
      })
      setTrackId('')
    }
  }, [
    fromMaximum,
    fromMinimum,
    fieldName,
    consumeAmount,
    consumeSymbol,
    receivedSymbol,
    mutate,
    setValue,
    setConvertRate,
    debounceMs,
    startCountdown,
    clearCountdown,
    setTrackId,
    isClearRate
  ])
}
