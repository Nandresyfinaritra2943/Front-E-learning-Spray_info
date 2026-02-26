import React from "react";
import fb from "../assets/iconcontact/facebook_circled_48px.png";
import mail from "../assets/iconcontact/gmail_logo_48px.png";
import linkdin from "../assets/iconcontact/linkedin_circled_48px.png";
import watsapp from "../assets/iconcontact/whatsapp_48px.png";
import github from "../assets/iconcontact/github.png";

function ContactLinksCard () {

    // Structure des liens avec les informations nécessaires pour le style "Nos coordonnées"
    const functionalLinks = [
        {
            title: "WhatsApp",
            value: "+261 37 930 53",
            href: "https://wa.me/261383793053",
            iconSrc: watsapp,
            iconClass: "bg-green-100 text-green-600", // Style de l'icône WhatsApp/Téléphone
        },
        {
            title: "Email Professionnel",
            value: "sprayinfo@siwbs.com",
            href: "mailto:sprayinfo@siwbs.com",
            iconSrc: mail,
            iconClass: "bg-red-100 text-red-600", // Style de l'icône Email
        },
        {
            title: "LinkedIn",
            value: "Profil Professionnel",
            href: "https://www.linkedin.com/in/nandresy-finaritra-65b756353",
            iconSrc: linkdin,
            iconClass: "bg-blue-100 text-blue-600", // Style de l'icône LinkedIn/Adresse
        },
        {
            title: "Facebook",
            value: "Page Spray_info",
            href: "https://www.facebook.com/people/Spray_info/100083174350034/?locale=ms_MY",
            iconSrc: fb,
            iconClass: "bg-indigo-100 text-indigo-600", // Style de l'icône Facebook
        },
       
    ];

    return (
        // Conteneur centré pour la carte
        <div className="flex justify-center w-full p-4 md:p-8">
            
            {/* Le Panneau "Nos coordonnées" stylisé comme sur l'image */}
            <div className="bg-white dark:bg-gray-700 p-6 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-600 max-w-sm w-full">
                
                {/* Titre "Nos coordonnées" stylisé comme sur l'image */}
                <h2 className="text-xl md:text-2xl font-bold mb-6 flex items-center text-indigo-700 dark:text-indigo-400">
                    {/* Icône de lieu remplacée ici par une icône statique pour l'exemple de style */}
                    <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                    Nos coordonnées
                </h2>

                {/* Liste des liens de coordonnées */}
                <div className="space-y-6">
                    {functionalLinks.map((item, index) => (
                        <div key={index} className="flex items-start">
                            
                            {/* Icône circulaire (utiliser votre image dans le cercle) */}
                            <div className={`flex-shrink-0 w-12 h-12 rounded-full ${item.iconClass} flex items-center justify-center mr-4 shadow-sm`}>
                                {/* L'image de l'icône est insérée ici */}
                                <img src={item.iconSrc} alt={item.title} className="w-8 h-8 object-contain rounded-full" />
                            </div>
                            
                            {/* Contenu : Lien fonctionnel */}
                            <div className="flex flex-col justify-center min-h-[48px]">
                                {/* Titre (Optionnel: peut être un lien si vous le souhaitez) */}
                                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">{item.title}</h3>
                                
                                {/* Valeur cliquable (Le lien fonctionnel) */}
                                <a 
                                    href={item.href} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-base font-semibold text-gray-900 dark:text-white transition duration-200 hover:text-indigo-600 dark:hover:text-indigo-400"
                                >
                                    {item.value}
                                </a>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Bloc d'Horaires d'ouverture stylisé en bas */}
                <div className="mt-8">
                    <div className="p-4 bg-indigo-600 text-white rounded-lg shadow-md font-semibold text-center">
                        Horaires d'ouverture
                    </div>
                </div>
            </div>
            
        </div>
    )
}

export default ContactLinksCard;