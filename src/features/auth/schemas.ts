import { z } from 'zod'
import { messages } from '@/messages'

const { validation } = messages

const emailSchema = z.string().email(validation.emailInvalid)

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, validation.passwordRequired),
})

export type LoginFormValues = z.infer<typeof loginSchema>

const passwordSchema = z.string().min(6, validation.passwordMinLength)

export const registerSchema = z
  .object({
    name: z.string().min(2, validation.nameMin).max(80, validation.nameMax),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, validation.confirmPasswordRequired),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: validation.passwordsMismatch,
    path: ['confirmPassword'],
  })

export type RegisterFormValues = z.infer<typeof registerSchema>
