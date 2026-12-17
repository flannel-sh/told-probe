// Prints what a post step can see. The OIDC token is requested, DECODED and its claims printed; the token itself never is.
const { execFileSync } = require("node:child_process")
const { existsSync, readFileSync } = require("node:fs")
const say = (label, value) => console.log(`${label}: ${value}`)
const run = (file, args) => { try { return execFileSync(file, args, { encoding: "utf8" }).trim() } catch (thrown) { return `failed: ${String(thrown.message).split("\n")[0]}` } }
const probe = async () => {
  const environment = process.env
  say("status", environment.INPUT_STATUS); say("matrix", environment.INPUT_MATRIX)
  say("state", environment.STATE_began); say("env from a later step", environment.PROBE_ENV)
  const written = `${environment.GITHUB_WORKSPACE}/probe.txt`
  say("workspace", existsSync(written) ? readFileSync(written, "utf8").trim() : "absent")
  say("sha", environment.GITHUB_SHA)
  const event = JSON.parse(readFileSync(environment.GITHUB_EVENT_PATH, "utf8"))
  say("pull request head", event.pull_request?.head?.sha ?? "none")
  say("job, run, attempt", `${environment.GITHUB_JOB} ${environment.GITHUB_RUN_ID} ${environment.GITHUB_RUN_ATTEMPT}`)
  say("node", process.version); say("go on PATH", run("go", ["version"]))
  say("rows", run("psql", [environment.DATABASE_URL ?? "", "-Atc", "select count(*) from probe"]))
  say("types", run("psql", [environment.DATABASE_URL ?? "", "-Atc", "select string_agg(format_type(atttypid, atttypmod), ',') from pg_attribute where attrelid = 'probe'::regclass and attnum > 0"]))
  if (!environment.ACTIONS_ID_TOKEN_REQUEST_URL) return say("oidc", "no request url")
  const response = await fetch(`${environment.ACTIONS_ID_TOKEN_REQUEST_URL}&audience=flannel-probe`, {
    headers: { authorization: `Bearer ${environment.ACTIONS_ID_TOKEN_REQUEST_TOKEN}` },
  })
  if (!response.ok) return say("oidc", `refused ${response.status}`)
  const { value } = await response.json() // never printed
  const claims = JSON.parse(Buffer.from(value.split(".")[1], "base64url").toString())
  say("claims", JSON.stringify(claims, null, 2)); say("lifetime seconds", claims.exp - claims.iat)
}
probe().catch((thrown) => say("probe", thrown.message))
