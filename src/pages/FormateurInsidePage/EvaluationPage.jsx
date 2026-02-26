import React, { useEffect, useState } from "react";
import api from "../../api";
import Swal from "sweetalert2";

export default function EvaluationList() {
  const [livrables, setLivrables] = useState([]);
  const [notes, setNotes] = useState({});

  useEffect(() => {
    fecthLivrable();
  }, []);

  const fecthLivrable = async () => {
    try {
      const res = await api.get("/evaluation/list");
      console.log("Donnee recu vers symfony : ", res.data);
      
      setLivrables(res.data);
    } catch (error) {
      console.error('Erreur lors de la recuperations des Livrables !', error);      
    }
  }

  const handleInputChange = (id, field, value) => {
    setNotes((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }));
  };


  // const handleSubmit = async (idLivrable) => {
  //   const data = notes[idLivrable];

  //   if (!data?.note || !data?.commentaire) {
  //     alert("Veuillez entrer une note et un commentaire !");
  //     return;
  //   }

  //   try {
  //     const res = await api.post("/evaluation/add", {
  //       note: parseFloat(data.note),
  //       commentaire: data.commentaire,
  //       idLivrable,
  //     });

  //     console.log("Réponse backend :", res.data);
  //     alert(res.data.message);

  //     if (res.data.certificat_pdf) {
  //       window.open(`https://127.0.0.1:8000${res.data.certificat_pdf}`, "_blank");
  //     }
  //   } catch (err) {
  //     console.error(err);
  //     alert("Erreur lors de l’enregistrement");
  //   }
  // };

  const handleSubmit = async (idLivrable) => {
    const data = notes[idLivrable];

    if (!data?.note || !data?.commentaire) {
      await Swal.fire({
        title: "Champs manquants",
        text: "Veuillez entrer une note et un commentaire !",
        icon: "warning",
        confirmButtonColor: "#f97316", // orange
        showClass: { popup: "animate__animated animate__shakeX" },
      });
      return;
    }

    try {
      const res = await api.post("/evaluation/add", {
        note: parseFloat(data.note),
        commentaire: data.commentaire,
        idLivrable,
      });

      console.log("Réponse backend :", res.data);

      await Swal.fire({
        title: "Évaluation enregistrée",
        text: res.data.message,
        icon: "success",
        confirmButtonColor: "#16a34a", // vert
        showClass: { popup: "animate__animated animate__fadeInDown" },
        hideClass: { popup: "animate__animated animate__fadeOutUp" },
      });

      if (res.data.certificat_pdf) {
        window.open(`https://127.0.0.1:8000${res.data.certificat_pdf}`, "_blank");
      }
    } catch (err) {
      console.error(err);
      await Swal.fire({
        title: "Erreur",
        text: "Erreur lors de l’enregistrement",
        icon: "error",
        confirmButtonColor: "#dc2626", // rouge
        showClass: { popup: "animate__animated animate__shakeX" },
      });
    }
  };



   return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">📋 Liste des livrables à évaluer</h1>

      <table className="w-full text-left border border-gray-300 dark:border-gray-700" >
        <thead className="bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-700" >
          <tr className="bg-gray-100">
            <th className="border p-2">Étudiant</th>
            <th className="border p-2">Projet</th>
            <th className="border p-2">Titre livrable</th>
            <th className="border p-2">Télécharger</th>
            <th className="border p-2">Note</th>
            <th className="border p-2">Commentaire</th>
            <th className="border p-2">Action</th>
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-700">
          {livrables.map((l) => (
            <tr key={l.idLivrable}
              className="border-t border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600"
            >
              <td className="border p-2">{l.nomEtudiant}</td>
              <td className="border p-2">{l.titreProjet}</td>
              <td className="border p-2">{l.titreLivrable}</td>
              <td className="border p-2">
                <a
                  href={`https://127.0.0.1:8000${l.fichier}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 underline"
                >
                  📂 Télécharger
                </a>
              </td>
              <td className="border p-2">
                <input
                  type="number"
                  min="0"
                  max="20"
                  className="border rounded p-1 w-20 dark:bg-gray-600"
                  value={notes[l.idLivrable]?.note || ""}
                  onChange={(e) =>
                    handleInputChange(l.idLivrable, "note", e.target.value)
                  }
                />
              </td>
              <td className="border p-2">
                <input
                  type="text"
                  className="border rounded p-1 w-full dark:bg-gray-600"
                  value={notes[l.idLivrable]?.commentaire || ""}
                  onChange={(e) =>
                    handleInputChange(l.idLivrable, "commentaire", e.target.value)
                  }
                />
              </td>
              <td className="border p-2 text-center">
                <button
                  onClick={() => handleSubmit(l.idLivrable)}
                  className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                >
                  Évaluer
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

}




  // const handleSubmit = async (idLivrable) => {
  //   const data = notes[idLivrable];

  //   if ( !data?.note || !data?.commentaire ) {
  //     alert("Veuillez entrer une note ou un commentaire !");
  //     return;
  //   }
  //   try {
  //     const res = await api.post("/evaluation/add", {
  //       note: parseFloat(data.note),
  //       commentaire: data.commentaire,
  //       idLivrable,
  //     });
  //     console.log('Donnee avant envoie : ', res);
      
  //     alert(res.data.message);
  //   } catch (err) {
  //     console.error(err);
  //     alert("Erreur lors de l’enregistrement");
  //   }
  // }