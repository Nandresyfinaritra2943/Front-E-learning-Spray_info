import React, { useEffect, useState } from "react";
import api from "../../api"; // Ton instance axios configurée
import { FileText, PlayCircle, Download, ExternalLink } from "lucide-react"; // Si tu as lucide-react, sinon utilise des emojis

const ListeCours = () => {
  const [cours, setCours] = useState([]);
  const [loading, setLoading] = useState(true);
  const URL_BASE_FICHIER = "http://127.0.0.1:8000/uploads/cours/";

  useEffect(() => {
    const fetchCours = async () => {
      try {
        const response = await api.get("/cours/etudiant/mes-cours");
        setCours(response.data);
      } catch (error) {
        console.error("Erreur lors de la récupération des cours:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCours();
  }, []);

  if (loading)
    return <div className="text-center p-10">Chargement des contenus...</div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-8 text-gray-800 border-b pb-4">
        Bibliothèque de Formations
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cours.map((item) => {
          const isVideo = item.fichierPathCours.endsWith(".mp4");

          return (
            <div
              key={item.idCours}
              className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow border border-gray-100"
            >
              {/* Header de la carte */}
              <div className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-1 rounded">
                      {item.formation?.titreForm ||
                        item.module?.titreMod ||
                        "Général"}
                    </span>
                    <h2 className="text-xl font-bold mt-2 text-gray-900 leading-tight">
                      {item.titreCours.replace(/"/g, "")}
                    </h2>
                  </div>
                  <div className="ml-4">
                    {isVideo ? (
                      <PlayCircle className="text-red-500" size={32} />
                    ) : (
                      <FileText className="text-blue-500" size={32} />
                    )}
                  </div>
                </div>

                {/* Aperçu / Type de fichier */}
                <p className="text-sm text-gray-500 mt-4 flex items-center">
                  <span className="font-mono">
                    {item.fichierPathCours.split("-").pop()}
                  </span>
                </p>

                {/* Actions */}
                <div className="mt-6 flex gap-3">
                  <a
                    href={`${URL_BASE_FICHIER}${item.fichierPathCours}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 bg-gray-800 text-white py-2 rounded-lg hover:bg-black transition-colors"
                  >
                    <ExternalLink size={18} />
                    Voir
                  </a>
                  <a
                    href={`${URL_BASE_FICHIER}${item.fichierPathCours}`}
                    download
                    className="flex items-center justify-center bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <Download size={18} />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {cours.length === 0 && (
        <div className="text-center text-gray-500 mt-20">
          Aucun cours n'a été publié pour le moment.
        </div>
      )}
    </div>
  );
};

export default ListeCours;
