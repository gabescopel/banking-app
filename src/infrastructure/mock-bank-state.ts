import type { Transaction } from '@/domain/transaction'
import { STORAGE_KEYS } from '@/constants'
import { formatMessage } from '@/lib'
import { messages } from '@/messages'

const bank = messages.mock.bank

const initialTransactions: Transaction[] = [
  {
    id: 't1',
    type: 'credit',
    description: bank.txnSalary,
    amount: 3500,
    date: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
  {
    id: 't2',
    type: 'debit',
    description: bank.txnGrocery,
    amount: 187.42,
    date: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: 't3',
    type: 'debit',
    description: bank.txnStreaming,
    amount: 39.9,
    date: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
]

const DEFAULT_BALANCE = 5272.68

let balance = DEFAULT_BALANCE
let transactions: Transaction[] = [...initialTransactions]

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && !!window.localStorage
}

type BankSnapshot = {
  balance: number
  transactions: Transaction[]
}

function saveBankState(): void {
  if (!canUseStorage()) return
  const snapshot: BankSnapshot = { balance, transactions }
  window.localStorage.setItem(
    STORAGE_KEYS.mockBankState,
    JSON.stringify(snapshot),
  )
}

function loadBankState(): void {
  if (!canUseStorage()) return
  const raw = window.localStorage.getItem(STORAGE_KEYS.mockBankState)
  if (!raw) return
  try {
    const parsed = JSON.parse(raw) as BankSnapshot
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      typeof parsed.balance !== 'number' ||
      !Array.isArray(parsed.transactions)
    ) {
      return
    }
    balance = parsed.balance
    transactions = parsed.transactions.map((t) => ({ ...t }))
  } catch {
    console.error('error...')
  }
}

// Attempt to restore previous mock bank state on module load.
loadBankState()

export function getMockBalance(): number {
  return balance
}

export function getMockTransactions(): Transaction[] {
  return [...transactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )
}

export function applyMockTransfer(params: {
  amount: number
  toAccount: string
  description?: string
}): { ok: true; transaction: Transaction } | { ok: false; error: string } {
  if (params.amount <= 0) {
    return { ok: false, error: bank.invalidAmount }
  }
  if (params.amount > balance) {
    return { ok: false, error: bank.insufficientBalance }
  }
  const id = `t-${Date.now()}`
  const transaction: Transaction = {
    id,
    type: 'debit',
    description:
      params.description?.trim() ||
      formatMessage(bank.transferDescription, { account: params.toAccount }),
    amount: params.amount,
    date: new Date().toISOString(),
  }
  balance -= params.amount
  transactions = [transaction, ...transactions]
  saveBankState()
  return { ok: true, transaction }
}

export function resetMockBankState(): void {
  balance = DEFAULT_BALANCE
  transactions = [...initialTransactions]
  saveBankState()
}
