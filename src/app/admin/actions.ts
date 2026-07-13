'use server'

import { updateFeedbackStatus } from '@/data-access/feedbacks'
import type { Status } from '@/db/schema'
import { getAuthState } from '@/lib/auth'
import routes from '@/lib/routes'
import { revalidatePath, revalidateTag } from 'next/cache'

export async function setFeedbackStatusAction(
  feedbackId: string,
  status: Status,
) {
  const { userId, isAdmin } = getAuthState()

  if (!userId || !isAdmin) {
    throw new Error('you are not allowed to change feedback status')
  }

  const updated = await updateFeedbackStatus(feedbackId, status)

  revalidateTag('feedbacks')
  revalidatePath(routes.home)
  revalidatePath(routes.roadmap)
  revalidatePath(routes.admin)

  return updated
}
