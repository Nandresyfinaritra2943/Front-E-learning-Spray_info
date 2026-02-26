import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function InscriptionEtudiant() {
  const [formations, setFormations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const normalizeId = (f) => f?.idFormation ?? f?.id ?? f?.iden ?? null;
  const getImageUrl = (img) =>
    img && typeof img === "string"
      ? img.startsWith("http")
        ? img
        : `http://127.0.0.1:8000/uploads/${img}`
      : null;
  const fmtDate = (d) => {
    if (!d) return "";
    const dt = new Date(d);
    if (isNaN(dt.getTime())) return String(d).split("T")[0];
    return dt.toLocaleDateString("fr-FR");
  };

  // Charger les formations depuis le backend
  useEffect(() => {
    const fetchFormations = async () => {
      setLoading(true);
      setError(null);
      try {
        // si besoin d'un token : const token = localStorage.getItem('token'); et ajouter headers
        const res = await api.get("/formations");
        setFormations(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Erreur récupération formations : ", err);
        setError("Erreur lors du chargement des formations");
        setFormations([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFormations();
  }, []);

  // Fonction d’inscription
  const handleInscription = async (formation) => {
    try {
      const id = normalizeId(formation);
      if (!id) {
        alert("Impossible d'identifier la formation.");
        return;
      }
      await api.post("/inscription", { formationId: id });
      alert("Inscription réussie !");
      navigate("/dashboard-etudiant");
    } catch (err) {
      console.error(err);
      alert("Erreur lors de l’inscription");
    }
  };

  if (loading) return <p>Chargement des formations...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">S’inscrire à une formation</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {formations.map((formation) => {
          const imageUrl =
            getImageUrl(
              formation.imageForm ?? formation.image ?? formation.imageFormulaire
            ) || null;
          return (
            <div
              key={normalizeId(formation) ?? JSON.stringify(formation)}
              className="border rounded-xl p-4 shadow-md flex flex-col"
            >
              <div className="w-full h-48 mb-3 overflow-hidden rounded-lg bg-gray-100">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={formation.titreForm ?? formation.titre ?? "Formation"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 italic">
                    Pas d'image
                  </div>
                )}
              </div>

              <h2 className="text-xl font-semibold mb-2">
                {formation.titreForm ?? formation.titre ?? "Titre non défini"}
              </h2>

              <p className="text-gray-700 mb-2 line-clamp-4">
                {formation.descriptionForm ??
                  formation.description ??
                  formation.resume ??
                  ""}
              </p>

              <div className="mt-auto">
                <div className="text-sm text-gray-600 mb-2">
                  <div>
                    <strong>Durée :</strong>{" "}
                    {formation.dureeForm ?? formation.duree ?? "—"}
                  </div>
                  <div>
                    <strong>Prix :</strong>{" "}
                    {formation.prixForm ?? formation.prix ?? "—"} Ar
                  </div>
                  <div>
                    <strong>Date d’entrée :</strong>{" "}
                    {fmtDate(formation.dateEntreForm ?? formation.dateEntre ?? formation.date)}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleInscription(formation)}
                    className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600"
                  >
                    S'inscrire
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
