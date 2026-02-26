import React, { useEffect, useState } from "react";
import publicApi from "../publicApi";
import { useNavigate } from "react-router-dom";

export default function Catalogue() {
  const [formations, setFormations] = useState([]);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // NEW : états pour afficher le reste
  const [showAllFormations, setShowAllFormations] = useState(false);
  const [showAllModules, setShowAllModules] = useState(false);

  const buildImageUrl = (img) => {
    if (!img) return null;
    if (
      typeof img === "string" &&
      (img.startsWith("http://") || img.startsWith("https://"))
    ) {
      return img;
    }
    if (typeof img === "string" && img.startsWith("/")) {
      return `http://127.0.0.1:8000${img}`;
    }
    return `http://127.0.0.1:8000/uploads/${img}`;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [fRes, mRes] = await Promise.all([
          publicApi.get("/top-formations"),
          publicApi.get("/top-modules"),
        ]);

        const formationsSorted = (fRes.data || []).sort(
          (a, b) => (b.nbInscrits || 0) - (a.nbInscrits || 0)
        );

        const modulesSorted = (mRes.data || []).sort(
          (a, b) => (b.nbInscrits || 0) - (a.nbInscrits || 0)
        );

        setFormations(formationsSorted);
        setModules(modulesSorted);
      } catch (err) {
        console.error("Erreur récupération :", err);
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleInscriptionClick = (type, id) => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/signin");
      return;
    }

    const payload =
      type === "Formation"
        ? {
            idFormation: id,
            typeInscription: "Formation",
            modeInscription: "en ligne",
          }
        : {
            idModule: id,
            typeInscription: "Module",
            modeInscription: "en ligne",
          };

    navigate("/inscription", { state: payload });
  };

  if (loading) return <p>Chargement...</p>;
  if (error) return <p>Erreur lors du chargement.</p>;

  const topFormations = formations.slice(0, 3);
  const remainingFormations = formations.slice(3);

  const topModules = modules.slice(0, 3);
  const remainingModules = modules.slice(3);

  return (
    <div className="space-y-16 px-4 sm:px-6 lg:px-8">
      {/* ===================== FORMATIONS ====================== */}
      <section>
          <h2 className="text-3xl font-bold lg:text-center sm:text-left mb-4 sm:mb-0 mt-7">🎓 Nos Formations</h2>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-5">
          <p className="text-white">b</p>
          {formations.length > 3 && (
            <button
              onClick={() => setShowAllFormations(!showAllFormations)}
              className="text-blue-600 hover:underline font-semibold"
            >
              {showAllFormations ? "Voir moins ↑" : "Voir plus →"}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {topFormations.map((f) => (
            <div
              key={f.id}
              className="bg-blue-50/10 rounded-2xl shadow-md hover:shadow-xl transition-shadow p-5 border border-gray-100 flex flex-col justify-between"
            >
              <img
                src={buildImageUrl(f.image)}
                alt={f.titre || "formation"}
                className="w-full h-48 object-cover rounded-xl transition-transform duration-300 hover:scale-105"
              />

              <h3 className="text-xl font-bold mt-4 text-gray-900 leading-snug">{f.titre}</h3>
              <p className="text-gray-600 text-sm mt-2 line-clamp-3">{f.description}</p>

              <p className="flex items-center gap-2 text-sm text-gray-500 mt-3">
                👥 {f.nbInscrits} inscrits
              </p>

              <button
                onClick={() => handleInscriptionClick("Formation", f.id)}
                className="bg-blue-600 text-white w-full py-2 rounded-lg mt-4 font-semibold hover:bg-blue-700 transition active:scale-[0.98]"
              >
                S'inscrire
              </button>
            </div>
          ))}

          {/*  Affichage formations restantes */}
          {showAllFormations &&
            remainingFormations.map((f) => (
              <div
                key={f.id}
                className="bg-blue-50/10 rounded-2xl shadow-md hover:shadow-xl transition-shadow p-5 border border-gray-100 flex flex-col justify-between"
              >
                <img
                  src={buildImageUrl(f.image)}
                  alt={f.titre}
                  className="w-full h-48 object-cover rounded-xl transition-transform duration-300 hover:scale-105"
                />

                <h3 className="text-xl font-bold mt-4 text-gray-900 leading-snug">{f.titre}</h3>
                <p className="text-gray-600 text-sm mt-2 line-clamp-3">{f.description}</p>

                <p className="flex items-center gap-2 text-sm text-gray-500 mt-3">
                  👥 {f.nbInscrits} inscrits
                </p>

                <button
                  onClick={() => handleInscriptionClick("Formation", f.id)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg mt-4 hover:bg-blue-700 transition"
                >
                  S'inscrire
                </button>
              </div>
            ))}
        </div>
      </section>

      {/* ===================== MODULES ====================== */}
      <section>
          <h2 className="text-3xl font-bold md:text-center sm:text-left mb-4 sm:mb-0 mt-7">📘 Nos Modules</h2>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-5">
            <p className="text-white">b</p>

          {modules.length > 3 && (
            <button
              onClick={() => setShowAllModules(!showAllModules)}
              className="text-blue-600 hover:underline font-semibold"
            >
              {showAllModules ? "Voir moins ↑" : "Voir plus →"}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {topModules.map((m) => (
            <div
              key={m.id}
              className="bg-blue-50/10 rounded-2xl shadow-md hover:shadow-xl transition-shadow p-5 border border-gray-100 flex flex-col justify-between"
            >
              {buildImageUrl(m.image) ? (
                <img
                  src={buildImageUrl(m.image)}
                  alt={m.titre || "module"}
                  className="w-full h-48 object-cover rounded-xl transition-transform duration-300 hover:scale-105"
                />
              ) : (
                <div className="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-400 italic rounded-xl">
                  Pas d’image
                </div>
              )}

              <h3 className="text-xl font-bold mt-4 text-gray-900 leading-snug">{m.titre}</h3>
              <p className="text-gray-600 text-sm mt-2 line-clamp-3">{m.description}</p>

              <p className="flex items-center gap-2 text-sm text-gray-500 mt-3">
                👥 {m.nbInscrits || 0} inscrits
              </p>

              <button
                onClick={() => handleInscriptionClick("Module", m.id)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg mt-4 hover:bg-green-700 transition"
              >
                S’inscrire
              </button>
            </div>
          ))}

          {/* 🔽 Affichage modules restants */}
          {showAllModules &&
            remainingModules.map((m) => (
              <div
                key={m.id}
                className="bg-blue-50/10 rounded-2xl shadow-md hover:shadow-xl transition-shadow p-5 border border-gray-100 flex flex-col justify-between"
              >
                {buildImageUrl(m.image) ? (
                  <img
                    src={buildImageUrl(m.image)}
                    alt={m.titre}
                    className="w-full h-48 object-cover rounded-xl transition-transform duration-300 hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-400 italic rounded-xl">
                    Pas d’image
                  </div>
                )}

                <h3 className="text-xl font-bold mt-4 text-gray-900 leading-snug">{m.titre}</h3>
                <p className="text-gray-600 text-sm mt-2 line-clamp-3">{m.description}</p>

                <p className="flex items-center gap-2 text-sm text-gray-500 mt-3">
                  👥 {m.nbInscrits || 0} inscrits
                </p>

                <button
                  onClick={() => handleInscriptionClick("Module", m.id)}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg mt-4 hover:bg-green-700 transition"
                >
                  S’inscrire
                </button>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}
