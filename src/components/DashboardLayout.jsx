import React, { useState, useEffect } from "react";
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
} from "lucide-react";
import { PlusCircle, FilePlus2 } from "lucide-react";
import { List, BookOpen, Files } from "lucide-react";

import HomePage from "../pages/AdminInsidePage/HomePages";
import NouveauForm from "../pages/AdminInsidePage/NouveauForm";
import ListageForm from "../pages/AdminInsidePage/Listeages";
import Messages from "../pages/AdminInsidePage/MessagesPage";
import Statistiques from "../pages/AdminInsidePage/Statistiques";

const mainLinks = [
  { Icon: Home, text: "Accueil", view: "home" },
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
      ${active ? "bg-blue-500 text-white" : "text-gray-900 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700"}
      ${expanded ? "justify-start space-x-4" : "justify-center"}
    `}
  >
    <Icon className={`w-6 h-6 ${expanded ? "shrink-0" : ""}`} />
    {expanded && <span className="whitespace-nowrap">{text}</span>}
  </button>
);

const DashboardLayout = () => {
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");
  const [isExpanded, setIsExpanded] = useState(true);
  const [view, setView] = useState("home");

  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    body.classList.remove("bg-gray-100", "bg-gray-900", "text-gray-900", "text-gray-100");

    if (theme === "dark") {
      root.classList.add("dark");
      body.classList.add("bg-gray-900", "text-gray-100");
    } else {
      root.classList.remove("dark");
      body.classList.add("bg-gray-100", "text-gray-900");
    }

    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light");

  // Gestion des vues :
  const renderView = () => {
    switch (view) {
      case "home": return <HomePage />
      case "nouveau": return <NouveauForm />
      case "listes": return <ListageForm />
      case "messages": return <Messages />
      case "statistiques": return <Statistiques />
      default: return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-md fixed top-0 left-0 right-0 z-50 h-16 flex items-center justify-between px-4">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            <Menu className="w-6 h-6 text-gray-800 dark:text-gray-200" />
          </button>
          <div>
            <span className="text-blue-600 dark:text-blue-400 text-xl font-bold tracking-widest">
              SprayAcad
            </span>
            <span className="text-gray-500 dark:text-gray-400 text-xs block -mt-1">
              MADAGASCAR
            </span>
          </div>
        </div>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
        >
          {theme === "dark" ? (
            <Sun className="w-6 h-6 text-yellow-400" />
          ) : (
            <Moon className="w-6 h-6 text-gray-500" />
          )}
        </button>

          <Link to="/" className="text-blue-700 hover:text-blue-900 font-medium flex ">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Retour
          </Link>

      </header>

      {/* Sidebar */}
      <aside
        className={`
          fixed top-16 left-0 h-[calc(100vh-4rem)] 
          bg-white dark:bg-gray-800 border-r border-gray-300 dark:border-gray-700 
          transition-all duration-300 flex flex-col justify-between
          ${isExpanded ? "w-60 px-4" : "w-20"}
        `}
      >
        <div className="flex flex-col space-y-2 mt-4">
          {mainLinks.map((link) => (
            <SidebarLink
              key={link.text}
              {...link}
              expanded={isExpanded}
              active={view === link.view}
              onClick={() => setView(link.view)}
            />
          ))}
          {isExpanded && <hr className="my-2 border-gray-300 dark:border-gray-600" />}
          {secondaryLinks.map((link) => (
            <SidebarLink
              key={link.text}
              {...link}
              expanded={isExpanded}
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
          ${isExpanded ? "lg:ml-60" : "lg:ml-20"}
        `}
      >
        {renderView()}
      </main>
    </div>
  );
};

export default DashboardLayout;