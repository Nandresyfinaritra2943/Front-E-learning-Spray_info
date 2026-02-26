import React, { useEffect, useState } from "react";
import api from "../../api";
import Swal from "sweetalert2";

export default function ModuleManager() {
  const [modules, setModules] = useState([]);
  const [form, setForm] = useState({
    idModule: null,
    titreMod: "",
    descriptionMod: "",
    prixMod: "",
    nbPlaceMod: "",
    niveau: "",
    dateEntreMod: "",
    contenuMod: "",
    imageFile: null,
  });

  const fetchModules = async () => {
    try {
      const response = await api.get("/modules");
      setModules(response.data);
    } catch (error) {
      console.error("Erreur récupération modules :", error);
    }
  };

  useEffect(() => {
    fetchModules();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setForm({ ...form, imageFile: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData();
      Object.keys(form).forEach((key) => {
        if (form[key] && key !== "imageFile") formData.append(key, form[key]);
      });
      if (form.imageFile) {
        formData.append("imageMod", form.imageFile);
      }

      // ✅ Gestion ajout / modification
      if (form.idModule) {
        // When sending FormData, don't force the Content-Type header:
        // the browser/axios will set the proper multipart boundary.
        formData.append("_method", "PUT");
        await api.post(`/modules/${form.idModule}`, formData);
      } else {
        // Let axios/browser set Content-Type for FormData automatically.
        await api.post("/modules", formData);
        Swal.fire({
          title: "Ajout réussi",
          text: "Le Module a été ajoutée avec succès.",
          icon: "success",
          confirmButtonColor: "#16a34a", // vert
        });
      }

      // ✅ Réinitialiser le formulaire
      setForm({
        idModule: null,
        titreMod: "",
        descriptionMod: "",
        prixMod: "",
        nbPlaceMod: "",
        niveau: "",
        dateEntreMod: "",
        contenuMod: "",
        imageFile: null,
      });
      fetchModules();
    } catch (error) {
      console.error("Erreur :", error);
      alert("Erreur pendant la sauvegarde !");
    }
  };

  const handleEdit = (module) => {
    setForm({
      ...module,
      imageFile: null,
    });
  };

  // const handleDelete = async (id) => {
  //   if (window.confirm("Supprimer ce module ?")) {
  //     await api.delete(`/modules/${id}`);
  //     fetchModules();
  //   }
  // };
  const handleDelete = async (id) => {
    Swal.fire({
      title: "Confirmer la suppression",
      text: "Êtes-vous sûr de vouloir supprimer ce module ?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Oui, supprimer",
      cancelButtonText: "Annuler",
      confirmButtonColor: "#dc2626", // rouge
      cancelButtonColor: "#6b7280", // gris
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            await api.delete(`/modules/${id}`);
            Swal.fire({
              title: "Supprimé",
              text: "Le module a été supprimé.",
              icon: "success",
              confirmButtonColor: "#16a34a",
            });
            fetchModules();
          } catch (error) {
            Swal.fire({
              title: "Erreur",
              text: "Une erreur s'est produite lors de la suppression.",
              icon: "error",
              confirmButtonColor: "#dc2626",
            });
          }
        }
      });
  }

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4  dark:bg-gray-800">
      <div className="max-w-5xl mx-auto  dark:bg-gray-800">
        <form
          onSubmit={handleSubmit}
          className="bg-white shadow-lg rounded-2xl p-6 mb-10 border border-gray-200 dark:border-gray-600 dark:bg-gray-700"
        >
          <h2 className="text-xl font-semibold mb-4 text-gray-800 text-center dark:text-gray-100">
            {form.idModule
              ? "Modifier un module"
              : "Ajouter un nouveau module"}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-gray-700 mb-1 dark:text-gray-100">
                Titre :
              </label>
              <input
                type="text"
                name="titreMod"
                value={form.titreMod}
                onChange={handleChange}
                className="w-full border p-2 rounded-lg  dark:bg-gray-800 dark:text-gray-50"
                required
              />
            </div>

            <div>
              <label className="block font-medium text-gray-700 mb-1 dark:text-gray-100">
                Prix (MGA) :
              </label>
              <input
                type="number"
                name="prixMod"
                value={form.prixMod}
                onChange={handleChange}
                className="w-full border p-2 rounded-lg dark:bg-gray-800 dark:text-gray-50"
              />
            </div>

            <div>
              <label className="block font-medium text-gray-700 mb-1 dark:text-gray-100">
                Niveau :
              </label>
              <input
                type="text"
                name="niveau"
                value={form.niveau}
                onChange={handleChange}
                className="w-full border p-2 rounded-lg  dark:bg-gray-800 dark:text-gray-50"
                placeholder="Ex : L1"
              />
            </div>

            <div>
              <label className="block font-medium text-gray-700 mb-1 dark:text-gray-100">
                Nombre de places :
              </label>
              <input
                type="number"
                name="nbPlaceMod"
                value={form.nbPlaceMod}
                onChange={handleChange}
                className="w-full border p-2 rounded-lg  dark:bg-gray-800 dark:text-gray-50"
              />
            </div>

            <div>
              <label className="block font-medium text-gray-700 mb-1 dark:text-gray-100">
                Date d’entrée :
              </label>
              <input
                type="date"
                name="dateEntreMod"
                value={form.dateEntreMod ? form.dateEntreMod.split("T")[0] : ""}
                onChange={handleChange}
                className="w-full border p-2 rounded-lg  dark:bg-gray-800 dark:text-gray-50"
              />
            </div>

            <div>
              <label className="block font-medium text-gray-700 mb-1 dark:text-gray-100">
                Image :
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="w-full border p-2 rounded-lg  dark:bg-gray-800 dark:text-gray-50"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="block font-medium text-gray-700 mb-1 dark:text-gray-100">
              Description :
            </label>
            <textarea
              name="descriptionMod"
              value={form.descriptionMod}
              onChange={handleChange}
              className="w-full border p-2 rounded-lg   dark:bg-gray-800 dark:text-gray-50"
              rows="3"
            />
          </div>

          <div className="mt-4">
            <label className="block font-medium text-gray-700 mb-1 dark:text-gray-100">
              Contenu :
            </label>
            <textarea
              name="contenuMod"
              value={form.contenuMod}
              onChange={handleChange}
              className="w-full border p-2 rounded-lg  dark:bg-gray-800 dark:text-gray-50"
              rows="2"
            />
          </div>

          <div className="flex justify-center gap-4 mt-6">
            <button
              type="submit"
              className={`px-6 py-2 rounded-lg text-white font-medium ${
                form.idModule
                  ? "bg-blue-500 hover:bg-blue-600"
                  : "bg-green-500 hover:bg-green-600"
              } transition-all`}
            >
              {form.idModule ? "Mettre à jour" : "Ajouter"}
            </button>

            <button
              type="button"
              onClick={() =>
                setForm({
                  idModule: null,
                  titreMod: "",
                  descriptionMod: "",
                  prixMod: "",
                  nbPlaceMod: "",
                  niveau: "",
                  dateEntreMod: "",
                  contenuMod: "",
                  imageFile: null,
                })
              }
              className="px-6 py-2 rounded-lg bg-gray-400 text-white font-medium hover:bg-gray-500 transition-all"
            >
              Annuler
            </button>
          </div>
        </form>

        {/* === LISTE DES MODULES === */}
        <div className="grid md:grid-cols-2 gap-6">
          {modules.map((m) => (
            <div
              key={m.idModule}
              className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition"
            >
              {m.imageMod ? (
                <img
                    src={`http://127.0.0.1:8000${m.imageMod}`}
                    alt={m.titreMod}
                    className="w-full h-48 object-cover"
                    />

              ) : (
                <div className="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-400 italic">
                  Pas d'image
                </div>
              )}

              <div className="p-5  dark:bg-gray-600">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-50">
                  {m.titreMod}
                </h3>
                <p className="text-gray-600 mt-2 dark:text-gray-50">{m.descriptionMod}</p>
                <div className="mt-3 flex justify-between text-sm text-gray-500 dark:text-gray-200">
                  <span>{m.niveau}</span>
                  <span>{m.prixMod} MGA</span>
                </div>

                <div className="mt-4 flex gap-3">
                  <button
                    onClick={() => handleEdit(m)}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-lg"
                  >
                    Modifier
                  </button>
                  <button
                    onClick={() => handleDelete(m.idModule)}
                    className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
