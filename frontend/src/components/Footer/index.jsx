import { Link } from "react-router-dom";
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from "react-icons/fa";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-b from-gray-900 to-black text-gray-300 py-24 mt-32 border-t-4 border-yellow-500 shadow-2xl">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-16">
          {/* Brand */}
          <div>
            <h3 className="text-4xl font-black mb-6">
              <span className="text-yellow-500">Shop</span>y
            </h3>
            <p className="text-gray-400 leading-relaxed text-lg">
              Your trusted online shopping destination for quality products and amazing deals worldwide.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-black mb-6 text-white text-xl uppercase tracking-widest">Quick Links</h4>
            <ul className="space-y-4 text-lg">
              <li>
                <Link to="/" className="hover:text-yellow-500 transition-colors duration-300 font-semibold">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-yellow-500 transition-colors duration-300 font-semibold">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-yellow-500 transition-colors duration-300 font-semibold">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="font-black mb-6 text-white text-xl uppercase tracking-widest">Support</h4>
            <ul className="space-y-4 text-lg">
              <li>
                <a href="#" className="hover:text-yellow-500 transition-colors duration-300 font-semibold">
                  Track Order
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-yellow-500 transition-colors duration-300 font-semibold">
                  Returns
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-yellow-500 transition-colors duration-300 font-semibold">
                  FAQ
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-yellow-500 transition-colors duration-300 font-semibold">
                  Support
                </a>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="font-black mb-6 text-white text-xl uppercase tracking-widest">Follow Us</h4>
            <div className="flex gap-6">
              <a href="#" className="text-gray-400 hover:text-yellow-500 transition-colors duration-300 text-3xl transform hover:scale-125">
                <FaFacebook />
              </a>
              <a href="#" className="text-gray-400 hover:text-yellow-500 transition-colors duration-300 text-3xl transform hover:scale-125">
                <FaTwitter />
              </a>
              <a href="#" className="text-gray-400 hover:text-yellow-500 transition-colors duration-300 text-3xl transform hover:scale-125">
                <FaInstagram />
              </a>
              <a href="#" className="text-gray-400 hover:text-yellow-500 transition-colors duration-300 text-3xl transform hover:scale-125">
                <FaLinkedin />
              </a>
            </div>
          </div>
        </div>

        {/* Divider */}
        <hr className="border-gray-700 my-12" />

        {/* Copyright */}
        <div className="text-center text-gray-400 gap-6 space-y-2">
          <p className="text-lg">© {currentYear} Shopy. All rights reserved.</p>
          <div className="flex justify-center gap-6 text-lg">
            <a href="#" className="hover:text-yellow-500 transition-colors duration-300">Privacy Policy</a>
            <span className="text-gray-600">|</span>
            <a href="#" className="hover:text-yellow-500 transition-colors duration-300">Terms & Conditions</a>
          </div>
        </div>
      </div>
    </footer>
  );
}