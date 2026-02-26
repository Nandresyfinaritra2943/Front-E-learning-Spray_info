import React, { useEffect, useState } from "react";
import api from "../../api";
import Swal from "sweetalert2";
import AdminDashboard from "./showModal";

export default function PendingUsers() {
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState(null);

  // Petite fonction toast
  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  };

  // Charger utilisateurs en attente
  const fetchPending = async () => {
    try {
      const response = await api.get("/admin/users/pending");
      setPendingUsers(response.data);
    } catch (error) {
      console.error("Erreur chargement pending:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  // Approuver
  const approveUser = async (id) => {
    const result = await Swal.fire({
      title: "Approuver cet utilisateur ?",
      text: "Il pourra maintenant accéder à la plateforme.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Oui, approuver",
      cancelButtonText: "Annuler",
      confirmButtonColor: "#16a34a",
      cancelButtonColor: "#6b7280",
    });

    if (!result.isConfirmed) return;

    setActionLoading(id);
    try {
      await api.put(`/admin/users/${id}/approve`);
      setPendingUsers((prev) => prev.filter((u) => u.idUtilisateur !== id));

      Swal.fire({
        title: "Approuvé 🎉",
        text: "L'utilisateur a été approuvé avec succès.",
        icon: "success",
        confirmButtonColor: "#16a34a",
      });
    } catch (error) {
      console.error("Erreur approbation:", error);
      Swal.fire({
        title: "Erreur",
        text: "Impossible d'approuver l'utilisateur.",
        icon: "error",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const rejectUser = async (id) => {
    const result = await Swal.fire({
      title: "Rejeter cet utilisateur ?",
      text: "Cette action est irréversible.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Oui, rejeter",
      cancelButtonText: "Annuler",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
    });

    if (!result.isConfirmed) return;

    setActionLoading(id);
    try {
      await api.put(`/admin/users/${id}/reject`);
      setPendingUsers((prev) => prev.filter((u) => u.idUtilisateur !== id));

      Swal.fire({
        title: "Rejeté",
        text: "L'utilisateur a été rejeté.",
        icon: "success",
        confirmButtonColor: "#16a34a",
      });
    } catch (error) {
      console.error("Erreur rejet:", error);
      Swal.fire({
        title: "Erreur",
        text: "Impossible de rejeter cet utilisateur.",
        icon: "error",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setActionLoading(null);
    }
  };


  // Filtre de recherche
  const filteredUsers = pendingUsers.filter((user) =>
    user.nom.toLowerCase().includes(search.toLowerCase()) ||
    user.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <p>Chargement...</p>;

  return (
    <div className="p-6 bg-white dark:bg-gray-800 rounded shadow">
      <h2 className="text-xl font-bold mb-4">Utilisateurs en attente d’approbation</h2>

      {/* Barre de recherche */}
      <input
        type="text"
        placeholder="Rechercher par nom ou email..."
        className="mb-4 w-full p-2 border rounded"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {filteredUsers.length === 0 ? (
        <p>Aucun utilisateur trouvé 🎉</p>
      ) : (
        <table className="w-full text-left border">
          <thead className="bg-gray-200 dark:bg-gray-700">
            <tr>
              <th className="p-2">Nom</th>
              <th className="p-2">Email</th>
              <th className="p-2">Rôle</th>
              <th className="p-2 text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.idUtilisateur} className="border-t">
                <td className="p-2">{user.nom}</td>
                <td className="p-2">{user.email}</td>
                <td className="p-2">
                  {user.roles
                    .map((r) => r.replace("ROLE_", "").toLowerCase())
                    .map((r) => r.charAt(0).toUpperCase() + r.slice(1))
                    .join(", ")
                  }
                </td>
                <td className="p-2 text-center">
                  
                  <button
                    disabled={actionLoading === user.idUtilisateur}
                    onClick={() => approveUser(user.idUtilisateur)}
                    className="bg-green-600 text-white px-3 py-1 rounded mr-2 hover:bg-green-700 disabled:opacity-50"
                  >
                    {actionLoading === user.idUtilisateur
                      ? "..."
                      : "Approuver"}
                  </button>

                  <button
                    disabled={actionLoading === user.idUtilisateur}
                    onClick={() => rejectUser(user.idUtilisateur)}
                    className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 disabled:opacity-50"
                  >
                    {actionLoading === user.idUtilisateur
                      ? "..."
                      : "Rejeter"}
                  </button>

                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Toast notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 px-4 py-2 text-white rounded shadow-lg ${
            toast.type === "success" ? "bg-green-600" : "bg-red-600"
          }`}
        >
          {toast.message}
        </div>
      )}


      <AdminDashboard />

    </div>
  );
}
