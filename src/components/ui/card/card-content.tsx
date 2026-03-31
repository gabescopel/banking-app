import * as React from 'react'
import { mergeClassName } from '@/lib'

export const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={mergeClassName('p-6 pt-0', className)} {...props} />
))
CardContent.displayName = 'CardContent'
