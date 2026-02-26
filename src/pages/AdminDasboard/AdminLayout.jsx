import React, { useContext, useState, useEffect } from "react";
import AuthContext from "../../AuthContext";
import { Link } from "react-router-dom";
import {
  Home,
  Compass,
  Users,
  Menu,
  Sun,
  Moon,
  MessagesSquare,
  BarChart3,
  UserMinus,
} from "lucide-react";
import { PlusCircle, FilePlus2 } from "lucide-react";
import { List, BookOpen, Files } from "lucide-react";
import HomePage from "../AdminInsidePage/HomePages";
import Statistiques from "../AdminInsidePage/StatistiquePage";
import MessagePage from "../MessagePage";
import NouveauForm from "../AdminInsidePage/NouveauFormPage";
import ListagePage from "../AdminInsidePage/ListagePage";
import PendingUsers from "../AdminInsidePage/PendingUsers";

const mainLinks = [
  { Icon: Home, text: "Accueil", view: "home" },
  { Icon: UserMinus, text: "Approbation", view: "aprobation" },
  { Icon: PlusCircle, text: "Nouveau", view: "nouveau" },
  { Icon: List, text: "Listes", view: "listes" },
];

const secondaryLinks = [
  { Icon: BarChart3, text: "Statistiques", view: "statistiques" },
  { Icon: MessagesSquare, text: "Messages", view: "messages" },
];

// Composant pour chaque lien
const SidebarLink = ({ Icon, text, expanded, active, onClick }) => (
  <button
    onClick={onClick}
    className={`
      flex items-center w-full p-3 text-sm rounded-lg transition-colors duration-200
      ${
        active
          ? "bg-blue-500 text-white"
          : "text-gray-900 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700"
      }
      ${expanded ? "justify-start flex-col" : "justify-center"}
    `}
  >
    <Icon className={`w-6 h-6 ${expanded ? "shrink-0" : ""}`} />
    {expanded && <span className="whitespace-nowrap">{text}</span>}
  </button>
);

