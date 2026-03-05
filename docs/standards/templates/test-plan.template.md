# Test Plan Template

**Feature/Component**: [Name]
**Sprint**: [Sprint number or date]
**Author**: [Name]
**Date**: [YYYY-MM-DD]

---

## Overview
[One-paragraph summary of what is being tested and scope]

## Scope

### In Scope
- [Functionality 1]
- [Functionality 2]
- [Integration scenario 1]

### Out of Scope
- [What will NOT be tested and why]

## Test Objectives
- [ ] Verify functional requirements are met
- [ ] Validate error handling and edge cases
- [ ] Ensure performance meets baseline
- [ ] Confirm accessibility standards
- [ ] Verify integration with dependencies

---

## Unit Tests

**Framework**: [Jest / Vitest / Other]

### Test Files
- `tests/[component].test.ts`
- `tests/[service].test.ts`

### Test Cases
```typescript
describe('ComponentName', () => {
  describe('happy path', () => {
    // Test 1
  });

  describe('edge cases', () => {
    // Test 2
  });

  describe('error handling', () => {
    // Test 3
  });
});
```

**Coverage Target**: [80% / 90% / 100%]

---

## Integration Tests

### API Integration (if applicable)
- [ ] Test successful API calls with sample data
- [ ] Test API failure scenarios (timeout, 5xx errors)
- [ ] Test response validation
- [ ] Test error message handling

### Component Integration
- [ ] Parent-child prop passing
- [ ] Event handler integration
- [ ] State updates propagate correctly
- [ ] Refer to test files: [list]

---

## End-to-End (E2E) Tests

### User Workflows
- [ ] Workflow 1: [User action sequence]
- [ ] Workflow 2: [User action sequence]
- [ ] Workflow 3: [User action sequence]

### Browsers Tested
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

### Manual Testing Checklist
- [ ] Load application successfully
- [ ] Navigate through [section] without errors
- [ ] Perform [action] and verify [expected result]
- [ ] Test on mobile devices (if applicable)
- [ ] Verify no console errors
- [ ] Check accessibility with screen reader (if applicable)

---

## Performance Testing

### Benchmarks
- [ ] Component render time: [target ms]
- [ ] API response time: [target ms]
- [ ] Page load time: [target s]

### Test Conditions
- Network: [Throttling profile if applicable]
- Device: [Desktop / Mobile]
- Browser cache: [Enabled / Disabled]

---

## Security Testing

### Input Validation
- [ ] SQL injection attempts (if applicable)
- [ ] XSS attack prevention
- [ ] CSRF token validation (if applicable)
- [ ] Command injection attempts

### Authentication & Authorization
- [ ] Logged-in only features blocked for guests
- [ ] User cannot access others' data
- [ ] Session timeout works correctly

---

## Regression Testing

### Existing Functionality
- [ ] Feature A still works
- [ ] Feature B unaffected
- [ ] Existing tests pass

---

## Defect Tracking

### Known Issues / Blockers
- [ ] Issue: [description] → Status: [Open / Fixed / Deferred]

---

## Sign-Off

- [ ] All unit tests passing
- [ ] All integration tests passing
- [ ] Manual testing completed
- [ ] Performance meets baseline
- [ ] No critical defects found
- [ ] Ready for production

**Tested By**: [Name]
**Date Completed**: [YYYY-MM-DD]
**Approved By**: [Name]
