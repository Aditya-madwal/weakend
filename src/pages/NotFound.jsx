import { Link } from 'react-router-dom'
import ExplorerLayout from '@/components/layout/ExplorerLayout'
import EmptyState from '@/components/folders/EmptyState'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

export default function NotFound() {
  useDocumentTitle('Not found')
  return (
    <ExplorerLayout>
      <div className="rounded-2xl bg-surface shadow-window">
        <EmptyState
          title="This folder doesn’t exist"
          action={
            <Link to="/" className="rounded-xl bg-ink px-4 py-2 text-[14px] font-medium text-canvas transition hover:bg-ink-2">
              Back to library
            </Link>
          }
        >
          The page you’re looking for may have been moved or renamed.
        </EmptyState>
      </div>
    </ExplorerLayout>
  )
}
