import React, { useState } from "react";
import api from "../../api";

const AdminDashboard = () => {
  const [showModal, setShowModal] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("ROLE_FORMATEUR");
  const [loading, setLoading] = useState(false);

  // const handleInvite = async (e) => {
  //     e.preventDefault();
  //     setLoading(true);

  //     try {
  //         const response = await fetch('http://localhost:8000/api/admin/invite', {
  //             method: 'POST',
  //             headers: {
  //                 'Content-Type': 'application/json',
  //                 'Authorization': `Bearer ${localStorage.getItem('token')}`
  //             },
  //             body: JSON.stringify({ email, role })
  //         });

  //         if (response.ok) {
  //             alert("🚀 Invitation envoyée avec succès à " + email);
  //             setShowModal(false);
  //             setEmail('');
  //         } else {
  //             alert("❌ Erreur lors de l'envoi");
  //         }
  //     } catch (error) {
  //         console.error(error);
  //     } finally {
  //         setLoading(false);
  //     }
  // };

  //   const handleInvite = async (e) => {
  //     if (e) e.preventDefault();
  //     setLoading(true);

  //     try {
  //       // On met le chemin exact à partir de la racine de l'API
  //       // baseURL (/api) + ce chemin (/admin/invite) = /api/admin/invite
  //       const response = await api.post("/admin/invite", {
  //         email: email,
  //         role: role,
  //       });

  //       console.log("Succès ! Réponse :", response.data);

  //       if (response.status === 200) {
  //         Swal.fire("Succès", "L'invitation est partie !", "success");
  //         setShowModal(false);
  //         setEmail("");
  //       }
  //     } catch (error) {
  //       // DEBUG CRUCIAL
  //       console.log("BaseURL actuelle :", api.defaults.baseURL);
  //       console.log("Chemin tenté :", error.config?.url);

  //       const detail =
  //         error.response?.data?.detail || "Vérifiez l'URL dans la console";
  //       alert("Erreur : " + detail);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  const handleInvite = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);

    try {
      // 1. L'appel qui fonctionne maintenant parfaitement
      const response = await api.post("/admin/invite", {
        email: email,
        role: role,
      });

      // 2. Si on arrive ici, c'est que Symfony a répondu 200 OK
      console.log("Succès ! Réponse :", response.data);

      // On affiche le succès et on ferme la modal
      Swal.fire("Succès", "L'invitation est partie !", "success");
      setShowModal(false);
      setEmail("");
    } catch (error) {
      // On ne vient ici QUE s'il y a une vraie erreur (404, 500, etc.)
      console.error("Détails erreur:", error.response?.data);

      const detail = error.response?.data?.detail || "Erreur lors de l'envoi";
    //   alert("Erreur : " + detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      {/* Bouton pour ouvrir la modal */}
      <button
        onClick={() => setShowModal(true)}
        className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
      >
        + Inviter un membre du staff
      </button>

      {/* Structure de la Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-xl shadow-2xl w-96">
            <h2 className="text-xl font-bold mb-4">Nouvelle Invitation</h2>

            <form onSubmit={handleInvite}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">
                  Email du destinataire
                </label>
                <input
                  type="email"
                  required
                  className="mt-1 block w-full border border-gray-300 rounded-md p-2"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemple@gmail.com"
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700">
                  Rôle attribué
                </label>
                <select
                  className="mt-1 block w-full border border-gray-300 rounded-md p-2"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="ROLE_FORMATEUR">Formateur</option>
                  <option value="ROLE_ADMIN">Administrateur</option>
                </select>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-md disabled:bg-gray-400"
                >
                  {loading ? "Envoi..." : "Envoyer le mail"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminDashboard;
