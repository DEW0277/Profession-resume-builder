import React from 'react';
import { GraduationCap, Plus, Trash2, Calendar, MapPin } from 'lucide-react';
import { Education } from '../types/resume';

interface EducationFormProps {
  education: Education[];
  onChange: (education: Education[]) => void;
}

export default function EducationForm({
  education,
  onChange,
}: EducationFormProps) {
  const addEducation = () => {
    const newEducation: Education = {
      id: Date.now().toString(),
      degree: '',
      institution: '',
      location: '',
      graduationDate: '',
      gpa: '',
    };
    onChange([...education, newEducation]);
  };

  const updateEducation = (
    id: string,
    field: keyof Education,
    value: string
  ) => {
    onChange(
      education.map((edu) => (edu.id === id ? { ...edu, [field]: value } : edu))
    );
  };

  const removeEducation = (id: string) => {
    onChange(education.filter((edu) => edu.id !== id));
  };

  return (
    <div className='bg-white p-6 rounded-lg shadow-sm border border-gray-200'>
      <div className='flex items-center justify-between mb-6'>
        <h2 className='text-xl font-semibold text-gray-900 flex items-center'>
          <GraduationCap className='h-5 w-5 mr-2 text-blue-600' />
          Ta'lim
        </h2>
        <button
          onClick={addEducation}
          className='flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200'
        >
          <Plus className='h-4 w-4' />
          <span>Qo'shish</span>
        </button>
      </div>

      <div className='space-y-6'>
        {education.map((edu, index) => (
          <div key={edu.id} className='border border-gray-200 rounded-lg p-4'>
            <div className='flex items-center justify-between mb-4'>
              <h3 className='text-lg font-medium text-gray-900'>
                Ta'lim #{index + 1}
              </h3>
              <button
                onClick={() => removeEducation(edu.id)}
                className='text-red-600 hover:text-red-700 p-1'
              >
                <Trash2 className='h-4 w-4' />
              </button>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              <div>
                <label
                  htmlFor={`degree-${edu.id}`}
                  className='block text-sm font-medium text-gray-700 mb-2'
                >
                  Daraja/Diplom *
                </label>
                <input
                  id={`degree-${edu.id}`}
                  type='text'
                  value={edu.degree}
                  onChange={(e) =>
                    updateEducation(edu.id, 'degree', e.target.value)
                  }
                  className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                  placeholder='Bakalavr, Magistr, Doktor'
                  aria-required='true'
                  aria-describedby={`degree-desc-${edu.id}`}
                />
                <span id={`degree-desc-${edu.id}`} className='sr-only'>
                  Daraja/Diplom majburiy maydon
                </span>
              </div>

              <div>
                <label
                  htmlFor={`institution-${edu.id}`}
                  className='block text-sm font-medium text-gray-700 mb-2'
                >
                  O'quv muassasasi *
                </label>
                <input
                  id={`institution-${edu.id}`}
                  type='text'
                  value={edu.institution}
                  onChange={(e) =>
                    updateEducation(edu.id, 'institution', e.target.value)
                  }
                  className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                  placeholder='Universitet nomi'
                  aria-required='true'
                  aria-describedby={`institution-desc-${edu.id}`}
                />
                <span id={`institution-desc-${edu.id}`} className='sr-only'>
                  O'quv muassasasi majburiy maydon
                </span>
              </div>

              <div>
                <label
                  htmlFor={`location-${edu.id}`}
                  className='block text-sm font-medium text-gray-700 mb-2'
                >
                  Joylashgan o'rni
                </label>
                <div className='relative'>
                  <MapPin
                    className='absolute left-3 top-3 h-4 w-4 text-gray-400'
                    aria-hidden='true'
                  />
                  <input
                    id={`location-${edu.id}`}
                    type='text'
                    value={edu.location}
                    onChange={(e) =>
                      updateEducation(edu.id, 'location', e.target.value)
                    }
                    className='w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    placeholder="Toshkent, O'zbekiston"
                    aria-describedby={`location-desc-${edu.id}`}
                  />
                  <span id={`location-desc-${edu.id}`} className='sr-only'>
                    Joylashgan o'rni
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor={`graduationDate-${edu.id}`}
                  className='block text-sm font-medium text-gray-700 mb-2'
                >
                  Tugatish sanasi *
                </label>
                <div className='relative'>
                  <Calendar
                    className='absolute left-3 top-3 h-4 w-4 text-gray-400'
                    aria-hidden='true'
                  />
                  <input
                    id={`graduationDate-${edu.id}`}
                    type='month'
                    value={edu.graduationDate}
                    onChange={(e) =>
                      updateEducation(edu.id, 'graduationDate', e.target.value)
                    }
                    className='w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                    aria-required='true'
                    aria-describedby={`graduationDate-desc-${edu.id}`}
                  />
                  <span
                    id={`graduationDate-desc-${edu.id}`}
                    className='sr-only'
                  >
                    Tugatish sanasi majburiy maydon
                  </span>
                </div>
              </div>

              <div className='md:col-span-2'>
                <label
                  htmlFor={`gpa-${edu.id}`}
                  className='block text-sm font-medium text-gray-700 mb-2'
                >
                  GPA / O'rtacha ball (ixtiyoriy)
                </label>
                <input
                  id={`gpa-${edu.id}`}
                  type='text'
                  value={edu.gpa || ''}
                  onChange={(e) =>
                    updateEducation(edu.id, 'gpa', e.target.value)
                  }
                  className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                  placeholder='4.0, 5.0 yoki foizda'
                  aria-describedby={`gpa-desc-${edu.id}`}
                />
                <span id={`gpa-desc-${edu.id}`} className='sr-only'>
                  GPA yoki o'rtacha ball
                </span>
              </div>
            </div>
          </div>
        ))}

        {education.length === 0 && (
          <div className='text-center py-8 text-gray-500'>
            <GraduationCap className='h-12 w-12 mx-auto mb-4 text-gray-300' />
            <p>Hali ta'lim ma'lumotlari qo'shilmagan</p>
            <p className='text-sm'>Yuqoridagi "Qo'shish" tugmasini bosing</p>
          </div>
        )}
      </div>
    </div>
  );
}
