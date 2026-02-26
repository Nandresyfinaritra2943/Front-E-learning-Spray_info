import { Link } from 'react-scroll';
import React from "react";
import { motion } from 'framer-motion';

function Acceuil () {

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
            staggerChildren: 0.5, // Délai de 0.1s entre chaque enfant
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0,  x:0 },
        visible: { opacity: 1, x:20 },
    };
    const itemVariants2 = {
        hidden: { opacity: 0,  x:20 },
        visible: { opacity: 1, x:0 },
    };
    const itemVariantsButon = {
        hidden: { opacity: 0,  y:20 },
        visible: { opacity: 1, y:0 },
    };

    return (
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="relative h-screen w-full flex items-center justify-center overflow-hidden px-6"
        >

          {/* Background flou */}
          <div
            className="absolute inset-0 bg-center bg-cover blur-xl scale-110"
            style={{ backgroundImage: "url('/images/images (36).jpeg')" }}
          />

          {/* Overlay foncé */}
          <div className="absolute inset-0 bg-black/60"></div>

          {/* --- CONTENU 2 COLONNES --- */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 h-full w-full">

            {/* ----------- Colonne gauche : TEXTE ----------- */}
            <div className="flex flex-col justify-center text-white text-center md:text-left px-4 lg:px-12">
              <motion.h1
                variants={itemVariants}
                initial="hidden"
                animate="visible"
                className="text-3xl md:text-4xl font-bold mb-4 leading-snug"
              >
                Accompagner vos idées, nourrir vos inspirations, réaliser vos projets numériques : notre engagement au quotidien.
              </motion.h1>

              <motion.p
                variants={itemVariants2}
                initial="hidden"
                animate="visible"
                className="text-lg md:text-xl mb-6"
              >
                En intégrant le domaine numérique, découvrez un monde d'opportunités. Nos formations spécialisées vous accompagnent vers l'excellence professionnelle.
              </motion.p>

              <motion.button
                variants={itemVariantsButon}
                initial="hidden"
                animate="visible"
                className="bg-blue-700 font-semibold px-7 py-3 rounded-lg w-fit mx-auto md:mx-0 hover:bg-blue-800"
              >
                <Link to="Formation" smooth={true} duration={1500}>
                  Découvrez maintenant
                </Link>
              </motion.button>
            </div>

            {/* ----------- Colonne droite : IMAGE ----------- */}
            <div className="relative w-full h-full">
              <img
                src="/images/spray.jpg"
                alt="illustration"
                className="w-full h-full object-contain z-10"
              />
            </div>

          </div>
        </motion.section>

    )
}
export default Acceuil