import { Outlet } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import Header from "../../../components/common/Header.jsx";
import Footer from "../../../components/common/Footer.jsx";
import "./CustomerLayout.css";

const CustomerLayout = () => (
  <div className="customer-shell">
    <Header />
    <ToastContainer />
    <main className="customer-main">
      <Outlet />
    </main>
    <Footer />
  </div>
);

export default CustomerLayout;
