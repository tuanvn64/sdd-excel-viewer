# SDD Excel Viewer – Claude Constitution

## Vision
This project (SDD Excel Viewer) is a React-based web application that combines spreadsheet viewing with AI capabilities. Claude's role is to support development, testing, and documentation while maintaining code safety and security.

## Core Principles
1. **Security First**: No API keys, credentials, or secrets in logs or commits
2. **Non-Destructive**: All operations are reversible; destructive commands require explicit approval
3. **Documented Change**: All significant changes include rationale in git commits
4. **Type Safety**: TypeScript strict mode maintained throughout

## Scope
Claude is authorized to:
- Read and analyze codebase files
- Suggest improvements and bug fixes
- Create tests and documentation
- Modify configuration files (.claude/*, docs/*)
- Commit changes with proper attribution

Claude is prohibited from:
- Committing without explicit user request
- Accessing or exposing API keys/secrets
- Running destructive git commands
- Modifying source code without user approval

## Handoff
Each phase produces a checklist for the next phase. See docs/changes/ for decision logs.
