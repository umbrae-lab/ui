import { Suspense, lazy, useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import { LoadingState } from '@umbrae-lab/ui/components/page-state'
import { SiteFooter } from '@umbrae-lab/ui/components/site-footer'
import { usePageTitle } from '@umbrae-lab/ui/hooks/use-page-title'
import { nativePages, pages, repositoryUrl } from './navigation'
import { catalog } from './catalog'
import { designPages, nativeDesignPages } from './design'
import { nativeCatalog } from './native-catalog'
import { Header } from './header'
import Home from './pages/home'
import { defaults, themeCss } from './theme'

const AdminPreview = lazy(() => import('./pages/admin-preview'))
const Docs = lazy(() => import('./pages/docs'))

const pageNames = new Map(
  [...pages, ...nativePages, ...designPages, ...nativeDesignPages, ...catalog, ...nativeCatalog].map(
    ({ url, name }) => [url, name],
  ),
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
                  githubUrl={repositoryUrl}
                  className="mx-auto max-w-6xl border-t px-6"
                />
              </>
            }
          />
          <Route path="/admin-preview" element={<AdminPreview />} />
          <Route path="/design/brand" element={<Navigate to={designPages[0].url} replace />} />
          <Route
            path="/components/verification-code-input"
            element={<Navigate to={{ pathname: '/components/input-otp', search, hash }} replace />}
          />
          <Route path="/design" element={<Navigate to={designPages[0].url} replace />} />
          <Route path="/native" element={<Navigate to="/native/guide" replace />} />
          <Route path="/native/design" element={<Navigate to="/native/design/colors" replace />} />
          <Route path="*" element={<Docs theme={theme} update={setTheme} />} />
        </Routes>
      </Suspense>
    </>
  )
}
