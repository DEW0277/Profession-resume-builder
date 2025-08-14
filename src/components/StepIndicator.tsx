import React from 'react';
import {
  Check,
  Search,
  User,
  Briefcase,
  BookOpen,
  Star,
  FileText,
  Eye,
} from 'lucide-react';

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
  stepTitles: string[];
}

const stepIcons = [
  Search, // Ish elonini tahlil qilish
  User, // Shaxsiy ma'lumotlar
  Briefcase, // Ish tajribasi
  BookOpen, // Ta'lim
  Star, // Ko'nikmalar
  FileText, // Cover Letter
  Eye, // Ko'rib chiqish
];

const stepShortTitles = [
  'Tahlil',
  'Maʼlumot',
  'Tajriba',
  'Taʼlim',
  'Koʼnikma',
  'Cover',
  'Koʼrish',
];

export default function StepIndicator({
  currentStep,
  totalSteps,
  stepTitles,
}: StepIndicatorProps) {
  const progressPercent = Math.round(
    ((currentStep - 1) / (totalSteps - 1)) * 100
  );
  return (
    <div className='bg-white p-4 sm:p-6 rounded-lg shadow-sm border border-gray-200 mb-6'>
      <div className='flex items-center justify-between flex-nowrap overflow-x-auto scrollbar-hide gap-2 sm:gap-0'>
        {Array.from({ length: totalSteps }, (_, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < currentStep;
          const isCurrent = stepNumber === currentStep;
          const isUpcoming = stepNumber > currentStep;
          const Icon = stepIcons[index];
          return (
            <React.Fragment key={stepNumber}>
              <div
                className='flex flex-col items-center group min-w-[56px] sm:min-w-[80px]'
                title={stepTitles[index]}
              >
                <div
                  className={`
                    w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs sm:text-sm font-medium
                    ${isCompleted ? 'bg-green-100 text-green-600' : ''}
                    ${isCurrent ? 'bg-blue-100 text-blue-600' : ''}
                    ${isUpcoming ? 'bg-gray-100 text-gray-400' : ''}
                  `}
                >
                  {isCompleted ? (
                    <Check className='h-4 w-4 sm:h-5 sm:w-5' />
                  ) : (
                    <Icon className='h-4 w-4 sm:h-5 sm:w-5' />
                  )}
                </div>
                <span
                  className={`mt-1 sm:mt-2 text-[10px] sm:text-xs text-center ${
                    isCurrent ? 'text-blue-600 font-medium' : 'text-gray-500'
                  }`}
                >
                  {stepShortTitles[index]}
                </span>
              </div>
              {index < totalSteps - 1 && (
                <div
                  className={`flex-1 h-px mx-1 sm:mx-4 ${
                    isCompleted ? 'bg-green-200' : 'bg-gray-200'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
      {/* Progress bar */}
      <div className='mt-4 sm:mt-6 w-full h-2 sm:h-3 bg-gray-100 rounded-full overflow-hidden'>
        <div
          className='h-full bg-gradient-to-r from-blue-400 to-green-400 transition-all duration-300'
          style={{ width: `${progressPercent}%` }}
        />
      </div>
      <div className='mt-1 sm:mt-2 text-[10px] sm:text-xs text-gray-500 text-right'>
        {progressPercent}%
      </div>
    </div>
  );
}
