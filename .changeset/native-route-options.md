---
'@tanstack/react-router': minor
---

Move native screen options from `staticData.native` to the top-level `native` route option. Child routes inherit presentation options, but each visit controls its own `keepActive` setting.
