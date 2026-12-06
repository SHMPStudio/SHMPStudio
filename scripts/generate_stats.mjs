import fs from "node:fs";

const username = process.env.GITHUB_REPOSITORY_OWNER || "SHMPStudio";
const token = process.env.GITHUB_TOKEN;

const headers = {
  "User-Agent": "shmpstudio-profile-stats",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

async function getContributions(user) {
  const res = await fetch(`https://github.com/users/${user}/contributions`, {
    headers: { "User-Agent": "shmpstudio-profile-stats" },
  });
  const html = await res.text();
  const match = html.match(/([\d,]+)\s+contributions\s+in\s+the\s+last\s+year/i);
  return match ? match[1] : "259+";
}

async function getUserStats(user) {
  const res = await fetch(`https://api.github.com/users/${user}`, { headers });
  if (!res.ok) return { publicRepos: 3 };
  const data = await res.json();
  return { publicRepos: data.public_repos ?? 3 };
}

async function main() {
  const [contributions, userStats] = await Promise.all([
    getContributions(username),
    getUserStats(username),
  ]);

  const updatedDate = new Date().toISOString().slice(0, 10);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 148" width="880" height="148" fill="none">
  <rect x="1" y="1" width="878" height="146" rx="14" fill="#090D16" stroke="#1E293B" stroke-width="1.2" />

  <text x="24" y="30" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="11.5" font-weight="700" fill="#94A3B8" letter-spacing="1.4">
    GITHUB TELEMETRY // ${username.toUpperCase()}
  </text>
  <text x="856" y="30" text-anchor="end" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="11" fill="#64748B">
    SYNCED ${updatedDate}
  </text>
  <line x1="24" y1="42" x2="856" y2="42" stroke="#1E293B" stroke-width="1" />

  <g transform="translate(24, 56)">
    <rect x="0" y="0" width="194" height="72" rx="10" fill="#0D1320" stroke="#1E293B" />
    <text x="16" y="25" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="10.5" font-weight="700" fill="#00F0FF" letter-spacing="1">CONTRIBUTIONS (1Y)</text>
    <text x="16" y="55" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="26" font-weight="800" fill="#F8FAFC">${contributions}</text>
  </g>

  <g transform="translate(234, 56)">
    <rect x="0" y="0" width="194" height="72" rx="10" fill="#0D1320" stroke="#1E293B" />
    <text x="16" y="25" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="10.5" font-weight="700" fill="#FF0055" letter-spacing="1">PUBLIC REPOS</text>
    <text x="16" y="55" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="26" font-weight="800" fill="#F8FAFC">${userStats.publicRepos}</text>
  </g>

  <g transform="translate(444, 56)">
    <rect x="0" y="0" width="194" height="72" rx="10" fill="#0D1320" stroke="#1E293B" />
    <text x="16" y="25" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="10.5" font-weight="700" fill="#C084FC" letter-spacing="1">PRIMARY STACK</text>
    <text x="16" y="55" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="22" font-weight="800" fill="#F8FAFC">TS · Swift</text>
  </g>

  <g transform="translate(654, 56)">
    <rect x="0" y="0" width="202" height="72" rx="10" fill="#0D1320" stroke="#1E293B" />
    <text x="16" y="25" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="10.5" font-weight="700" fill="#38BDF8" letter-spacing="1">ACCOUNT TIER</text>
    <text x="16" y="55" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="22" font-weight="800" fill="#F8FAFC">GitHub Pro ★</text>
  </g>
</svg>
`;

  fs.writeFileSync("assets/telemetry-stats.svg", svg, "utf8");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
