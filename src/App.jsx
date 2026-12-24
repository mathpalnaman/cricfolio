import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import usePageTransition from "./usePageTransition";
import Navbar from "./components/Navbar";
import TabBar from "./components/TabBar";
import Footer from "./components/Footer";
import Landing from "./components/Landing";
import Tournaments from "./components/Tournaments";
import TournamentDetails from "./components/TournamentDetails";
import Manage from "./components/Manage";
import TournamentForm from "./components/TournamentForm";
import PlayerForm from "./components/PlayerForm";
import Matches from "./components/Matches";
import Leaderboard from "./components/Leaderboard";
import About from "./components/About";
import ContactUs from "./components/ContactUs";
import NotFound from "./components/NotFound";

function Pages() {
  const location = usePageTransition();
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes location={location}>
          <Route path="/" element={<Landing />} />
          <Route path="/tournaments" element={<Tournaments />} />
          <Route path="/tournaments/:id" element={<TournamentDetails />} />
          <Route path="/tournaments/:id/manage" element={<Manage />} />
          <Route path="/host" element={<TournamentForm />} />
          <Route path="/playerform" element={<PlayerForm />} />
          <Route path="/matches" element={<Matches />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<ContactUs />} />

          {/* old links */}
          <Route path="/playerregistration" element={<Navigate to="/tournaments" replace />} />
          <Route path="/tournamentregistration" element={<Navigate to="/host" replace />} />
          <Route path="/tournamentform" element={<Navigate to="/host" replace />} />
          <Route path="/services" element={<Navigate to="/about" replace />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <TabBar />
      <img src="/images/leather-ball.webp" alt="" width="320" height="321" className="wipe-ball" />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <HashRouter>
        <Pages />
      </HashRouter>
    </MotionConfig>
  );
}
