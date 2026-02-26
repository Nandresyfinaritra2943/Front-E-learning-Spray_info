import React, { useEffect, useState, useMemo } from "react";
import api from "../../api";
import { CreditCard, Search, RotateCw, Eye, CheckCircle, XCircle } from 'lucide-react';
import ScrollToTopButton from "../../Acceuil Principal/ScrollToTopButton";
import Swal from "sweetalert2";

// Composant pour les détails du paiement
const DetailItem = ({ label, value, highlight = false }) => (
  <div className="flex justify-between text-base">
    <span className="font-semibold text-gray-700 dark:text-gray-200">{label} :</span>
    <span className={highlight ? "font-bold text-gray-800 dark:text-white" : "text-gray-600 dark:text-gray-300"}>
      {value || 'Non spécifié'}
    </span>
  </div>
);

function AdminListPaiements() {
  
  const [allPaiements, setAllPaiements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("Tous");
  const [selectedPaiement, setSelectedPaiement] = useState(null);
  const [showModal, setShowModal] = useState(false);


  // pour formater un nombre par exemple 1000000 en 1 000 000
  const formatNumber = (value) => {
    if (!value && value !== 0) return "";
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  };


  // FONCTIONS

  const fetchPaiements = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get("paiements/admin");
      const mappedData = response.data.flatMap(inscriptionItem =>
        inscriptionItem.paiements.map(paiement => ({
          idPaiement: paiement.idPaiement,
          datePaiement: paiement.datePaiement,
          montantPayer: paiement.montantPayer,
          moyen: paiement.moyen,
          status: paiement.status || "En attente",
          numeroTelephone: inscriptionItem.etudiant?.telephone,
          inscription: {
            id: inscriptionItem.inscription.id,
            dateInscription: inscriptionItem.inscription.dateInscription,
            utilisateur: {
              nom: inscriptionItem.etudiant?.nom,
              email: inscriptionItem.etudiant?.email,
              id: inscriptionItem.etudiant?.id,
            }
          },
          totalFormation: inscriptionItem.totalFormation,
          totalPaye: inscriptionItem.totalPaye,
          reste: inscriptionItem.reste,
        }))
      );
      setAllPaiements(mappedData);
      console.log("ny ao anatin'ny mappedData : ", mappedData);
      
    } catch (err) {
      console.error(err);
      setError("Impossible de charger les paiements depuis le serveur.");
    } finally {
      setLoading(false);
    }
  };

  const openDetails = async (id) => {
    try {
      const response = await api.get(`paiements/${id}`);
      setSelectedPaiement(response.data);
      setShowModal(true);
    } catch (e) {
      console.error(e);
      alert("Erreur lors de la récupération des détails.");
    }
  };


  const updatePaiementStatus = async (paiementId, newStatus) => {
    // ✅ Confirmation avec SweetAlert
    const result = await Swal.fire({
      title: `Changer le statut du paiement #${paiementId}?`,
      text: `Voulez-vous vraiment changer le statut à "${newStatus}" ?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Oui",
      cancelButtonText: "Annuler",
      confirmButtonColor: "#16a34a", // vert
      cancelButtonColor: "#dc2626",  // rouge
      showClass: { popup: "animate__animated animate__fadeInDown" },
      hideClass: { popup: "animate__animated animate__fadeOutUp" },
    });

    if (!result.isConfirmed) return;

    try {
      await api.put(`paiements/${paiementId}`, { status: newStatus });

      setAllPaiements(prev =>
        prev.map(p =>
          p.idPaiement === paiementId ? { ...p, status: newStatus } : p
        )
      );
      await Swal.fire({
        title: "Statut mis à jour",
        text: `Le paiement #${paiementId} est maintenant "${newStatus}".`,
        icon: "success",
        confirmButtonColor: "#16a34a",
        showClass: { popup: "animate__animated animate__fadeInDown" },
        hideClass: { popup: "animate__animated animate__fadeOutUp" },
      });
    } catch (e) {
      console.error(e);
      await Swal.fire({
        title: "Erreur",
        text: "Impossible de mettre à jour le statut du paiement.",
        icon: "error",
        confirmButtonColor: "#dc2626",
        showClass: { popup: "animate__animated animate__shakeX" },
      });
    }
  };

  // -------------------------------
  // LISTE FILTRÉE (sans regrouper) + TOTAUX PAR INSCRIPTION
  // -------------------------------
  const paiementsFiltres = useMemo(() => {
    let currentList = allPaiements;

    // Filtre par statut
    if (filterStatus !== "Tous") {
      currentList = currentList.filter(
        p => (p.status || "En attente").toLowerCase() === filterStatus.toLowerCase()
      );
    }

    // Filtre par recherche
    if (searchTerm.trim() !== "") {
      const lower = searchTerm.toLowerCase();
      currentList = currentList.filter(p =>
        p.idPaiement?.toString().includes(lower) ||
        p.inscription?.utilisateur?.nom?.toLowerCase().includes(lower) ||
        p.numeroTelephone?.includes(lower)
      );
    }

    // On retourne la liste *non groupée* : chaque paiement est une ligne.
    return currentList;
  }, [allPaiements, searchTerm, filterStatus]);


  // CALCULS DES TOTAUX (optimisé, dépend de paiementsFiltres)

  const { totalFormationUnique, totalPayeValide, totalReste } = useMemo(() => {
    // Map par inscriptionId pour additionner les paiements validés par inscription
    const inscriptionMap = new Map();

    for (const p of paiementsFiltres) {
      const inscId = p.inscription?.id ?? `insc_unknown_${Math.random()}`;

      // assure la présence d'un objet pour cette inscription
      if (!inscriptionMap.has(inscId)) {
        inscriptionMap.set(inscId, {
          totalFormation: p.totalFormation || 0,
          montantValide: 0,
        });
      }

      // si PAYÉ & status validé -> l'ajouter au montantValide
      const isValide = (p.status || "").toLowerCase() === "validé";
      if (isValide) {
        inscriptionMap.get(inscId).montantValide += Number(p.montantPayer || 0);
      }
      // si totalFormation absent, on essaie d'utiliser la valeur existante (déjà gérée)
    }

    // maintenant on calcule les totaux à partir de la map
    let totalFormationUnique = 0;
    let totalPayeValide = 0;
    let totalReste = 0;

    for (const [, data] of inscriptionMap.entries()) {
      totalFormationUnique += Number(data.totalFormation || 0);
      totalPayeValide += Number(data.montantValide || 0);
      const reste = Math.max(Number(data.totalFormation || 0) - Number(data.montantValide || 0), 0);
      totalReste += reste;
    }

    return { totalFormationUnique, totalPayeValide, totalReste };
  }, [paiementsFiltres]);


  useEffect(() => { fetchPaiements(); }, []);

  if (loading) return <div className="p-6 bg-white rounded-lg shadow-md dark:bg-gray-800">Chargement des paiements ...</div>;
  if (error) return (
    <div className="p-6 bg-white rounded-lg shadow-md dark:bg-gray-800">
      <p className="text-red-500">{error}</p>
      <button onClick={fetchPaiements} className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Réessayer</button>
    </div>
  );

  return (
    <div className="p-6 bg-white rounded-lg shadow-md dark:bg-gray-800">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-gray-800 dark:text-white">
        <CreditCard className="text-indigo-600 w-6 h-6" />
        Liste complète des paiements
      </h2>
      <div className="mb-6 border p-4 rounded-lg dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
        <div className="flex flex-wrap items-center gap-4 mb-4">
          <div className="relative flex-grow max-w-sm">
            <input
              type="text"
              placeholder="Rechercher par ID, Nom ou Téléphone..."
              className="pl-10 pr-4 py-2 border rounded-lg w-full dark:bg-gray-800 dark:text-white dark:border-gray-600 focus:ring-indigo-500 focus:border-indigo-500"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          </div>

          <button onClick={() => { setSearchTerm(""); setFilterStatus("Tous"); }} className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600">Réinitialiser</button>
          <button onClick={fetchPaiements} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-1">
            <RotateCw className="w-4 h-4" /> Actualiser
          </button>
        </div>

        <div className="flex flex-wrap md:flex-nowrap items-center gap-3 overflow-x-auto no-scrollbar py-2">
          <span className="text-sm font-semibold text-gray-700 dark:text-gray-200 whitespace-nowrap">
            Filtrer par statut:
          </span>

          <div className="flex gap-2">
            {["Tous", "En attente", "Validé", "Rejeté"].map(status => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-1 text-sm font-medium whitespace-nowrap rounded-full transition-colors duration-150
                  ${filterStatus === status
                    ? "bg-indigo-600 text-white shadow-md"
                    : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-600"}`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>


      </div>

      {/* Tableau */}
      <div>
        {paiementsFiltres.length === 0 && (searchTerm || filterStatus !== "Tous") ? (
          <p className="text-gray-500 dark:text-gray-400 mt-4">Aucun paiement ne correspond à votre recherche ou filtre.</p>
        ) : paiementsFiltres.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 mt-4">Aucun paiement enregistré.</p>
        ) : (
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead className="bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 sticky top-0 z-10">
                <tr>
                  <th className="px-4 py-3 border-b-2 border-gray-200 dark:border-gray-600">#</th>
                  <th className="px-4 py-3 border-b-2 border-gray-200 dark:border-gray-600">Date Inscription</th>
                  <th className="px-4 py-3 border-b-2 border-gray-200 dark:border-gray-600">Nom Etudiant</th>
                  <th className="px-4 py-3 border-b-2 border-gray-200 dark:border-gray-600">Téléphone</th>
                  <th className="px-4 py-3 border-b-2 border-gray-200 dark:border-gray-600">Total Prix</th>
                  <th className="px-4 py-3 border-b-2 border-gray-200 dark:border-gray-600">Total Payé</th>
                  <th className="px-4 py-3 border-b-2 border-gray-200 dark:border-gray-600">Reste</th>
                      <th className="px-4 py-3 border-b-2 border-gray-200 dark:border-gray-600">Statut</th>
                  <th className="px-4 py-3 border-b-2 border-gray-200 dark:border-gray-600 text-center">Détails</th>
                  <th className="px-4 py-3 border-b-2 border-gray-200 dark:border-gray-600 text-center">Actions Rapides</th>
                </tr>
              </thead>
              <tbody>
                {paiementsFiltres.map((p, index) => (
                  <tr key={p.inscription?.utilisateur?.id || index} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition duration-150">
                    <td className="px-4 py-3">{index + 1}</td>
                    <td className="px-4 py-3">{new Date(p.inscription?.dateInscription).toLocaleDateString()}</td>
                    <td className="px-4 py-3 font-medium">{p.inscription?.utilisateur?.nom || "—"}</td>
                    <td className="px-4 py-3">{p.numeroTelephone || "—"}</td>
                    <td className="px-4 py-3 font-bold">{formatNumber(p.totalFormation || 0)} Ar</td>
                    <td className="px-4 py-3 font-bold text-indigo-600 dark:text-indigo-400">{formatNumber(p.montantPayer || 0)} Ar</td>
                    <td className="px-4 py-3 font-bold text-red-600 dark:text-red-400">{formatNumber(p.reste || 0)} Ar</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm
                          ${p.status === "Validé"
                            ? "bg-green-100 text-green-700 dark:bg-green-700 dark:text-white"
                            : p.status === "En attente"
                            ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-700 dark:text-white"
                            : "bg-red-100 text-red-700 dark:bg-red-700 dark:text-white"
                          }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => openDetails(p.idPaiement)}
                        className="bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-indigo-700 transition duration-150 shadow-md flex items-center justify-center mx-auto"
                      >
                        <Eye className="w-4 h-4 mr-1" /> Voir
                      </button>
                    </td>
      
                    <td className="px-4 py-3 text-center">
                      {p.status === "En attente" ? (
                        <div className="flex justify-center gap-2 flex-wrap">
                          <button
                            onClick={() => updatePaiementStatus(p.idPaiement, "Validé")}
                            title="Valider le paiement"
                            className="p-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition duration-150 shadow-md"
                          >
                            <CheckCircle className="w-5 h-5" />
                          </button>

                          <button
                            onClick={() => updatePaiementStatus(p.idPaiement, "Rejeté")}
                            title="Rejeter le paiement"
                            className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition duration-150 shadow-md"
                          >
                            <XCircle className="w-5 h-5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-gray-500 dark:text-gray-400 text-sm font-medium">
                          — Fait —
                        </span>
                      )}
                    </td>

                  </tr>
                ))}
              </tbody>
              
              <tfoot className="bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-gray-200 font-semibold sticky bottom-0 z-10">
                <tr>
                  <td className="px-4 py-3" colSpan={4}>Total Général</td>
                  <td className="px-4 py-3">{formatNumber(totalFormationUnique)} Ar</td>
                  <td className="px-4 py-3 text-indigo-600 dark:text-indigo-400">{formatNumber(totalPayeValide)} Ar</td>
                  <td className="px-4 py-3 text-red-600 dark:text-red-400">{formatNumber(totalReste)} Ar</td>
                  <td colSpan={2}></td>
                </tr>
              </tfoot>

            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && selectedPaiement && (
        <div className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl w-[90%] md:w-[450px] shadow-2xl transform transition-all duration-300 scale-100">
            <div className="flex justify-between items-center mb-5 border-b pb-3 dark:border-gray-700">
              <h3 className="text-2xl font-extrabold text-gray-800 dark:text-white">Détails du paiement</h3>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b dark:border-gray-700">
                <p className="text-gray-500 dark:text-gray-400 font-medium">
                  <span className="font-semibold text-gray-700 dark:text-gray-200">ID :</span> {selectedPaiement.idPaiement}
                </p>
                <p className="text-3xl font-extrabold text-red-600 dark:text-red-400">{formatNumber(selectedPaiement.montantPayer)} Ar</p>
              </div>
              <DetailItem label="Date" value={new Date(selectedPaiement.datePaiement).toLocaleString()} />
              <DetailItem label="Téléphone" value={selectedPaiement.numeroTelephone} />
              <DetailItem label="Moyen" value={selectedPaiement.moyen} />
              <DetailItem label="Etudiant" value={selectedPaiement.inscription?.utilisateur?.nom} highlight />
              <div className="pt-4 border-t dark:border-gray-700">
                <div className="flex items-center justify-between mt-2">
                  <span className="font-semibold text-gray-700 dark:text-gray-200">Statut actuel :</span>
                  <span className={`px-3 py-1.5 rounded-full text-sm font-bold shadow-sm
                    ${selectedPaiement.status === "Validé" ? "bg-green-100 text-green-700 dark:bg-green-700 dark:text-white" :
                      selectedPaiement.status === "En attente" ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-700 dark:text-white" :
                      "bg-red-100 text-red-700 dark:bg-red-700 dark:text-white"}`}>
                    {selectedPaiement.status}
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <button onClick={() => setShowModal(false)} className="bg-red-600 px-6 py-2.5 text-white font-medium rounded-lg hover:bg-red-700 transition duration-150 ease-in-out shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2">
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
      <ScrollToTopButton />
    </div>
  );
}

export default AdminListPaiements;