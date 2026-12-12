'use client'
import React, { useState } from 'react'
import SignUpForm, { SignUpMethodT } from './SignUpForm'
import { SignUpVerificationFrom } from './SignUpVerificationFrom'

export const SignUpWrapper = () => {
    const [stepData, setStepData] = useState({
        step: 1,
        trackID: '',
        signUpMethod: {
            value: '',
            method: ''
        }
    })

    if (stepData.step === 1) {
        return <SignUpForm onStep={(step, data) => setStepData({step, ...data})}/>
    }
    return (
        <SignUpVerificationFrom SignUpMethod={stepData.signUpMethod as SignUpMethodT} trackID={stepData.trackID}/>
    )
}
