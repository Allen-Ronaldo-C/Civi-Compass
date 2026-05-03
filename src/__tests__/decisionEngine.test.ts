import { describe, it, expect } from 'vitest';

interface UserData {
  age: string;
  voterIdStatus: 'yes' | 'no' | 'lost';
}

const getActionPlan = (userData: UserData) => {
  const steps = [];
  if (userData.voterIdStatus === 'no') {
    steps.push("Register for Voter ID");
  } else if (userData.voterIdStatus === 'lost') {
    steps.push("Apply for Duplicate ID");
  } else {
    steps.push("Registration Verified");
  }

  if (userData.age && parseInt(userData.age) >= 18) {
    steps.push("Check Voter List");
  } else {
    steps.push("Verification Pending");
  }

  steps.push("Locate Polling Station");
  return steps;
};

describe('Decision Engine Logic', () => {
  it('should guide a user with no ID to register', () => {
    const plan = getActionPlan({ age: '20', voterIdStatus: 'no' });
    expect(plan[0]).toBe('Register for Voter ID');
    expect(plan[1]).toBe('Check Voter List');
  });

  it('should guide a user with lost ID to apply for duplicate', () => {
    const plan = getActionPlan({ age: '30', voterIdStatus: 'lost' });
    expect(plan[0]).toBe('Apply for Duplicate ID');
  });

  it('should show registration verified for users with ID', () => {
    const plan = getActionPlan({ age: '40', voterIdStatus: 'yes' });
    expect(plan[0]).toBe('Registration Verified');
  });

  it('should lock voter list check for minors', () => {
    const plan = getActionPlan({ age: '16', voterIdStatus: 'no' });
    expect(plan[1]).toBe('Verification Pending');
  });
});
