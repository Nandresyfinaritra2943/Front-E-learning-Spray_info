import React, { useEffect, useState } from "react";
import api from "../api";
import { Link } from "react-router-dom";

export default function Formations() {
  const [formations, setFormations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchFormations = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await api.get("/formations", { headers });
      setFormations(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Erreur récupération formations :", err);
      setError(err);
      setFormations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFormations();
  }, []);

  if (loading) {
    return <p className="text-center text-gray-500">Chargement des formations…</p>;
  }

  if (error) {
    return (
      <div className="text-center text-red-600">
        Erreur lors du chargement ({error?.response?.status ?? "?"}). Vérifie l'authentification.
      </div>
    );
  }

  return (
    <>
        <h2 className="text-3xl text-gray-500  font-bold text-center mb-8"> <u> Nos Formations </u> !</h2>

        <div className="grid md:grid-cols-2 gap-6">
            {formations.length === 0 ? (
                <p className="text-gray-500 text-center">Aucune formation trouvée.</p>
            ) : (
                formations.map((f) => (
                <div
                    key={f.idFormation ?? f.id ?? JSON.stringify(f)}
                    className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition"
                >
                    {f.imageForm ? (
                    <img
                        src={
                        f.imageForm.startsWith("http")
                            ? f.imageForm
                            : `http://127.0.0.1:8000/uploads/${f.imageForm}`
                        }
                        alt={f.titreForm ?? f.titre ?? "Formation"}
                        className="w-full h-48 object-cover"
                    />
                    ) : (
                    <div className="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-400 italic">
                        Pas d'image
                    </div>
                    )}

                    <div className="p-5">
                    <h3 className="text-lg font-semibold text-gray-800">
                        {f.titreForm ?? f.titre ?? "Titre non défini"}
                    </h3>
                    <p className="text-gray-600 mt-2">
                        {f.descriptionForm ?? f.description ?? ""}
                    </p>
                    <div className="mt-3 flex justify-between text-sm text-gray-500">
                        <span>{f.dureeForm ?? f.duree ?? ""}</span>
                        <span>{f.prixForm ?? f.prix ?? ""} MGA</span>
                    </div>
                    </div>
                    <Link to="/inscription" className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-lg  ">
                        S'inscrire
                    </Link>
                </div>
                ))
            )}
        </div>
    </>
    
  );
}

















// import React from "react";
// import QA from '../assets/image/QA.jpg'
// import dev from '../assets/image/dev.jpg'
// import AQ from '../assets/image/AQ.jpg'
// import FormationSections from "../Acceuil Principal/FormationSection";


// function Formations () {

//     return (
//         <div  className="bg-blue-50/10 ">

//             <h2
//             className="text-3xl text-gray-500  font-bold text-center mb-8"> <u> Nos Formations </u> !</h2>

//             <FormationSections
                
//                 title="Formation certifier en Developpement DevPro"
//                 description="Optimisez vos performances avec nos solutions Web adaptées à votre entreprise."
//                 image={QA}
//             />
//             <FormationSections 
//                 title="Formation certifier en Administration des Reseau et Systeme ReseauPro"
//                 description="Optimisez vos performances avec nos solutions Web interactive qui offre des experiences utilisateurs adaptées à votre entreprise."
//                 image={dev}
//                 reverse
//             />
//             <FormationSections  
//                 title="Formation certifier en Deploiement des Infrastructures DevOPS"
//                 description="Optimisez vos performances avec nos design Attractive qui rend votre site ou application Web performant et facile a utiliser."
//                 image={AQ}
//             />
//         </div>
//     )
// }
// export default Formations