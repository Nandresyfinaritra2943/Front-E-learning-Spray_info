import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthContext from "../../AuthContext";
import { Users } from "lucide-react";
import Inscriptions from "../AdminInsidePage/AdminInscriptions";

export default function FormateurHomePage() {
  const user = JSON.parse(localStorage.getItem("user"));

  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  // const handleLogout = () => {
  //   logout();
  //   navigate("/signin");
  // }
  // HomePage.js

  const handleLogout = () => {
    logout(); // Supprime le token et l'utilisateur dans le state et localStorage

    // ✅ Méthode radicale pour vider l'historique récent
    // Ceci force l'oubli des pages sécurisées récemment visitées.

    // 1. Déplacer l'utilisateur à la racine
    window.history.pushState({}, "", "/");

    // 2. Remplacer l'entrée d'historique actuelle avec /signin
    // Cela remplace la page de la racine par /signin.
    // window.history.replaceState(null, "", "/signin");
    window.history.replaceState(null, "", "/");

    // 3. Forcer le rechargement de la page de connexion
    // C'est l'étape qui garantit que l'état sécurisé en cache ne s'affiche pas.
    window.location.reload();

    navigate("/");
    // 🚫 On n'utilise plus `Maps("/signin")`
  };

  // 🛠️ États pour l'image et l'utilisateur
  const [userImageUrl, setUserImageUrl] = useState(null);
  const [users, setUser] = useState(null);

  useEffect(() => {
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
  }, []);

  return (
    <>
      <div
        className="w-full p-6 rounded-2xl shadow-lg 
                        bg-gradient-to-br from-indigo-50 to-white 
                        dark:from-gray-900 dark:to-gray-800
                        flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6"
      >
        <div className="flex items-center gap-3">
          {/* <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-indigo-600 text-white text-2xl"> */}

          {userImageUrl ? (
            <img
              src={userImageUrl}
              alt="Profil de l'utilisateur"
              className="w-12 h-12 rounded-full object-cover border-2 border-blue-500 cursor-pointer hover:opacity-90 transition"
            />
          ) : (
            // Avatar par défaut si l'image n'est pas chargée ou n'existe pas
            <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center border-2 border-blue-500">
              <Users className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            </div>
          )}
          {/* </div> */}
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
              Bonjour, {user?.nom || "Utilisateur"}
            </h1>
            <p className="text-gray-600 dark:text-gray-300 text-sm sm:text-base">
              Rôle : <b>Formateur</b>
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="mt-2 sm:mt-0 bg-red-500 text-white px-5 py-2 rounded-xl font-medium shadow 
                      hover:bg-red-600 transition transform hover:scale-105"
        >
          Déconnexion
        </button>
      </div>
      <Inscriptions />
    </>
  );
}
