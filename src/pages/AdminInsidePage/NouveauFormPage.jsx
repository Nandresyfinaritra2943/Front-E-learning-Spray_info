import React, { useState } from "react";
import FormationManager from "./FormationManager";
import ModuleManager from "./ModuleManager";
import ScrollToTopButton from "../../Acceuil Principal/ScrollToTopButton";

// ...existing code...
function NouveauForm() {
  const [view, setView] = useState("formation"); // "formation" ou "module"

  return (
    <>
      <div className="p-6 bg-white rounded-lg shadow-md dark:bg-gray-800">
        <h1 className="text-3xl font-bold text-center mb-6 text-blue-500">
          {view === "formation" ? "Gestion des Formations" : "Gestion des Modules"}
        </h1>

        <div className="flex justify-center gap-4 mb-6">
          <button
            type="button"
            onClick={() => setView("formation")}
            className={`px-4 py-2 rounded-md ${
              view === "formation" ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-800"
            }`}
            aria-pressed={view === "formation"}
          >
            Formation
          </button>

          <button
            type="button"
            onClick={() => setView("module")}
            className={`px-4 py-2 rounded-md ${
              view === "module" ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-800"
            }`}
            aria-pressed={view === "module"}
          >
            Module
          </button>
        </div>

        <div>
          {view === "formation" ? <FormationManager /> : <ModuleManager />}
        </div>
      </div>
      <ScrollToTopButton />
    </>
  );
}
// ...existing code...

export default NouveauForm;
