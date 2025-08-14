// Security validation and sanitization service
export interface ValidationRule {
  type: 'required' | 'email' | 'phone' | 'length' | 'pattern' | 'custom';
  value?: any;
  message: string;
  validator?: (value: any) => boolean;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  sanitizedValue?: any;
}

export class SecurityValidator {
  // Email validation
  static validateEmail(email: string): ValidationResult {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isValid = emailRegex.test(email);

    return {
      isValid,
      errors: isValid ? [] : ['Invalid email format'],
      sanitizedValue: isValid ? email.trim().toLowerCase() : undefined,
    };
  }

  // Phone validation
  static validatePhone(phone: string): ValidationResult {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
    const isValid = phoneRegex.test(cleanPhone);

    return {
      isValid,
      errors: isValid ? [] : ['Invalid phone number format'],
      sanitizedValue: isValid ? cleanPhone : undefined,
    };
  }

  // Text sanitization
  static sanitizeText(
    text: string,
    maxLength: number = 1000
  ): ValidationResult {
    if (!text || typeof text !== 'string') {
      return {
        isValid: false,
        errors: ['Text is required and must be a string'],
      };
    }

    // Remove potentially dangerous characters
    let sanitized = text
      .replace(/[<>]/g, '') // Remove < and >
      .replace(/javascript:/gi, '') // Remove javascript: protocol
      .replace(/on\w+=/gi, '') // Remove event handlers
      .trim();

    // Check length
    if (sanitized.length > maxLength) {
      return {
        isValid: false,
        errors: [`Text must be less than ${maxLength} characters`],
      };
    }

    return {
      isValid: true,
      errors: [],
      sanitizedValue: sanitized,
    };
  }

  // HTML content sanitization
  static sanitizeHTML(html: string): ValidationResult {
    if (!html || typeof html !== 'string') {
      return {
        isValid: false,
        errors: ['HTML content is required and must be a string'],
      };
    }

    // Remove script tags and dangerous attributes
    let sanitized = html
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
      .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '')
      .replace(/<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi, '')
      .replace(/on\w+\s*=/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/vbscript:/gi, '')
      .replace(/data:/gi, '');

