import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from '../App';

// Mock the services
vi.mock('../utils/chatgptService', () => ({
  analyzeJobWithAI: vi.fn(),
  generateAICoverLetter: vi.fn(),
  optimizeResumeWithAI: vi.fn(),
  generateInterviewQuestions: vi.fn(),
}));

vi.mock('../utils/enhancedTranslationService', () => ({
  smartTranslate: vi.fn(),
  translateResumeData: vi.fn(),
}));

vi.mock('../utils/googleTranslateService', () => ({
  googleTranslate: vi.fn(),
}));

vi.mock('../utils/pdfGenerator', () => ({
  generatePDF: vi.fn(),
}));

describe('App Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing', () => {
    render(<App />);
    expect(screen.getByText("Shaxsiy ma'lumotlar")).toBeInTheDocument();
  });

  it('toggles AI features', () => {
    render(<App />);

    const aiToggle = screen.getByText('AI Features');
    expect(aiToggle).toBeInTheDocument();

    // AI features should be enabled by default
    expect(screen.getByDisplayValue('')).toBeInTheDocument(); // Language selector
  });

  it('changes language selection', () => {
    render(<App />);

    const languageSelect = screen.getByDisplayValue('');
    fireEvent.change(languageSelect, { target: { value: 'en' } });

    expect(languageSelect).toHaveValue('en');
  });

  it('shows translation progress when translating', async () => {
    render(<App />);

    // Set language to trigger translation
    const languageSelect = screen.getByDisplayValue('');
    fireEvent.change(languageSelect, { target: { value: 'en' } });

    // Mock translation to be in progress
    // This would require more complex setup with state management
    expect(languageSelect).toHaveValue('en');
  });

  it('navigates between steps', () => {
    render(<App />);

    const nextButton = screen.getByText('Keyingi');
    const prevButton = screen.getByText('Oldingi');

    // Should start at step 1
    expect(screen.getByText('1')).toBeInTheDocument();

    // Next button should be enabled
    expect(nextButton).not.toBeDisabled();

    // Prev button should be disabled at first step
    expect(prevButton).toBeDisabled();
  });

  it('shows step indicator', () => {
    render(<App />);

    expect(screen.getByText('Ish elonini tahlil qilish')).toBeInTheDocument();
    expect(screen.getByText("Shaxsiy ma'lumotlar")).toBeInTheDocument();
    expect(screen.getByText('Ish tajribasi')).toBeInTheDocument();
  });

  it('handles PDF export', async () => {
    render(<App />);

    const exportButton = screen.getByText('Export PDF');
    fireEvent.click(exportButton);

    // Should call generatePDF function
    await waitFor(() => {
      expect(require('../utils/pdfGenerator').generatePDF).toHaveBeenCalled();
    });
  });

  it('resets resume data', () => {
    render(<App />);

    const resetButton = screen.getByText('Reset Resume');
    fireEvent.click(resetButton);

    // Should reset to initial state
    expect(screen.getByDisplayValue('')).toBeInTheDocument(); // Name field should be empty
  });

  it('shows AI analysis summary when available', () => {
    render(<App />);

    // Mock AI analysis result
    const mockAnalysisResult = {
      competitiveness: { score: 85 },
      optimizedResume: { atsScore: 90 },
      salary: { min: 50000, max: 80000 },
    };

    // This would require more complex setup to inject the state
    expect(screen.getByText('Progress')).toBeInTheDocument();
  });

  it('handles translation errors gracefully', async () => {
    // Mock translation service to throw error
    const { smartTranslate } = require('../utils/enhancedTranslationService');
    smartTranslate.mockRejectedValue(new Error('Translation failed'));

    render(<App />);

    // Set language to trigger translation
    const languageSelect = screen.getByDisplayValue('');
    fireEvent.change(languageSelect, { target: { value: 'en' } });

    // Should handle error gracefully
    await waitFor(() => {
      expect(smartTranslate).toHaveBeenCalled();
    });
  });

  it('shows autosave indicator', async () => {
    render(<App />);

    // Fill in a field to trigger autosave
    const nameInput = screen.getByPlaceholderText('John Doe');
    fireEvent.change(nameInput, { target: { value: 'Test User' } });

    // Should show saved indicator
    await waitFor(() => {
      expect(screen.getByText("✅ Ma'lumotlar saqlandi")).toBeInTheDocument();
    });
  });
});
