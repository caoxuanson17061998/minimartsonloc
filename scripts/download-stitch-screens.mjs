import fs from "fs";
import path from "path";

const screens = [
  {
    dir: "docs/screens/admin-layout",
    htmlFile: "desktop.html",
    htmlUrl: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzQxZmM0NjliMzQ3MjQxYjc4NTIzOGU0YmJkMmUwZTM2EgsSBxDg3KaL1Q8YAZIBIwoKcHJvamVjdF9pZBIVQhM0ODY0ODUxMjgwNTg0OTkxNzY4&filename=&opi=96797242",
  },
  {
    dir: "docs/screens/admin-layout",
    htmlFile: "mobile.html",
    htmlUrl: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzcwNzc4YmNlYzYzMzQ1MzliNGY3OTk4OWU1ZTg2ZmI0EgsSBxDg3KaL1Q8YAZIBIwoKcHJvamVjdF9pZBIVQhM0ODY0ODUxMjgwNTg0OTkxNzY4&filename=&opi=96797242",
  },
  {
    dir: "docs/screens/admin-settings",
    htmlFile: "screen.html",
    htmlUrl: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzgyYzkxZjIyYzdhMjQzZjhiMzdhMTExZTJlNmI2MTgxEgsSBxDg3KaL1Q8YAZIBIwoKcHJvamVjdF9pZBIVQhM0ODY0ODUxMjgwNTg0OTkxNzY4&filename=&opi=96797242",
  },
  {
    dir: "docs/screens/admin-category",
    htmlFile: "list.html",
    htmlUrl: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sX2I0Y2EyNWNmMmFkMTQwYWRhNjBlNzcxMDk2YTQ3OGQxEgsSBxDg3KaL1Q8YAZIBIwoKcHJvamVjdF9pZBIVQhM0ODY0ODUxMjgwNTg0OTkxNzY4&filename=&opi=96797242",
  },
  {
    dir: "docs/screens/admin-category",
    htmlFile: "modal.html",
    htmlUrl: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzdjNTQwOWEzODRhMTQ0ZTdiMGQ1ZjgzZmU1MTIwYjE3EgsSBxDg3KaL1Q8YAZIBIwoKcHJvamVjdF9pZBIVQhM0ODY0ODUxMjgwNTg0OTkxNzY4&filename=&opi=96797242",
  },
  {
    dir: "docs/screens/admin-product",
    htmlFile: "list.html",
    htmlUrl: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzk2YmM1OTZmY2E0MTQwYTQ4MjIwY2JiY2E2NzY2ZjU3EgsSBxDg3KaL1Q8YAZIBIwoKcHJvamVjdF9pZBIVQhM0ODY0ODUxMjgwNTg0OTkxNzY4&filename=&opi=96797242",
  },
  {
    dir: "docs/screens/admin-product",
    htmlFile: "form.html",
    htmlUrl: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzBjODQ0NjQ1OGIyZDQwZmQ5MDAxNTdhNDRmOGFjOTM5EgsSBxDg3KaL1Q8YAZIBIwoKcHJvamVjdF9pZBIVQhM0ODY0ODUxMjgwNTg0OTkxNzY4&filename=&opi=96797242",
  },
  {
    dir: "docs/screens/admin-login",
    htmlFile: "login.html",
    htmlUrl: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzAwMDY1OTcxZTk1ZGY5NjEwODlhZjcyYTcwMGVkYzkxEgsSBxDg3KaL1Q8YAZIBIwoKcHJvamVjdF9pZBIVQhM0ODY0ODUxMjgwNTg0OTkxNzY4&filename=&opi=89354086",
  },
  // Storefront Phase 4 screens
  {
    dir: "docs/screens/storefront-home",
    htmlFile: "desktop.html",
    htmlUrl: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sX2U3YzkwMWFjNGRkYjQ3YzhiZmFhN2Q5ZDFkM2Q0MTE3EgsSBxDg3KaL1Q8YAZIBIwoKcHJvamVjdF9pZBIVQhM0ODY0ODUxMjgwNTg0OTkxNzY4&filename=&opi=96797242",
  },
  {
    dir: "docs/screens/storefront-home",
    htmlFile: "mobile.html",
    htmlUrl: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzg5NmQ4OTdiOTA2OTQzZjQ5MDJmNzA0ZGJhOWU5N2QzEgsSBxDg3KaL1Q8YAZIBIwoKcHJvamVjdF9pZBIVQhM0ODY0ODUxMjgwNTg0OTkxNzY4&filename=&opi=96797242",
  },
  {
    dir: "docs/screens/storefront-category",
    htmlFile: "list.html",
    htmlUrl: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sX2JjZGNjYWNkZTVjNjRmZjFiZmIwNmI3ZjY1N2E1YTBlEgsSBxDg3KaL1Q8YAZIBIwoKcHJvamVjdF9pZBIVQhM0ODY0ODUxMjgwNTg0OTkxNzY4&filename=&opi=96797242",
  },
  {
    dir: "docs/screens/storefront-product",
    htmlFile: "detail.html",
    htmlUrl: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sX2JmNTBiMWE5NWZlNjQ3Y2Y5MzYxYzZmZjJmNjAwOWNmEgsSBxDg3KaL1Q8YAZIBIwoKcHJvamVjdF9pZBIVQhM0ODY0ODUxMjgwNTg0OTkxNzY4&filename=&opi=96797242",
  },
  {
    dir: "docs/screens/storefront-search",
    htmlFile: "results.html",
    htmlUrl: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sX2FhZWMxZjZkZmRlNTQwMWY4ZDhlMDdkOGE0YjcxZjExEgsSBxDg3KaL1Q8YAZIBIwoKcHJvamVjdF9pZBIVQhM0ODY0ODUxMjgwNTg0OTkxNzY4&filename=&opi=96797242",
  },
  {
    dir: "docs/screens/storefront-search",
    htmlFile: "empty.html",
    htmlUrl: "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzIxYTFiOGMxNDY3ZDQwYzQ5OGVkZWFiM2RhNDRhMTVhEgsSBxDg3KaL1Q8YAZIBIwoKcHJvamVjdF9pZBIVQhM0ODY0ODUxMjgwNTg0OTkxNzY4&filename=&opi=96797242",
  },
];

async function download() {
  for (const item of screens) {
    const fullDir = path.join(process.cwd(), item.dir);
    fs.mkdirSync(fullDir, { recursive: true });

    if (item.htmlUrl && item.htmlFile) {
      console.log(`Fetching HTML: ${item.dir}/${item.htmlFile}`);
      try {
        const res = await fetch(item.htmlUrl);
        if (res.ok) {
          const text = await res.text();
          fs.writeFileSync(path.join(fullDir, item.htmlFile), text, "utf8");
          console.log(`Saved ${item.dir}/${item.htmlFile} (${text.length} bytes)`);
        } else {
          console.error(`Failed to fetch HTML: ${res.status}`);
        }
      } catch (err) {
        console.error(`Error fetching HTML:`, err);
      }
    }
  }
  console.log("HTML screens downloaded successfully!");
}

download();
