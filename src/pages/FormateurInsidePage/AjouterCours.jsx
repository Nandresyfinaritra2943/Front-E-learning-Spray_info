import React, { useEffect, useState } from "react";
import api from "../../api";
import Swal from "sweetalert2";

function AjouterCours() {
  const [formData, setFormData] = useState({
    titre: "",
    file: "",
    idFormation: "",
    idModule: "",
  });
  const [idFormations, setIdFormations] = useState([]);
  const [idModules, setIdModules] = useState([]);
  const [status, setStatus] = useState({ message: "", type: "" });

  const formationSelected = formData.idFormation !== "";
  const moduleSelected = formData.idModule !== "";

  const fetchIdFormation = async () => {
    try {
      const res = await api.get("/projet/idformation");

      const formations = res.data.idFormation.map((id, index) => ({
        id,
        titre: res.data.titreFormation[index],
      }));
      console.log("idFormations reçues : ", formations);

      setIdFormations(formations); // ⚠️ ton backend retourne { idFormation: [...] }
    } catch (error) {
      console.error("Erreur : ", error);
    }
  };

  const fetchIdModule = async () => {
    try {
      const res = await api.get("/projet/idmodule");

      const modules = res.data.idModules.map((id, index) => ({
        id,
        titre: res.data.titreModules[index],
      }));
      console.log("idModule recu avec titre : ", modules);

      setIdModules(modules);
    } catch (error) {
      console.error("Erreur : ", error);
    }
  };

  useEffect(() => {
    fetchIdFormation();
    fetchIdModule();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");
    if (!token) {
      return Swal.fire({
        /* ... votre code Swal existant ... */
      });
    }

    // --- PRÉPARATION DU FORM DATA ---
    const dataToSend = new FormData();
    dataToSend.append("titre", formData.titre);
    dataToSend.append("fichier", formData.file); // 'fichier' doit correspondre au nom dans Symfony

    if (formData.idFormation)
      dataToSend.append("formation_id", formData.idFormation);
    if (formData.idModule) dataToSend.append("module_id", formData.idModule);

    // --- ANIMATION SWAL ---
    Swal.fire({
      title: "Traitement en cours...",
      html: '<div id="progress" style="height:10px; width:100%; background:#ddd; margin-top:10px;"><div id="bar" style="height:10px; width:0%; background:#3b82f6;"></div></div>',
      allowOutsideClick: false,
      didOpen: () => {
        let bar = Swal.getHtmlContainer().querySelector("#bar");
        let width = 0;
        const timerInterval = setInterval(() => {
          width += 1;
          if (width <= 95) bar.style.width = width + "%";
        }, 50);
        Swal.showLoading();
      },
    });

    try {
      const response = await api.post(
        "/cours/add", // Assurez-vous que l'URL est la bonne
        dataToSend,
        {
          headers: {
            // "Content-Type" n'est pas nécessaire, Axios le met tout seul avec FormData
            Authorization: `Bearer ${token}`,
          },
        }
      );

      Swal.fire({
        title: "Succès 🎉",
        text: "Cours ajouté avec succès.",
        icon: "success",
        confirmButtonColor: "#16a34a",
      });

      // Reset du formulaire
      setFormData({ titre: "", file: null, idFormation: "", idModule: "" });
    } catch (error) {
      console.error(error);
      Swal.fire({
        title: "Erreur",
        text:
          error.response?.data?.error ||
          "Une erreur est survenue lors de l'upload.",
        icon: "error",
        confirmButtonColor: "#dc2626",
      });
    }
  };

  return (
    <div className="p-8 max-w-2xl mx-auto bg-white rounded-2xl shadow-lg dark:bg-gray-800">
      <h2 className="text-3xl font-bold mb-6 text-gray-800 dark:text-white text-center">
        Ajouter un Nouveau Cours
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Champ Titre */}
        <div>
          <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">
            Titre du Cours <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="titre"
            value={formData.titre}
            onChange={handleChange}
            placeholder="Ex: Cours React Avancé"
            required
            className="w-full p-3 border rounded-lg focus:ring focus:ring-blue-300 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          />
        </div>

        {/* Champ Fichier */}
        <div>
          <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">
            Fichier (PDF ou Vidéo) <span className="text-red-500">*</span>
          </label>
          <input
            type="file"
            name="fichier"
            accept="application/pdf,video/mp4"
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, file: e.target.files[0] }))
            }
            required
            className="w-full p-3 border rounded-lg focus:ring focus:ring-blue-300 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          />
        </div>

        {/* Champ Formation */}
        <div>
          <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">
            ID Formation (optionnel)
          </label>

          <select
            name="idFormation"
            value={formData.idFormation}
            onChange={handleChange}
            disabled={moduleSelected}
            className={`w-full p-3 border rounded-lg focus:ring focus:ring-blue-300 
                  ${moduleSelected ? "bg-gray-200 cursor-not-allowed" : ""}
                  dark:bg-gray-700 dark:border-gray-600 dark:text-white`}
          >
            <option value="">-- Sélectionner une formation --</option>

            {idFormations.map((formation) => (
              <option key={formation.id} value={formation.id}>
                {formation.titre}
              </option>
            ))}
          </select>
        </div>

        {/* Champ Module */}
        <div>
          <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">
            ID Module (optionnel)
          </label>

          <select
            name="idModule"
            value={formData.idModule}
            onChange={handleChange}
            disabled={formationSelected}
            className={`w-full p-3 border rounded-lg focus:ring focus:ring-blue-300 
              ${formationSelected ? "bg-gray-200 cursor-not-allowed" : ""}
              dark:bg-gray-700 dark:border-gray-600 dark:text-white`}
          >
            <option value="">-- Sélectionner un module --</option>

            {idModules.map((module) => (
              <option key={module.id} value={module.id}>
                {module.titre}
              </option>
            ))}
          </select>
        </div>

        {/* Message d'état */}
        {status.message && (
          <div
            className={`p-3 text-center rounded-lg ${
              status.type === "success"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {status.message}
          </div>
        )}

        {/* Bouton */}
        <button
          type="submit"
          className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-all"
        >
          Ajouter le Cours
        </button>
      </form>
    </div>
  );
}
export default AjouterCours;
