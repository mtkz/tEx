export const passwordRules = [
  {
    label: `passwordErrors.length`,
    validate: (v: string) => v.length >= 8 && v.length <= 20,
  },
  {
    label: `passwordErrors.case`,
    validate: (v: string) => /[a-z]/.test(v) && /[A-Z]/.test(v),
  },
  {
    label: `passwordErrors.number`,
    validate: (v: string) => /\d/.test(v),
  },
];