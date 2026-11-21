import { Link } from 'react-router-dom';
import { Hotel, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-navy-950 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-gold-500 rounded-lg flex items-center justify-center">
                <Hotel size={20} className="text-white" />
              </div>
              <span className="text-xl font-display font-bold text-white">BookEase</span>
            </div>
            <p className="text-sm leading-relaxed text-gray-400 mb-5">
              Your premier hotel booking platform in Rwanda. Discover, compare, and book the finest accommodations across the Land of a Thousand Hills.
            </p>
            <div className="flex gap-3">
              {[Facebook, Twitter, Instagram, Linkedin].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 bg-white/10 rounded-lg flex items-center justify-center hover:bg-gold-500 transition-colors">
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-5">Quick Links</h4>
            <ul className="space-y-3 text-sm">
              {[
                { label: 'Browse Hotels', to: '/hotels' },
                { label: 'Sign In', to: '/login' },
                { label: 'Create Account', to: '/register' },
                { label: 'My Bookings', to: '/my-bookings' },
              ].map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-gray-400 hover:text-gold-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Destinations */}
          <div>
            <h4 className="text-white font-semibold mb-5">Popular Destinations</h4>
            <ul className="space-y-3 text-sm">
              {['Kigali', 'Musanze', 'Rubavu', 'Huye', 'Nyagatare'].map((city) => (
                <li key={city}>
                  <Link
                    to={`/hotels?city=${city}`}
                    className="text-gray-400 hover:text-gold-400 transition-colors flex items-center gap-2"
                  >
                    <MapPin size={12} /> {city}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-5">Contact Us</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2 text-gray-400">
                <MapPin size={15} className="mt-0.5 text-gold-400 flex-shrink-0" />
                KG 11 Avenue, Kigali, Rwanda
              </li>
              <li className="flex items-center gap-2 text-gray-400">
                <Phone size={15} className="text-gold-400" />
                +250 788 123 456
              </li>
              <li className="flex items-center gap-2 text-gray-400">
                <Mail size={15} className="text-gold-400" />
                support@bookease.rw
              </li>
            </ul>
            <div className="mt-5 p-3 bg-white/5 rounded-xl">
              <p className="text-xs text-gray-500">Support hours</p>
              <p className="text-sm text-white">Mon–Fri: 8AM – 8PM CAT</p>
              <p className="text-sm text-white">Sat–Sun: 9AM – 5PM CAT</p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} BookEase Rwanda. All rights reserved.</p>
          <div className="flex gap-5">
            <a href="#" className="hover:text-gray-300 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-gray-300 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-gray-300 transition-colors">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
