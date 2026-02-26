import React, { useEffect, useState } from "react";
import api from "../../api";
import Swal from "sweetalert2";

function AjouterProjet() {
  const [formData, setFormData] = useState({
    titreProjet: "",
    descriptionProjet: "",
    idFormation: "",
    idModule: "",
  });

  const [status, setStatus] = useState({ message: "", type: "" });
  const [idFormations, setIdFormations] = useState([]);
  const [idModules, setIdModules] = useState([]);

  const formationSelected = formData.idFormation !== "";
  const moduleSelected = formData.idModule !== "";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      return Swal.fire({
        title: "Non connecté",
        text: "Connectez-vous pour ajouter un projet.",
        icon: "warning",
        confirmButtonColor: "#f59e0b",
      });
    }

    let timerInterval;

    Swal.fire({
      title: "Traitement en cours...",
      html: '<div id="progress" style="height:10px; width:100%; background:#ddd; margin-top:10px;"><div id="bar" style="height:10px; width:0%; background:#3b82f6;"></div></div>',
      timer: 1500,
      allowOutsideClick: false,
      didOpen: () => {
        let bar = Swal.getHtmlContainer().querySelector("#bar");
        let width = 0;

        timerInterval = setInterval(() => {
          width += 3;
          bar.style.width = width + "%";
        }, 45);
      },
      willClose: () => {
        clearInterval(timerInterval);
      },
    });

    try {
      const response = await api.post("/projet/create", formData, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      Swal.fire({
        title: "Succès 🎉",
        text: "Projet ajouté avec succès.",
        icon: "success",
        confirmButtonColor: "#16a34a",
      });

      setFormData({
        titreProjet: "",
        descriptionProjet: "",
        idFormation: "",
        idModule: "",
      });
    } catch (error) {
      Swal.fire({
        title: "Erreur",
        text: "Une erreur est survenue.",
        icon: "error",
        confirmButtonColor: "#dc2626",
      });
    }
  };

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

  return (
    <div className="p-8 max-w-2xl mx-auto bg-white rounded-2xl shadow-lg dark:bg-gray-800">
      <h2 className="text-3xl font-bold mb-6 text-gray-800 dark:text-white text-center">
        Ajouter un Nouveau Projet
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Champ Titre */}
        <div>
          <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">
            Titre du projet <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="titreProjet"
            value={formData.titreProjet}
            onChange={handleChange}
            placeholder="Ex: Projet React Avancé"
            required
            className="w-full p-3 border rounded-lg focus:ring focus:ring-blue-300 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          />
        </div>

        {/* Champ Description */}
        <div>
          <label className="block font-medium text-gray-700 dark:text-gray-300 mb-1">
            Description
          </label>
          <textarea
            name="descriptionProjet"
            value={formData.descriptionProjet}
            onChange={handleChange}
            placeholder="Brève description du projet..."
            rows="3"
            className="w-full p-3 border rounded-lg focus:ring focus:ring-blue-300 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          ></textarea>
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
          Ajouter le projet
        </button>
      </form>
    </div>
  );
}

export default AjouterProjet;
