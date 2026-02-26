import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./Acceuil Principal/Header";
import Footer from "./Acceuil Principal/Footer";
import HomePage from "./pages/HomePage";
import ContactPage from "./pages/ContactPage";
import Formations from "./pages/Formations";
import ScrollToTopButton from "./Acceuil Principal/ScrollToTopButton";

import LoginPage from "./pages/LoginPage"; 
import RegisterPage from "./pages/RegisterPage"; 
import HeaderConnexion from "./pages/headerConnexion";
import { AuthProvider } from "./AuthContext";
import DashboardPage from "./pages/DashboardPage";
import AdminDashboard from "./pages/AdminDasboard/AdminDashboard";
import EtudiantDashboard from "./pages/EtudiantDashboard/EtudiantDashboard";
import FormateurDashboard from "./pages/FormateurDashboard/FormateurDashboard";
import Catalogue from "./pages/Catalogues";
import InscriptionForm from "./pages/InscriptionForm";
import WaitingApproval from "./pages/WaitingApproval";

function App () {
  return (
    <AuthProvider>
      <Router>
        <Routes>

          <Route
            path="/"
            element={
              <>
                <Header />
                <section id="Acceuil"><HomePage /></section>
                <section id="Formation"><Catalogue /></section>
                <section id="Contact"><ContactPage /></section>
                <Footer />
                <ScrollToTopButton />
              </>
            }
          />

          <Route path="/signin" element={<LoginPage />} />
          <Route path="/signup" element={<RegisterPage />} />

          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/dashboard/admin" element={<AdminDashboard />} />
          <Route path="/dashboard/etudiant" element={<EtudiantDashboard />} />
          <Route path="/dashboard/formateur" element={<FormateurDashboard />} />

          <Route path="/catalogue" element={<Catalogue />} />
          <Route path="/inscription" element={<InscriptionForm />} />
          <Route path="/waiting-approval" element={<WaitingApproval />} />

        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;