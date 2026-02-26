import React, { useEffect, useState } from "react";
import api from "../../api";
import { CreditCard, Loader2 } from "lucide-react";
import Swal from "sweetalert2";
import jsPDF from "jspdf";


function PaiementSection() {
  const [paiements, setPaiements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [sending, setSending] = useState(false);
  const [inscription, setInscription] = useState(null);


  const loadImageAsBase64 = (url) =>
    new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "Anonymous";
      img.onload = function () {
        const canvas = document.createElement("canvas");
        canvas.width = this.width;
        canvas.height = this.height;
        canvas.getContext("2d").drawImage(this, 0, 0);
        resolve(canvas.toDataURL("image/png"));
      };
      img.src = url;
  });

  const generateRecuPDF = async (paiement) => {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    // 🎨 Couleurs Spray Academy
    const BLUE = [37, 99, 235];       // #2563EB
    const GRAY = [55, 65, 81];        // #374151
    const LIGHT_GRAY = [241, 245, 249]; // #F1F5F9
    const GREEN = [22, 163, 74];
    const RED = [220, 38, 38];

    // ===============================
    // HEADER BLEU
    // ===============================
    doc.setFillColor(...BLUE);
    doc.rect(0, 0, 210, 35, "F");

    // LOGO
    const logoBase64 = await loadImageAsBase64("/logo.png");
    doc.addImage(logoBase64, "PNG", 15, 8, 20, 18);

    // NOM SOCIÉTÉ
    doc.setTextColor(255, 255, 255);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(16);
    doc.text("SPRAY ACADEMY", 40, 18);

    doc.setFontSize(10);
    doc.setFont("Helvetica", "normal");
    doc.text("Centre de formation professionnelle", 40, 25);

    // ===============================
    // TITRE
    // ===============================
    doc.setTextColor(...GRAY);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(18);
    doc.text("REÇU DE PAIEMENT", 105, 50, { align: "center" });

    doc.setDrawColor(...BLUE);
    doc.setLineWidth(0.8);
    doc.line(60, 54, 150, 54);

    // ===============================
    // BLOC INFOS PAIEMENT
    // ===============================
    let y = 65;

    doc.setFillColor(...LIGHT_GRAY);
    doc.roundedRect(20, y - 6, 170, 55, 4, 4, "F");

    const addRow = (label, value) => {
      doc.setFont("Helvetica", "bold");
      doc.setTextColor(...GRAY);
      doc.text(label, 30, y);
      doc.setFont("Helvetica", "normal");
      doc.text(String(value), 105, y);
      y += 8;
    };

    addRow("Numéro du reçu", `REC-${paiement.idPaiement}`);
    addRow("Date de paiement", new Date(paiement.datePaiement).toLocaleDateString());
    addRow("Montant payé", `${paiement.montantPayer} Ar`);
    addRow("Moyen de paiement", paiement.moyen);
    addRow("Téléphone", paiement.numeroTelephone);
    addRow("Statut", paiement.status);

    // ===============================
    // BLOC RÉSUMÉ FINANCIER
    // ===============================
    y += 8;
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(13);
    doc.text("Résumé financier", 20, y);

    y += 5;
    doc.setDrawColor(...BLUE);
    doc.line(20, y, 190, y);

    y += 8;
    doc.setFillColor(...LIGHT_GRAY);
    doc.roundedRect(20, y - 5, 170, 30, 4, 4, "F");

    const addResumeRow = (label, value, color = GRAY) => {
      doc.setFont("Helvetica", "normal");
      doc.setTextColor(...GRAY);
      doc.text(label, 30, y);
      doc.setTextColor(...color);
      doc.text(`${value} Ar`, 160, y, { align: "right" });
      y += 8;
    };

    addResumeRow("Total formation", totals.totalFormation);
    addResumeRow("Total payé", totals.totalPaye, GREEN);
    addResumeRow("Reste à payer", totals.reste, RED);

    // ===============================
    // BLOC ÉTUDIANT
    // ===============================
    y += 10;
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(...GRAY);
    doc.text("Informations de l'étudiant", 20, y);

    y += 5;
    doc.line(20, y, 190, y);

    y += 8;
    doc.setFontSize(11);
    doc.setFont("Helvetica", "normal");

    addRow(
      "Nom et Prénom",
      inscription
        ? `${inscription.nom ?? ""} ${inscription.prenom ?? ""}`.trim() || "—"
        : "—"
    );

    addRow("Formation", inscription?.formation || "—");

    // ===============================
    // CACHET PAYÉ
    // ===============================
    if (paiement.status === "Validé") {
      doc.saveGraphicsState();
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(40);
      doc.setTextColor(...BLUE);
      doc.setGState(new doc.GState({ opacity: 0.15 }));
      doc.text("PAYÉ", 105, 165, { align: "center", angle: -25 });
      doc.restoreGraphicsState();
    }

    // ===============================
    // FOOTER
    // ===============================
    doc.setDrawColor(...BLUE);
    doc.line(20, 270, 190, 270);

    doc.setFontSize(9);
    doc.setTextColor(120);
    doc.text(
      "SPRAY ACADEMY — Centre de formation professionnelle",
      105,
      276,
      { align: "center" }
    );
    doc.text(
      "Reçu généré électroniquement — valable sans signature manuscrite",
      105,
      281,
      { align: "center" }
    );

    // ===============================
    // SAVE
    // ===============================
    doc.save(`Recu_paiement_${paiement.idPaiement}.pdf`);
  };



  const [totals, setTotals] = useState({
    formation: 0,
    paye: 0,
    reste: 0,
  });

  const formatNumber = (value) => {
    if (!value && value !== 0) return "";
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  };

  const [formData, setFormData] = useState({
    datePaiement: new Date().toISOString().split("T")[0],
    montantPayer: "",
    moyen: "MVola",
    numeroTelephone: "",
    status: "En attente",
  });

  const dateNow = new Date().toISOString().split("T")[0];

  const fetchInscription = async () => {
    try {
      console.log("🔹 Début fetch inscription");
      const response = await api.get("/inscription/moi");
      console.log("🔹 Réponse inscription : ", response.data);

      if (Array.isArray(response.data) && response.data.length > 0) {
        setInscription(response.data[0]);
      } else {
        setInscription(null);
        console.warn("❌ Aucune inscription trouvée");
      }
    } catch (err) {
      console.error("Erreur fetch inscription :", err);
      setError("Impossible de récupérer l’inscription.");
    }
  };

  const fetchPaiements = async () => {
    try {
      const response = await api.get("/paiements/paiementlist");
      console.log("Donner paiement recu vers symfony : ", response.data);
      
      setPaiements(response.data);
    } catch (err) {
      console.error("Erreur de récupération :", err);
      setError("Impossible de charger les paiements.");
    } finally {
      setLoading(false);
    }
  };

  // Recupertion des montants Total, payer et reste
  const fetchMontants = async () => {
    try {
      const response = await api.get("/paiements/paiementfrais");
      console.log("Montants recu vers symfony : ", response.data);
      setTotals(response.data);
    } catch (err) {
      console.error("Erreur de récupération des montants :", err);
      setError("Impossible de charger les montants.");
    }
  };

  useEffect(() => {
    const init = async () => {
      await fetchInscription();
      await fetchPaiements();
      await fetchMontants();
    };
    init();
  }, []);

  const phonePrefixes = {
    "Orange Money": "032",
    "MVola": "034",
    "Airtel Money": "033",
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Si le moyen de paiement change
    if (name === "moyen") {
      let prefix = "";

      if (value === "Orange Money") prefix = "032";
      else if (value === "MVola") prefix = "034";
      else if (value === "Airtel Money") prefix = "033";
      else prefix = ""; // Espèces

      setFormData((prev) => ({
        ...prev,
        moyen: value,
        numeroTelephone: prefix,
      }));
    } 
    // Autres champs
    else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inscription) {
      setMessage("❌ Impossible d’effectuer un paiement sans inscription.");
      return;
    }

    setSending(true);
    setMessage(null);

    try {
    const payload = { ...formData, idInscription: inscription.idInscription };
    console.log("payload avant envoi :", payload);

    await api.post("/paiements", payload);

    // ✅ Affichage SweetAlert succès
    await Swal.fire({
      title: "Paiement enregistré 🎉",
      text: "Votre paiement a été enregistré avec succès.",
      icon: "success",
      confirmButtonColor: "#16a34a", // vert
      showClass: {
        popup: "animate__animated animate__fadeInDown",
      },
      hideClass: {
        popup: "animate__animated animate__fadeOutUp",
      },
    });

    // Réinitialisation du formulaire
    setFormData({
      datePaiement: new Date().toISOString().split("T")[0],
      montantPayer: "",
      moyen: "MVola",
      numeroTelephone: "",
      status: "En attente",
    });

    fetchPaiements();

  } catch (err) {
    console.error("Erreur :", err);

    // ❌ Affichage SweetAlert erreur
    await Swal.fire({
      title: "Erreur",
      text: "Une erreur est survenue lors de l’enregistrement du paiement.",
      icon: "error",
      confirmButtonColor: "#dc2626", // rouge
      showClass: {
        popup: "animate__animated animate__shakeX",
      },
      hideClass: {
        popup: "animate__animated animate__fadeOut",
      },
    });
  } finally {
    setSending(false);
  }

  };

  // 🧾 Chargement initial
  if (loading) {
    return (
      <div className="p-6 bg-white rounded-lg shadow-md dark:bg-gray-800">
        <p className="text-gray-500">Chargement des paiements...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-white rounded-lg shadow-md dark:bg-gray-800">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }
//
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6  ">
      {/* Formulaire de paiement */}
      {inscription ? (
        <div className="p-6 bg-white rounded-lg shadow-md dark:bg-gray-800">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <CreditCard className="text-indigo-600" />
             Effectuer un Paiement
          </h2>

          {message && (
            <div
              className={`mb-4 text-sm ${
                message.includes("✅")
                  ? "text-green-600 bg-green-50"
                  : "text-red-600 bg-red-50"
              } p-2 rounded-lg`}
            >
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold">
                Date de paiement
              </label>
              <input
                type="date"
                name="datePaiement"
                value={formData.datePaiement}
                min={dateNow}
                max={dateNow}
                onChange={handleChange}
                required
                className="w-full border rounded-lg px-3 py-2 mt-1 dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold">
                Montant à payer (Ar)
              </label>
              <input
                type="number"
                name="montantPayer"
                value={formData.montantPayer}
                onChange={handleChange}
                required
                min="100"
                className="w-full border rounded-lg px-3 py-2 mt-1 dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold">
                Moyen de paiement
              </label>
              <select
                name="moyen"
                value={formData.moyen}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 mt-1 dark:bg-gray-700 dark:text-white"
              >
                <option>MVola</option>
                <option>Orange Money</option>
                <option>Airtel Money</option>
                <option>Espèces</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold">
                Numéro de téléphone
              </label>
              <input
                type="text"
                name="numeroTelephone"
                value={formData.numeroTelephone}
                onChange={handleChange}
                required
                placeholder="Ex: 0341234567"
                className="w-full border rounded-lg px-3 py-2 mt-1 dark:bg-gray-700 dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="w-full bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 transition"
            >
              {sending ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="animate-spin" /> Envoi en cours...
                </span>
              ) : (
                "Valider le paiement"
              )}
            </button>
          </form>
        </div>
      ) : (
        <div className="p-6 bg-white rounded-lg shadow-md dark:bg-gray-800 col-span-2">
          <p className="text-gray-500">
            Vous n’êtes inscrit à aucune formation ou module.
          </p>
        </div>
      )}

      {/* Liste des paiements */}
      <div className="p-6 bg-white rounded-lg shadow-md dark:bg-gray-800">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <CreditCard className="text-indigo-600" />
          Historique des paiements
        </h2>

        {paiements.length === 0 ? (
          <p className="text-gray-500">
            Aucun paiement trouvé pour cet étudiant.
          </p>
        ) : (
          <div className="overflow-x-auto">
            {/* Table version desktop */}
            <table className="hidden md:table w-full text-left border border-gray-300 dark:border-gray-700">
              <thead className="bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200">
                <tr>
                  <th className="px-4 py-2">#</th>
                  <th className="px-4 py-2">Date</th>
                  <th className="px-4 py-2">Montant</th>
                  <th className="px-4 py-2">Moyen</th>
                  <th className="px-4 py-2">Statut</th>
                  <th className="px-4 py-2">Téléphone</th>
                  <th className="px-4 py-2 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {paiements.map((p, index) => (
                  <tr
                    key={p.idPaiement || index}
                    className="border-t border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <td className="px-4 py-2">{index + 1}</td>
                    <td className="px-4 py-2">
                      {new Date(p.datePaiement).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-2 font-semibold text-indigo-600">
                      {p.montantPayer} Ar
                    </td>
                    <td className="px-4 py-2">{p.moyen}</td>
                    <td className="px-4 py-2">
                      {p.status || "En attente"}
                    </td>
                    <td className="px-4 py-2">{p.numeroTelephone}</td>
                    <td className="px-4 py-2 text-center">
                      {p.status === "Validé" ? (
                        <button
                          onClick={() => generateRecuPDF(p)}
                          className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition"
                        >
                          🧾 Reçu
                        </button>
                      ) : (
                        <span className="text-gray-400 text-sm">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Version mobile : cartes */}
            <div className="md:hidden space-y-4">
              {paiements.map((p, index) => (
                <div
                  key={p.idPaiement || index}
                  className="border p-4 rounded-lg shadow-sm bg-gray-50 dark:bg-gray-700"
                >
                  <p className="text-sm text-gray-500">
                    Paiement #{index + 1}
                  </p>
                  <p>
                    <strong>Date :</strong>{" "}
                    {new Date(p.datePaiement).toLocaleDateString()}
                  </p>
                  <p>
                    <strong>Montant :</strong>{" "}
                    <span className="text-indigo-600 font-semibold">
                      {p.montantPayer} Ar
                    </span>
                  </p>
                  <p>
                    <strong>Moyen :</strong> {p.moyen}
                  </p>
                  <p>
                    <strong>Status :</strong> {p.status || "En attente"}
                  </p>
                  <p>
                    <strong>Téléphone :</strong> {p.numeroTelephone}
                  </p>
                  {p.status === "Validé" && (
                    <button
                      onClick={() => generateRecuPDF(p)}
                      className="mt-3 w-full px-3 py-2 bg-indigo-600 text-white rounded-lg text-sm"
                    >
                      🧾 Télécharger le reçu
                    </button>
                  )}

                </div>
              ))}
            </div>
          </div>
        )}



        <div className="mt-4 p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
            💰 Résumé du paiement
          </h3>

          <div className="space-y-2">
            <p className="font-medium text-gray-700 dark:text-gray-300 flex justify-between">
              <span>Total formation :</span>
              <span className="text-indigo-600 font-semibold">
                {formatNumber(totals.totalFormation)} Ar
              </span>
            </p>

            <p className="font-medium text-gray-700 dark:text-gray-300 flex justify-between">
              <span>Total payé :</span>
              <span className="text-green-600 font-semibold">
                {formatNumber(totals.totalPaye)} Ar
              </span>
            </p>

            <p className="font-bold text-gray-800 dark:text-gray-200 flex justify-between border-t pt-2">
              <span>Reste à payer :</span>
              <span className="text-red-600">
                {formatNumber(totals.reste)} Ar
              </span>
            </p>
          </div>
        </div>

      </div>

    </div>
  );

}

export default PaiementSection;
