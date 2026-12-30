import { docsSource, blogSource } from "@/lib/source";
import { SITE_CONFIG } from "@/lib/constants";

export const revalidate = false;

export async function GET() {
  const docPages = docsSource.getPages();
  const blogPosts = [...blogSource.getPages()].sort((a, b) =>
    b.data.date.localeCompare(a.data.date)
  );

  const lines: string[] = [
    `# ${SITE_CONFIG.title}`,
    "",
    `> ${SITE_CONFIG.description}`,
    "",
    "## Docs (Windows Event Logs & MITRE ATT&CK Artifacts)",
    "",
  ];

  for (const page of docPages) {
    const osList = page.data.os.join(", ");
    const desc = page.data.description ? `: ${page.data.description}` : "";
    lines.push(`- [${page.data.title}](${page.url}) [os: ${osList}]${desc}`);
  }

  lines.push("", "## Blog", "");

  for (const post of blogPosts) {
    const osList = post.data.os.join(", ");
    const desc = post.data.description ? `: ${post.data.description}` : "";
    lines.push(
      `- [${post.data.title}](${post.url}) (${post.data.date}, ${post.data.category}, os: ${osList})${desc}`
    );
  }

  return new Response(lines.join("\n") + "\n", {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
