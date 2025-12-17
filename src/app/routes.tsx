import { Navigate, createBrowserRouter } from 'react-router-dom'
import { AdminLayout } from '../layouts/AdminLayout'
import { LeaderLayout } from '../layouts/LeaderLayout'
import { MarketingLayout } from '../layouts/MarketingLayout'
import { PublicLayout } from '../layouts/PublicLayout'
import { RequireAuth } from './guards/RequireAuth'
import { RequireProfileComplete } from './guards/RequireProfileComplete'
import { RequireRole } from './guards/RequireRole'
import { LoginPage } from '../features/auth/pages/LoginPage'
import { RegisterPage } from '../features/auth/pages/RegisterPage'
import {
  AboutPage,
  HomePage,
  MyClubsPage,
  PublicClubDetailPage,
  PublicClubsPage,
  PublicEventDetailPage,
  PublicEventsPage,
  PayosCancelPage,
  PayosReturnPage,
} from '../features/public/pages'
import { StudentProfileEditPage } from '../features/student/profile/pages/StudentProfileEditPage'
import { StudentClubEnrollPage } from '../features/student/clubs/pages/StudentClubEnrollPage'
import { StudentClubDashboardPage } from '../features/student/clubs/pages/StudentClubDashboardPage'
import { LeaderDashboardPage } from '../features/leader/dashboard/pages/LeaderDashboardPage'
import { LeaderClubPage } from '../features/leader/club/pages/LeaderClubPage'
import { LeaderMembershipRequestsPage } from '../features/leader/club/pages/LeaderMembershipRequestsPage'
import { LeaderEnrollFormBuilderPage } from '../features/leader/club/pages/LeaderEnrollFormBuilderPage'
import { LeaderNotificationsPage } from '../features/leader/club/pages/LeaderNotificationsPage'
import { LeaderEventsPage } from '../features/leader/events/pages/LeaderEventsPage'
import { LeaderEventCreatePage } from '../features/leader/events/pages/LeaderEventCreatePage'
import { LeaderEventCheckInPage } from '../features/leader/events/pages/LeaderEventCheckInPage'
import { LeaderReportsPage } from '../features/leader/reports/pages/LeaderReportsPage'
import { AdminDashboardPage } from '../features/admin/dashboard/pages/AdminDashboardPage'
import { AdminUsersPage } from '../features/admin/users/pages/AdminUsersPage'
import { AdminClubCreatePage } from '../features/admin/clubs/pages/AdminClubCreatePage'
import { AdminClubDetailPage } from '../features/admin/clubs/pages/AdminClubDetailPage'

export const routes = createBrowserRouter([
  {
    element: <MarketingLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/payos/return', element: <PayosReturnPage /> },
      { path: '/payos/cancel', element: <PayosCancelPage /> },
      { path: '/clubs', element: <PublicClubsPage /> },
      { path: '/clubs/:clubId', element: <PublicClubDetailPage /> },
      { path: '/events', element: <PublicEventsPage /> },
      { path: '/events/:eventId', element: <PublicEventDetailPage /> },
      { path: '/about', element: <AboutPage /> },
      {
        path: '/profile/edit',
        element: (
          <RequireAuth>
            <RequireRole allow={['STUDENT', 'LEADER']}>
              <div className="lb-container py-10">
                <StudentProfileEditPage />
              </div>
            </RequireRole>
          </RequireAuth>
        ),
      },
      {
        path: '/my-clubs',
        element: (
          <RequireAuth>
            <RequireRole allow={['STUDENT']}>
              <MyClubsPage />
            </RequireRole>
          </RequireAuth>
        ),
      },
      {
        path: '/my-clubs/:clubId',
        element: (
          <RequireAuth>
            <RequireRole allow={['STUDENT']}>
              <RequireProfileComplete>
                <div className="lb-container py-10">
                  <StudentClubDashboardPage />
                </div>
              </RequireProfileComplete>
            </RequireRole>
          </RequireAuth>
        ),
      },
      {
        path: '/clubs/:clubId/enroll',
        element: (
          <RequireAuth>
            <RequireRole allow={['STUDENT']}>
              <RequireProfileComplete>
                <div className="lb-container py-10">
                  <StudentClubEnrollPage />
                </div>
              </RequireProfileComplete>
            </RequireRole>
          </RequireAuth>
        ),
      },
    ],
  },
  {
    element: <PublicLayout />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/auth', element: <Navigate to="/login" replace /> },
    ],
  },
  {
    path: '/leader',
    element: (
      <RequireAuth>
        <RequireRole allow={['LEADER']}>
          <RequireProfileComplete>
            <LeaderLayout />
          </RequireProfileComplete>
        </RequireRole>
      </RequireAuth>
    ),
    children: [
      { path: 'dashboard', element: <LeaderDashboardPage /> },
      { path: 'club', element: <LeaderClubPage /> },
      { path: 'membership-requests', element: <LeaderMembershipRequestsPage /> },
      { path: 'club/enroll-form', element: <LeaderEnrollFormBuilderPage /> },
      { path: 'notifications', element: <LeaderNotificationsPage /> },
      { path: 'events', element: <LeaderEventsPage /> },
      { path: 'events/create', element: <LeaderEventCreatePage /> },
      { path: 'events/:eventId/checkin', element: <LeaderEventCheckInPage /> },
      { path: 'reports', element: <LeaderReportsPage /> },
      { path: '', element: <Navigate to="dashboard" replace /> },
    ],
  },
  {
    path: '/admin',
    element: (
      <RequireAuth>
        <RequireRole allow={['ADMIN']}>
          <AdminLayout />
        </RequireRole>
      </RequireAuth>
    ),
    children: [
      { path: 'dashboard', element: <AdminDashboardPage /> },
      { path: 'users', element: <AdminUsersPage /> },
      { path: 'clubs/create', element: <AdminClubCreatePage /> },
      { path: 'clubs/:clubId', element: <AdminClubDetailPage /> },
      { path: '', element: <Navigate to="dashboard" replace /> },
    ],
  },
])
