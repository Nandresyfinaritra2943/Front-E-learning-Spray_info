import React, { useState } from "react";
import { Link } from 'react-router-dom'; 
import { Link as ScrollLink } from 'react-scroll'; 
import logo from '../../public/images/images (37).jpeg'
import { Users, ChevronDown } from "lucide-react";

function Header({ active }) {
    const [isHamburgerOpen, setIsHamburgerOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

    const toggleUserMenu = () => setIsUserMenuOpen(!isUserMenuOpen);
    const toggleHamburger = () => setIsHamburgerOpen(!isHamburgerOpen);
    const closeMenus = () => { setIsHamburgerOpen(false); setIsUserMenuOpen(false); }

    return (
        <header className="bg-white/90 shadow-md sticky top-0 z-50">
            <nav className="container mx-auto px-4 py-4 flex items-center justify-between relative">
                {/* Logo */}
                <div className="flex items-center space-x-10 rounded-full">
                    <img src={logo} alt="Logo" className="w-20 h-20 object-cover rounded-3xl" />
                    <nav className="hidden md:block">
                        <ul className="flex space-x-4">
                            <li>
                                <ScrollLink to="Acceuil" spy={true} smooth={true} duration={1500} activeStyle={{ color: "#3b82f6", borderBottom: "2px solid #3b82f6", paddingBottom: "2px", }} className={`transition-shadow text-gray-700 hover:text-blue-600 font-medium cursor-pointer ${active ? "text-blue-500" : "text-gray-900 "}`}>
                                    Acceuil
                                </ScrollLink>
                            </li>
                            <li>
                                <ScrollLink to="Formation" spy={true} smooth={true} duration={1500} activeStyle={{ color: "#3b82f6", borderBottom: "2px solid #3b82f6", paddingBottom: "2px", }} className={`transition-shadow text-gray-700 hover:text-blue-600 font-medium cursor-pointer ${active ? "text-blue-500" : "text-gray-900 "}`}>
                                    Nos Formations
                                </ScrollLink>
                            </li>
                            <li>
                                <ScrollLink to="Apropos" spy={true} smooth={true} duration={1500} activeStyle={{ color: "#3b82f6", borderBottom: "2px solid #3b82f6", paddingBottom: "2px", }} className={`transition-shadow text-gray-700 hover:text-blue-600 font-medium cursor-pointer ${active ? "text-blue-500" : "text-gray-900 "}`}>
                                    A propos
                                </ScrollLink>
                            </li>
                        </ul>
                    </nav>
                </div>

                {/* Desktop menu (Users + Contact) */}
                <div className="hidden md:flex items-center space-x-4 relative">
                    <button onClick={toggleUserMenu} className="flex items-center gap-1 p-2 rounded-md hover:bg-gray-100 transition-colors">
                        <Users className="w-6 h-6 text-gray-700" />
                        <ChevronDown className={`w-4 h-4 text-gray-700 transition-transform duration-300 ${isUserMenuOpen ? "rotate-180" : "rotate-0"}`} />
                    </button>

                    {isUserMenuOpen && (
                        <div className="absolute top-full right-0 mt-2 w-40 bg-gray-50 shadow-lg rounded-md flex flex-col gap-2 p-2 z-50 animate-slideDown">
                            <Link to="/signin" className="text-gray-700 bg-green-100 px-4 py-2 rounded-md hover:bg-green-200 font-medium transition-colors">
                                Se connecter
                            </Link>
                            <Link to="/signup" className="text-gray-700 bg-red-100 px-4 py-2 rounded-md hover:bg-red-200 font-medium transition-colors">
                                S'inscrire
                            </Link>
                        </div>
                    )}

                    <ScrollLink to="Contact" spy={true} smooth={true} duration={1500} className="bg-blue-900 text-white font-bold px-4 py-2 hover:bg-blue-700 rounded">
                        Contactez-nous
                    </ScrollLink>
                </div>

                {/* Hamburger */}
                <button onClick={toggleHamburger} className="md:hidden z-30 flex flex-col items-center justify-center">
                    <div className={`w-6 h-0.5 bg-gray-700 transition-all duration-300 ${isHamburgerOpen ? 'rotate-45 translate-y-1.5' : ''}`}></div>
                    <div className={`w-6 h-0.5 bg-gray-700 my-1 transition-all duration-300 ${isHamburgerOpen ? 'opacity-0' : ''}`}></div>
                    <div className={`w-6 h-0.5 bg-gray-700 transition-all duration-300 ${isHamburgerOpen ? '-rotate-45 -translate-y-1.5' : ''}`}></div>
                </button>

                {/* Menu Hamburger Mobile */}
                <nav className={`md:hidden absolute left-0 w-72 text-center items-center bg-gray-200 p-4 z-20 rounded-lg transform transition-all duration-300 ease-in-out origin-top ${isHamburgerOpen ? 'top-16 opacity-100 scale-y-100' : 'top-10 opacity-0 scale-y-0'}`}>
                    <ul className="flex flex-col space-y-4">
                        <li>
                            <ScrollLink to="Acceuil" spy={true} smooth={true} duration={1500} activeStyle={{ color: "#3b82f6", borderBottom: "2px solid #3b82f6", paddingBottom: "2px", }} onClick={closeMenus} className="transition-shadow text-gray-700 hover:text-blue-600 font-medium cursor-pointer">
                                Acceuil
                            </ScrollLink>
                        </li>
                        <li>
                            <ScrollLink to="Formation" spy={true} smooth={true} duration={1500} activeStyle={{ color: "#3b82f6", borderBottom: "2px solid #3b82f6", paddingBottom: "2px", }} onClick={closeMenus} className="transition-shadow text-gray-700 hover:text-blue-600 font-medium cursor-pointer">
                                Nos Formations
                            </ScrollLink>
                        </li>
                        <li>
                            <ScrollLink to="Apropos" spy={true} smooth={true} duration={1500} activeStyle={{ color: "#3b82f6", borderBottom: "2px solid #3b82f6", paddingBottom: "2px", }} onClick={closeMenus} className="transition-shadow text-gray-700 hover:text-blue-600 font-medium cursor-pointer">
                                A propos
                            </ScrollLink>
                        </li>

                        <ScrollLink to="Contact" spy={true} smooth={true} duration={1500} onClick={closeMenus} className=" bg-blue-900 text-white font-bold px-4 py-2 hover:bg-blue-700 rounded ">
                            Contactez-nous 
                        </ScrollLink>

                        {/* Liens Users sur mobile */}
                        <Link to="/signin" onClick={closeMenus} className="text-gray-700 bg-green-100 px-4 py-2 rounded-md hover:text-blue-600 font-medium cursor-pointer">
                            Se connecter
                        </Link>
                        <Link to="/signup" onClick={closeMenus} className="text-gray-700 bg-red-100 px-4 py-2 rounded-md hover:text-blue-600 font-medium cursor-pointer">
                            S'inscrire
                        </Link>
                    </ul>
                </nav>
            </nav>
        </header>
    )
}

export default Header;