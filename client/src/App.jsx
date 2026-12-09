import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { SiteProvider } from './context/SiteContext.jsx';
import PublicLayout from './layouts/PublicLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import ProtectedAdminRoute from './routes/ProtectedAdminRoute.jsx';
import LoadingSpinner from './components/common/LoadingSpinner.jsx';

const HomePage = lazy(() => import('./pages/public/HomePage.jsx'));
const AboutPage = lazy(() => import('./pages/public/AboutPage.jsx'));
const ServicesPage = lazy(() => import('./pages/public/ServicesPage.jsx'));
const ProductsPage = lazy(() => import('./pages/public/ProductsPage.jsx'));
const ProductDetailsPage = lazy(() => import('./pages/public/ProductDetailsPage.jsx'));
const ResearchDevelopmentPage = lazy(() => import('./pages/public/ResearchDevelopmentPage.jsx'));
const QualityPage = lazy(() => import('./pages/public/QualityPage.jsx'));
const ContactPage = lazy(() => import('./pages/public/ContactPage.jsx'));
const RequestQuotePage = lazy(() => import('./pages/public/RequestQuotePage.jsx'));
const PrivacyPolicyPage = lazy(() => import('./pages/public/PrivacyPolicyPage.jsx'));
const TermsPage = lazy(() => import('./pages/public/TermsPage.jsx'));

const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage.jsx'));
const AdminForgotPasswordPage = lazy(() => import('./pages/admin/AdminForgotPasswordPage.jsx'));
const AdminResetPasswordPage = lazy(() => import('./pages/admin/AdminResetPasswordPage.jsx'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage.jsx'));
const AdminProductsPage = lazy(() => import('./pages/admin/AdminProductsPage.jsx'));
const AdminProductFormPage = lazy(() => import('./pages/admin/AdminProductFormPage.jsx'));
const AdminInventoryPage = lazy(() => import('./pages/admin/AdminInventoryPage.jsx'));
const AdminCategoriesPage = lazy(() => import('./pages/admin/AdminCategoriesPage.jsx'));
const AdminInquiriesPage = lazy(() => import('./pages/admin/AdminInquiriesPage.jsx'));
const AdminAnalyticsPage = lazy(() => import('./pages/admin/AdminAnalyticsPage.jsx'));
const AdminContentPage = lazy(() => import('./pages/admin/AdminContentPage.jsx'));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage.jsx'));

const renderPublicChildren = () => (
  <>
    <Route index element={<HomePage />} />
    <Route path="about" element={<AboutPage />} />
    <Route path="services" element={<ServicesPage />} />
    <Route path="products" element={<ProductsPage />} />
    <Route path="products/:slug" element={<ProductDetailsPage />} />
    <Route path="research-development" element={<ResearchDevelopmentPage />} />
    <Route path="quality" element={<QualityPage />} />
    <Route path="contact" element={<ContactPage />} />
    <Route path="request-quote" element={<RequestQuotePage />} />
    <Route path="privacy-policy" element={<PrivacyPolicyPage />} />
    <Route path="terms" element={<TermsPage />} />
  </>
);

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SiteProvider>
          <Suspense fallback={<LoadingSpinner />}>
            <Routes>
              {/* Admin Auth & Protected Dashboard */}
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin/forgot-password" element={<AdminForgotPasswordPage />} />
              <Route path="/admin/reset-password/:token" element={<AdminResetPasswordPage />} />

              <Route path="/admin" element={<ProtectedAdminRoute />}>
                <Route element={<AdminLayout />}>
                  <Route index element={<Navigate to="/admin/dashboard" replace />} />
                  <Route path="dashboard" element={<AdminDashboardPage />} />
                  <Route path="products" element={<AdminProductsPage />} />
                  <Route path="products/new" element={<AdminProductFormPage />} />
                  <Route path="products/edit/:id" element={<AdminProductFormPage />} />
                  <Route path="inventory" element={<AdminInventoryPage />} />
                  <Route path="categories" element={<AdminCategoriesPage />} />
                  <Route path="inquiries" element={<AdminInquiriesPage />} />
                  <Route path="analytics" element={<AdminAnalyticsPage />} />
                  <Route path="content" element={<AdminContentPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                </Route>
              </Route>

              {/* Public Routes (Unprefixed Default + Localized SEO Prefixes) */}
              <Route path="/" element={<PublicLayout />}>
                {renderPublicChildren()}
              </Route>
              <Route path="/en" element={<PublicLayout />}>
                {renderPublicChildren()}
              </Route>
              <Route path="/fr" element={<PublicLayout />}>
                {renderPublicChildren()}
              </Route>
              <Route path="/zh" element={<PublicLayout />}>
                {renderPublicChildren()}
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </SiteProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