    return {
      isValid: true,
      errors: [],
      sanitizedValue: sanitized,
    };
  }

  // URL validation
  static validateURL(url: string): ValidationResult {
    if (!url || typeof url !== 'string') {
      return {
        isValid: false,
        errors: ['URL is required and must be a string'],
      };
    }

    try {
      const urlObj = new URL(url);
      const allowedProtocols = ['http:', 'https:'];

      if (!allowedProtocols.includes(urlObj.protocol)) {
        return {
          isValid: false,
          errors: ['Only HTTP and HTTPS protocols are allowed'],
        };
      }

      return {
        isValid: true,
        errors: [],
        sanitizedValue: urlObj.toString(),
      };
    } catch {
      return {
        isValid: false,
        errors: ['Invalid URL format'],
      };
    }
  }

  // File validation
  static validateFile(
    file: File,
    options: {
      maxSize?: number;
      allowedTypes?: string[];
      allowedExtensions?: string[];
    } = {}
  ): ValidationResult {
    const {
      maxSize = 5 * 1024 * 1024, // 5MB default
      allowedTypes = ['image/jpeg', 'image/png', 'image/gif'],
      allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif'],
    } = options;

    const errors: string[] = [];

    // Check file size
    if (file.size > maxSize) {
      errors.push(
        `File size must be less than ${Math.round(maxSize / 1024 / 1024)}MB`
      );
    }

    // Check file type
    if (!allowedTypes.includes(file.type)) {
      errors.push(`File type ${file.type} is not allowed`);
    }

    // Check file extension
    const extension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!allowedExtensions.includes(extension)) {
      errors.push(`File extension ${extension} is not allowed`);
    }

    return {
      isValid: errors.length === 0,
      errors,
      sanitizedValue: errors.length === 0 ? file : undefined,
    };
  }

  // XSS prevention
  static preventXSS(text: string): ValidationResult {
    if (!text || typeof text !== 'string') {
      return {
        isValid: false,
        errors: ['Text is required and must be a string'],
      };
    }

    // Check for common XSS patterns
    const xssPatterns = [
      /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
      /javascript:/gi,
      /vbscript:/gi,
      /on\w+\s*=/gi,
      /<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi,
      /<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi,
      /<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi,
    ];

    for (const pattern of xssPatterns) {
      if (pattern.test(text)) {
        return {
          isValid: false,
          errors: ['Potentially dangerous content detected'],
        };
      }
    }

    return {
      isValid: true,
      errors: [],
      sanitizedValue: text,
    };
  }

  // SQL injection prevention
  static preventSQLInjection(text: string): ValidationResult {
    if (!text || typeof text !== 'string') {
      return {
        isValid: false,
        errors: ['Text is required and must be a string'],
      };
    }

    // Check for common SQL injection patterns
    const sqlPatterns = [
      /(\b(union|select|insert|update|delete|drop|create|alter|exec|execute)\b)/gi,
      /(\b(or|and)\b\s+\d+\s*=\s*\d+)/gi,
      /(\b(or|and)\b\s+['"]\w+['"]\s*=\s*['"]\w+['"])/gi,
      /(--|\/\*|\*\/)/g,
      /(\bxp_cmdshell\b)/gi,
    ];

    for (const pattern of sqlPatterns) {
      if (pattern.test(text)) {
        return {
          isValid: false,
          errors: ['Potentially dangerous SQL content detected'],
        };
      }
    }

    return {
      isValid: true,
      errors: [],
      sanitizedValue: text,
    };
  }

  // Comprehensive validation
  static validateField(value: any, rules: ValidationRule[]): ValidationResult {
    const errors: string[] = [];
    let sanitizedValue = value;

    for (const rule of rules) {
      switch (rule.type) {
        case 'required':
          if (!value || (typeof value === 'string' && value.trim() === '')) {
            errors.push(rule.message);
          }
          break;

        case 'email':
          const emailResult = this.validateEmail(value);
          if (!emailResult.isValid) {
            errors.push(...emailResult.errors);
          } else {
            sanitizedValue = emailResult.sanitizedValue;
          }
          break;

        case 'phone':
          const phoneResult = this.validatePhone(value);
          if (!phoneResult.isValid) {
            errors.push(...phoneResult.errors);
          } else {
            sanitizedValue = phoneResult.sanitizedValue;
          }
          break;

        case 'length':
          if (typeof value === 'string') {
            const { min, max } = rule.value || {};
            if (min && value.length < min) {
              errors.push(`Minimum length is ${min} characters`);
            }
            if (max && value.length > max) {
              errors.push(`Maximum length is ${max} characters`);
            }
          }
          break;

        case 'pattern':
          if (rule.value && typeof value === 'string') {
            const regex = new RegExp(rule.value);
            if (!regex.test(value)) {
              errors.push(rule.message);
            }
          }
          break;

        case 'custom':
          if (rule.validator && !rule.validator(value)) {
            errors.push(rule.message);
          }
          break;
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      sanitizedValue,
    };
  }

  // Sanitize resume data
  static sanitizeResumeData(data: any): any {
    if (!data || typeof data !== 'object') {
      return data;
    }

    const sanitized: any = {};

    for (const [key, value] of Object.entries(data)) {
      if (typeof value === 'string') {
        // Apply XSS and SQL injection prevention
        const xssResult = this.preventXSS(value);
        const sqlResult = this.preventSQLInjection(value);

        if (xssResult.isValid && sqlResult.isValid) {
          sanitized[key] = xssResult.sanitizedValue;
        } else {
          sanitized[key] = '';
        }
      } else if (Array.isArray(value)) {
        sanitized[key] = value.map((item) => this.sanitizeResumeData(item));
      } else if (typeof value === 'object') {
        sanitized[key] = this.sanitizeResumeData(value);
      } else {
        sanitized[key] = value;
      }
    }

    return sanitized;
  }
}

// Validation rules for common fields
export const validationRules = {
  email: [
    { type: 'required' as const, message: 'Email is required' },
    { type: 'email' as const, message: 'Invalid email format' },
  ],
  phone: [
    { type: 'required' as const, message: 'Phone number is required' },
    { type: 'phone' as const, message: 'Invalid phone number format' },
  ],
  name: [
    { type: 'required' as const, message: 'Name is required' },
    {
      type: 'length' as const,
      value: { min: 2, max: 100 },
      message: 'Name must be between 2 and 100 characters',
    },
  ],
  summary: [
    { type: 'required' as const, message: 'Summary is required' },
    {
      type: 'length' as const,
      value: { min: 10, max: 1000 },
      message: 'Summary must be between 10 and 1000 characters',
    },
  ],
};

// Utility function for validating form data
export const validateFormData = (
  data: Record<string, any>,
  rules: Record<string, ValidationRule[]>
): Record<string, ValidationResult> => {
  const results: Record<string, ValidationResult> = {};

  for (const [field, fieldRules] of Object.entries(rules)) {
    results[field] = SecurityValidator.validateField(data[field], fieldRules);
  }

  return results;
};
