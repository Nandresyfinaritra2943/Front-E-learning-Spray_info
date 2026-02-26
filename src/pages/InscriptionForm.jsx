import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api"; 

export default function InscriptionForm() {
  const navigate = useNavigate();
  const { state } = useLocation(); // contient { idFormation || idModule, typeInscription }

  const [modeInscription, setModeInscription] = useState(state?.modeInscription || "en ligne");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  if (!state) {
    return <p>Aucune donnée d’inscription trouvée.</p>;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.error("❌ Aucun token trouvé dans le localStorage.");
        setMessage("Erreur : utilisateur non authentifié.");
        setLoading(false);
        return;
      }

      const headers = { Authorization: `Bearer ${token}` };

      // ✅ Crée un objet avec SEULEMENT les champs attendus par Symfony
      const data = {};
      if (state.idFormation) data.idFormation = state.idFormation;
      if (state.idModule) data.idModule = state.idModule;
      data.modeInscription = modeInscription;

      console.log("📤 Données envoyées au backend :", data);

      const response = await api.post("/inscription/create", data, { headers });

      console.log("✅ Réponse du backend :", response.data);
      setMessage("✅ Inscription effectuée avec succès !");
      // setTimeout(() => navigate("/profil"), 2000);
      setTimeout(() => navigate("/dashboard/etudiant"), 2000);
    } catch (err) {
      // 🔍 Log complet pour comprendre la vraie erreur
      if (err.response) {
        console.error("❌ Erreur backend :", err.response.data);
        console.error("Status HTTP :", err.response.status);
        setMessage(`Erreur : ${err.response.data.message || "échec de l’inscription."}`);
      } else {
        console.error("❌ Erreur réseau ou Axios :", err.message);
        setMessage("Erreur réseau : impossible de contacter le serveur.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto bg-white shadow-lg rounded-2xl p-6 mt-10">
      <h2 className="text-2xl font-bold mb-4 text-center">
        Inscription à {state.typeInscription}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {state.idFormation && (
          <div>
            <label className="block text-gray-700">ID Formation :</label>
            <input
              type="text"
              value={state.idFormation}
              disabled
              className="w-full border rounded p-2 bg-gray-100"
            />
          </div>
        )}

        {state.idModule && (
          <div>
            <label className="block text-gray-700">ID Module :</label>
            <input
              type="text"
              value={state.idModule}
              disabled
              className="w-full border rounded p-2 bg-gray-100"
            />
          </div>
        )}

        <div>
          <label className="block text-gray-700">Mode d’inscription :</label>
          <select
            value={modeInscription}
            onChange={(e) => setModeInscription(e.target.value)}
            className="w-full border rounded p-2"
          >
            <option value="en ligne">En ligne</option>
            <option value="présentiel">Présentiel</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
        >
          {loading ? "Envoi en cours..." : "Valider l’inscription"}
        </button>
      </form>

      {message && <p className="mt-4 text-center text-gray-700">{message}</p>}
    </div>
  );
}