import React, { useEffect, useState } from "react";
import api from "../../api";

export default function EvaluationResult() {
  const [evaluations, setEvaluations] = useState([]);

  useEffect(() => {
    fetchEvaluations();
  }, []);

  const fetchEvaluations = async () => {
    try {
      const res = await api.get("/evaluation/all");
      setEvaluations(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 ">
      <h1 className="text-2xl font-bold mb-4">📊 Résultats des Évaluations</h1>

      <table className="w-full border border-gray-300 dark:border-gray-700 ">
        <thead className="bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-700">
          <tr className="bg-gray-100">
            <th className="border p-2">Étudiant</th>
            <th className="border p-2">Projet</th>
            <th className="border p-2">Livrable</th>
            <th className="border p-2">Note</th>
            <th className="border p-2">Commentaire</th>
            <th className="border p-2">Fichier</th>
          </tr>
        </thead>
        <tbody className=" bg-white dark:bg-gray-700 " >
          {evaluations.map((e) => (
            <tr key={e.idEvaluation}
              className="border-t border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600"
            >
              <td className="border p-2">{e.nomEtudiant}</td>
              <td className="border p-2">{e.titreProjet}</td>
              <td className="border p-2">{e.titreLivrable}</td>
              <td className="border p-2 font-semibold text-blue-600">
                {e.note}/20
              </td>
              <td className="border p-2">{e.commentaire}</td>
              <td className="border p-2">
                <a
                  href={`https://127.0.0.1:8000${e.fichier}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-500 underline"
                >
                  📂 Télécharger
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
