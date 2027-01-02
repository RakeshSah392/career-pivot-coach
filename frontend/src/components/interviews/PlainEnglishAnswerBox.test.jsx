import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PlainEnglishAnswerBox } from './PlainEnglishAnswerBox.jsx';

describe('PlainEnglishAnswerBox', () => {
  it('allows revealing the plain-English 95–100 answer even before submitting an answer', () => {
    render(
      <PlainEnglishAnswerBox
        question={{
          _id: 'q1',
          questionText: 'How does React useEffect cleanup work?',
          questionType: 'technical',
          targetSkill: 'React',
          expectedKeyConcepts: ['cleanup', 'unmount', 'memory leak'],
          sampleAnswerOutline: 'Return a cleanup function from useEffect to cancel timers and listeners.',
        }}
      />
    );

    expect(screen.queryByText(/1\. Plain-English Meaning/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Plain-English Answer Guide/i }));
    expect(screen.getByText(/1\. Plain-English Meaning/i)).toBeInTheDocument();
    expect(screen.getByText(/Return a cleanup function from useEffect/i)).toBeInTheDocument();
  });

  it('auto-expands with upgrade guidance when the user scored 50/100', () => {
    render(
      <PlainEnglishAnswerBox
        question={{
          _id: 'q2',
          questionText: 'Explain Redis caching trade-offs.',
          questionType: 'technical',
          targetSkill: 'Redis',
          expectedKeyConcepts: ['TTL', 'cache invalidation', 'eviction'],
          evaluation: {
            overallQuestionScore: 50,
            improvements: ['Explain cache invalidation strategies like write-through vs TTL'],
          },
        }}
      />
    );

    expect(screen.getByText(/Your Score: 50 → How to hit 95\+/i)).toBeInTheDocument();
    expect(screen.getByText(/Explain cache invalidation strategies/i)).toBeInTheDocument();
  });
});
