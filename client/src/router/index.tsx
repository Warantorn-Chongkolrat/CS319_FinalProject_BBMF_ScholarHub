import { createBrowserRouter } from 'react-router'
import Layout from '../components/Layout'
import ProtectedRoute from '../components/ProtectedRoute'
import HomePage from '../pages/HomePage'
import ScholarshipsPage from '../pages/ScholarshipsPage'
import ScholarshipDetailPage from '../pages/ScholarshipDetailPage'
import BookmarksPage from '../pages/BookmarksPage'
import CreatePostPage from '../pages/CreatePostPage'
import EditPostPage from '../pages/EditPostPage'
import MyPostsPage from '../pages/MyPostsPage'
import SignInPage from '../pages/SignInPage'
import SignUpPage from '../pages/SignUpPage'
import NotFoundPage from '../pages/NotFoundPage'

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/scholarships', element: <ScholarshipsPage /> },
      { path: '/scholarships/:id', element: <ScholarshipDetailPage /> },
      { path: '/bookmarks', element: <BookmarksPage /> },
      { path: '/signin', element: <SignInPage /> },
      { path: '/signup', element: <SignUpPage /> },
      {
        // ต้อง login ก่อน
        element: <ProtectedRoute />,
        children: [
          { path: '/posts/new', element: <CreatePostPage /> },
          { path: '/posts/:id/edit', element: <EditPostPage /> },
          { path: '/my-posts', element: <MyPostsPage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
