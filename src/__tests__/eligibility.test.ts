import { describe, it, expect } from 'vitest';

// Simple representation of the logic in UserContext.tsx
const computeEligibility = (age: string, voterIdStatus: string) => {
  const ageNum = parseInt(age);
  if (isNaN(ageNum)) return 'Incomplete Data';
  if (ageNum >= 18 && voterIdStatus === 'yes') return 'Eligible to Vote';
  if (ageNum >= 18 && voterIdStatus !== 'yes') return 'Eligible but Action Required';
  return 'Not Eligible (Underage)';
};

describe('Eligibility Logic', () => {
  it('should return Eligible to Vote for adults with ID', () => {
    expect(computeEligibility('25', 'yes')).toBe('Eligible to Vote');
  });

  it('should return Eligible but Action Required for adults without ID', () => {
    expect(computeEligibility('25', 'no')).toBe('Eligible but Action Required');
    expect(computeEligibility('25', 'lost')).toBe('Eligible but Action Required');
  });

  it('should return Not Eligible for minors', () => {
    expect(computeEligibility('17', 'no')).toBe('Not Eligible (Underage)');
  });

  it('should return Incomplete Data for invalid age', () => {
    expect(computeEligibility('', 'yes')).toBe('Incomplete Data');
    expect(computeEligibility('abc', 'yes')).toBe('Incomplete Data');
  });
});
