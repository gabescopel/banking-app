import { createContext, useContext, type ReactNode } from 'react'
import { httpClient } from '@/infrastructure/http-client'
import {
  createBankRepository,
  type BankRepository,
} from '@/services/bank-repository'

const defaultRepo = createBankRepository(httpClient)

const BankRepositoryContext = createContext<BankRepository>(defaultRepo)

export interface BankRepositoryContextProps {
  children: ReactNode
  repository?: BankRepository
}

export function BankRepositoryProvider({
  children,
  repository = defaultRepo,
}: BankRepositoryContextProps) {
  return (
    <BankRepositoryContext.Provider value={repository}>
      {children}
    </BankRepositoryContext.Provider>
  )
}

export function useBankRepository(): BankRepository {
  return useContext(BankRepositoryContext)
}
