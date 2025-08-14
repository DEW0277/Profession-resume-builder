import React from 'react';
import { FileText, Download, Award, TrendingUp } from 'lucide-react';

interface HeaderProps {
  onExportPDF: () => void;
}

export default function Header({ onExportPDF }: HeaderProps) {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-blue-100 to-purple-100 rounded-lg">
              <Award className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 flex items-center">
                Professional Resume Builder
                <TrendingUp className="h-4 w-4 ml-2 text-green-600" />
              </h1>
              <p className="text-sm text-gray-600">AI-powered • ATS-optimized • Multi-language</p>
            </div>
          </div>
          <button
            onClick={onExportPDF}
            className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            <Download className="h-4 w-4" />
            <span>Professional PDF</span>
          </button>
        </div>
      </div>
    </header>
  );
}