import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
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
import { DEMO_USER, ROUTES } from '@/constants'
import { useBankRepository } from '@/context/bank-repository'
import {
  type LoginFormValues,
  loginSchema,
} from '@/features/auth/schemas'
import { getErrorMessage } from '@/lib'
import { messages } from '@/messages'
import { useAuthStore } from '@/stores/auth-store'

const { 
  labels, 
  placeholders, 
  auth: { login } 
} = messages

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: { pathname?: string } })?.from
    ?.pathname
  const repo = useBankRepository()
  const setSession = useAuthStore((s) => s.setSession)

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const loginMutation = useMutation({
    mutationFn: ({ email, password }: LoginFormValues) =>
      repo.login(email, password),
    onSuccess: (session) => {
      setSession(session.token, session.user)
      navigate(
        from && from !== ROUTES.login ? from : ROUTES.home,
        { replace: true },
      )
    },
  })

  return (
    <div className='flex min-h-screen items-center justify-center bg-muted/40 p-4'>
      <Card className='w-full max-w-md'>
        <CardHeader className='space-y-1'>
          <CardTitle className='text-2xl'>{login.title}</CardTitle>
          <CardDescription>
            {login.description}{' '}
            <span className='font-medium text-foreground'>
              {DEMO_USER.email}
            </span>{' '}
            {login.demoSeparator}{' '}
            <span className='font-medium text-foreground'>
              {DEMO_USER.password}
            </span>
          </CardDescription>
        </CardHeader>
        <form
          onSubmit={form.handleSubmit((data) => loginMutation.mutate(data))}
        >
          <CardContent className='space-y-4'>
            <div className='space-y-2'>
              <Label htmlFor='email'>{labels.email}</Label>
              <Input
                id='email'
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
              <Label htmlFor='password'>{labels.password}</Label>
              <Input
                id='password'
                type='password'
                autoComplete='current-password'
                {...form.register('password')}
              />
              {form.formState.errors.password && (
                <p className='text-sm text-destructive'>
                  {form.formState.errors.password.message}
                </p>
              )}
            </div>
            {loginMutation.isError && (
              <p className='text-sm text-destructive'>
                {getErrorMessage(loginMutation.error, login.errorFallback)}
              </p>
            )}
          </CardContent>
          <CardFooter className='flex flex-col gap-4'>
            <Button
              type='submit'
              className='w-full'
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? login.submitPending : login.submit}
            </Button>
            <p className='text-center text-sm text-muted-foreground'>
              {login.noAccount}{' '}
              <Link
                to={ROUTES.register}
                className='font-medium text-primary underline'
              >
                {login.registerLink}
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
