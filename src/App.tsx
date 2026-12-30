import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Layout } from './components/Layout';
// Keep HomePage eager for fastest initial LCP
import { HomePage } from './pages/HomePage';

// Route-level code splitting (Phase 9 performance optimization)
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ProductsPage = lazy(() => import('./pages/ProductsPage').then((m) => ({ default: m.ProductsPage })));
const ProductRouteResolver = lazy(() =>
  import('./pages/ProductRouteResolver').then((m) => ({ default: m.ProductRouteResolver }))
);
const SolutionsPage = lazy(() =>
  import('./pages/SolutionsPage').then((m) => ({ default: m.SolutionsPage }))
);
const SolutionDetailPage = lazy(() =>
  import('./pages/SolutionDetailPage').then((m) => ({ default: m.SolutionDetailPage }))
);
const ServicesPage = lazy(() =>
  import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage }))
);
const FaqPage = lazy(() =>
  import('./pages/FaqPage').then((m) => ({ default: m.FaqPage }))
);
const ProjectsPage = lazy(() => import('./pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage })));
const ProjectDetailPage = lazy(() =>
  import('./pages/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage }))
);
const CalculatorPage = lazy(() =>
  import('./pages/CalculatorPage').then((m) => ({ default: m.CalculatorPage }))
);
const SolarCalculatorPage = lazy(() =>
  import('./pages/SolarCalculatorPage').then((m) => ({ default: m.SolarCalculatorPage }))
);
const RequestQuotePage = lazy(() =>
  import('./pages/RequestQuotePage').then((m) => ({ default: m.RequestQuotePage }))
);
const ResourcesPage = lazy(() =>
  import('./pages/ResourcesPage').then((m) => ({ default: m.ResourcesPage }))
);
const ArticleDetailPage = lazy(() =>
  import('./pages/ArticleDetailPage').then((m) => ({ default: m.ArticleDetailPage }))
);
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const PrivacyPolicyPage = lazy(() =>
  import('./pages/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsPage = lazy(() => import('./pages/TermsPage').then((m) => ({ default: m.TermsPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));
const DesignSystemPage = lazy(() =>
  import('./pages/DesignSystemPage').then((m) => ({ default: m.DesignSystemPage }))
);
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminBiometricPage = lazy(() =>
  import('./pages/admin/AdminBiometricPage').then((m) => ({ default: m.AdminBiometricPage }))
);
const AdminSectionPage = lazy(() =>
  import('./pages/admin/AdminSectionPage').then((m) => ({ default: m.AdminSectionPage }))
);

function RouteLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] items-center justify-center bg-background px-4 text-sm text-muted-foreground"
    >
      Loading page...
    </div>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Suspense fallback={<RouteLoader />}>
          <Routes>
            {/* Internal noindex design review route (excluded from public nav & sitemap) */}
            <Route path="/design-system" element={<DesignSystemPage />} />

            {/* Protected Admin Portal (excluded from public nav & sitemap, all noindex) */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/products" element={<AdminSectionPage title="Product Management" endpoint="/api/admin/products" requiredRole="products:manage" description="Create, edit, publish/unpublish, feature, and archive solar products backed by PostgreSQL." />} />
            <Route path="/admin/categories" element={<AdminSectionPage title="Category Management" endpoint="/api/admin/categories" requiredRole="categories:manage" description="Manage product categories with ordering and safe deletion guards." />} />
            <Route path="/admin/enquiries" element={<AdminSectionPage title="Enquiry Management CRM" endpoint="/api/admin/enquiries" requiredRole="enquiries:read" description="Search, filter, assign, update statuses, record internal notes, and export safe CSV files." />} />
            <Route path="/admin/quotations" element={<AdminSectionPage title="Quotation Management" endpoint="/api/admin/quotations" requiredRole="quotations:manage" description="Review multi-step quotation requests, track statuses, and attach manual verified proposals." />} />
            <Route path="/admin/projects" element={<AdminSectionPage title="Project Management" endpoint="/api/admin/content" requiredRole="content:manage" description="Publish verified installations with locations, capacities, and images." />} />
            <Route path="/admin/articles" element={<AdminSectionPage title="Blog & Articles" endpoint="/api/admin/content" requiredRole="content:manage" description="Draft, preview, schedule, and publish SEO-friendly solar guides." />} />
            <Route path="/admin/resources" element={<AdminSectionPage title="Resource Documents" endpoint="/api/admin/content" requiredRole="content:manage" description="Manage genuine brochures, technical datasheets, and installation guides." />} />
            <Route path="/admin/media" element={<AdminSectionPage title="Media Library" endpoint="/api/admin/media" requiredRole="media:manage" description="Validate and upload images/PDFs into S3/R2 object storage with alt text metadata." />} />
            <Route path="/admin/administrators" element={<AdminSectionPage title="Administrators" endpoint="/api/admin/session" requiredRole="admins:manage" description="SUPER_ADMIN control over administrator roles, activation, and deactivation." />} />
            <Route path="/admin/audit-logs" element={<AdminSectionPage title="Audit Logs" endpoint="/api/admin/dashboard" requiredRole="audit:read" description="Review logins, logouts, CRUD operations, and settings changes without exposing secrets." />} />
            <Route path="/admin/settings" element={<AdminSectionPage title="Website Settings" endpoint="/api/admin/content" requiredRole="settings:manage" description="Update verified company details, contact info, WhatsApp number, social links, and SEO defaults." />} />
            <Route path="/admin/biometric" element={<AdminBiometricPage />} />

            <Route
              path="*"
              element={
                <Layout>
                  <Suspense fallback={<RouteLoader />}>
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/about" element={<AboutPage />} />
                      <Route path="/products" element={<ProductsPage />} />
                      <Route path="/products/:slug" element={<ProductRouteResolver />} />
                      <Route path="/solutions" element={<SolutionsPage />} />
                      <Route path="/solutions/:slug" element={<SolutionDetailPage />} />
                      <Route path="/services/installation" element={<ServicesPage mode="installation" />} />
                      <Route path="/services/maintenance" element={<ServicesPage mode="maintenance" />} />
                      <Route path="/faq" element={<FaqPage />} />
                      <Route path="/projects" element={<ProjectsPage />} />
                      <Route path="/projects/:slug" element={<ProjectDetailPage />} />
                      <Route path="/calculator" element={<CalculatorPage />} />
                      <Route path="/solar-calculator" element={<SolarCalculatorPage />} />
                      <Route path="/request-quote" element={<RequestQuotePage />} />
                      <Route path="/resources" element={<ResourcesPage />} />
                      <Route path="/resources/:slug" element={<ArticleDetailPage />} />
                      <Route path="/contact" element={<ContactPage />} />
                      <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                      <Route path="/terms-and-conditions" element={<TermsPage />} />
                      <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                  </Suspense>
                </Layout>
              }
            />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
