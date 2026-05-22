'use client';

import React from 'react';
import Link from 'next/link';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-gray-200 h-15 pt-3 pb-3" style={{ 
          backgroundImage: 'url("/footer-bg-01.jpeg")',
          backgroundPosition: 'bottom',
          backgroundSize:700
        }}>
        
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Column 1: Project Info */}
          {/* <div>
            <h2 className="text-lg font-bold text-green-700 mb-4">
              Aswenna
            </h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              Optimizing paddy harvesting in Sri Lanka through digital appointment management. 
              Connecting farmers and harvester owners efficiently.
            </p>
          </div> */}

          {/* Column 2: Quick Links */}
          {/* <div>
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2">
              <li>
                <Link href="/dashboard" className="text-sm text-gray-600 hover:text-green-700 transition">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="/dashboard/bookings" className="text-sm text-gray-600 hover:text-green-700 transition">
                  My Bookings
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-sm text-gray-600 hover:text-green-700 transition">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div> */}

          {/* Column 3: Accessibility & Language */}
          {/* <div>
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
              Accessibility
            </h3>
            <div className="flex flex-col space-y-2">
              <p className="text-xs text-gray-500">
                Supported Languages:
              </p>
              <div className="flex gap-3">
                <span className="text-xs px-2 py-1 bg-gray-100 rounded border border-gray-200">English</span>
                <span className="text-xs px-2 py-1 bg-gray-100 rounded border border-gray-200">සිංහල</span>
                <span className="text-xs px-2 py-1 bg-gray-100 rounded border border-gray-200">தமிழ்</span>
              </div>
              <p className="text-xs text-gray-500 mt-4">
                Designed as a Progressive Web App (PWA) for low-connectivity areas.
              </p>
            </div>
          </div> */}
        {/* </div> */} 

        {/* Bottom Bar */}
        {/* <div className="mt-8 pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center m-8">
          {/* <p className="text-xs text-gray-400">
            &copy; {currentYear} V.G.S.T.M Samarasinghe (2023/MIT/066). All rights reserved.
          </p> */}
          {/* <div className="mt-4 md:mt-0"> */}
            {/* <p className="text-xs text-gray-400 italic">
              Supervised by Prof. K. P. Hewagamage - UCSC
            </p> */}
          {/* </div> */}
        {/* </div> */} 
      </div>
    </footer>
  );
};

export default Footer;