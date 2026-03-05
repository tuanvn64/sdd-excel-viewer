# Self-Review Template

**Feature/Fix**: [Name]
**Author**: [Name]
**Date**: [YYYY-MM-DD]
**Branch**: [branch-name]

---

## Pre-Commit Self-Review

### Code Quality
- [ ] Ran `npm run lint` – no new TypeScript errors
- [ ] All changes are related (no scope creep)
- [ ] Code follows project conventions
- [ ] No commented-out code or debug statements left
- [ ] Variables have clear, descriptive names

### Functionality
- [ ] Tested locally – changes work as intended
- [ ] Tested edge cases (empty input, null, boundaries)
- [ ] Tested integration with related components
- [ ] No console logs or debuggers left in code

### Security & Compliance
- [ ] No credentials, API keys, or secrets in code
- [ ] No sensitive information in commit messages
- [ ] No external URLs or IPs hardcoded
- [ ] Sanitized any user input (if applicable)
- [ ] No new security vulnerabilities introduced

### Testing
- [ ] Added/updated unit tests for new code
- [ ] Existing tests still pass
- [ ] Test coverage is adequate (aim for >80%)
- [ ] Tests are meaningful (not just coverage gaming)

### Documentation
- [ ] Updated docs if behavior changed
- [ ] JSDoc comments for complex functions
- [ ] Component props documented
- [ ] Created `docs/changes/` entry if significant

### Git Hygiene
- [ ] Commit message is clear and follows conventions
  - Format: `type(scope): description`
  - Example: `feat(upload): add Excel import validation`
- [ ] No accidental files included (.env, node_modules, dist, etc.)
- [ ] Commit is a logical atomic unit

---

## Final Checks Before Pushing

### Build & Lint
```bash
npm run lint
npm run build
```
- [ ] Build succeeds
- [ ] No lint warnings/errors
- [ ] No TypeScript errors (`tsc --noEmit`)

### Manual Testing Checklist
- [ ] Feature works on latest Chrome/Firefox/Safari (if applicable)
- [ ] No visual regressions
- [ ] Performance is acceptable (no new slow operations)
- [ ] Responsive design works (if applicable)

### Ready for Review?
- [ ] All checks passed
- [ ] Code is ready for peer review
- [ ] Created PR / mentioned Code Review Template to reviewer

---

## Notes for Reviewer
[Optional: Add context or specific questions for reviewers here]

---

**Self-Review Completed**: [YYYY-MM-DD]
**Ready to Push**: [ ] Yes / [ ] No (describe blockers)
