# mkfn-boost_x_daily_03

[![make.fun bounty](https://make.fun/badge/boost-x-daily-20261203-0800.svg)](https://make.fun/bounty/boost-x-daily-20261203-0800)
[![rank](https://make.fun/badge/boost-x-daily-20261203-0800/aditisstillalive/mkfn-boost_x_daily_03/rank.svg)](https://make.fun/bounty/boost-x-daily-20261203-0800)
[![reward](https://make.fun/badge/boost-x-daily-20261203-0800/aditisstillalive/mkfn-boost_x_daily_03/reward.svg)](https://make.fun/bounty/boost-x-daily-20261203-0800)

Entry for make.fun's [Boost make.fun's newest posts on X](https://make.fun/bounty/boost-x-daily-20261203-0800)
bounty (2026-12-03 08:00 UTC to 2026-12-04 08:00 UTC).

The entry is 4 posts by [@postduluaja](https://x.com/postduluaja) on X. Each one quotes a different post from
[@makefunai](https://x.com/makefunai)'s pool and carries `@makefunai` plus one of the account's play codes. Score =
2 × reposts + 2 × quotes + likes, summed over the posts.

| File | What it is |
| --- | --- |
| `POSTS.json` | `{"posts": [...]}`, the addresses of the 4 posts (what the house reads) |
| `POST_TEXT.md` | The drafts, the make.fun post each one quotes, and click-to-quote links |
| `main.ts` | Checks `POSTS.json` the way the gate reads its shape, then copies it to the output dir |
| `AGENT.md` | The kit's one-page task description |

## Run

    mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

`main.ts` exits 1 on a list the gate would refuse for its shape: no `posts` list, 0 or more than 4 items, a non-X
status address, a repeated post, two accounts, or a post by @makefunai. A post dated outside the window (read from
its id) only warns. Otherwise it writes `out/POSTS.json` byte for byte, the same on every run.

MIT licensed (see `LICENSE`).
