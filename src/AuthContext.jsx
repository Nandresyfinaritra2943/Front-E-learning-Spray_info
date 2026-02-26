import React, { createContext, useState, useEffect } from "react";
import api from "./api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // 💥 Réinitialisation totale et sécurisée
  const clearAuth = () => {
    localStorage.removeItem("token");
    delete api.defaults.headers.common["Authorization"];
    setToken(null);
    setUser(null);

    // 🚫 Empêche de revenir en arrière après logout
    // window.history.pushState(null, "", "/signin");
    // ✅ UTILISEZ history.replaceState pour remplacer la page actuelle dans l'historique
    // L'utilisateur ne pourra pas cliquer sur "Précédent" pour revenir à la page sécurisée.
    window.history.replaceState(null, "", "/");
  };

  // 🔍 Vérification du token
  useEffect(() => {
    const loadUser = async () => {
      if (!token) {
        clearAuth();
        setLoading(false);
        return;
      }

      try {
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        const res = await api.get("/me");
        setUser(res.data);
      } catch (error) {
        clearAuth(); // Token expiré / invalide
      } finally {
        setLoading(false);
      }
    };

    if (token) localStorage.setItem("token", token);
    loadUser();
  }, [token]);

  // ➕ Register
  // const register = async (nom, email, Telephone, password, role) => {
  //   const payload = { nom, email, Telephone, password };
  //   if (role) payload.roles = Array.isArray(role) ? role : [role];

  //   return api.post("/register", payload);
  // };
  // AuthContext.js

  // ➕ Register
  // Cette fonction accepte le payload JSON complet (incluant nom, email, roles, et image_base64)
  const register = async (payload) => {
    // Note: Le rôle doit être inclus dans le payload avant d'appeler cette fonction.
    // Le payload est déjà un objet JSON prêt à être envoyé.
    return api.post("/register", payload);
  };

  // ... le reste de votre AuthContext

  // 🔑 Login
  const login = async (email, password) => {
    const res = await api.post("/login", { email, password });

    const newToken = res.data.token;
    setToken(newToken);
    localStorage.setItem("token", newToken);
    api.defaults.headers.common["Authorization"] = `Bearer newToken`;

    return res;
  };

  // 🚪 Logout
  const logout = () => {
    clearAuth();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;

// import React, { createContext, useState, useEffect } from "react";
// import api from "./api";

// const AuthContext = createContext();

// export const AuthProvider = ({ children }) => {
//   const [token, setToken] = useState(localStorage.getItem("token"));
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);

//   // 🔥 Fonction interne : réinitialisation totale
//   const clearAuth = () => {
//     localStorage.removeItem("token");
//     delete api.defaults.headers.common["Authorization"];
//     setToken(null);
//     setUser(null);
//     // Empêche de revenir à la page précédente
//     window.history.pushState(null, "", "/signin");
//   };

//   // 🔥 Vérification et chargement du token
//   useEffect(() => {
//     const loadUser = async () => {
//       if (!token) {
//         clearAuth();
//         setLoading(false);
//         return;
//       }

//       try {
//         // Ajouter token dans axios
//         api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

//         // Vérifier le token côté API
//         const res = await api.get("/me");
//         setUser(res.data);
//       } catch (error) {
//         // Token invalide, expiré ou refusé
//         clearAuth();
//       } finally {
//         setLoading(false);
//       }
//     };

//     localStorage.setItem("token", token);
//     loadUser();
//   }, [token]);

//   // 🔥 Register
//   const register = async (nom, email, Telephone, password, role) => {
//     const payload = { nom, email, Telephone, password };
//     if (role) payload.roles = Array.isArray(role) ? role : [role];

//     return api.post("/register", payload);
//   };

//   // 🔥 Login
//   const login = async (email, password) => {
//     const res = await api.post("/login", { email, password });

//     const newToken = res.data.token;
//     setToken(newToken);
//     localStorage.setItem("token", newToken);
//     api.defaults.headers.common["Authorization"] = `Bearer ${newToken}`;

//     return res;
//   };

//   // 🔥 Logout
//   const logout = () => {
//     clearAuth();
//   };

//   return (
//     <AuthContext.Provider
//       value={{
//         user,
//         token,
//         loading,
//         register,
//         login,
//         logout,
//       }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// };

// export default AuthContext;

// // import React, { createContext, useState, useEffect } from "react";
// // import api from "./api";

// // const AuthContext = createContext();

// // export const AuthProvider = ({ children }) => {
// //   const [token, setToken] = useState(localStorage.getItem("token"));
// //   const [user, setUser] = useState(null);
// //   const [loading, setLoading] = useState(true);

// //   useEffect(() => {
// //     if (token) {
// //       localStorage.setItem("token", token);
// //       api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

// //       api
// //         .get("/me")
// //         .then((res) => setUser(res.data))
// //         .catch(() => {
// //           setUser(null);
// //           setToken(null);
// //           localStorage.removeItem("token");
// //         })
// //         .finally(() => setLoading(false));
// //     } else {
// //       delete api.defaults.headers.common["Authorization"];
// //       localStorage.removeItem("token");
// //       setUser(null);
// //       setLoading(false);
// //     }
// //   }, [token]);

// //   const register = async (nom, email, Telephone, password, role) => {
// //     const payload = { nom, email, Telephone, password };
// //     if (role) {
// //       // transformer role en tableau attendu par Symfony
// //       payload.roles = Array.isArray(role) ? role : [role];
// //     }
// //     return api.post("/register", payload);
// //   };

// //   // Requête de connexion
// //   const login = async (email, password) => {
// //     const res = await api.post("/login", { email, password });
// //     setToken(res.data.token);
// //     return res;
// //   };

// //   // Déconnexion
// //   // const logout = () => {
// //   //   setToken(null);
// //   //   setUser(null);
// //   // };
// //   const logout = () => {
// //   setToken(null);
// //   setUser(null);
// //   localStorage.removeItem("token");
// //   delete api.defaults.headers.common["Authorization"];
// //   };

// //   return (
// //     <AuthContext.Provider value={{ user, token, register, login, logout, loading }}>
// //       {children}
// //     </AuthContext.Provider>
// //   );
// // };

// // export default AuthContext;
