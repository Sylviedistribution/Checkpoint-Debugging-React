# Getting Started with the React Bug Shop Demo

[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/kamranayub/pluralsight-course-react-debugging)

The fastest way to jump into the demo experience and solve the challenges is by running in the GitHub Codespace which is a preconfigured development environment with everything you need to follow along with the course.

Once you're in, simply run:

    npm start

To start the dev server, and Codespaces will prompt you to open a hosted URL in the browser to view the app.

Alternatively, you can clone the project locally and configure your own local dev environment.

## Solving the Challenges

The goal is to catch all the bugs in the shop. Each bug comes with a set of checks you need to make pass. You'll need to refactor and update the code.

The videos in the course provide the solutions to each challenge but there are often multiple ways to solve a problem with React. If you're stuck, reference the videos or explore on your own!

## 📚 The 13 React Bugs & Fixes

This project contains **13 intentional React bugs**. Each one teaches a specific debugging pattern:

1. **Unexpected Prop Types** - Handling mismatched prop types and runtime errors
2. **Changing Props** - Avoiding object mutation and stale closures
3. **Unexpected State Changes** - Keeping state and props synchronized
4. **Hook Side Effects** - Declaring proper effect dependencies
5. **Strict Mode** - Understanding double-render behavior
6. **Delayed Render** - Preventing expensive synchronous calculations
7. **Conditional Render** - Avoiding derived state anti-patterns
8. **Cascading Render** - Stopping parent re-renders from affecting children
9. **Excessive Render** - Eliminating unnecessary API calls
10. **Context Render** - Memoizing list items to prevent full re-renders
11. **Long-Running Render** - Using async patterns for heavy work
12. **Deferred Render** - Deferring expensive updates with useTransition
13. **Passing Props** - Managing complex prop flows and state logic

### 📖 How to Use This Project

1. **Run the development server:**
   ```bash
   npm start
   ```
   The app opens at `http://localhost:3000`. Each bug route shows a challenge with test checks.

2. **Read the fixes:** Each bug file in `src/bugs/` contains **detailed English comments** explaining:
   - What the bug was
   - Why it happened
   - How it was fixed

3. **Check the comprehensive guide:** See **[DEBUGGING_FIXES.md](DEBUGGING_FIXES.md)** for:
   - Full problem descriptions
   - Root cause analysis
   - Code examples and performance metrics
   - React best practices

### ✅ Key Fixes Applied (Before → After)

| Pattern | Before | After |
|---------|--------|-------|
| **Derived State** | `useState` for computed values | `useMemo` for cached values |
| **Child Re-renders** | All children re-render with parent | Use `memo()` + `useCallback()` |
| **Effect Dependencies** | Missing or incomplete arrays | Explicit, exhaustive dependencies |
| **Immutability** | Direct object/array mutations | Spread operator & functional updates |
| **Component Memoization** | Every render recreates JSX | Stable references prevent updates |

Each bug file includes inline comments pointing out the exact fix and why it matters.

