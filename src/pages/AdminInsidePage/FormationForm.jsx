import React, { useEffect, useState } from "react";
import api from "../../api";
import { useNavigate, useParams } from 'react-router-dom';

export default function FormationForm() {
    
    const {id} = useParams();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        titreForm: '',
        descriptionForm: '',
        imageForm: '',
        prixForm: 0,
        dureeForm: '',
        nbPlaceForm: 0,
        dateEntreForm: '',
        contenuForm: ''
    });

    useEffect(() => {
        if (id) load();
    }, [id]);

    const load = async () => {
        const res = await api.get(`/formations/${id}`);
        setForm(res.data);
    }

    const handleChange = (e) => {
        setForm({...form, [e.target.name]: e.target.value});
    }

    const submit = async (e) => {
        e.preventDefault();
        try {
            if (id) {
                await api.put(`/formations/${id}`, form);
            }
            else {
                await api.post(`/formations`, form);
            }
            // navigate('/');
            setForm('');
        } catch (err) {
                console.error(err);
                alert('Erreur, regarde la console.');
            }
    };

    return (
        <form onSubmit={submit}>
            <div>
                <label>Titre</label>
                <input name="titreForm" value={form.titreForm || ''} onChange={handleChange} />
            </div>
            <div>
                <label>Description</label>
                <textarea name="descriptionForm" value={form.descriptionForm || ''} onChange={handleChange} />
            </div>
            <div>
                <label>Image (URL ou nom fichier)</label>
                <input name="imageForm" value={form.imageForm || ''} onChange={handleChange} />
            </div>
            <div>
                <label>Prix</label>
                <input name="prixForm" type="number" step="0.01" value={form.prixForm || 0} onChange={handleChange} />
            </div>
            <div>
                <label>Durée</label>
                <input name="dureeForm" value={form.dureeForm || ''} onChange={handleChange} />
            </div>
            <div>
                <label>Nombre de places</label>
                <input name="nbPlaceForm" type="number" value={form.nbPlaceForm || 0} onChange={handleChange} />
            </div>
            <div>
                <label>Date (YYYY-MM-DD)</label>
                <input name="dateEntreForm" type="date" value={form.dateEntreForm ? form.dateEntreForm.split('T')[0] : ''} onChange={handleChange} />
            </div>
            <div>
                <label>Contenu</label>
                <input name="contenuForm" value={form.contenuForm || ''} onChange={handleChange} />
            </div>
            <button type="submit">Enregistrer</button>
        </form>
    )
}