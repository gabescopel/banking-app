import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import {
  Button, 
  Input, 
  Label,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui'
import { ROUTES } from '@/constants'
import { useBankRepository } from '@/context/bank-repository'
import {
  type RegisterFormValues,
  registerSchema,
} from '@/features/auth/schemas'
import { getErrorMessage } from '@/lib'
import { messages } from '@/messages'
import { useAuthStore } from '@/stores/auth-store'

const { 
  labels, 
  placeholders, 
  auth: { register } 
} = messages

export function RegisterPage() {
  const navigate = useNavigate()
  const repo = useBankRepository()
  const setSession = useAuthStore((s) => s.setSession)

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  })

  const registerMutation = useMutation({
    mutationFn: ({ name, email, password }: RegisterFormValues) =>
      repo.register({ name, email, password }),
    onSuccess: (session) => {
      setSession(session.token, session.user)
      navigate(ROUTES.home, { replace: true })
    },
  })

  return (
    <div className='flex min-h-screen items-center justify-center bg-muted/40 p-4'>
      <Card className='w-full max-w-md'>
        <CardHeader className='space-y-1'>
          <CardTitle className='text-2xl'>{register.title}</CardTitle>
          <CardDescription>{register.description}</CardDescription>
        </CardHeader>
        <form
          onSubmit={form.handleSubmit((data) =>
            registerMutation.mutate(data),
          )}
        >
          <CardContent className='space-y-4'>
            <div className='space-y-2'>
              <Label htmlFor='register-name'>{labels.name}</Label>
              <Input
                id='register-name'
                autoComplete='name'
                placeholder={placeholders.name}
                {...form.register('name')}
              />
              {form.formState.errors.name && (
                <p className='text-sm text-destructive'>
                  {form.formState.errors.name.message}
                </p>
              )}
            </div>
            <div className='space-y-2'>
              <Label htmlFor='register-email'>{labels.email}</Label>
              <Input
                id='register-email'
                type='email'
                autoComplete='email'
                placeholder={placeholders.email}
                {...form.register('email')}
              />
              {form.formState.errors.email && (
                <p className='text-sm text-destructive'>
                  {form.formState.errors.email.message}
                </p>
              )}
            </div>
            <div className='space-y-2'>
              <Label htmlFor='register-password'>{labels.password}</Label>
              <Input
                id='register-password'
                type='password'
                autoComplete='new-password'
                {...form.register('password')}
              />
              {form.formState.errors.password && (
                <p className='text-sm text-destructive'>
                  {form.formState.errors.password.message}
                </p>
              )}
            </div>
            <div className='space-y-2'>
              <Label htmlFor='register-confirm'>{labels.confirmPassword}</Label>
              <Input
                id='register-confirm'
                type='password'
                autoComplete='new-password'
                {...form.register('confirmPassword')}
              />
              {form.formState.errors.confirmPassword && (
                <p className='text-sm text-destructive'>
                  {form.formState.errors.confirmPassword.message}
                </p>
              )}
            </div>
            {registerMutation.isError && (
              <p className='text-sm text-destructive'>
                {getErrorMessage(
                  registerMutation.error,
                  register.errorFallback,
                )}
              </p>
            )}
          </CardContent>
          <CardFooter className='flex flex-col gap-4'>
            <Button
              type='submit'
              className='w-full'
              disabled={registerMutation.isPending}
            >
              {registerMutation.isPending
                ? register.submitPending
                : register.submit}
            </Button>
            <p className='text-center text-sm text-muted-foreground'>
              {register.hasAccount}{' '}
              <Link
                to={ROUTES.login}
                className='font-medium text-primary underline'
              >
                {register.loginLink}
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
