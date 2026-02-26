import React, { useEffect, useState } from "react";
import api from "../../api";
import Swal from "sweetalert2";

export default function FormationManager() {
  const [formations, setFormations] = useState([]);
  const [form, setForm] = useState({
    idFormation: null,
    titreForm: "",
    descriptionForm: "",
    prixForm: "",
    dureeForm: "",
    nbPlaceForm: "",
    dateEntreForm: "",
    contenuForm: "",
    imageFile: null,
  });

  const fetchFormations = async () => {
    try {
      const response = await api.get("/formations");
      setFormations(response.data);
    } catch (error) {
      console.error("Erreur récupération formations :", error);
    }
  };

  useEffect(() => {
    fetchFormations();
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

      formData.append("titreForm", form.titreForm);
      formData.append("descriptionForm", form.descriptionForm);
      formData.append("prixForm", form.prixForm);
      formData.append("dureeForm", form.dureeForm);
      formData.append("nbPlaceForm", form.nbPlaceForm);
      formData.append("dateEntreForm", form.dateEntreForm);
      formData.append("contenuForm", form.contenuForm);

      if (form.imageFile) {
        formData.append("imageForm", form.imageFile);
      }

      if (form.idFormation) {
        // 🔵 UPDATE
        await api.post(`/formations/${form.idFormation}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        Swal.fire({
          title: "Modification réussie",
          text: "La formation a été mise à jour.",
          icon: "success",
          confirmButtonColor: "#2563eb",
        });
      } else {
        // 🟢 CREATE
        await api.post("/formations", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        Swal.fire({
          title: "Ajout réussi 🎉",
          text: "La formation a été ajoutée avec succès.",
          icon: "success",
          confirmButtonColor: "#16a34a",
        });
      }

      // ✅ RESET FORMULAIRE
      setForm({
        idFormation: null,
        titreForm: "",
        descriptionForm: "",
        prixForm: "",
        dureeForm: "",
        nbPlaceForm: "",
        dateEntreForm: "",
        contenuForm: "",
        imageFile: null,
      });

      // 🔄 Refresh liste
      fetchFormations();
    } catch (err) {
      console.error(err);

      Swal.fire({
        title: "Erreur",
        text: "Une erreur s'est produite lors de l'enregistrement.",
        icon: "error",
        confirmButtonColor: "#dc2626",
      });
    }
  };

  const handleDelete = (id) => {
    Swal.fire({
      title: "Êtes-vous sûr ?",
      text: "Cette action est irréversible.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Oui, supprimer",
      cancelButtonText: "Annuler",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await api.delete(`/formations/${id}`);

          Swal.fire({
            title: "Supprimé",
            text: "La formation a été supprimée.",
            icon: "success",
            confirmButtonColor: "#16a34a",
          });

          fetchFormations(); // Rafraîchir la liste
        } catch (err) {
          Swal.fire({
            title: "Erreur",
            text: "Impossible de supprimer.",
            icon: "error",
            confirmButtonColor: "#dc2626",
          });
        }
      }
    });
  };

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4 dark:bg-gray-800">
      <div className="max-w-5xl mx-auto dark:bg-gray-800">
        {/* Formulaire */}
        <form
          onSubmit={handleSubmit}
          className="bg-white shadow-lg rounded-2xl p-6 mb-10 border border-gray-200 dark:border-gray-800   dark:bg-gray-700 "
        >
          <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">
            {form.idFormation
              ? "Modifier une formation"
              : "Ajouter une nouvelle formation"}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-gray-700 mb-1  dark:text-gray-100">
                Titre :
              </label>
              <input
                type="text"
                name="titreForm"
                value={form.titreForm}
                onChange={handleChange}
                className="w-full border p-2 rounded-lg dark:bg-gray-800 dark:text-gray-50"
                required
              />
            </div>

            <div>
              <label className="block font-medium text-gray-700 mb-1 dark:text-gray-100">
                Prix (MGA) :
              </label>
              <input
                type="number"
                name="prixForm"
                value={form.prixForm}
                onChange={handleChange}
                className="w-full border p-2 rounded-lg  dark:bg-gray-800 dark:text-gray-50"
                required
              />
            </div>

            <div>
              <label className="block font-medium text-gray-700 mb-1  dark:text-gray-100">
                Durée :
              </label>
              <input
                type="text"
                name="dureeForm"
                value={form.dureeForm}
                onChange={handleChange}
                className="w-full border p-2 rounded-lg  dark:bg-gray-800 dark:text-gray-50"
                required
              />
            </div>

            <div>
              <label className="block font-medium text-gray-700 mb-1  dark:text-gray-100">
                Nombre de places :
              </label>
              <input
                type="number"
                name="nbPlaceForm"
                value={form.nbPlaceForm}
                onChange={handleChange}
                className="w-full border p-2 rounded-lg   dark:bg-gray-800 dark:text-gray-50"
              />
            </div>

            <div>
              <label className="block font-medium text-gray-700 mb-1  dark:text-gray-100">
                Date d'entrée :
              </label>
              <input
                type="date"
                name="dateEntreForm"
                value={
                  form.dateEntreForm ? form.dateEntreForm.split("T")[0] : ""
                }
                onChange={handleChange}
                className="w-full border p-2 rounded-lg   dark:bg-gray-800 dark:text-gray-50"
              />
            </div>

            <div>
              <label className="block font-medium text-gray-700 mb-1   dark:text-gray-100">
                Image :
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="w-full border p-2 rounded-lg   dark:bg-gray-800 dark:text-gray-50"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="block font-medium text-gray-700 mb-1  dark:text-gray-100">
              Description :
            </label>
            <textarea
              name="descriptionForm"
              value={form.descriptionForm}
              onChange={handleChange}
              className="w-full border p-2 rounded-lg    dark:bg-gray-800 dark:text-gray-50"
              rows="3"
            />
          </div>

          <div className="mt-4">
            <label className="block font-medium text-gray-700 mb-1  dark:text-gray-100">
              Contenu :
            </label>
            <textarea
              name="contenuForm"
              value={form.contenuForm}
              onChange={handleChange}
              className="w-full border p-2 rounded-lg    dark:bg-gray-800 dark:text-gray-50"
              rows="2"
            />
          </div>

          <div className="md:col-span-2 flex justify-center gap-4 mt-4">
            <button
              type="submit"
              className={`px-6 py-2 rounded-lg text-white font-medium ${
                form.idFormation
                  ? "bg-blue-500 hover:bg-blue-600"
                  : "bg-green-500 hover:bg-green-600"
              } transition-all`}
            >
              {form.idFormation ? "Mettre à jour" : "Ajouter"}
            </button>
            <button
              type="button"
              onClick={() =>
                setForm({
                  idFormation: null,
                  titreForm: "",
                  descriptionForm: "",
                  imageForm: "",
                  prixForm: 0,
                  dureeForm: "",
                  nbPlaceForm: 0,
                  dateEntreForm: "",
                  contenuForm: "",
                })
              }
              className="px-6 py-2 rounded-lg bg-gray-400 text-white font-medium hover:bg-gray-500 transition-all"
            >
              Annuler
            </button>
          </div>
        </form>

        {/* Liste des formations */}
        <div className="grid md:grid-cols-2 gap-6">
          {formations.map((f) => (
            <div
              key={f.idFormation}
              className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition"
            >
              {f.imageForm ? (
                <img
                  src={`http://127.0.0.1:8000/uploads/${f.imageForm}`}
                  alt={f.titreForm}
                  className="w-full h-48 object-cover"
                />
              ) : (
                <div className="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-400 italic">
                  Pas d'image
                </div>
              )}

              <div className="p-5  dark:bg-gray-600">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-50">
                  {f.titreForm}
                </h3>
                <p className="text-gray-600 mt-2 dark:text-gray-50">
                  {f.descriptionForm}
                </p>
                <div className="mt-3 flex justify-between text-sm text-gray-500 dark:text-gray-200">
                  <span>{f.dureeForm}</span>
                  <span>{f.prixForm} MGA</span>
                </div>

                <div className="mt-4 flex gap-3">
                  <button
                    onClick={() => handleEdit(f)}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-lg"
                  >
                    Modifier
                  </button>
                  <button
                    onClick={() => handleDelete(f.idFormation)}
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
