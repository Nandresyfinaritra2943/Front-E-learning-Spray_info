import React, { useEffect, useState } from "react";
import { Send, UserCircle, MessageSquare, Loader2, Menu } from "lucide-react";

const normalizeId = (obj) =>
  obj?.id ?? obj?.idUtilisateur ?? obj?.idutilisateur ?? null;

const normalizeUser = (u) => ({
  id: normalizeId(u),
  nom: u?.nom ?? u?.name ?? "",
  email: u?.email ?? "",
  raw: u,
});

const normalizeMessage = (m) => {
  const expediteur =
    m?.expediteur ?? m?.sender ?? m?.from ?? m?.expediteur_id ?? null;
  const destinataire =
    m?.destinataire ?? m?.receiver ?? m?.to ?? m?.destinataire_id ?? null;

  return {
    id: m?.id ?? m?.idMessage ?? m?.id_message ?? null,
    contenuMessage: m?.contenuMessage ?? m?.contenu_message ?? m?.contenu ?? "",
    dateEnvoie: m?.dateEnvoie ?? m?.date_envoie ?? m?.createdAt ?? null,
    expediteur: {
      id: normalizeId(expediteur),
      nom: expediteur?.nom ?? expediteur?.name ?? null,
      raw: expediteur,
    },
    destinataire: {
      id: normalizeId(destinataire),
      nom: destinataire?.nom ?? destinataire?.name ?? null,
      raw: destinataire,
    },
    raw: m,
  };
};

const MessagePage = () => {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false); // drawer mobile

  const [currentUser, setCurrentUser] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem("user"));
      if (raw) {
        const norm = normalizeUser(raw);
        setCurrentUser(norm);
        setCurrentUserId(norm.id);
      }
    } catch (e) {
      console.error("Impossible de parser localStorage.user:", e);
    }
  }, []);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        if (!token) return;
        const response = await fetch(
          "http://127.0.0.1:8000/api/messages/utilisateurs",
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
        if (!response.ok) return;
        const data = await response.json();
        const normalized = (Array.isArray(data) ? data : []).map(normalizeUser);
        setUsers(normalized.filter((u) => u.id !== currentUserId));
      } catch (error) {
        console.error("Erreur de chargement des utilisateurs :", error);
      }
    };
    fetchUsers();
  }, [currentUserId, token]);

  useEffect(() => {
    if (selectedUser && currentUserId != null) {
      fetchMessages(selectedUser.id);
    } else {
      setMessages([]);
    }
  }, [selectedUser, currentUserId]);

  const fetchMessages = async (receiverId) => {
    setLoading(true);
    try {
      if (!token || !currentUserId) return;
      const response = await fetch(
        `http://127.0.0.1:8000/api/messages/${currentUserId}/${receiverId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      if (!response.ok) {
        setMessages([]);
        setLoading(false);
        return;
      }
      const data = await response.json();
      const normalized = (Array.isArray(data) ? data : []).map(normalizeMessage);
      setMessages(normalized);
    } catch (error) {
      console.error("Erreur lors du chargement des messages :", error);
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!message.trim() || !selectedUser) return;
    try {
      const body = {
        destinataire_id: selectedUser.id,
        contenuMessage: message,
      };
      const response = await fetch("http://127.0.0.1:8000/api/messages", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
      if (!response.ok) return;
      setMessage("");
      fetchMessages(selectedUser.id);
    } catch (error) {
      console.error("Erreur lors de l’envoi du message :", error);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-[85vh] border rounded-lg shadow-lg overflow-hidden bg-white">
      <div className="lg:hidden p-2 border-b flex items-center gap-2    dark:bg-gray-700 ">
        <button onClick={() => setDrawerOpen(true)}>
          <Menu size={24} className="w-6 h-6 text-gray-800 dark:text-gray-200" />
        </button>
        <span className="font-semibold dark:text-gray-50">Discussions</span>
      </div>

      <div
        className={`
          fixed inset-0 z-50 bg-black/50 transition-opacity lg:hidden ${
            drawerOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}
        onClick={() => setDrawerOpen(false)}
      />

      <div
        className={`
          fixed top-0 left-0 h-full z-50 w-64 bg-gray-50 dark:bg-gray-800 shadow-lg transform transition-transform duration-300
          ${drawerOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 lg:static lg:w-1/3 lg:flex lg:flex-col
        `}
      >
        <div className="p-3 border-b font-semibold flex items-center gap-2 lg:hidden">
          <button onClick={() => setDrawerOpen(false)}>✕</button>
          Discussions
        </div>
        <div className="overflow-y-auto h-full lg:h-[85vh]">
          {users.length > 0 ? (
            users.map((u) => (
              <div
                key={u.id}
                onClick={() => {
                  setSelectedUser(u);
                  setDrawerOpen(false);
                }}
                className={`flex items-center gap-3 p-3 cursor-pointer hover:bg-blue-100 transition ${
                  selectedUser?.id === u.id ? "bg-blue-200" : ""
                }`}
              >
                <UserCircle size={36} className="text-gray-500" />
                <div>
                  <p className="font-semibold">{u.nom}</p>
                  <p className="text-sm text-gray-500">{u.email}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-400 text-center mt-5">Aucun utilisateur trouvé.</p>
          )}
        </div>
      </div>

      {/* Zone de messages */}
      <div className="flex-1 flex flex-col w-full lg:ml-0">
        {selectedUser ? (
          <>
            <div className="p-3 border-b font-semibold bg-gray-100  dark:bg-gray-600 ">
              Discussion avec {selectedUser.nom}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3   dark:bg-gray-400 ">
              {loading ? (
                <div className="flex justify-center items-center h-full text-gray-500">
                  <Loader2 className="animate-spin mr-2" /> Chargement...
                </div>
              ) : messages.length > 0 ? (
                messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${
                      msg.expediteur.id === currentUserId
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >
                    <div
                      className={`p-2 rounded-xl max-w-xs break-words ${
                        msg.expediteur.id === currentUserId
                          ? "bg-blue-500 text-white"
                          : "bg-gray-200 text-gray-800"
                      }`}
                    >
                      {msg.contenuMessage}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-400 dark:text-gray-100">
                  Aucun message pour l’instant.
                </p>
              )}
            </div>

            <div className="p-3 border-t flex gap-2 sticky bottom-0 bg-white dark:bg-gray-600 lg:bg-transparent">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Écrire un message..."
                className="flex-1 border rounded-full px-4 py-2 outline-none 
                          focus:ring focus:ring-blue-300 
                          bg-white text-gray-800 
                          dark:bg-gray-800 dark:text-white"
              />

              <button
                onClick={sendMessage}
                className="bg-blue-500 text-white rounded-full px-4 py-2 flex items-center gap-2 hover:bg-blue-600"
              >
                <Send size={16} /> Envoyer
              </button>
            </div>
          </>
        ) : (
          <div className="flex justify-center items-center h-full text-gray-500 dark:text-gray-200 dark:bg-gray-600">
            Sélectionnez un utilisateur pour discuter
          </div>
        )}
      </div>
    </div>
  );
};

export default MessagePage;
