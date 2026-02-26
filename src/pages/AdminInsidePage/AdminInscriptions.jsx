import React, { useEffect, useState } from "react";
import axios from "axios";

const Inscriptions = () => {
  const [inscriptions, setInscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // 👉 Nouveau state pour filtrage
  const [filterType, setFilterType] = useState("all"); // all | formation | module
  const [searchQuery, setSearchQuery] = useState(""); // recherche texte

  useEffect(() => {
    const fetchInscriptions = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setMessage("Erreur : utilisateur non authentifié.");
          setLoading(false);
          return;
        }

        const headers = { Authorization: `Bearer ${token}` };
        const response = await axios.get(
          "https://127.0.0.1:8000/api/inscription/list",
          { headers }
        );

        setInscriptions(response.data);
      } catch (error) {
        setMessage("Impossible de charger les inscriptions.");
      } finally {
        setLoading(false);
      }
    };

    fetchInscriptions();
  }, []);

  if (loading) return <p>Chargement des inscriptions...</p>;
  if (message) return <p className="text-red-500">{message}</p>;
  if (inscriptions.length === 0)
    return <p>Aucune inscription trouvée dans la base.</p>;

  // -------------------------------------
  // 📌 FILTRAGE
  // -------------------------------------
  const filtered = inscriptions.filter((item) => {
    // Filtre formation/module
    if (filterType === "formation" && !item.formation) return false;
    if (filterType === "module" && !item.module) return false;

    // Filtre recherche texte (titre ou nom étudiant)
    const search = searchQuery.toLowerCase();

    const titre = item.formation
      ? item.formation.titreForm.toLowerCase()
      : item.module.titreMod.toLowerCase();

    const nom = item.utilisateur.nom.toLowerCase();

    return titre.includes(search) || nom.includes(search);
  });

  return (
    <section className="p-6">
      <h2 className="text-2xl font-bold text-center mb-6">
        📋 Liste complète des Inscriptions
      </h2>

      {/* -------------------------------------
          BARRE DE FILTRES
      ------------------------------------- */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        
        {/* Filtre par type */}
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="p-3 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
        >
          <option value="all">Tous</option>
          <option value="formation">Formations</option>
          <option value="module">Modules</option>
        </select>

        {/* Recherche */}
        <input
          type="text"
          placeholder="Rechercher (titre ou nom étudiant)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 p-3 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
        />
      </div>

      {/* -------------------------------------
          LISTE FILTRÉE
      ------------------------------------- */}
      <div className="grid md:grid-cols-2 gap-6">
        {filtered.map((item, index) => (
          <div
            key={index}
            className="bg-white p-5 rounded-2xl shadow-lg hover:shadow-xl transition dark:bg-gray-600"
          >
            {item.formation ? (
              <>
                <h3 className="text-xl font-semibold text-blue-600 mb-2">
                  {item.formation.titreForm}
                </h3>
                <p className="text-gray-600 dark:text-gray-200">Type : Formation</p>
              </>
            ) : (
              <>
                <h3 className="text-xl font-semibold text-green-600 mb-2">
                  {item.module.titreMod}
                </h3>
                <p className="text-gray-600 dark:text-gray-200">Type : Module</p>
              </>
            )}

            <div className="mt-4 text-sm text-gray-500 dark:text-gray-100">
              <p>👤 Étudiant : {item.utilisateur.nom}</p>
              <p>📧 {item.utilisateur.email}</p>
              <p>📞 {item.utilisateur.Telephone}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Inscriptions;