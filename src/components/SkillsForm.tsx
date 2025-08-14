import React from 'react';
import { Star, Plus, Trash2 } from 'lucide-react';
import { Skill } from '../types/resume';

interface SkillsFormProps {
  skills: Skill[];
  onChange: (skills: Skill[]) => void;
  targetLanguage?: string;
}

const skillLevels = [
  { value: "Boshlang'ich", label: "Boshlang'ich", stars: 1 },
  { value: "O'rta", label: "O'rta", stars: 2 },
  { value: 'Yuqori', label: 'Yuqori', stars: 3 },
  { value: 'Ekspert', label: 'Ekspert', stars: 4 },
] as const;

export default function SkillsForm({
  skills,
  onChange,
  targetLanguage,
}: SkillsFormProps) {
  const addSkill = () => {
    const newSkill: Skill = {
      id: Date.now().toString(),
      name: '',
      level: "O'rta",
    };
    onChange([...skills, newSkill]);
  };

  const updateSkill = (id: string, field: keyof Skill, value: string) => {
    if (field === 'name' && !value.trim()) {
      return; // Bo'sh nom qabul qilmaslik
    }
    onChange(
      skills.map((skill) =>
        skill.id === id ? { ...skill, [field]: value } : skill
      )
    );
  };

  const removeSkill = (id: string) => {
    onChange(skills.filter((skill) => skill.id !== id));
  };

  const renderStars = (level: Skill['level']) => {
    const skillLevel = skillLevels.find((sl) => sl.value === level);
    const stars = skillLevel?.stars || 2;

    return (
      <div className='flex items-center space-x-1'>
        {Array.from({ length: 4 }, (_, index) => (
          <Star
            key={index}
            className={`h-4 w-4 ${
              index < stars ? 'text-yellow-400 fill-current' : 'text-gray-300'
            }`}
            aria-hidden='true'
          />
        ))}
      </div>
    );
  };

  return (
    <div className='bg-white p-6 rounded-lg shadow-sm border border-gray-200'>
      <div className='flex items-center justify-between mb-6'>
        <h2 className='text-xl font-semibold text-gray-900 flex items-center'>
          <Star className='h-5 w-5 mr-2 text-blue-600' />
          Ko'nikmalar
        </h2>
        <button
          onClick={addSkill}
          className='flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200'
        >
          <Plus className='h-4 w-4' />
          <span>Qo'shish</span>
        </button>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
        {skills.map((skill, index) => (
          <div key={skill.id} className='border border-gray-200 rounded-lg p-4'>
            <div className='flex items-center justify-between mb-3'>
              <h3 className='text-sm font-medium text-gray-900'>
                Ko'nikma #{index + 1}
              </h3>
              <button
                onClick={() => removeSkill(skill.id)}
                className='text-red-600 hover:text-red-700 p-1'
              >
                <Trash2 className='h-3 w-3' />
              </button>
            </div>

            <div className='space-y-3'>
              <div>
                <label
                  htmlFor={`skill-name-${skill.id}`}
                  className='block text-sm font-medium text-gray-700 mb-1'
                >
                  Ko'nikma nomi *
                </label>
                <input
                  id={`skill-name-${skill.id}`}
                  type='text'
                  value={skill.name}
                  onChange={(e) =>
                    updateSkill(skill.id, 'name', e.target.value)
                  }
                  className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                  placeholder='JavaScript, Photoshop, Marketing'
                  aria-required='true'
                  aria-describedby={`skill-name-desc-${skill.id}`}
                />
                <span id={`skill-name-desc-${skill.id}`} className='sr-only'>
                  Ko'nikma nomi majburiy maydon
                </span>
              </div>

              <div>
                <label
                  htmlFor={`skill-level-${skill.id}`}
                  className='block text-sm font-medium text-gray-700 mb-1'
                >
                  Daraja
                </label>
                <select
                  id={`skill-level-${skill.id}`}
                  value={skill.level}
                  onChange={(e) =>
                    updateSkill(
                      skill.id,
                      'level',
                      e.target.value as Skill['level']
                    )
                  }
                  className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                  aria-describedby={`skill-level-desc-${skill.id}`}
                >
                  {skillLevels.map((level) => (
                    <option key={level.value} value={level.value}>
                      {level.label}
                    </option>
                  ))}
                </select>
                <span id={`skill-level-desc-${skill.id}`} className='sr-only'>
                  Ko'nikma darajasi
                </span>
                <div className='mt-2'>{renderStars(skill.level)}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {skills.length === 0 && (
        <div className='text-center py-8 text-gray-500'>
          <Star className='h-12 w-12 mx-auto mb-4 text-gray-300' />
          <p>Hali ko'nikmalar qo'shilmagan</p>
          <p className='text-sm'>Yuqoridagi "Qo'shish" tugmasini bosing</p>
        </div>
      )}
    </div>
  );
}
