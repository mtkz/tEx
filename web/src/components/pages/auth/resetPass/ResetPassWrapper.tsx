'use client'
import React from 'react'
import ResetPassForm from './ResetPassForm'
import { useResetPassStore } from './useResetPassStore'
import { ResetPassSendCodeFrom } from './ResetPassSendCodeFrom'
import { ResetPassVerificationFrom } from './ResetPassVerificationFrom'

export const ResetPassWrapper = () => {

    const step = useResetPassStore(state => state.step)
    const resetPassMethod = useResetPassStore(state => state.resetPassMethod)
    const trackID = useResetPassStore(state => state.trackID)

    switch(step) {
        case 1:
            return <ResetPassForm/>
        case 2:
            return <ResetPassSendCodeFrom resetPassMethod={resetPassMethod} trackID={trackID}/>
        case 3:
            return <ResetPassVerificationFrom/>
        default:
            return <ResetPassForm/>
    }
}
