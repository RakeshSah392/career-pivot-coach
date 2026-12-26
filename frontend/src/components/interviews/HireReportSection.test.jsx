import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import HireReportSection from './HireReportSection.jsx';

const MOCK_COMPLETED_SESSION = {
  _id: 'session-123',
  status: 'completed',
  hireVerdict: 'Hire',
  summaryFeedback: {
    rubric5DAverages: {
      technicalDepth: 82,
      problemSolving: 78,
      codeQuality: 80,
      edgeCases: 72,
      communication: 88,
    },
    deliverySummary: {
      totalWords: 140,
      avgWordsPerAnswer: 70,
      totalFillers: 2,
      starPassedCount: 1,
      starTotalCount: 1,
    },
    weakSkills: ['SQL'],
    weakSubtopics: ['sql:indexing'],
  },
  questions: [
    {
      questionId: 'q1',
      targetSkill: 'React',
      subtopic: 'react:hooks:useEffect',
      prompt: 'How do you prevent stale closures in useEffect?',
      userAnswer: 'Include dependencies in the dependency array or use functional state updates.',
      sampleAnswerOutline: 'Explain dependency arrays, functional updaters, and cleanup functions.',
      evaluation: {
        overallQuestionScore: 84,
        improvements: ['Mention AbortController for async fetches'],
        deliveryMetrics: { wordCount: 45, fillerCount: 0, starCheck: { isBehavioral: false } },
      },
    },
  ],
};

describe('HireReportSection', () => {
  it('renders Hire Verdict, 5-Dimension rubric, delivery metrics, and expands side-by-side review', () => {
    const onRetry = vi.fn();
    render(
      <HireReportSection
        session={MOCK_COMPLETED_SESSION}
        onRetryWeakTopics={onRetry}
        retrying={false}
      />
    );

    expect(screen.getByText(/Verdict: Hire/i)).toBeInTheDocument();
    expect(screen.getByText('Technical Depth')).toBeInTheDocument();
    expect(screen.getByText('82/100')).toBeInTheDocument();
    expect(screen.getByText('1/1')).toBeInTheDocument();

    // Expand side-by-side ideal answer
    fireEvent.click(screen.getByText(/How do you prevent stale closures in useEffect\?/i));
    expect(screen.getByText('Your Answer')).toBeInTheDocument();
    expect(screen.getByText('Senior-Level Ideal Answer')).toBeInTheDocument();
    expect(screen.getByText(/Mention AbortController/i)).toBeInTheDocument();

    // Retry Weak Topics button triggers callback with weakSkills
    fireEvent.click(screen.getByRole('button', { name: /Retry Weak Topics/i }));
    expect(onRetry).toHaveBeenCalledWith(['SQL']);
  });
});