const AdminLayout = () => {
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");
  const [isExpanded, setIsExpanded] = useState(true);
  const [view, setView] = useState("home");

  // 🛠️ États pour l'image et l'utilisateur
  const [userImageUrl, setUserImageUrl] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // --- LOGIQUE DU THÈME (gardée intacte) ---
    const root = document.documentElement;
    const body = document.body;
    body.classList.remove(
      "bg-gray-100",
      "bg-gray-900",
      "text-gray-900",
      "text-gray-100"
    );

    if (theme === "dark") {
      root.classList.add("dark");
      body.classList.add("bg-gray-900", "text-gray-100");
    } else {
      root.classList.remove("dark");
      body.classList.add("bg-gray-100", "text-gray-900");
    }

    localStorage.setItem("theme", theme);

    // --- LOGIQUE DE L'UTILISATEUR ET DE L'IMAGE ---
    const storedUser = localStorage.getItem("user");
    console.log("Utilisateur stocké (Vérification) : ", storedUser); // Affichera la version stockée

    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);

      // 🛠️ IMPORTANT: Utiliser l'URL de base HTTP pour l'accès aux fichiers locaux
      const SYMFONY_URL = "http://127.0.0.1:8000";

      if (parsedUser.image_user) {
        const fullImageUrl = `${SYMFONY_URL}/uploads/${parsedUser.image_user}`;
        setUserImageUrl(fullImageUrl);

        console.log("URL de l'image construite : ", fullImageUrl);
      }
    }
  }, [theme]); // La dépendance [theme] est conservée

  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light");

  const { logout } = useContext(AuthContext);
  // const handleLogout = () => {
  //   logout();
  //   // Remplace l'entrée actuelle de l'historique
  //   navigate("/", { replace: true });
  // };

  const handleLogout = () => {
    logout(); // Supprime le token et l'utilisateur dans le state et localStorage

    // Méthode radicale pour vider l'historique récent
    // Ceci force l'oubli des pages sécurisées récemment visitées.

    // 1. Déplacer l'utilisateur à la racine
    window.history.pushState({}, "", "/");

    // 2. Remplacer l'entrée d'historique actuelle avec /signin
    // Cela remplace la page de la racine par /signin.
    window.history.replaceState(null, "", "/");

    // 3. Forcer le rechargement de la page de connexion
    // C'est l'étape qui garantit que l'état sécurisé en cache ne s'affiche pas.
    window.location.reload();

    // 🚫 On n'utilise plus `Maps("/signin")`
  };

  // Gestion des vues :
  const renderView = () => {
    switch (view) {
      case "home":
        return <HomePage />;
      case "aprobation":
        return <PendingUsers />;
      case "nouveau":
        return <NouveauForm />;
      case "listes":
        return <ListagePage />;
      case "messages":
        return <MessagePage />;
      case "statistiques":
        return <Statistiques />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-md fixed top-0 left-0 right-0 z-50 h-16">
        <div className="h-full flex items-center justify-between px-4">
          {/* LEFT SIDE (Inchangé) */}
          <div className="flex items-center gap-4">
            {/* Toggle Sidebar */}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              <Menu className="w-6 h-6 text-gray-800 dark:text-gray-200" />
            </button>

            {/* LOGO */}
            <img
              src="/images/images (37).jpeg"
              alt="SprayAcad Logo"
              className="h-10 w-auto rounded-md object-contain hover:scale-105 transition-transform"
            />
          </div>

          {/* RIGHT SIDE (MODIFIÉ) */}
          <div className="flex items-center gap-4">
            {/* 🛠️ NOUVEAU: IMAGE DE PROFIL / AVATAR */}
            {userImageUrl ? (
              <img
                src={userImageUrl}
                alt="Profil de l'utilisateur"
                className="w-8 h-8 rounded-full object-cover border-2 border-blue-500 cursor-pointer hover:opacity-90 transition"
              />
            ) : (
              // Avatar par défaut si l'image n'est pas chargée ou n'existe pas
              <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center border-2 border-blue-500">
                <Users className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              </div>
            )}

            {/* THEME SWITCH (Inchangé) */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition"
            >
              {theme === "dark" ? (
                <Sun className="w-6 h-6 text-yellow-400" />
              ) : (
                <Moon className="w-6 h-6 text-gray-600" />
              )}
            </button>

            {/* LOGOUT (Inchangé) */}
            <Link
              onClick={handleLogout}
              to="/signin"
              className="flex items-center gap-1 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 font-medium px-3 py-1.5 rounded-md bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 transition"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              Déconnexion
            </Link>
          </div>
        </div>
      </header>
      <aside
        className={`
          fixed top-16 left-0 h-[calc(100vh-4rem)] z-40
          bg-white dark:bg-gray-800 border-r border-gray-300 dark:border-gray-700 
          transition-all duration-300 flex flex-col justify-between
          ${isExpanded ? "w-30 px-4" : "w-20"}
          ${isExpanded ? "block" : "hidden"} 
          lg:block
        `}
      >
        <div className="flex flex-col space-y-2 mt-4">
          {mainLinks.map((link) => (
            <SidebarLink
              key={link.text}
              {...link}
              expanded={isExpanded || window.innerWidth >= 1024}
              active={view === link.view}
              onClick={() => setView(link.view)}
            />
          ))}
          {(isExpanded || window.innerWidth >= 1024) && (
            <hr className="my-2 border-gray-300 dark:border-gray-600" />
          )}
          {secondaryLinks.map((link) => (
            <SidebarLink
              key={link.text}
              {...link}
              expanded={isExpanded || window.innerWidth >= 1024}
              active={view === link.view}
              onClick={() => setView(link.view)}
            />
          ))}
        </div>
      </aside>

      {/* Contenu principal */}
      <main
        className={`
        mt-16 p-6 transition-all duration-300 
        ml-0
        ${isExpanded ? "lg:ml-60" : "lg:ml-20"}
        overflow-auto
      `}
      >
        {renderView()}
      </main>
    </div>
  );
};

export default AdminLayout;
