# Code Review Checklist Template

**PR/Commit**: [Reference]
**Author**: [Name]
**Reviewer**: [Name]
**Date**: [YYYY-MM-DD]

---

## Pre-Review
- [ ] All automated tests pass (lint, type check, unit tests)
- [ ] Code is self-contained (no unrelated changes)
- [ ] Commit message is clear and follows conventions
- [ ] No sensitive data (keys, secrets, passwords) in diff

## Code Quality

### Design & Architecture
- [ ] Design aligns with project architecture
- [ ] No unnecessary duplication or dead code
- [ ] Functions are focused and have single responsibility
- [ ] Component/module boundaries are clear

### Type Safety
- [ ] TypeScript `noEmit` passes without errors
- [ ] No `any` types without explicit justification
- [ ] Function signatures are clear and well-typed
- [ ] Type definitions are re-used (no ad-hoc types)

### Readability
- [ ] Variable and function names are descriptive
- [ ] Complex logic has comments explaining "why"
- [ ] Code follows project style guide
- [ ] No magic numbers or strings (use named constants)

## Functionality

### Correctness
- [ ] Logic is correct for stated requirements
- [ ] Edge cases are handled (null, empty, boundary conditions)
- [ ] Error handling is appropriate
- [ ] No obvious performance issues

### Testing
- [ ] New code has tests (unit / integration)
- [ ] Tests are meaningful (not just coverage)
- [ ] Existing tests still pass
- [ ] Manual testing checklist completed (see test-plan.template.md)

## Security & Compliance

### Security
- [ ] No new vulnerabilities (XSS, SQL injection, command injection, etc.)
- [ ] API calls validate input and output
- [ ] Credentials are not exposed, logged, or committed
- [ ] Third-party dependencies are trusted

### Best Practices
- [ ] Follows TypeScript strict mode
- [ ] No console.log or debug statements left in
- [ ] Accessibility (a11y) considered if UI changes
- [ ] Works on target browsers/versions

## Documentation

### Code Documentation
- [ ] Complex functions have JSDoc comments
- [ ] Public APIs are documented
- [ ] Component props are documented

### Project Documentation
- [ ] README updated if behavior changed
- [ ] `docs/changes/` entry created (for significant changes)
- [ ] Breaking changes documented

## Approval Checklist

- [ ] Code quality: **Approved** / **Needs Work**
- [ ] Functionality: **Approved** / **Needs Work**
- [ ] Security: **Approved** / **Needs Work**
- [ ] Documentation: **Approved** / **Needs Work**

### Comments
[Reviewer comments, suggestions, and approvals]

---

### Next Steps
- [ ] Author addresses feedback
- [ ] Re-review if necessary
- [ ] Merge to target branch
- [ ] Deploy (if applicable)

**Reviewed By**: [Signature]
**Date**: [YYYY-MM-DD]
