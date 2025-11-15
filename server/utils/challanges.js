import axios from "axios";

export async function getLeetCodeChallenge(difficulty = "MEDIUM") {
  try {
    // STEP 1 — Get the full problem list JSON
    const listRes = await axios.get("https://leetcode.com/api/problems/all/", {
      headers: { "User-Agent": "Mozilla/5.0" }
    });

    const allProblems = listRes.data.stat_status_pairs;

    // Convert difficulty string → numeric
    const level = { EASY: 1, MEDIUM: 2, HARD: 3 }[difficulty];

    // Filter clean problems by difficulty and non-paid
    const filtered = allProblems.filter(
      (p) => p.difficulty.level === level && !p.paid_only
    );

    // Pick a random problem slug
    const random = filtered[Math.floor(Math.random() * filtered.length)];
    const slug = random.stat.question__title_slug;

    // STEP 2 — Fetch full problem detail using GraphQL
    const detailQuery = `
      query question($slug: String!) {
        question(titleSlug: $slug) {
          title
          content
          difficulty
          sampleTestCase
          codeSnippets {
            lang
            code
          }
        }
      }
    `;

    const detailRes = await axios.post(
      "https://leetcode.com/graphql",
      { query: detailQuery, variables: { slug } },
      {
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Mozilla/5.0",
          Referer: "https://leetcode.com"
        }
      }
    );

    const q = detailRes.data.data.question;

    const starter =
      q.codeSnippets.find((c) => c.lang === "JavaScript")?.code ||
      "// Write your solution here";

    return {
      title: q.title,
      description: stripHTML(q.content),
      testCases: parseSampleCases(q.sampleTestCase),
      starterCode: starter,
      difficulty: q.difficulty.toLowerCase()
    };
  } catch (err) {
    console.error("❌ LeetCode API Error:", err.response?.data || err.message);
    throw new Error("Failed to load problem from LeetCode");
  }
}

function stripHTML(html) {
  return html.replace(/<[^>]*>?/gm, "");
}

function parseSampleCases(str) {
  if (!str) return [];
  return [
    {
      input: str.split("\n").map((v) => v.trim()),
      output: null
    }
  ];
}
