import { Outlet } from "react-router-dom";
import Footer from "../Footer/Footer.jsx";
import Header from "../Header/Header.jsx";
import ScrollProgress from "../common/ScrollProgress.jsx";
import FloatingConcierge from "../common/FloatingConcierge.jsx";
import CuteCursorEffect from "../common/CuteCursorEffect.jsx";
import LiveActivityPill from "../common/LiveActivityPill.jsx";

const HomeTemplate = () => {
  return (
    <div className="d-flex flex-column min-vh-100">
      <CuteCursorEffect />
      <ScrollProgress />
      <Header />
      <main className="flex-grow-1">
        <Outlet/>
      </main>
      <Footer />
      <LiveActivityPill />
      <FloatingConcierge />
    </div>
  );
};

export default HomeTemplate;
