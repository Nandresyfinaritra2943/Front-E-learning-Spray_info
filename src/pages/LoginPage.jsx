import React, { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import AuthContext from "../AuthContext";
import api from "../api";
import HeaderConnexion from "./headerConnexion";
import Swal from "sweetalert2";

function LoginPage() {
  const { login } = useContext(AuthContext);
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await login(email, password);
      const token = response.data.token;

      const resUser = await api.get("/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const user = resUser.data;
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("token", token);

      // ⛔ Si l'utilisateur est en attente d'approbation
      if (user.status === "pending") {
        navigate("/waiting-approval");
        return;
      }

      // ⛔ Si l'utilisateur a été rejeté
      if (user.status === "rejected") {
        setError("Votre compte a été rejeté par l'administrateur.");
        return;
      }

      const role = user.roles[0];

      if (role === "ROLE_ETUDIANT") {
        try {
          const resCheck = await api.get("/inscription/check", {
            headers: { Authorization: `Bearer ${token}` },
          });

          if (resCheck.data.isInscrit) {
            console.log("✅ Étudiant déjà inscrit :", resCheck.data);
            navigate("/dashboard/etudiant");
          } else {
            // alert("⚠️ Vous devez d’abord vous inscrire à une formation ou un module !");
            await Swal.fire({
              title: "Inscription requise",
              text: "Vous devez d’abord vous inscrire à une formation ou un module !",
              icon: "warning",
              confirmButtonColor: "#f97316", // orange
            });
            navigate("/");
          }
        } catch (checkErr) {
          console.error("Erreur lors de la vérification d’inscription :", checkErr);
          // alert("Erreur : impossible de vérifier votre inscription.");
          await Swal.fire({
            title: "Erreur",
            text: "Impossible de vérifier votre inscription.",
            icon: "error",
            confirmButtonColor: "#dc2626", // rouge
          });
        }
      }
      else if (role === "ROLE_FORMATEUR") {
        navigate("/dashboard/formateur");
      } else if (role === "ROLE_ADMIN") {
        navigate("/dashboard/admin");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      console.error("Erreur de connexion:", err);
      setError("Email ou mot de passe incorrect !");
    }
  };

  return (
      <>
          <div className="flex flex-col bg-white/30 shadow-md sticky top-0 z-50 ">
            <HeaderConnexion />
          </div>

          <div className="flex flex-col items-center justify-center min-h-screen bg-blue-50/75 text-[#202124] font-[Arial]   ">

            <div className="bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col md:flex-row w-full max-w-3xl min-h-[450px]">
                <div className="md:w-1/2 p-6 sm:p-8 flex flex-col justify-center order-2 md:order-1">

                    <h1 className="text-2xl text-indigo-600 font-bold text-center items-center mb-8">
                      Connexion
                    </h1>

                    <form onSubmit={handleSubmit}>
                      {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
                      <div className="grid grid-cols-1 md:grid-cols-1 ">

                          <div className="relative mb-8 mx-5">
                          <input
                            type="text"
                            id="nom"
                            value={nom}
                            onChange={(e) => setNom(e.target.value)}
                            required
                            className="w-full p-3 text-base bg-transparent border bg-gray-100 rounded-md text-[#202124] outline-none transition-colors duration-300 peer focus:border-[#8ab4f8]"
                          />
                          <label
                            htmlFor="nom"
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa0a6] pointer-events-none transition-all duration-700 ease-in-out peer-focus:-top-2 peer-focus:text-sm peer-focus:-translate-y-0 peer-focus:bg-white peer-focus:px-1 peer-focus:text-[#8ab4f8] peer-valid:-top-2 peer-valid:text-sm peer-valid:-translate-y-0 peer-valid:bg-white peer-valid:px-1 peer-valid:text-[#8ab4f8]"
                          >
                            Nom et prenom
                          </label>
                        </div>

                        <div className="relative mb-8 mx-5">
                          <input
                            type="text"
                            id="mail"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full p-3 text-base bg-transparent border bg-gray-100 rounded-md text-[#202124] outline-none transition-colors duration-300 peer focus:border-[#8ab4f8]"
                          />
                          <label
                            htmlFor="nom"
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa0a6] pointer-events-none transition-all duration-700 ease-in-out peer-focus:-top-2 peer-focus:text-sm peer-focus:-translate-y-0 peer-focus:bg-white peer-focus:px-1 peer-focus:text-[#8ab4f8] peer-valid:-top-2 peer-valid:text-sm peer-valid:-translate-y-0 peer-valid:bg-white peer-valid:px-1 peer-valid:text-[#8ab4f8]"
                          >
                            Email
                          </label>
                        </div>
                        <div className="relative mb-8 mx-5">
                          <input
                            type={showPassword ? "text" : "password"}
                            id="mdp"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="w-full p-3 text-base bg-transparent border bg-gray-100 rounded-md text-[#202124]  outline-none transition-colors duration-300 peer focus:border-[#8ab4f8]"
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
                        Se Connecter
                      </button>
                    </form>
                    <p className="text-center mt-6">
                      Pas encore de compte ?{" "}
                      <Link
                        to="/signup"
                        className="text-blue-600 hover:underline font-medium"
                      >
                        S'inscrire
                      </Link>
                    </p>
                </div>

                {/* PARTIE DROITE: Bannière (Hello, Friend!) */}
                <div 
                  className="md:w-1/2 p-6 sm:p-8 flex flex-col justify-center items-center text-white text-center bg-indigo-600 order-1 md:order-2 "
                  style={{
                    // Utilisation d'un dégradé et de clip-path pour la forme courbée
                    background: 'linear-gradient(to right, #4c51bf, #667eea)', 
                    // La forme courbée est visible uniquement sur grand écran
                    // clipPath: 'polygon(15% 0%, 100% 0%, 100% 100%, 0% 100%)', 
                    clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 5% 100%)', 
                  }}
                >
                  <h2 className="text-3xl font-extrabold mb-4">
                    De aona ny fandeany jiaby!
                  </h2>
                  <p className="text-lg mb-8 max-w-sm">
                    Inscrivez-vous avec votre donnee personnel pour acceder a tous les nouvelles fonctionnalites .
                  </p>
                  <Link
                    to="/signup" 
                    className="bg-white text-indigo-700 font-semibold py-3 px-10 rounded-full border-2 border-white hover:bg-gray-100 transition duration-300 shadow-lg transform hover:scale-[1.05]"
                  >
                    S'inscrire
                  </Link>
                </div>
              
            </div>
          </div>
      </>
  );
}

export default LoginPage;
