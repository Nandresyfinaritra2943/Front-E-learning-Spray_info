import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthContext from "../../AuthContext";
import { Users } from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import ScrollToTopButton from "../../Acceuil Principal/ScrollToTopButton";

export default function HomePage() {
  const user = JSON.parse(localStorage.getItem("user"));
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  // 🛠️ États pour l'image et l'utilisateur
  const [userImageUrl, setUserImageUrl] = useState(null);
  const [users, setUser] = useState(null);

  const [stats, setStats] = useState({
    totalEtudiants: 0,
    totalEncaisse: 0,
    paiementsJour: 0,
  });

  const handleLogout = () => {
    logout(); // Supprime le token et l'utilisateur dans le state et localStorage

    // ✅ Méthode radicale pour vider l'historique récent
    // Ceci force l'oubli des pages sécurisées récemment visitées.

    // 1. Déplacer l'utilisateur à la racine
    window.history.pushState({}, "", "/");

    // 2. Remplacer l'entrée d'historique actuelle avec /signin
    // Cela remplace la page de la racine par /signin.
    window.history.replaceState(null, "", "/");

    // 3. Forcer le rechargement de la page de connexion
    // C'est l'étape qui garantit que l'état sécurisé en cache ne s'affiche pas.
    window.location.reload();

    navigate("/");
    // 🚫 On n'utilise plus `Maps("/signin")`
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        "https://127.0.0.1:8000/api/paiements/stats",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) throw new Error(`Erreur ${response.status}`);

      const data = await response.json();
      setStats({
        totalEtudiants: data.totalEtudiants,
        totalEncaisse: data.totalEncaisse,
        paiementsJour: data.paiementsJour,
      });
    } catch (error) {
      console.error(error);
      if (error.message.includes("401")) {
        logout();
        navigate("/signin");
      }
    }
  };

  useEffect(() => {
    fetchStats();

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
  // --- 🔒 GARDE-FOU DE SÉCURITÉ CONTRE LE BOUTON PRÉCÉDENT ---

  const formatNumber = (value) => {
    if (!value && value !== 0) return "";
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  };

  // Préparer les données pour le PieChart
  const pieData = [
    { name: "Étudiants inscrits", value: stats.totalEtudiants },
    { name: "Total encaissé", value: stats.totalEncaisse },
    { name: "Paiements du jour", value: stats.paiementsJour },
  ];

  const COLORS = ["#6366F1", "#10B981", "#F59E0B"]; // Indigo, Vert, Jaune

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      {/* ===== Header / Welcome ===== */}
      <div
        className="w-full p-6 rounded-2xl shadow-lg 
                      bg-gradient-to-br from-indigo-50 to-white 
                      dark:from-gray-900 dark:to-gray-800
                      flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6"
      >
        <div className="flex items-center gap-3">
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
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
              Bonjour, {user?.nom || "Utilisateur"}
            </h1>
            <p className="text-gray-600 dark:text-gray-300 text-sm sm:text-base">
              Rôle : <b>Administrateur</b>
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

      {/* ===== Stats rapides ===== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
        <div className="p-5 bg-indigo-600 rounded-2xl shadow-lg text-white flex flex-col justify-between">
          <p className="text-sm sm:text-base opacity-90">Étudiants inscrits</p>
          <h2 className="text-3xl sm:text-4xl font-bold mt-1 break-words">
            {formatNumber(stats.totalEtudiants)}
          </h2>
        </div>

        <div className="p-5 bg-green-600 rounded-2xl shadow-lg text-white flex flex-col justify-between">
          <p className="text-sm sm:text-base opacity-90">Total encaissé</p>
          <h2 className="text-3xl sm:text-4xl font-bold mt-1 break-words">
            {formatNumber(stats.totalEncaisse)} Ar
          </h2>
        </div>

        <div className="p-5 bg-yellow-500 rounded-2xl shadow-lg text-white flex flex-col justify-between">
          <p className="text-sm sm:text-base opacity-90">Paiements du jour</p>
          <h2 className="text-3xl sm:text-4xl font-bold mt-1 break-words">
            {formatNumber(stats.paiementsJour)}
          </h2>
        </div>
      </div>

      {/* ===== PieChart avec valeurs absolues ===== */}
      <div className="w-full h-96 bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4">
        <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
          Répartition des statistiques
        </h3>
        <ResponsiveContainer width="100%" height="85%">
          <PieChart>
            <Pie
              data={pieData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label={({ name, percent, index }) =>
                `${name}: ${(percent * 100).toFixed(0)}% (${formatNumber(
                  pieData[index].value
                )})`
              }
            >
              {pieData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip formatter={(value) => formatNumber(value)} />
            <Legend verticalAlign="bottom" height={36} />
          </PieChart>
        </ResponsiveContainer>
        <ScrollToTopButton />
      </div>
    </div>
  );
}
