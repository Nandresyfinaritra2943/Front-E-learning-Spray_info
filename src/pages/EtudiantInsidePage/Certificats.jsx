import React, { useEffect, useState } from "react";
import api from "../../api";
import { FileText, Download } from "lucide-react";

export default function Certificat() {
  const [certificats, setCertificats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCertificats = async () => {
      try {
        const response = await api.get("/certificats");
        setCertificats(response.data);
      } catch (error) {
        console.error("Erreur lors du chargement des certificats :", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCertificats();
  }, []);

  if (loading) {
    return <p className="text-center mt-10">Chargement des certificats...</p>;
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-blue-600 mb-5">
        🎓 Mes Certificats
      </h1>

      {certificats.length === 0 ? (
        <p className="text-gray-500">Aucun certificat disponible pour le moment.</p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {certificats.map((certif) => (
            <div
              key={certif.idCertificat}
              className="bg-white rounded-2xl shadow-lg p-5 border border-blue-100 hover:shadow-2xl transition-all duration-300  dark:border-gray-600 dark:bg-gray-700"
            >
              <div className="flex items-center mb-3">
                <FileText className="text-blue-500 w-6 h-6 mr-2" />
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                  {certif.projet || "Projet inconnu"}
                </h2>
              </div>

              <p className="text-sm text-gray-600 mb-2 dark:text-gray-200">
                <strong>Date :</strong> {certif.dateEmission || "Non définie"}
              </p>

              <p className="text-sm text-gray-600 mb-4 dark:text-gray-200">
                <strong>Note :</strong> {certif.note}/20
              </p>

              <a
                href={`https://127.0.0.1:8000${certif.fichier}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-xl transition-all"
              >
                <Download className="w-4 h-4 mr-2" />
                Voir / Télécharger
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
