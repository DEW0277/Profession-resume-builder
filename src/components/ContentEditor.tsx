import React, { useState, useEffect, useCallback } from 'react';
import { 
  Edit3, 
  Check, 
  X, 
  RotateCcw, 
  Sparkles, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle,
  Target,
  Lightbulb,
  Award
} from 'lucide-react';
import { validateContent, validateContentRealTime, ContentValidationResult, ValidationCriteria } from '../utils/contentValidator';

interface ContentEditorProps {
  content: string;
  onSave: (content: string) => void;
  placeholder: string;
  context: 'summary' | 'experience' | 'education' | 'skills' | 'cover-letter';
  jobKeywords?: string[];
  targetLanguage?: string;
  label: string;
}

export default function ContentEditor({
  content,
  onSave,
  placeholder,
  context,
  jobKeywords = [],
  targetLanguage,
  label
}: ContentEditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(content);
  const [originalContent, setOriginalContent] = useState(content);
  const [validation, setValidation] = useState<ContentValidationResult | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [realTimeScore, setRealTimeScore] = useState(0);
  const [realTimeFeedback, setRealTimeFeedback] = useState('');

  // Real-time validation
  const handleRealTimeValidation = useCallback((text: string) => {
    const criteria: ValidationCriteria = {
      context,
      jobKeywords,
      targetLanguage
    };
    
    const result = validateContentRealTime(text, criteria);
    setRealTimeScore(result.score);
    setRealTimeFeedback(result.quickFeedback);
  }, [context, jobKeywords, targetLanguage]);

  // Full validation
  const performFullValidation = async (text: string) => {
    if (!text.trim()) return;
    
    setIsValidating(true);
    try {
      const criteria: ValidationCriteria = {
        context,
        jobKeywords,
        targetLanguage
      };
      
      const result = await validateContent(text, criteria);
      setValidation(result);
    } catch (error) {
      console.error('Validation failed:', error);
    } finally {
      setIsValidating(false);
    }
  };

  useEffect(() => {
    setEditedContent(content);
    setOriginalContent(content);
  }, [content]);

  useEffect(() => {
    if (isEditing) {
      handleRealTimeValidation(editedContent);
    }
  }, [editedContent, isEditing, handleRealTimeValidation]);

  const handleEdit = () => {
    setIsEditing(true);
    setOriginalContent(content);
  };

  const handleSave = async () => {
    if (!editedContent.trim()) {
      alert('Matn bo\'sh bo\'lishi mumkin emas');
      return;
    }
    
    onSave(editedContent);
    setIsEditing(false);
    
    try {
      await performFullValidation(editedContent);
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  const handleCancel = () => {
    setEditedContent(originalContent);
    setIsEditing(false);
    setValidation(null);
  };

  const handleReset = () => {
    setEditedContent(originalContent);
    handleRealTimeValidation(originalContent);
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-green-600 bg-green-100';
    if (score >= 70) return 'text-blue-600 bg-blue-100';
    if (score >= 55) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getScoreIcon = (score: number) => {
    if (score >= 85) return <CheckCircle className="h-4 w-4" />;
    if (score >= 70) return <TrendingUp className="h-4 w-4" />;
    if (score >= 55) return <Target className="h-4 w-4" />;
    return <AlertCircle className="h-4 w-4" />;
  };

  return (
    <div className="space-y-4">
      {/* Header with label and edit button */}
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
        {!isEditing && (
          <button
            onClick={handleEdit}
            className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 text-sm"
          >
            <Edit3 className="h-4 w-4" />
            <span>Tahrirlash</span>
          </button>
        )}
      </div>

      {/* Content display or editor */}
      {isEditing ? (
        <div className="space-y-3">
          {/* Real-time score indicator */}
          <div className="flex items-center justify-between">
            <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${getScoreColor(realTimeScore)}`}>
              {getScoreIcon(realTimeScore)}
              <span className="font-medium">{realTimeScore}%</span>
            </div>
            <div className="text-xs text-gray-600">
              {realTimeFeedback}
            </div>
          </div>

          {/* Text editor */}
          <textarea
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            placeholder={placeholder}
            rows={context === 'summary' || context === 'cover-letter' ? 6 : 4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />

          {/* Action buttons */}
          <div className="flex items-center justify-between">
            <button
              onClick={handleReset}
              className="flex items-center space-x-1 text-gray-600 hover:text-gray-700 text-sm"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Qaytarish</span>
            </button>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={handleCancel}
                className="flex items-center space-x-1 px-3 py-1 text-gray-600 hover:text-gray-700 border border-gray-300 rounded-lg text-sm"
              >
                <X className="h-4 w-4" />
                <span>Bekor qilish</span>
              </button>
              <button
                onClick={handleSave}
                className="flex items-center space-x-1 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm"
              >
                <Check className="h-4 w-4" />
                <span>Saqlash</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Content display */}
          <div className="min-h-[60px] p-3 bg-gray-50 border border-gray-200 rounded-lg">
            {content ? (
              <p className="text-gray-900 whitespace-pre-wrap">{content}</p>
            ) : (
              <p className="text-gray-500 italic">{placeholder}</p>
            )}
          </div>

          {/* Validation button */}
          {content && (
            <button
              onClick={() => performFullValidation(content)}
              disabled={isValidating}
              className="flex items-center space-x-2 text-purple-600 hover:text-purple-700 text-sm"
            >
              <Sparkles className={`h-4 w-4 ${isValidating ? 'animate-spin' : ''}`} />
              <span>{isValidating ? 'AI tekshirmoqda...' : 'AI bilan tekshirish'}</span>
            </button>
          )}
        </div>
      )}

      {/* Validation results */}
      {validation && !isEditing && (
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-4 space-y-4">
          {/* Overall score */}
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-purple-800 flex items-center">
              <Award className="h-4 w-4 mr-2" />
              AI Baholash Natijasi
            </h4>
            <div className={`flex items-center space-x-2 px-4 py-2 rounded-full font-bold ${getScoreColor(validation.score)}`}>
              {getScoreIcon(validation.score)}
              <span className="text-lg">{validation.score}%</span>
            </div>
          </div>

          {/* Detailed scores */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="text-center">
              <div className={`text-sm font-medium ${getScoreColor(validation.keywordOptimization).split(' ')[0]}`}>
                {validation.keywordOptimization}%
              </div>
              <div className="text-xs text-gray-600">Kalit so'zlar</div>
            </div>
            <div className="text-center">
              <div className={`text-sm font-medium ${getScoreColor(validation.professionalTone).split(' ')[0]}`}>
                {validation.professionalTone}%
              </div>
              <div className="text-xs text-gray-600">Professional ohang</div>
            </div>
            <div className="text-center">
              <div className={`text-sm font-medium ${getScoreColor(validation.clarity).split(' ')[0]}`}>
                {validation.clarity}%
              </div>
              <div className="text-xs text-gray-600">Aniqlik</div>
            </div>
            <div className="text-center">
              <div className={`text-sm font-medium ${getScoreColor(validation.relevance).split(' ')[0]}`}>
                {validation.relevance}%
              </div>
              <div className="text-xs text-gray-600">Muvofiqlik</div>
            </div>
          </div>

          {/* Feedback sections */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Strengths */}
            {validation.strengths.length > 0 && (
              <div>
                <h5 className="font-medium text-green-700 mb-2 flex items-center">
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Kuchli tomonlar:
                </h5>
                <ul className="text-sm text-green-600 space-y-1">
                  {validation.strengths.map((strength, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-green-500 mr-1">✓</span>
                      {strength}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Improvements */}
            {validation.improvements.length > 0 && (
              <div>
                <h5 className="font-medium text-orange-700 mb-2 flex items-center">
                  <Lightbulb className="h-4 w-4 mr-1" />
                  Yaxshilanishi kerak:
                </h5>
                <ul className="text-sm text-orange-600 space-y-1">
                  {validation.improvements.map((improvement, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-orange-500 mr-1">•</span>
                      {improvement}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Suggestions */}
          {validation.suggestions.length > 0 && (
            <div>
              <h5 className="font-medium text-blue-700 mb-2 flex items-center">
                <Lightbulb className="h-4 w-4 mr-1" />
                AI Takliflari:
              </h5>
              <ul className="text-sm text-blue-600 space-y-1">
                {validation.suggestions.slice(0, 3).map((suggestion, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-blue-500 mr-1">💡</span>
                    {suggestion}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Overall feedback */}
          {validation.feedback.length > 0 && (
            <div className="bg-white rounded-lg p-3 border border-purple-200">
              <h5 className="font-medium text-purple-700 mb-2">Umumiy baholash:</h5>
              <div className="text-sm text-purple-600 space-y-1">
                {validation.feedback.map((feedback, index) => (
                  <div key={index}>{feedback}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}