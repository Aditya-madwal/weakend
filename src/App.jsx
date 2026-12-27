import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import SubjectExplorer from './pages/SubjectExplorer'
import TopicViewer from './pages/TopicViewer'
import ItemViewer from './pages/ItemViewer'
import NotFound from './pages/NotFound'
import BookmarksModal from './components/bookmarks/BookmarksModal'

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/:subjectSlug" element={<SubjectExplorer />} />
        <Route path="/:subjectSlug/:topicSlug" element={<TopicViewer />} />
        <Route path="/:subjectSlug/:topicSlug/:itemSlug" element={<ItemViewer />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <BookmarksModal />
    </>
  )
}
