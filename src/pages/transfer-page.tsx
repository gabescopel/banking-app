import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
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
import {
  type TransferFormValues,
  transferFormSchema,
} from '@/features/transfer/transfer-schema'
import {
  useAccountSummary,
  useTransferMutation,
} from '@/hooks/use-account-queries'
import { formatBRL, getErrorMessage } from '@/lib'
import { messages } from '@/messages'

const { 
  labels, 
  placeholders, 
  transfer
} = messages

export function TransferPage() {
  const summary = useAccountSummary()
  const transferMutation = useTransferMutation()

  const form = useForm<TransferFormValues>({
    resolver: zodResolver(transferFormSchema),
    defaultValues: {
      toAccount: '',
      amount: 0,
      description: '',
    },
  })

  return (
    <div className='mx-auto max-w-lg space-y-8'>
      <div>
        <h1 className='text-3xl font-bold tracking-tight'>{transfer.title}</h1>
        <p className='text-muted-foreground'>
          {transfer.currentBalance}{' '}
          {summary.isSuccess ? (
            <span className='font-medium text-foreground tabular-nums'>
              {formatBRL(summary.data.balance)}
            </span>
          ) : (
            messages.dashboard.ellipsis
          )}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{transfer.newTransferTitle}</CardTitle>
          <CardDescription>{transfer.newTransferDescription}</CardDescription>
        </CardHeader>
        <form
          onSubmit={form.handleSubmit((values: TransferFormValues) =>
            transferMutation.mutate(
              {
                toAccount: values.toAccount,
                amount: values.amount,
                description: values.description?.trim() || undefined,
              },
              {
                onSuccess: () => form.reset(),
              },
            ),
          )}
        >
          <CardContent className='space-y-4'>
            <div className='space-y-2'>
              <Label htmlFor='toAccount'>{labels.toAccount}</Label>
              <Input
                id='toAccount'
                inputMode='numeric'
                placeholder={placeholders.toAccount}
                {...form.register('toAccount')}
              />
              {form.formState.errors.toAccount && (
                <p className='text-sm text-destructive'>
                  {form.formState.errors.toAccount.message}
                </p>
              )}
            </div>
            <div className='space-y-2'>
              <Label htmlFor='amount'>{labels.amount}</Label>
              <Input
                id='amount'
                type='number'
                step='0.01'
                min='0'
                placeholder={placeholders.amount}
                {...form.register('amount', {
                  setValueAs: (v) =>
                    v === '' || v === undefined ? NaN : Number(v),
                })}
              />
              {form.formState.errors.amount && (
                <p className='text-sm text-destructive'>
                  {form.formState.errors.amount.message}
                </p>
              )}
            </div>
            <div className='space-y-2'>
              <Label htmlFor='description'>{labels.description}</Label>
              <Input
                id='description'
                placeholder={placeholders.description}
                {...form.register('description')}
              />
              {form.formState.errors.description && (
                <p className='text-sm text-destructive'>
                  {form.formState.errors.description.message}
                </p>
              )}
            </div>
            {transferMutation.isError && (
              <p className='text-sm text-destructive'>
                {getErrorMessage(transferMutation.error, transfer.errorFallback)}
              </p>
            )}
            {transferMutation.isSuccess && (
              <p className='text-sm text-primary'>
                {transfer.successPrefix}{' '}
                {formatBRL(transferMutation.data.balance)}
                {transfer.successSuffix}
              </p>
            )}
          </CardContent>
          <CardFooter>
            <Button type='submit' disabled={transferMutation.isPending} className='w-full'>
              {transferMutation.isPending ? transfer.submitPending : transfer.submit}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
