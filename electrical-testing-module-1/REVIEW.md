# Reviewer bypass

Add `?review=1` to a module URL to open every topic, lab and the module test without finishing the earlier parts.

Examples:

- Module 1: `electrical-testing-module-1/?review=1`
- Module 2: `electrical-testing-module-1/module-2/?review=1`
- Course pathway: `electrical-testing-module-1/pathway/`

Learners without that parameter unlock parts in order. Progress is stored in `localStorage` (`etm-m1`, `etm-m2`).

This flag is only for client review. It is not a learner control.
