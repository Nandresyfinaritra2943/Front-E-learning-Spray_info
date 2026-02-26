import React from "react";

function GoogleMap () {

    const iframeStyle = {
        width: '100%',
        height: '100%',
        border: '0', 
    };
    return (
        <div className="relative w-full rounded-lg h-80 overflow-hidden shadow-md">
            <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2968.630656822823!2d47.085910399999996!3d-21.4604412!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x21e7bf219d23c121%3A0xefd59276a80abf07!2sCentre%20DevelopMind!5e1!3m2!1sfr!2smg!4v1765185195299!5m2!1sfr!2smg" 
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen="true"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade">
            
            </iframe>
        </div>
    )
}
export default GoogleMap;