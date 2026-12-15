import { Suspense, lazy, useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import { LoadingState } from '@umbrae-lab/ui/components/page-state'
import { SiteFooter } from '@umbrae-lab/ui/components/site-footer'
import { usePageTitle } from '@umbrae-lab/ui/hooks/use-page-title'
import { pages } from './navigation'
import { catalog } from './catalog'
import { brandPage, designPages } from './design'
import { Header } from './header'
import Home from './pages/home'
import { defaults, themeCss } from './theme'

const AdminPreview = lazy(() => import('./pages/admin-preview'))
const Docs = lazy(() => import('./pages/docs'))

const pageNames = new Map(
  [...pages, ...designPages, ...catalog].map(({ url, name }) => [url, name]),
)

export default function App() {
  const { pathname, hash, search } = useLocation()
  const [theme, setTheme] = useState(defaults)
  usePageTitle('Umi UI', pathname === '/' ? undefined : (pageNames.get(pathname) ?? '文档不存在'))

  useEffect(() => {
    if (pathname === '/') window.scrollTo(0, 0)
  }, [pathname])
  return (
    <>
      <style>{themeCss(theme)}</style>
      <Suspense fallback={<LoadingState />}>
        <Routes>
          <Route
            index
            element={
              <>
                <Header />
                <Home />
                <SiteFooter
                  owner="Umbrae Lab"
                  email="contact@umbrae.cc"
                  githubUrl="https://github.com/Umbrae-Labs"
                  className="mx-auto max-w-6xl border-t px-6"
                />
              </>
            }
          />
          <Route path="/admin-preview" element={<AdminPreview />} />
          <Route
            path={`/components/${brandPage.component}`}
            element={<Navigate to={{ pathname: brandPage.url, search, hash }} replace />}
          />
          <Route
            path="/components/verification-code-input"
            element={<Navigate to={{ pathname: '/components/input-otp', search, hash }} replace />}
          />
          <Route path="/design" element={<Navigate to={designPages[0].url} replace />} />
          <Route path="*" element={<Docs theme={theme} update={setTheme} />} />
        </Routes>
      </Suspense>
    </>
  )
}
