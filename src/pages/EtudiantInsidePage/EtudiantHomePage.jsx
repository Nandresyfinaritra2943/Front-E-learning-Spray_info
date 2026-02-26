import React, { useContext, useEffect, useState } from "react";
import api from "../../api";
import jsPDF from "jspdf";
import { useNavigate } from "react-router-dom";
import AuthContext from "../../AuthContext";

export default function ProjetsEtudiant() {
  const [projets, setProjets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user"));

  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  // 🛠️ États pour l'image et l'utilisateur
  const [userImageUrl, setUserImageUrl] = useState(null);
  const [users, setUser] = useState(null);

  useEffect(() => {
    const fetchProjets = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Vous devez être connecté pour voir vos projets !");
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/projet/etudiant", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setProjets(response.data);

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
      } catch (err) {
        console.error(err);
        setError(
          err.response?.data?.message ||
            "Erreur lors de la récupération des projets."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProjets();
  }, []);

  // Génération PDF propre et structurée
  const generatePDF = () => {
    const doc = new jsPDF("p", "mm", "a4");
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 15;
    let y = 30;

    // 🧾 Titre principal
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("Liste des Projets de l'Étudiant", pageWidth / 2, 20, {
      align: "center",
    });

    // 🔹 Boucle sur les projets
    projets.forEach((projet, index) => {
      if (y > 270) {
        doc.addPage();
        y = 30;
      }

      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text(`Projet ${index + 1}: ${projet.titreProjet}`, margin, y);
      y += 8;

      doc.setFontSize(12);
      doc.setFont("helvetica", "normal");
      doc.text("Description :", margin, y);
      y += 6;

      // Découpe automatique de texte long
      const descriptionLines = doc.splitTextToSize(
        projet.descriptionProjet || "Aucune description",
        pageWidth - margin * 2
      );
      doc.text(descriptionLines, margin + 10, y);
      y += descriptionLines.length * 6 + 4;

      if (projet.formation) {
        doc.text(
          `Formation : ${projet.formation.titreFormation || "Non spécifiée"}`,
          margin + 10,
          y
        );
        y += 6;
      }

      if (projet.module) {
        doc.text(
          `Module : ${projet.module.titreMod || "Non spécifié"}`,
          margin + 10,
          y
        );
        y += 6;
      }

      doc.setDrawColor(200);
      doc.line(margin, y, pageWidth - margin, y); // ligne de séparation
      y += 10;
    });

    // 🖋️ Pied de page
    const date = new Date().toLocaleDateString("fr-FR");
    doc.setFontSize(10);
    doc.text(`Généré automatiquement le ${date}`, pageWidth / 2, 290, {
      align: "center",
    });

    doc.save("Projets_Etudiant.pdf");
  };

  if (loading) return <p>Chargement des projets...</p>;
  if (error) return <p className="text-red-500">{error}</p>;
  if (!projets.length) return <p>Aucun projet trouvé.</p>;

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

    navigate("/");
    // 🚫 On n'utilise plus `Maps("/signin")`
  };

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
              Rôle : <b>Etudiant</b>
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

      <div>
        <div className="flex justify-between items-center mt-20 mb-4">
          <h2 className="text-2xl font-bold">📄 Mes Projets</h2>
          <button
            onClick={generatePDF}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Télécharger en PDF
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {projets.map((projet) => (
            <div
              key={projet.idProjet}
              className="bg-white rounded-xl shadow p-4 dark:bg-gray-600 "
            >
              <h3 className="font-bold text-lg dark:text-gray-50">
                {projet.titreProjet}
              </h3>
              <p className="text-gray-700 mt-2 dark:text-gray-50">
                {projet.descriptionProjet}
              </p>
              {projet.formation && (
                <p className="text-sm text-blue-500 mt-2">
                  Formation : {projet.formation.titreFormation}
                </p>
              )}
              {projet.module && (
                <p className="text-sm text-green-500 mt-2">
                  Module : {projet.module.titreMod}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
