import { makeStyles, tokens, Spinner } from '@fluentui/react-components'
import {
  CalendarLtr24Regular,
  CheckmarkCircle24Regular,
  People24Regular,
  TextBulletListSquareSparkleRegular,
} from '@fluentui/react-icons'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'

import { ProtectedRoute } from './ProtectedRoute'
import { UserMenu } from './UserMenu'
import { useAppAuth } from '../hooks/useAppAuthContext'
import { ActivateSurveyPage } from '../pages/ActivateSurveyPage'
import { AdminStaffingPlanPage } from '../pages/AdminStaffingPlanPage'
import { AdminSurveyManagePage } from '../pages/AdminSurveyManagePage'
import { AssignmentsPage } from '../pages/AssignmentsPage'
import { CallbackPage } from '../pages/CallbackPage'
import { CreateSurveyWizard } from '../pages/CreateSurveyWizard'
import { HomePage } from '../pages/HomePage'
import { MySurveysListPage } from '../pages/MySurveysListPage'
import { ProfilePage } from '../pages/ProfilePage'
import { SurveyByTagPage } from '../pages/SurveyByTagPage'
import { SurveyDetailPage } from '../pages/SurveyDetailPage'
import { SurveysListPage } from '../pages/SurveysListPage'

const useStyles = makeStyles({
  app: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    backgroundColor: tokens.colorNeutralBackground3,
  },
  header: {
    backgroundColor: tokens.colorNeutralBackground6,
    color: tokens.colorNeutralForeground1,
    padding: `${tokens.spacingVerticalL} ${tokens.spacingHorizontalXL}`,
    borderBottom: `${tokens.strokeWidthThin} solid ${tokens.colorBrandStroke1}`,
  },
  headerScroller: {
    overflowX: 'auto',
  },
  headerContent: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalL,
    minWidth: 'max-content',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
  },
  logo: {
    width: '32px',
    height: '32px',
    objectFit: 'contain',
    borderRadius: tokens.borderRadiusSmall,
  },
  logoFallback: {
    display: 'inline-flex',
    color: tokens.colorBrandForeground1,
  },
  title: {
    fontSize: tokens.fontSizeBase400,
    fontWeight: tokens.fontWeightSemibold,
    lineHeight: tokens.lineHeightBase400,
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
  },
  navLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
    color: tokens.colorNeutralForeground2,
    textDecoration: 'none',
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
    borderRadius: tokens.borderRadiusMedium,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground2,
      color: tokens.colorNeutralForeground1,
    },
  },
  spacer: {
    flex: 1,
  },
  userMenuContainer: {
    flexShrink: 0,
  },
  main: {
    flex: 1,
    backgroundColor: tokens.colorNeutralBackground1,
  },
  loadingContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
  },
})

export const AppContent: React.FunctionComponent = () => {
  const styles = useStyles()
  const auth = useAppAuth()
  const headerLogoUrl = import.meta.env.VITE_HEADER_LOGO_URL?.trim()


  // Auth-Loading-State
  if (auth.isLoading) {
    return (
      <div className={styles.loadingContainer}>
        <Spinner label="Anwendung wird geladen..." />
      </div>
    )
  }

  return (
    <BrowserRouter>
      <div className={styles.app}>
        {auth.isAuthenticated && (
          <header className={styles.header}>
            <div className={styles.headerScroller}>
              <div className={styles.headerContent}>
                <div className={styles.brand}>
                  {headerLogoUrl
                    ? <img src={headerLogoUrl} alt="ChurchTools Service Survey Logo" className={styles.logo} />
                    : <span className={styles.logoFallback}><CheckmarkCircle24Regular /></span>}
                  <h1 className={styles.title}>ChurchTools Service Survey</h1>
                </div>
                <nav className={styles.nav}>
                  <Link to="/surveys" className={styles.navLink}>
                    <TextBulletListSquareSparkleRegular />
                    <span>Umfragen</span>
                  </Link>
                  {auth.isAdmin && <Link to="/admin/surveys" className={styles.navLink}>
                    <People24Regular />
                    <span>Verwaltung</span>
                  </Link>}
                  {auth.isAdmin && <Link to="/admin/staffing-plan" className={styles.navLink}>
                    <CalendarLtr24Regular />
                    <span>Einsatzplan</span>
                  </Link>}
                </nav>
                <div className={styles.spacer} />
                <div className={styles.userMenuContainer}>
                  <UserMenu />
                </div>
              </div>
            </div>
          </header>
        )}
        <main className={styles.main}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/auth/callback" element={<CallbackPage />} />


            {/* Öffentliche/Geschützte Routen */}
            <Route path="/survey" element={<ProtectedRoute><SurveyByTagPage /></ProtectedRoute>} />
            <Route path="/survey/:tag" element={<ProtectedRoute><SurveyByTagPage /></ProtectedRoute>} />
            <Route
              path="/surveys"
              element={
                <ProtectedRoute>
                  <MySurveysListPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/surveys/:id"
              element={
                <ProtectedRoute>
                  <SurveyDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Admin-Routen */}
            <Route
              path="/admin/surveys"
              element={
                <ProtectedRoute requireAdmin>
                  <SurveysListPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/surveys/new"
              element={
                <ProtectedRoute requireAdmin>
                  <CreateSurveyWizard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/surveys/:id"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminSurveyManagePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/surveys/:id/activate"
              element={
                <ProtectedRoute requireAdmin>
                  <ActivateSurveyPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/surveys/:id/assignments"
              element={
                <ProtectedRoute requireAdmin>
                  <AssignmentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/staffing-plan"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminStaffingPlanPage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
