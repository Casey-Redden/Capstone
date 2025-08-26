import React from 'react';
import { Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-200 mt-8">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-sm text-gray-600">
            © 2024 Student Registration System. All rights reserved.
          </div>
          <div className="flex items-center gap-1 text-sm text-gray-600">
            Made with <Heart className="w-4 h-4 text-red-500 fill-current" /> for education
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;