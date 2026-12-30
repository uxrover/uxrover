# UXRover

[![UXRover: your AI finds what's broken on your site](https://uxrover.com/og.png)](https://uxrover.com)

Your AI walks your site or app like a new customer and tells you what a real customer would trip over.

UXRover gives your own AI coding agent (Claude Code, Cursor, Codex) a method and a rule set: it walks a real flow (sign-up, checkout, booking, cancel…) step by step, takes screenshots, checks each page against **806 cited UX rules**, plus **US (145)**, **EU (175, 17 countries plus Norway)**, **UK (92)**, **Australia (90)**, **Canada (94)**, **New Zealand (75)**, **Singapore (71)**, **Switzerland (74)**, **the UAE (68)**, **Hong Kong (73)**, **Japan (85)**, **Taiwan (87)**, **South Korea (90)**, **Israel (89)**, **Saudi Arabia (87)**, **Qatar (72)**, **Kuwait (68)** and **Brazil (90)** consumer-law rules when you ask for them, and writes a local report with annotated screenshots and fix prompts.

- Website and docs: https://uxrover.com
- Sample report: https://uxrover.com/sample/harbor-en.html
- Privacy: https://uxrover.com/privacy

> UXRover flags likely issues against cited rules. It is not legal advice.

## What's in this repo

| Folder | What it is |
|---|---|
| `plugin/` | The Claude plugin: the UXRover MCP connection plus the walkthrough skill |
| `bin/`, `src/`, `skill/` | The `uxrover` npm CLI: adds the walkthrough guide to your project, checks the evidence and builds the report. It makes no network requests |

The rules and the scenario method are served by the UXRover MCP server (`https://uxrover.com/v1/mcp`). They are not in this repo.

## What leaves your machine

Your URL, page content and screenshots are **never sent to UXRover**. Your AI drives the browser on your machine and writes the report in your project. UXRover only learns the scenario: the flow, device, product type, region and language, so it can return the right rules.

## Get started

1. Get a free API key at [uxrover.com](https://uxrover.com). The free plan has 10 checks a month and needs no card. Pro adds all rules and the US, EU, UK, Australia, Canada, New Zealand, Singapore, Switzerland, the UAE, Hong Kong, Japan, Taiwan, South Korea, Israel, Saudi Arabia, Qatar, Kuwait and Brazil packs. A new account's first 2 checks use every rule and region pack. To try it first, leave the key out: 2 checks a month with the core rules.
2. Connect UXRover to your AI:

**Claude Code (plugin)**

```
/plugin marketplace add uxrover/uxrover
/plugin install uxrover@uxrover
```

It asks for your API key when it's enabled; leave it empty to use the trial.

**Claude Code (MCP only)**

```
claude mcp add --transport http uxrover https://uxrover.com/v1/mcp --header "Authorization: Bearer <your key>"
npx uxrover init
```

**Cursor**: add this to `.cursor/mcp.json`, then run `npx uxrover init`:

```json
{
  "mcpServers": {
    "uxrover": {
      "url": "https://uxrover.com/v1/mcp",
      "headers": { "Authorization": "Bearer <your key>" }
    }
  }
}
```

**Codex**: the Connect page on [uxrover.com](https://uxrover.com) has the steps.

3. Your AI also needs a browser tool, such as Playwright MCP. The walkthrough skill offers to install one if it's missing.
4. Ask your AI: *"Check the checkout flow on localhost:3000 with UXRover, region US."*

Phones (beta): your AI can check an app in the iOS Simulator, an Android emulator or on your own phone connected by USB, and your website in Safari on a real iPhone, with mobile-mcp. A real iPhone needs a Mac with Xcode and an Apple developer certificate. No cloud devices.

The report comes in the language you talk to your AI in: English, German, Spanish, French, Portuguese, Japanese, Korean, and Simplified or Traditional Chinese have their own headings.

## CLI

```
npx uxrover init              # add the walkthrough guide to your project
npx uxrover check             # check the evidence in the latest walkthrough
npx uxrover report [record]   # build uxrover-report.html and .md
npx uxrover site [plan]       # whole-site overview from .uxrover/site/<run>.json
```

Requires Node 18 or later. It's early, so commands and the report format may still change.

## Support

support@uxrover.com
