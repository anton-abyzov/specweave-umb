# specweave-umb

**A SpecWeave project** - where specifications drive development.

## AnyModel.dev

The [comparison app](apps/anymodel-dev/README.md) runs two models in the browser, grades pasted or recorded replies and supports optional private account saves. Start the [loopback preview](http://127.0.0.1:8791/) with `ONNXRUNTIME_NODE_INSTALL=skip npm --prefix apps/anymodel-dev ci` and `npm --prefix apps/anymodel-dev run dev`. It runs independently of the parked website and retired API. The [app guide](apps/anymodel-dev/README.md#reproducible-checks) covers the verification copy, local database, browser checks and activation boundaries.

## Project copies on another machine

Use `python3 scripts/fleet-project-sync.py --help` for pinned, independent Git checkouts. Inspect a private version-1 manifest with `--inspect MANIFEST --base /absolute/home`; provision missing paths with `--apply MANIFEST --base /absolute/home --receipt NEW_RECEIPT`. Existing dirty, diverged or mismatched repositories are preserved. Offline bundles require matching SHA-256 metadata and `--bundle-dir`.

The helper verifies source copies; saved receipts do not prove current runtime health. Coordinators and workers need a directory on their execution host. Code tasks also need the relevant nested repositories and task dependencies. See [fleet verification](.specweave/increments/0906-mac-project-sync/runtime-verification.md) for the tested scope.

Provisioned checkouts fetch and track feature branches normally. Existing conventional single-branch mappings are repaired by `--apply` only after the checkout matches its clean pinned baseline; `--inspect` stays read-only. See [cross-machine continuation](docs/operations/real-machine-handoff.md) for exact code pins, portable context, destination folders and private local configuration. Run `python3 -m unittest discover -s tests -p test_handoff_evidence.py` for synthetic verifier regression tests; actual machine receipts are checked separately with `python3 scripts/fleet/verify-handoff-evidence.py --phase all`.

## 🚀 Quick Start

Your project is initialized! Now describe what you want to build.

### Next Steps

1. **Open your AI assistant** (Claude Code, Cursor, Windsurf, or any AI-powered IDE)

2. **Use SpecWeave slash commands** to start building:

```bash
# Plan a new feature
/specweave:increment "user authentication with JWT"

# Execute the implementation
/specweave:do

# Check progress
/specweave:progress

# Close when done
/specweave:done 0001
```

3. **Or describe your project** in natural language (works with slash command workflows):

```
"Build a real estate listing platform with search, images, and admin dashboard"
"Create a task management API with authentication"
"Build an e-commerce platform with Stripe payments"
```

4. **SpecWeave will automatically**:
   - Detect your tech stack (or ask you to choose)
   - Use the right agents & skills (all pre-installed!)
   - Create strategic documentation
   - Generate specifications (spec.md, plan.md, tasks.md)
   - Guide implementation
   - Generate tests

That's it! All components ready - just use `/specweave:increment` to start!

---

## 📁 Project Structure

```
specweave-umb/
├── .specweave/             # SpecWeave framework
│   ├── config.json         # Project configuration
│   ├── increments/         # Features (created via /specweave:increment)
│   │   └── 0001-feature/
│   │       ├── spec.md     # WHAT & WHY
│   │       ├── plan.md     # HOW
│   │       ├── tasks.md    # Implementation steps
│   │       ├── tests.md    # Test strategy
│   │       ├── logs/       # Execution logs
│   │       ├── scripts/    # Helper scripts
│   │       └── reports/    # Analysis reports
│   ├── docs/               # Strategic documentation
│   │   ├── internal/       # Internal docs (strategy, architecture)
│   │   └── public/         # Published docs
│   └── tests/              # Centralized test repository
├── .claude/                # Claude Code integration (optional)
│   ├── commands/           # Slash commands (10 installed)
│   ├── agents/             # AI agents (10 installed)
│   └── skills/             # AI skills (35+ installed)
├── CLAUDE.md               # Instructions for AI assistant
└── README.md               # This file
```

---

## 🎯 What is SpecWeave?

SpecWeave is a specification-first development framework where:
- **Specifications are the source of truth** (code follows specs, not reverse)
- **Slash commands drive workflow** (`/specweave:increment` → `/specweave:do` → `/specweave:done`)
- **AI agents work autonomously** (PM, Architect, Security, QA, DevOps)
- **All components pre-installed** (10 agents + 35+ skills ready!)
- **Works with ANY tech stack** (TypeScript, Python, Go, Rust, Java, .NET, etc.)
- **Works with multiple AI assistants** (Claude Code, Cursor, Windsurf, etc.)

---

## 🔧 Core Workflow

```
/specweave:increment "feature" → /specweave:do → /specweave:progress → /specweave:done → repeat
```

| Command | Purpose | When to Use |
|---------|---------|-------------|
| `/specweave:increment "feature"` | Plan new increment | Starting new feature |
| `/specweave:do` | Execute tasks | Ready to implement |
| `/specweave:progress` | Check status | Want to see progress |
| `/specweave:validate 0001` | Validate quality | Before completion |
| `/specweave:done 0001` | Close increment | Feature finished |
| `/specweave:sync-github` | Sync to GitHub | Export to issues |
| `/specweave:sync-jira` | Sync to Jira | Export to Jira |

See `CLAUDE.md` for complete workflow guide.

---

## 🚨 File Organization

**Keep project root clean!** All AI-generated files go into increment folders:

```
✅ CORRECT:
.specweave/increments/0001-auth/
├── logs/execution.log
├── scripts/migration.sql
└── reports/analysis.md

❌ WRONG:
project-root/
├── execution.log        # NO!
├── migration.sql        # NO!
└── analysis.md          # NO!
```

---

## 🤖 AI Assistant Compatibility

SpecWeave works with:
- ✅ **Claude Code** (recommended) - Full slash command support
- ✅ **Cursor** - Slash commands via composer
- ✅ **Windsurf** - Cascade mode compatible
- ✅ **ChatGPT** - Via custom instructions
- ✅ **Any AI IDE** - As long as it supports slash commands or custom prompts

**Setup**: See `CLAUDE.md` for AI assistant instructions.

---

## 📚 Learn More

- **Documentation**: https://spec-weave.com
- **GitHub**: https://github.com/anton-abyzov/specweave
- **Quick Reference**: See `CLAUDE.md` in your project
- **Examples**: Check `.specweave/docs/` after creating your first increment

---

## 🏁 Ready to Build?

**Start with your first feature**:
```bash
/specweave:increment "describe your feature here"
```

Or just describe what you want to build, and SpecWeave will guide you through the process! 🚀

---

**Documentation Philosophy**: {{DOCUMENTATION_APPROACH}}

**Tech Stack**: Auto-detected from project files (package.json, requirements.txt, etc.)
