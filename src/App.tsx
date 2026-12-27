import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Outlet, Link } from "react-router-dom";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Certifications from "./components/Certifications";
import About from "./components/About";
import Services from "./components/Services";
import Products from "./components/Products";
import GlobalNetwork from "./components/GlobalNetwork";
import OurCommitment from "./components/OurCommitment";
// import Testimonials from "./components/Testimonials";
import FAQ from "./components/FAQ";
import Contact from "./components/Contact";
import Blog from "./components/Blog";
import Footer from "./components/Footer";
import { LanguageProvider } from "./contexts/LanguageContext";
const TermsAndConditions = lazy(() => import("./pages/TermsAndConditions"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const ProductsPage = lazy(() => import("./pages/ProductsPage"));
const ProductDetails = lazy(() => import("./pages/ProductDetails"));
const BlogPost = lazy(() => import("./pages/BlogPost"));

import VisitorTracker from "./components/VisitorTracker";
import ScrollToTop from "./components/ScrollToTop";
import Seo from "./components/Seo";
import ScrollAnimations from "./components/ScrollAnimations";
import WhatsAppButton from "./components/WhatsAppButton";
// Loaded only when someone opens /admin, so public pages stay lighter
const AdminApp = lazy(() => import("../admin/src/App"));

function HomePage() {
  return (
    <main>
      <Hero />
      <Certifications />
      <About />
      <Services />
      <Products />
      <GlobalNetwork />
      <OurCommitment />
      {/* <Testimonials /> */}
      <Blog />
      <FAQ />
      <Contact />
    </main>
  );
}

function PublicLayout() {
  return (
    <LanguageProvider>
      <Navbar />
      <VisitorTracker />
      <Suspense fallback={<main style={{ minHeight: "100vh" }} />}>
        <Outlet />
      </Suspense>
      <Footer />
      <ScrollAnimations />
      <WhatsAppButton />
    </LanguageProvider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Seo />

      <Routes>
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={<p>Loading…</p>}>
              <AdminApp />
            </Suspense>
          }
        />

        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:slug" element={<ProductDetails />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route
            path="*"
            element={
              <main className="product-detail-state">
                <h1>Page not found</h1>
                <Link to="/">Back to homepage</Link>
              </main>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;