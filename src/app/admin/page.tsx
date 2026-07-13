import { unstable_noStore as noStore } from 'next/cache'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getFeedbacks } from '@/data-access/feedbacks'
import { getAuthState } from '@/lib/auth'
import routes from '@/lib/routes'
import type { TFeedback } from '@/types'
import { CategoryTag } from '@/components/CategoryTag/CategoryTag'
import AdminStatusSelect from './_components/admin-status-select'

export const metadata = {
  title: 'Admin · Japahub Feedback',
}

export default async function AdminPage() {
  const { isAdmin } = getAuthState()

  if (!isAdmin) {
    redirect(routes.home)
  }

  noStore()
  const feedbacks: TFeedback[] = await getFeedbacks()

  return (
    <div className="c-container p-6 pb-20 md:px-10 md:pb-28 md:pt-14 lg:pt-[80px]">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="h1 text-[24px]">Admin</h1>
          <p className="mt-1 text-xs">
            Manage feedback statuses. Changes appear on the board and roadmap.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Link href={routes.roadmap} className="btn btn-blue">
            Roadmap
          </Link>
          <Link href={routes.home} className="btn btn-darkBlue">
            Back to board
          </Link>
        </div>
      </header>

      <section className="overflow-x-auto rounded-dlg bg-white shadow-blue">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="border-b border-@blue-200 text-xs text-@gray">
              <th className="p-4 font-semibold">Title</th>
              <th className="p-4 font-semibold">Category</th>
              <th className="p-4 font-semibold">Upvotes</th>
              <th className="p-4 font-semibold">Comments</th>
              <th className="p-4 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {feedbacks.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-sm">
                  No feedback yet.
                </td>
              </tr>
            )}
            {feedbacks.map((feedback) => (
              <tr
                key={feedback.id}
                className="border-b border-@blue-200 last:border-b-0"
              >
                <td className="p-4">
                  <Link
                    href={`${routes.feedback}/${feedback.id}`}
                    className="h4 line-clamp-2 hover:text-@blue-500"
                  >
                    {feedback.title}
                  </Link>
                </td>
                <td className="p-4">
                  <CategoryTag name={feedback.category} />
                </td>
                <td className="p-4 text-sm font-bold text-@blue-800">
                  {feedback.upvotes}
                </td>
                <td className="p-4 text-sm text-@gray">
                  {feedback.commentsCount}
                </td>
                <td className="p-4">
                  <AdminStatusSelect
                    feedbackId={feedback.id}
                    status={feedback.status}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}
