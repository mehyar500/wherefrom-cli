# wherefrom — check an MCP server before you install it

Every arrival has a where-from.

`wherefrom` is the install-moment check for [Model Context Protocol](https://modelcontextprotocol.io) servers. Before you wire an MCP server into your AI client, ask where it comes from: its trust score, its verdict, and what changed in its manifest recently — the changes are where rug-pulls hide.

Data comes from [Wherefrom](https://getwherefrom.com), a free trust directory that crawls the Official MCP Registry and public sources daily, scores tens of thousands of MCP servers, and watches every listing for changes.

## Usage

No install, no key, no signup:

```bash
npx wherefrom check modelcontextprotocol/fetch
npx wherefrom check https://github.com/owner/repo
npx wherefrom search postgres
```

Or install it globally:

```bash
npm install -g wherefrom
wherefrom check modelcontextprotocol/fetch
```

### `check <name-or-url>`

Prints the server's trust score and tier, its verdict, up to five recent manifest changes, and a link to the full record on getwherefrom.com.

Exit codes are CI-friendly:

- `0` — listed, and its trust tier is not thin
- `1` — thin trust, or not listed at all
- `2` — the check itself failed (network/API error)

Drop it into a pipeline and let a thin or unlisted server fail the build:

```bash
npx wherefrom check some-mcp-server || echo "not vetted — stop"
```

### `search <words>`

Lists the top matches from the directory with their trust scores.

## How it works

The CLI is a thin client over the free Wherefrom API (`https://api.getwherefrom.com`). Point it at your own deployment with the `WHEREFROM_API` environment variable.

Wherefrom also runs as an MCP server itself — five tools (`search_servers`, `check_server`, `get_server`, `list_watches`, `add_watch`) at `https://api.getwherefrom.com/mcp`, listed in the Official MCP Registry as `com.getwherefrom/wherefrom`. And on the web: [the directory](https://getwherefrom.com/directory), [the Rug-Pull Wire](https://getwherefrom.com/verdicts) (evidence verdicts on malicious and vulnerable MCP servers), and free watchlists with change-alert emails at [getwherefrom.com](https://getwherefrom.com).

## Requirements

Node.js 18 or newer. Zero dependencies.

## License

MIT — see [LICENSE](LICENSE). Use it, fork it, ship it.

Built by [Wherefrom](https://getwherefrom.com) / MehyarSoft LLC.
