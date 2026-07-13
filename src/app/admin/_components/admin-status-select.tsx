'use client'

import { statusArr, type Status } from '@/db/schema'
import { capitalize, cn } from '@/lib/utils'
import { useTransition } from 'react'
import { toast } from 'react-hot-toast'
import { setFeedbackStatusAction } from '../actions'

type Props = {
  feedbackId: string
  status: Status
}

export default function AdminStatusSelect({ feedbackId, status }: Props) {
  const [isPending, startTransition] = useTransition()

  const onChange = (next: Status) => {
    if (next === status) return
    startTransition(async () => {
      try {
        await setFeedbackStatusAction(feedbackId, next)
        toast.success(`Status set to ${capitalize(next)}`)
      } catch {
        toast.error('Could not update status')
      }
    })
  }

  return (
    <select
      value={status}
      disabled={isPending}
      onChange={(e) => onChange(e.target.value as Status)}
      className={cn(
        'h-[40px] cursor-pointer rounded-dlg border border-@blue-300 bg-white px-3 text-xs font-semibold capitalize text-@blue-800 transition-colors hover:border-@blue-500 focus:outline-none focus:ring-2 focus:ring-@blue-500 disabled:opacity-50',
      )}
    >
      {statusArr.map((s) => (
        <option key={s} value={s}>
          {capitalize(s)}
        </option>
      ))}
    </select>
  )
}
