import { notFound, redirect } from 'next/navigation'
import { unstable_noStore as noStore } from 'next/cache'
import { getFeedback } from '@/data-access/feedbacks'
import { getAuthState } from '@/lib/auth'
import routes from '@/lib/routes'
import EditFeedbackForm from './_components/edit-feedback-form'

type Props = { params: { id: string } }
export default async function NewFeedbackPage({ params: { id } }: Props) {
  noStore()
  const feedbackData = await getFeedback(id)

  if (!feedbackData) {
    notFound()
  }

  const { userId, isAdmin } = getAuthState()
  const isAuthorized = userId === feedbackData.userId || isAdmin

  if (!isAuthorized) {
    redirect(`${routes.feedback}/${id}`)
  }

  return (
    <>
      <h1 className="h1 mb-6 text-[18px]">{`Editing '${feedbackData.title}'`}</h1>
      <EditFeedbackForm initialValues={feedbackData} isAdmin={isAdmin} />
    </>
  )
}
