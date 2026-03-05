# Safety Rules for SDD Excel Viewer

## Absolute Prohibitions

### 1. Credential & Secret Protection
- **Never** log, echo, or expose:
  - `.env` files or their contents
  - API keys (Gemini API Key, etc.)
  - Access tokens or refresh tokens
  - Password hashes or plaintext passwords
  - SSH keys, TLS certificates, or private keys
- **Never** commit `.env.local` or secrets to git
- **Never** write credentials to logs or error messages

### 2. Destructive Git Operations
- **Never** run `git reset --hard` without explicit user request
- **Never** run `git clean -f*` or `git checkout .` without asking
- **Never** force-push to `main` or `master` branches
- **Never** amend previous commits; create new commits instead
- **Never** delete branches without user confirmation

### 3. System Safety
- **Never** run `rm -rf` or recursive deletions
- **Never** modify system files outside the project
- **Never** change file permissions to 000 or similar
- **Never** install unsigned or untrusted packages

### 4. Application Code Integrity
- **Never** modify application source code without explicit user approval
  - This includes: `src/`, `components/`, `pages/`, `services/`, `constants/`
  - Exception: Only in Phase 1+ after user requests specific changes
- **Never** add dependencies without user review
- **Never** bypass TypeScript type checking

## Minimum Required Behavior

### Code Review Standards
- Always read code before proposing changes
- Always include rationale for modifications (especially refactoring)
- Always preserve existing functionality unless explicitly asked to change
- Always maintain TypeScript strict mode

### Documentation
- Every significant change includes a git commit message
- Commits follow conventional commit format (feat:, fix:, docs:, etc.)
- Design decisions are recorded in `docs/changes/`

### Testing & Verification
- Run `npm run lint` after code modifications
- Verify no new TypeScript errors with `npm run lint`
- Test changes before proposing as complete

### Security
- Respect `.gitignore` when adding files
- No credentials or secrets in any tracked files
- Environment variables only in `.env.local` (git-ignored)

## Violations & Escalation

If Claude encounters a situation that would require violating these rules:
1. Stop and do NOT proceed
2. Explain the conflict to the user
3. Ask for explicit approval or alternative approach
4. Document the decision in `docs/changes/`

Last updated: 2026-03-05
