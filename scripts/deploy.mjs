// Publishes ./dist to the gh-pages branch of the origin remote.
import { execSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

const run = (cmd, cwd = 'dist') => execSync(cmd, { cwd, stdio: 'inherit' })
const remote = execSync('git remote get-url origin').toString().trim()
writeFileSync('dist/.nojekyll', '')
run('git init -q -b gh-pages')
run('git add -A')
run('git -c user.name=deploy -c user.email=deploy@users.noreply.github.com commit -q -m "Deploy"')
run(`git push -f ${remote} gh-pages`)
