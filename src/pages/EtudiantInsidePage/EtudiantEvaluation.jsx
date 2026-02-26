import React, { useState, useEffect } from "react";
import apiLivrable from "../../apiLivrable";

export default function LivrableUpload() {
  const [file, setFile] = useState(null);
  const [titre, setTitre] = useState("");
  const [status, setStatus] = useState("");
  const [projets, setProjets] = useState([]); 
  const [selectedProjet, setSelectedProjet] = useState(""); 

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    apiLivrable
      .get("/projet/etudiant", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => {
        setProjets(res.data);
      })
      .catch((err) => {
        console.error("Erreur récupération projets :", err);
      });
  }, []);

  const handleFileChange = (e) => setFile(e.target.files[0]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("");

    if (!file || !titre || !selectedProjet) {
      setStatus("⚠️ Veuillez remplir tous les champs !");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setStatus("Vous devez être connecté !");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("titreLivrable", titre);
    formData.append("idProjet", selectedProjet);

    console.log("✅ Données envoyées :", Object.fromEntries(formData.entries()));

    try {
      const response = await apiLivrable.post("/livrable/upload", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStatus(`✅ ${response.data.message}`);
      setFile(null);
      setTitre("");
      setSelectedProjet("");
    } catch (error) {
      console.error("Erreur Axios :", error);
      setStatus(
        error.response?.data?.message ||
          "Erreur lors de l’envoi du livrable ❌"
      );
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md max-w-lg mx-auto dark:bg-gray-700">
      <h2 className="text-xl font-bold mb-4">📦 Envoyer un livrable</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Titre du livrable"
          className="w-full border p-2 rounded mb-3 dark:bg-gray-600"
          value={titre}
          onChange={(e) => setTitre(e.target.value)}
        />

        <select
          className="w-full border p-2 rounded mb-3 dark:bg-gray-600"
          value={selectedProjet}
          onChange={(e) => setSelectedProjet(e.target.value)}
        >
          <option value="">-- Choisir un projet --</option>
          {projets.map((p) => (
            <option key={p.idProjet} value={p.idProjet}>
              {p.titreProjet}
            </option>
          ))}
        </select>

        <input
          type="file"
          accept=".zip,.rar,.7z"
          className="w-full mb-3"
          onChange={handleFileChange}
        />

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          Envoyer
        </button>
      </form>

      {status && <p className="mt-3 text-sm text-gray-700">{status}</p>}
    </div>
  );
}
