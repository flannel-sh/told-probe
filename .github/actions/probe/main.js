require("node:fs").appendFileSync(process.env.GITHUB_STATE, "began=yes\n")
console.log("probe main ran")
