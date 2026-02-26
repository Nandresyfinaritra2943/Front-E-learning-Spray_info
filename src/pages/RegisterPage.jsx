import HeaderConnexion from "./headerConnexion";
import React, { useState, useContext } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import AuthContext from "../AuthContext";

// Fonction utilitaire pour convertir le File Object en Base64
const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        // Lire le fichier comme une URL de données (Base64)
        reader.readAsDataURL(file); 
        reader.onload = () => resolve(reader.result);
        reader.onerror = (error) => reject(error);
    });
};


function RegisterPage() {
  const { register } = useContext(AuthContext);
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [Telephone, setTelephone] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  // Conserver l'état pour le fichier image
  const [imageFile, setImageFile] = useState(null); 

  const [searchParams] = useSearchParams();
  const tokenUrl = searchParams.get("token");
  const roleUrl = searchParams.get("role");

  const handleFileChange = (e) => {
    // Stocker directement l'objet File pour l'encodage futur
    setImageFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    
    let imageBase64 = null;

    // 1. Conversion de l'image en Base64 (si un fichier est sélectionné)
    if (imageFile) {
        try {
            imageBase64 = await fileToBase64(imageFile);
        } catch (error) {
            console.error("Erreur lors de la conversion de l'image:", error);
            setError("Impossible de charger l'image. Veuillez réessayer.");
            return;
        }
    }

    // 2. Construction du payload 100% JSON
    const payload = {
        nom,
        email,
        Telephone,
        password,
        // Envoyer le rôle dans un tableau pour correspondre à la logique du contrôleur Symfony
        // roles: role ? [role] : [], 
        // roles: ["ROLE_ETUDIANT"],
        // Si on a un token, on envoie le rôle de l'URL, sinon ROLE_ETUDIANT
        roles: tokenUrl ? [roleUrl] : ["ROLE_ETUDIANT"],
        token: tokenUrl,
        // Ajouter la chaîne Base64 dans le JSON
        image_base64: imageBase64, 
    };

    console.log("register payload:", payload);

    try {

      await register(payload); 
      
      setSuccess("Inscription réussie ! Vous pouvez vous connecter.");
      setTimeout(() => navigate("/signin"), 2500);
      
    } catch (err) {
      const backendMsg =
        err?.response?.data?.error || err?.response?.data?.message;
      setError(backendMsg || "Erreur d'inscription, essayez un autre email.");
      console.error("Erreur d'inscription : ", err);
    }
  };

  return (
    <>
      <div className="flex flex-col bg-white/30 shadow-md sticky top-0 z-50 ">
        <HeaderConnexion />
      </div>
      <div className="flex flex-col items-center justify-center min-h-screen bg-blue-50/50 text-[#202124] font-[Arial]   ">
        <div className="bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col md:flex-row w-full max-w-[800px] min-h-[400px]">
          {/* PARTIE GAUCHE: Formulaire de Connexion (Sign In) */}
          <div className="md:w-1/2 p-4 sm:p-6 flex flex-col justify-center order-2 md:order-1">
            <h1 className="text-2xl font-bold text-center text-blue-600 items-center mb-8">
              Inscription
            </h1>

            <form onSubmit={handleSubmit}>
              {/* Messages de statut */}
              {success && (
                <p className="text-green-500 text-sm mb-3">{success}</p>
              )}
              {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

              <div className="grid grid-cols-1 md:grid-cols-1 ">
                {/* Champ Nom */}
                <div className="relative mb-5 mx-5">
                  <input
                    type="text"
                    id="nom"
                    value={nom}
                    onChange={(e) => setNom(e.target.value)}
                    required
                    className="w-full p-2 text-base bg-transparent border bg-gray-100 rounded-md text-[#202124]  outline-none transition-colors duration-300 peer focus:border-[#8ab4f8]"
                  />
                  <label
                    htmlFor="nom"
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa0a6] pointer-events-none transition-all duration-700 ease-in-out peer-focus:-top-2 peer-focus:text-sm peer-focus:-translate-y-0 peer-focus:bg-white peer-focus:px-1 peer-focus:text-[#8ab4f8] peer-valid:-top-2 peer-valid:text-sm peer-valid:-translate-y-0 peer-valid:bg-white peer-valid:px-1 peer-valid:text-[#8ab4f8]"
                  >
                    Nom et prenom
                  </label>
                </div>

                {/* Champ Image */}
                <div className="relative  mb-5 mx-5">
                  <label className="block font-medium text-gray-600 mb-1   dark:text-gray-100">
                    
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="w-full border p-2 rounded-lg   dark:bg-gray-800 dark:text-gray-50"
                  />
                </div>

                {/* Champ E-mail */}
                <div className="relative mb-5 mx-5">
                  <input
                    type="text"
                    id="mail"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full p-2 text-base bg-transparent border bg-gray-100 rounded-md text-[#202124]  outline-none transition-colors duration-300 peer focus:border-[#8ab4f8]"
                  />
                  <label
                    htmlFor="mail"
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa0a6] pointer-events-none transition-all duration-700 ease-in-out peer-focus:-top-2 peer-focus:text-sm peer-focus:-translate-y-0 peer-focus:bg-white peer-focus:px-1 peer-focus:text-[#8ab4f8] peer-valid:-top-2 peer-valid:text-sm peer-valid:-translate-y-0 peer-valid:bg-white peer-valid:px-1 peer-valid:text-[#8ab4f8]"
                  >
                    E-mail
                  </label>
                </div>

                {/* Champ Téléphone */}
                <div className="relative mb-5 mx-5">
                  <input
                    type="text"
                    id="telephone"
                    value={Telephone}
                    onChange={(e) => setTelephone(e.target.value)}
                    required
                    className="w-full p-2 text-base bg-transparent border bg-gray-100 rounded-md text-[#202124]  outline-none transition-colors duration-300 peer focus:border-[#8ab4f8]"
                  />
                  <label
                    htmlFor="telephone"
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa0a6] pointer-events-none transition-all duration-700 ease-in-out peer-focus:-top-2 peer-focus:text-sm peer-focus:-translate-y-0 peer-focus:bg-white peer-focus:px-1 peer-focus:text-[#8ab4f8] peer-valid:-top-2 peer-valid:text-sm peer-valid:-translate-y-0 peer-valid:bg-white peer-valid:px-1 peer-valid:text-[#8ab4f8]"
                  >
                    Telephone
                  </label>
                </div>

                {/* Champ Rôle */}
                <div className="relative mb-5 mx-5">
                  {/* --- LE SELECT EST SUPPRIMÉ --- */}
                    {/* Tu peux afficher un petit badge si c'est une invitation */}
                    {roleUrl && (
                      <div className="bg-blue-100 text-blue-700 p-2 rounded mb-4 text-center text-sm">
                        Invitation pour le rôle : <strong>{roleUrl}</strong>
                      </div>
                    )}
                  {/* <label
                    htmlFor="role"
                    className="flex text-[#9aa0a6] text-sm font-bold mb-2"
                  >
                  
                  </label>
                  <select
                    id="role"
                    className="w-full p-2 text-base bg-transparent border bg-gray-100 rounded-md text-[#202124]  outline-none transition-colors duration-300"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="">-- Choisir un rôle --</option>
                    <option value="ROLE_ADMIN">Administrateur</option>
                    <option value="ROLE_FORMATEUR">Formateur</option>
                    <option value="ROLE_ETUDIANT">Etudiant</option>
                  </select> */}
                </div>

                {/* Champ Mot de passe */}
                <div className="relative mb-5 mx-5">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="mdp"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full p-2 text-base bg-transparent border bg-gray-100 rounded-md text-[#202124]  outline-none transition-colors duration-300 peer focus:border-[#8ab4f8]"
                  />

                  {/* Icône œil */}
                  <span
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-600"
                  >
                    {showPassword ? "🙈" : "👁️"}
                  </span>

                  <label
                    htmlFor="mdp"
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa0a6] pointer-events-none transition-all duration-700 ease-in-out peer-focus:-top-2 peer-focus:text-sm peer-focus:-translate-y-0 peer-focus:bg-white peer-focus:px-1 peer-focus:text-[#8ab4f8] peer-valid:-top-2 peer-valid:text-sm peer-valid:-translate-y-0 peer-valid:bg-white peer-valid:px-1 peer-valid:text-[#8ab4f8]"
                  >
                    Mot de passe
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#8ab4f8] text-base font-semibold rounded-md"
              >
                S'inscrire
              </button>
            </form>
            <p className="mt-3 text-sm text-center">
              Déjà un compte ?{" "}
              <Link to="/signin" className="text-blue-600 hover:underline">
                Se connecter
              </Link>
            </p>
          </div>

          {/* PARTIE DROITE: Bannière (Hello, Friend!) */}
          <div
            className="md:w-1/2 p-4 sm:p-6 flex flex-col justify-center items-center text-white text-center bg-indigo-600 order-1 md:order-2"
            style={{
              // Utilisation d'un dégradé et de clip-path pour la forme courbée
              background: "linear-gradient(to right, #4c51bf, #667eea)",
              // La forme courbée est visible uniquement sur grand écran
              clipPath: "polygon(10% 0%, 100% 0%, 100% 100%, 0% 100%)",
            }}
          >
            {/* Contenu de la bannière */}
            <h2 className="text-3xl font-extrabold mb-4">
              De aona ny fandeany jiaby!
            </h2>
            <p className="text-lg mb-8 max-w-sm">
              Connectez-vous avec votre compte personnel pour acceder a tous les
              contenue et notifications .
            </p>
            <Link
              to="/signin" // Remplacé 'to' par 'href'
              className="bg-white text-indigo-700 font-semibold py-3 px-10 rounded-full border-2 border-white hover:bg-gray-100 transition duration-300 shadow-lg transform hover:scale-[1.05]"
            >
              Se Connecter
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
export default RegisterPage;