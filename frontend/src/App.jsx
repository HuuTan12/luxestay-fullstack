import React, { Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Spinner } from "react-bootstrap";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Provider } from "react-redux";
import { store } from "./redux/store.js";
import { LanguageProvider } from "./context/LanguageContext.jsx";
import HomeTemplate from "./components/templates/HomeTemplate";
import HomePage from "./pages/HomePage";

// Route-level Code Splitting (tải từng trang khi truy cập để tối ưu FCP)
const RoomDetailPage = lazy(() => import("./pages/RoomDetailPage.jsx"));
const ProfilePage = lazy(() => import("./pages/ProfilePage.jsx"));
const AdminPage = lazy(() => import("./pages/AdminPage.jsx"));
const PaymentGatewayPage = lazy(() => import("./pages/PaymentGatewayPage.jsx"));
const PaymentResultPage = lazy(() => import("./pages/PaymentResultPage.jsx"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));

const PageLoader = () => (
  <div className="d-flex justify-content-center align-items-center min-vh-100">
    <Spinner animation="border" variant="danger" />
  </div>
);

function App() {
  return (
    <Provider store={store}>
      <LanguageProvider>
        <BrowserRouter>
          <ToastContainer position="top-right" autoClose={2500} style={{ top: "88px" }} />
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<HomeTemplate />}>
                <Route index element={<HomePage />} />
                <Route path="detail/:id" element={<RoomDetailPage />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="admin" element={<AdminPage />} />
                <Route path="payment-gateway" element={<PaymentGatewayPage />} />
                <Route path="payment-result" element={<PaymentResultPage />} />
              </Route>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </LanguageProvider>
    </Provider>
  );
}

export default App;
