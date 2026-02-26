// src/components/FormationList.jsx
import React, { useEffect, useState } from 'react';
import api from '../../api';

export default function FormationList() {
  const [formations, setFormations] = useState([]);

  useEffect(() => {
    fetchFormations();
  }, []);

  const fetchFormations = async () => {
    try {
      const res = await api.get('/formations');
      console.log('la valeur de res est : ', res);      
      setFormations(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const deleteFormation = async (id) => {
    if (!window.confirm('Supprimer cette formation ?')) return;
    try {
      await api.delete(`/formations/${id}`);
      setFormations(formations.filter(f => f.idFormation !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <h2>Formations</h2>
      <a href="/create" className='text-blue-700 text-lg'>Créer une formation</a>
      <ul>
        {formations.map(f => (
          <li key={f.idFormation}>
            <strong>{f.titreForm}</strong> — {f.dureeForm} — {f.prixForm} MGA
            <div>
              <a href={`/edit/${f.idFormation}`}>Modifier</a>
              <button onClick={() => deleteFormation(f.idFormation)}
                className='bg-red-600 px-3 py-2 font-medium rounded-md hover:bg-red-500'
              >
                Supprimer
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
