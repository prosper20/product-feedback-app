'use server'

import {
  deleteFeedback,
  getFeedback,
  updateFeedback,
} from '@/data-access/feedbacks'
import type { IFeedback } from '@/db/schema'
import { getAuthState } from '@/lib/auth'
import routes from '@/lib/routes'
import { revalidatePath, revalidateTag } from 'next/cache'
import { redirect } from 'next/navigation'

export async function updateFeedbackAction(
  feedbackId: string,
  feedbackData: Omit<IFeedback, 'userId'>,
) {
  const { userId, isAdmin } = getAuthState()

  if (!userId) {
    throw new Error('you must be logged in to update this feedback')
  }

  const existing = await getFeedback(feedbackId)

  if (!existing) {
    throw new Error('feedback not found')
  }

  const isAuthorized = userId === existing.userId || isAdmin

  if (!isAuthorized) {
    throw new Error('you are not allowed to edit this feedback')
  }

  await updateFeedback(feedbackId, {
    title: feedbackData.title,
    description: feedbackData.description,
    category: feedbackData.category,
    // Status is roadmap state — only admins can change it.
    status: isAdmin ? feedbackData.status : existing.status,
    // Preserve the original author (never reassign to the editor).
    userId: existing.userId,
  })

  revalidateTag('feedbacks')
  revalidatePath(routes.home)
  revalidatePath(routes.roadmap)
  revalidatePath(`${routes.feedback}/${feedbackId}`)
  redirect(`${routes.feedback}/${feedbackId}`)
}

export async function deleteFeedbackAction(feedbackId: string) {
  const { userId, isAdmin } = getAuthState()

  if (!userId) {
    throw new Error('you must be logged in to delete this feedback')
  }

  const existing = await getFeedback(feedbackId)

  if (!existing) {
    throw new Error('feedback not found')
  }

  const isAuthorized = userId === existing.userId || isAdmin

  if (!isAuthorized) {
    throw new Error('you are not allowed to delete this feedback')
  }

  const feedback = await deleteFeedback(feedbackId)

  revalidateTag('feedbacks')
  revalidatePath(routes.home)
  revalidatePath(routes.roadmap)
  redirect(routes.home)

  return feedback
}
