import * as yup from 'yup'

export const addBankFormSchema = yup.object({
  cardNumber: yup
    .string()
    .required('addBankInput.errors.required')
    .test('cardNumber-check', function (value) {
      if (!value) return false

      const thirdChar = value.charAt(2)

      // Case 1: Third char is '0' → must be 24 + 6 spaces = 31 chars (Sheba)
      if (thirdChar === '0') {
        if (value.length < 31) {
          return this.createError({ message: 'addBankInput.errors.shebaLength' })
        }
      } 
      // Case 2: Third char is not '0' → must be 16 + 3 spaces = 19 chars (Card)
      else {
        if (value.length < 19) {
          return this.createError({ message: 'addBankInput.errors.cardNumberLength' })
        }
      }

      return true
    }),
})

export type AddBankFormSchemaT = yup.InferType<typeof addBankFormSchema>