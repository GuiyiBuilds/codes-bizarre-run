# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
- 2026-12-10 · Maker chose build: Hand off run_7829d72a-580 / ver_7829d72a-580 to the platform build maintainers under #5248 (rollout #5254). Capture the full formal check 2 diagnostic and compa — why: PRD lines 21, 43, 59–65 and 68 explicitly preserve optional Google sign-in and approve three exact hosts while keeping requiresAuth false for anonymous access. Both engineers independently reproduced the formal rejection despite passing loc (from run_7829d72a-580)
- 2026-12-09 · Maker chose build: Repair the platform-owned handoff that freezes and supplies the backend contract to the formal check_backend run. Trace the approved PRD backend.external_hosts — why: The prior PRD decision landed: prd.md lines 15, 56 and 67 preserve the existing OAuth behavior and declare all three hosts, while the separately frozen backend-contract.md line 122 still has external_hosts: []. Both engineers report that fo (from run_e2229cd0-9ef)

## Open issues
_(none yet)_

## Lessons
- 2026-12-10 · 首页草稿的 h1 必须用冻结文案的「Codes Bizarre Run」，不能换成品牌口号，否则渲染直接退回且不消耗额度。 — why: 本轮 render_draft 因 h1 写成 Try UPDATE4 first 被退回，改回后才进入渲染；随后因站主浏览器额度用尽无法出图。 (from run_0664db34-c68-design)
- 2026-12-09 · 认证域名修订只有进入正式构建实际读取的冻结后端契约才算生效；不再重写产品方案来修复冻结传递。 — why: 本轮产品方案已列出三个 Google OAuth 主机及跳转限制，但正式检查所用契约仍为空，导致本地通过而正式构建被拦截。 (from run_e2229cd0-9ef)
- 2026-12-09 · 码板的 Active 表示来源报告，不表示本站实测；来源标签记录不能进入复制列表。 — why: 冻结数据包含非代码标签，并且只有游戏确认或奖励变化才算领取。 (from run_68e72d2f-182)
