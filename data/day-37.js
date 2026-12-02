/* Day 37 */
DAYS[37]={title:"SDLC, Agile, Jira, Git, CI/CD",week:"Week 6 · Frontend, engineering & interviews",
chips:["SDLC & Waterfall vs Agile","Scrum & estimation","Jira tickets","Git branching","Merge, rebase, revert","CI/CD & hotfix"],
concepts:`
<h2>Day 36 recap (2 minute)</h2>
<ul><li>Dynamic rows ke liye event delegation: <code>$(parent).on("click", ".btn", fn)</code>.</li><li>User data ke liye <code>textContent</code> / <code>.text()</code>, innerHTML nahi (XSS).</li><li>fetch 404/500 pe reject nahi karta, <code>response.ok</code> check karo. CORS ka fix server pe.</li><li>Client validation = UX, server validation = security. Mobile-first CSS + viewport meta tag.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>SDLC</h3>
<p>Software banane ke steps: requirement → design → development → testing → deployment → maintenance. <b>Waterfall</b> mein ek step khatam, phir agla. <b>Agile</b> mein chhote cycles (sprints) mein thoda-thoda banake dikhate hain. Government projects mein aksar <b>hybrid</b> hota hai: tender/SRS fixed hota hai (waterfall jaisa), lekin team andar sprints mein kaam karti hai aur UAT sign-off ke baad go-live.</p>
<h3>Scrum</h3>
<p>Roles: Product Owner (kya banana hai, priority), Scrum Master (process aur rukawatein hatana), Dev Team. Ceremonies: sprint planning, daily standup, sprint review (demo), retrospective. <b>Story points</b> = effort + complexity + risk ka relative size, ghante nahi.</p>
<h3>Jira</h3>
<p>Ticket ka flow: To Do → In Progress → Code Review → QA/UAT → Done. Achha ticket = clear title, steps to reproduce, expected vs actual, environment, screenshots/logs, acceptance criteria.</p>
<h3>Git</h3>
<p>Git = har developer ke paas poori history wali copy. <b>Analogy:</b> ek register ki photocopy le ke ghar pe likho, phir office mein main register mein jodo (merge). Jahan dono ne same line badli, wahan <b>conflict</b> — manually decide karna padta hai.</p>
<ul><li><b>GitFlow:</b> main, develop, feature/*, release/*, hotfix/* — scheduled releases ke liye.</li><li><b>Trunk-based:</b> sab chhoti branches jaldi main mein merge, feature flags ke saath — frequent releases ke liye.</li><li><b>revert</b> = ek naya ulta commit (shared branch pe safe). <b>reset</b> = history peeche le jao (sirf local ke liye).</li></ul>
<h3>CI/CD</h3>
<p>CI = har push pe automatic restore, build, test. CD = tested build ko environments (Dev → UAT → Prod) tak pahunchana, prod se pehle approval ke saath. Ek hi build artifact har environment mein jaaye, sirf config badle. Rollback plan hamesha ready.</p>
<p>Interview tip: yahan theory se zyada "aapki team mein kaise hota hai" poocha jaata hai. Apne process ko imaandari se batao, jo nahi kiya uska claim mat karo.</p>`,
qa:[
{t:"What are the SDLC phases, and which models have you heard of?",s:0,
a:"The phases are requirement gathering and analysis, design, development, testing, deployment and maintenance. Models differ in how they move through them. Waterfall goes phase by phase with sign-offs. The V-model pairs each development phase with a test phase. Iterative and spiral models repeat cycles, spiral with explicit risk analysis. Agile delivers working software in short iterations with continuous feedback. In practice many teams mix them, for example a fixed requirements document with sprint-based development.",
h:"SDLC = software ka janam se budhape tak ka safar. Waterfall = seedhi line, ek step ke baad dusra. Agile = chhote-chhote chakkar, har chakkar mein kuch kaam karta hua dikhao.",
f:["What is the V-model? (Each development phase has a matching test phase.)","Which document comes out of requirement analysis? (SRS / BRD.)"],
tip:"Phases ke naam ke saath batao ki aapki team kaunsa model follow karti hai — honestly, hybrid bhi chalega."},
{t:"Waterfall vs Agile: which fits government projects, and why do many end up hybrid?",s:0,
a:"Government projects usually start from a tender or an SRS with fixed scope, timelines and payment milestones tied to deliverables, plus formal UAT and sign-off, which is waterfall-like. But requirements still change when departments see the screens, so teams often build in sprints, demo modules regularly to the department, and handle change requests formally. So it's a hybrid: fixed contract and milestones outside, iterative delivery inside. I'd describe my own team's process exactly as it is, rather than calling it pure Scrum.",
h:"Bahar se contract waterfall jaisa (fixed scope, sign-off), andar team sprint mein kaam karti hai. Department screens dekh ke badlav maangta hai, isliye change request process zaroori hai.",
f:["How do you handle a change request after sign-off? (Impact analysis, estimate, approval, then schedule.)","What is UAT? (User acceptance testing by the client/department.)"],
tip:"Jo process aapki team mein sach mein hai wahi batao. \"Hum full Scrum karte hain\" bolke ceremonies ke sawaal mein phas sakte ho."},
{t:"Explain Scrum roles and ceremonies.",s:0,
a:"There are three roles. The Product Owner owns the backlog and priorities. The Scrum Master facilitates the process and removes blockers. The developers build and test the increment. The events are sprint planning, where we pick backlog items and plan the work; the daily standup, a short sync on progress and blockers; the sprint review, where we demo to stakeholders; and the retrospective, where the team improves its own process. Backlog refinement happens continuously to keep upcoming stories ready.",
h:"PO = kya banana hai. SM = process ka coach, rukawat hatane wala. Team = banane wali. Planning, daily standup, review (demo), retro (khud ko sudharna) — yeh chaar ceremonies.",
f:["Is the Scrum Master a manager? (No, a facilitator.)","What's the difference between review and retrospective? (Product vs process.)"],
tip:"Review aur retro ko mix karna common galti hai. Review = product dikhana, retro = process sudharna."},
{t:"What are story points, and how do you estimate?",s:0,
a:"Story points are a relative measure of effort, complexity and uncertainty, not hours. The team compares a new story with a reference story, often using a Fibonacci-like scale and planning poker so everyone estimates independently before discussing differences. Over a few sprints, velocity, the points completed per sprint, helps forecast. Points shouldn't be compared across teams or used to judge individuals. For tasks we sometimes also give hour estimates to plan capacity.",
h:"Story point = \"yeh kaam us kaam se kitna bada hai\" — ghante nahi. Jaise ghar shift karna: 1BHK vs 3BHK, exact ghante nahi pata par size ka andaaza hai.",
f:["What is velocity? (Average points completed per sprint.)","Why Fibonacci? (Bigger items are more uncertain, so gaps grow.)"],
tip:"\"Points = hours\" bolna galat hai. Relative sizing aur team ke andar hi compare — yeh do points bolo."},
{t:"Halfway through a sprint, the department asks for an urgent new report. What do you do?",s:1,
a:"I wouldn't silently start it. I'd understand the urgency and the deadline, then take it to the Product Owner or lead. If it's genuinely urgent, we make a trade-off: add it to the sprint and move out work of similar size, with everyone aware of the impact. If it can wait, it goes to the backlog for the next sprint. For a government client it may also need a formal change request. Either way the decision and impact are visible in Jira, not handled through side channels.",
h:"Chupchaap shuru mat karo. PO/lead ke saath baat karo: zaroori hai to kuch aur bahar nikaalo, nahi to agle sprint mein. Sab Jira mein likha ho.",
f:["What if the request comes directly to you from a department officer? (Acknowledge politely and route it through the lead/PO.)"],
tip:"Interviewer yahan dekh raha hai ki aap scope creep ko process se handle karte ho ya nahi. \"Trade-off\" shabd use karo."},
{t:"What makes a good Jira ticket, especially a bug report?",s:0,
a:"A clear, specific title, like 'Payment receipt PDF shows wrong fee for corner plots', not 'Receipt issue'. Then environment and build version, steps to reproduce, expected versus actual result, screenshots or logs, test data such as an application number, priority and severity, and the affected module. For stories, acceptance criteria that QA can test. Good tickets save a lot of back-and-forth and make it easy for anyone to pick up the work.",
h:"Ticket aisa likho ki koi dusra developer bina aapse pooche kaam shuru kar sake. Steps, expected vs actual, environment, screenshot — yeh sab.",
c:`Title: Receipt shows base fee instead of corner-plot fee (UAT)
Env: UAT, build 2.4.1
Steps: 1. Login as applicant  2. Pay for corner plot [test app no]  3. Download receipt
Expected: Fee = base x 1.10
Actual: Fee = base
Attachments: receipt.pdf, log extract
Acceptance: receipt and payment table show the same amount`,
f:["Severity vs priority? (Impact vs urgency of fixing.)","What is a typical Jira workflow? (To Do, In Progress, Review, QA, Done.)"],
tip:"Severity aur priority ka fark zaroor aata hai — example do: spelling mistake on home page = low severity, high priority."},
{t:"You're asked to estimate a feature using a technology you haven't used before. How do you answer?",s:1,
a:"I'd be honest that there's uncertainty. I'd break the feature into parts I can estimate, like UI, service and database changes, and separate the unknown part. For that, I'd ask for a short time-boxed spike, say a day, to build a small proof of concept, then give a firmer estimate. Meanwhile I'd give a range rather than a single number and list the assumptions and risks. That's better than a confident number that slips later.",
h:"Anjaan cheez pe pakka number mat do. Kaam ko tukdon mein todo, anjaan hisse ke liye chhota spike (time-boxed research) maango, aur range + assumptions batao.",
f:["What is a spike? (A time-boxed investigation story.)","How do you communicate if you realise mid-way it will take longer? (Early, with the reason and a new estimate.)"],
tip:"Imaandari + structure dikhao. \"Main 2 din mein kar dunga\" bina samjhe bolna red flag hai."},
{t:"What's the difference between git fetch, git pull, and the staging area?",s:0,
a:"Git has the working directory where you edit, the staging area or index where you choose what goes into the next commit with git add, and the local repository where commits live. git fetch downloads new commits from the remote into remote-tracking branches like origin/main without touching your work. git pull is fetch plus merge, or fetch plus rebase if configured, into your current branch. I usually fetch first to see what changed, especially before a release.",
h:"Working folder = jahan likhte ho. Staging = \"yeh cheezein next commit mein jaayengi\" ki tokri. fetch = sirf naya data laao, kuch mat chhedo. pull = laao aur apni branch mein mila bhi do.",
c:`git status
git add Controllers/ApplicationController.cs
git commit -m "Validate mobile number on application save"
git fetch origin
git log --oneline HEAD..origin/develop   # what others pushed
git pull --rebase origin develop`,
f:["What does git stash do? (Temporarily shelves uncommitted changes.)","What is HEAD? (Pointer to the current commit/branch.)"],
tip:"fetch vs pull ka fark ek line mein bolo. Yeh basic hai par galat bolne se impression girta hai."},
{t:"GitFlow vs trunk-based development: which would you choose?",s:0,
a:"GitFlow uses long-lived main and develop branches, plus feature, release and hotfix branches. It suits scheduled releases with a stabilisation phase, which is common in government projects with UAT cycles. Trunk-based development has developers merging small, short-lived branches into main frequently, using feature flags to hide unfinished work, and depends on strong automated tests and CI. It reduces painful merges and suits frequent deployments. I'd choose based on release cadence and test automation maturity.",
h:"GitFlow = kai branches, planned release (UAT ke saath). Trunk-based = sab roz main mein merge, adhoora kaam feature flag ke peeche. Achhe automated tests ke bina trunk-based risky hai.",
f:["What is a feature flag? (Config switch to turn a feature on/off without deploying.)","What's GitHub Flow? (main plus short feature branches and PRs.)"],
tip:"\"Depends\" bolo par reason ke saath: release frequency aur test automation."},
{t:"Merge vs rebase: what's the difference and when is rebase dangerous?",s:0,
a:"Merge combines two branches with a merge commit and keeps the true history. Rebase replays your commits on top of another branch, giving a linear history, but it rewrites those commits with new hashes. The golden rule: don't rebase commits that others have already pulled, because their history no longer matches and they'll get duplicate commits and conflicts. I rebase my own local feature branch to update it, and merge into shared branches through pull requests.",
h:"Merge = dono raaston ko jodne wala naya commit. Rebase = apne commits utha ke naye base pe dobara likhna, history seedhi lagti hai par commits naye ban jaate hain. Shared branch pe rebase mat karo.",
c:`# update my local feature branch
git checkout feature/fee-calc
git fetch origin
git rebase origin/develop
# after rebase, a branch already pushed needs:
git push --force-with-lease`,
f:["Why --force-with-lease instead of --force? (Fails if someone else pushed meanwhile.)","What is squash merge?"],
tip:"Golden rule zaroor bolo. --force-with-lease ka mention senior lagta hai."},
{t:"You get a merge conflict in a controller file while merging develop into your branch. Walk me through it.",s:1,
a:"Git marks the conflicted file with sections from both sides. I open it, ideally in Visual Studio's merge tool, and understand both changes rather than just picking mine. If the other change is someone else's logic, I talk to them. I combine the code correctly, remove the conflict markers, build and run the related tests, then stage the file and complete the merge with a commit. If it gets messy I can abort with git merge --abort and start again.",
h:"Conflict = dono ne same line badli. Dono versions samjho, zarurat ho to doosre developer se baat karo, sahi milao, markers hatao, build + test, phir add aur commit.",
c:`<<<<<<< HEAD
    var fee = _feeService.Calculate(area, isCorner);
=======
    var fee = _feeService.Calculate(area, plotType);
>>>>>>> develop`,
f:["How do you reduce conflicts? (Small PRs, frequent syncing, clear module ownership.)","What does git merge --abort do?"],
tip:"\"Main apna version rakh leta hoon\" bolna red flag hai. Build + test after resolving zaroor bolo."},
{t:"A bad commit was pushed to the shared develop branch. Do you use revert or reset?",s:1,
a:"Revert. git revert creates a new commit that undoes the bad one, so history stays intact and teammates who already pulled aren't affected. git reset moves the branch pointer back and effectively deletes commits; on a shared branch that would need a force push and break everyone else's history. I use reset only for local commits that haven't been pushed, for example reset --soft to redo my last commit message or regroup changes.",
h:"Shared branch = revert (ulta commit jodo, history safe). Local, push nahi hua = reset chalega. Pushed commit pe reset + force push = team ke liye musibat.",
c:`git log --oneline -5
git revert a1b2c3d              # new commit that undoes a1b2c3d
git push origin develop

# local only, not pushed yet
git reset --soft HEAD~1         # undo commit, keep changes staged`,
f:["--soft vs --mixed vs --hard? (Keep staged / keep unstaged / discard changes.)","How do you revert a merge commit? (git revert -m 1 <merge-hash>.)"],
tip:"reset --hard bina samjhe bolna dangerous lagta hai. Teen modes ka fark yaad rakho."},
{t:"What is cherry-pick and when would you use it?",s:0,
a:"git cherry-pick applies the changes of a specific commit onto your current branch as a new commit. A typical case is a fix made on develop that is also needed in the release or hotfix branch without bringing in all the other develop work. It's useful but should be occasional: frequent cherry-picks mean the same change exists as different commits in different branches, which can cause confusion and conflicts later. I always reference the original commit or ticket in the message.",
h:"Cherry-pick = poori tokri nahi, sirf ek aam uthao. develop pe kiya fix release branch mein chahiye, baaki kaam nahi — tab cherry-pick.",
c:`git checkout release/2.4
git cherry-pick 9f8e7d6        # bring only the fee fix
git cherry-pick -x 9f8e7d6     # -x adds "cherry picked from" to the message`,
f:["What if the cherry-pick conflicts? (Resolve, add, git cherry-pick --continue.)"],
tip:"Use case ke saath batao (hotfix/release branch). -x flag bonus point."},
{t:"How do you raise a good pull request and give a good code review?",s:0,
a:"As an author: keep the PR small and focused, link the Jira ticket, describe what and why, how it was tested, and any risks or screenshots for UI changes, and review my own diff first. As a reviewer: check correctness, security like SQL injection or missing authorization, error handling, naming and tests, not just style, which linters should handle. I comment on the code, not the person, explain why, mark suggestions versus blockers, and approve promptly so PRs don't go stale.",
h:"Chhota PR, ticket link, kya aur kyun, kaise test kiya. Review mein logic, security, tests dekho — sirf spaces nahi. Comment code pe ho, insaan pe nahi.",
f:["What do you do if you disagree with a reviewer? (Discuss with reasons, data or a quick call; involve the lead if stuck.)","How big should a PR be? (Small enough to review properly in one sitting.)"],
tip:"Soft skills bhi judge hoti hain yahan. \"Comment on the code, not the person\" line yaad rakho."},
{t:"What are the stages of a CI/CD pipeline for a .NET web app?",s:0,
a:"CI triggers on a push or pull request: checkout, restore NuGet packages, build, run unit tests, optionally code analysis and coverage, then publish a versioned artifact. CD takes that same artifact and deploys it to Dev, then UAT, then production, applying environment-specific configuration through transforms or variables, often with a manual approval before production and smoke tests after each deployment. Continuous delivery means it's always deployable with a manual production step; continuous deployment means production deploys automatically.",
h:"CI = har push pe build + test, ek artifact banao. CD = wahi artifact Dev → UAT → Prod, har jagah sirf config alag. Prod se pehle approval.",
f:["Why build once and deploy the same artifact everywhere? (What was tested is what goes to prod.)","How are secrets handled? (Pipeline secret variables or a vault, not in the repo.)"],
tip:"\"Build once, deploy many\" aur delivery vs deployment ka fark — dono strong points hain."},
{t:"How should Dev, UAT and Production environments differ, and what mistakes do you avoid?",s:0,
a:"Code should be the same; only configuration differs, such as connection strings, service URLs, logging levels and feature flags. UAT should be as close to production as possible, in versions, IIS settings and data volume, but with masked or test data, not real citizens' personal data. Developers shouldn't have write access to production. Common mistakes are config files copied by hand, a UAT connection string pointing at prod, and debug mode or detailed errors left on in production.",
h:"Code same, sirf config alag. UAT prod jaisa ho par asli logon ka personal data nahi. Prod mein debug=true ya detailed errors kabhi nahi.",
c:`<!-- Web.Release.config transform (ASP.NET MVC) -->
<connectionStrings>
  <add name="PortalDb" connectionString="#{ProdDb}#"
       xdt:Transform="SetAttributes" xdt:Locator="Match(name)" />
</connectionStrings>
<system.web>
  <compilation xdt:Transform="RemoveAttributes(debug)" />
  <customErrors mode="On" xdt:Transform="Replace" />
</system.web>`,
f:["How does ASP.NET Core pick environment config? (ASPNETCORE_ENVIRONMENT and appsettings.{Env}.json.)"],
tip:"Data privacy point (prod data UAT mein copy mat karo) government projects mein bahut important hai."},
{t:"After a release, users report errors on the payment page. How do you decide between rollback and fix-forward?",s:1,
a:"First assess impact quickly from logs and monitoring: how many users, is money or data affected. If a critical flow like payments is broken and the fix isn't obvious and small, roll back to the previous artifact, which should be a documented, tested step. Database changes complicate it, so they need a rollback script or must be backward-compatible. If the cause is clear and the fix is tiny, a fast hotfix may be better. Either way, inform stakeholders and do a root-cause review afterwards.",
h:"Pehle impact dekho. Payment jaisa critical flow toota aur fix clear nahi = rollback. Chhota, clear fix = hotfix. DB changes ki wajah se rollback mushkil hota hai, isliye rollback script pehle se ready rakho.",
f:["Why should DB changes be backward-compatible? (Old code must still run if you roll back the app.)","What is a blue-green deployment?"],
tip:"Decision criteria bolo (impact, fix ki clarity, DB changes). Sirf \"rollback kar denge\" adhoora hai."},
{t:"Describe a hotfix flow for a production bug in a GitFlow-style setup.",s:1,
a:"Create a hotfix branch from the production tag or main, not from develop, so no unreleased work goes out. Fix the bug with a minimal change, add a test, get a quick but real code review, and build through the same pipeline. Test in UAT or a staging copy, get approval, deploy, and tag the release. Then merge the hotfix back into main and develop, or the current release branch, so the fix isn't lost in the next release. Update the ticket with the root cause.",
h:"Hotfix branch prod wale code se banao, develop se nahi. Chhota fix, test, review, same pipeline, approval, deploy. Phir develop mein wapas merge karna mat bhoolo, warna agli release mein bug laut aayega.",
c:`git checkout -b hotfix/2.4.1 v2.4.0
# fix + test
git commit -am "Fix fee rounding on receipt (JIRA-1234)"
git checkout main && git merge --no-ff hotfix/2.4.1 && git tag v2.4.1
git checkout develop && git merge --no-ff hotfix/2.4.1
git push origin main develop --tags`,
f:["Why not branch from develop? (It contains unreleased features.)","Can you skip code review for a hotfix? (Shorten it, don't skip it.)"],
tip:"\"Merge back into develop\" sabse zyada bhool jaane wala step hai — zaroor bolo."}
],
coding:[
{t:"C73 · Build/test pipeline YAML for a .NET app",p:"Write a CI pipeline that runs on pushes and pull requests to <code>main</code>/<code>develop</code>: restore, build in Release, run unit tests, and publish the web project as an artifact. Show a <b>GitHub Actions</b> version for a modern .NET app and an <b>Azure DevOps</b> version for a .NET Framework MVC app.",hint:"Steps socho: checkout → SDK setup → restore → build → test → publish → upload artifact. .NET Framework ke liye Windows agent aur MSBuild chahiye.",
sol:{code:`# GitHub Actions: .github/workflows/ci.yml (.NET 8)
name: ci
on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main, develop ]
jobs:
  build-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '8.0.x'
      - name: Restore
        run: dotnet restore Portal.sln
      - name: Build
        run: dotnet build Portal.sln -c Release --no-restore
      - name: Test
        run: dotnet test Portal.sln -c Release --no-build --logger trx
      - name: Publish
        run: dotnet publish src/Portal.Web/Portal.Web.csproj -c Release --no-build -o out
      - uses: actions/upload-artifact@v4
        with:
          name: portal-web
          path: out

# Azure DevOps: azure-pipelines.yml (.NET Framework MVC)
trigger:
  branches: { include: [ main, develop ] }
pool:
  vmImage: 'windows-latest'
variables:
  buildConfiguration: 'Release'
steps:
- task: NuGetToolInstaller@1
- task: NuGetCommand@2
  inputs: { restoreSolution: '**/*.sln' }
- task: VSBuild@1
  inputs:
    solution: '**/*.sln'
    configuration: '$(buildConfiguration)'
    msbuildArgs: '/p:DeployOnBuild=true /p:WebPublishMethod=Package /p:PackageLocation="$(Build.ArtifactStagingDirectory)"'
- task: VSTest@2
  inputs:
    testAssemblyVer2: '**\\*Tests.dll'
    configuration: '$(buildConfiguration)'
- task: PublishBuildArtifacts@1
  inputs:
    PathtoPublish: '$(Build.ArtifactStagingDirectory)'
    ArtifactName: 'portal-web'`,expl:"<p><b>Approach:</b> CI produces one tested, versioned artifact. Deployment stages (Dev, UAT, Prod with approvals) consume that artifact instead of rebuilding.</p><p><b>Common mistakes:</b> running tests without failing the build on errors, rebuilding separately per environment, committing connection strings or secrets into the YAML (use secret variables), using a Linux agent for a .NET Framework project (needs Windows + MSBuild), and indentation errors in YAML.</p><p><b>How to present:</b> walk through the stages in order and say what fails the pipeline. If your company uses Jenkins or TFS, say so honestly and map the same stages; the concepts are identical.</p><p class=\"note\">Hinglish: Pipeline ek factory line hai: code aaya → saaf kiya (restore) → banaya (build) → check kiya (test) → pack kiya (artifact). Fail hua to line wahin rukti hai.</p>"}},
{t:"C74 · Git commands: resolve a merge conflict, revert a pushed bad commit",p:"(a) Your branch <code>feature/receipt</code> conflicts with <code>develop</code> in <code>FeeService.cs</code>. Show the commands from updating to pushing. (b) Commit <code>a1b2c3d</code> on <code>develop</code> broke the build and is already pushed. Undo it safely. (c) Bonus: undo a merge commit that's already pushed.",hint:"Shared branch pe history mat badlo: revert use karo. Conflict resolve karne ke baad build aur test chalana mat bhoolo.",
sol:{code:`# (a) merge conflict
git checkout feature/receipt
git fetch origin
git merge origin/develop
# CONFLICT (content): Merge conflict in Services/FeeService.cs
git status                              # lists conflicted files
# edit the file (or use the VS merge tool), keep the correct combined logic,
# remove <<<<<<< ======= >>>>>>> markers, then build + run tests
git add Services/FeeService.cs
git commit                              # completes the merge
git push origin feature/receipt
# changed your mind mid-way?
git merge --abort

# (b) revert a pushed bad commit
git checkout develop
git pull origin develop
git revert a1b2c3d                      # creates a new "undo" commit
git push origin develop

# (c) revert a pushed merge commit (keep the first parent = develop side)
git revert -m 1 7c6b5a4
git push origin develop`,expl:"<p><b>Why revert, not reset:</b> revert adds history, so teammates who already pulled are unaffected. <code>reset --hard</code> + force push rewrites shared history and breaks everyone else's clone.</p><p><b>Common mistakes:</b> blindly accepting \"ours\" or \"theirs\" for the whole file, committing the conflict markers, not building after resolving, and forgetting that after reverting a merge, re-merging that branch later needs a revert of the revert.</p><p><b>How to present:</b> \"I resolve conflicts by understanding both changes, verify with build and tests, and on shared branches I only ever add history with revert.\"</p><p class=\"note\">Hinglish: Shared register mein galat entry ho gayi to page phaado mat (reset), neeche correction entry likho (revert). Sab ko history dikhti rahegi.</p>"}}],
sql:{schema:`-- DB2
CREATE TABLE SCHEMA_VERSION (
  VERSION_NO  VARCHAR(30) NOT NULL PRIMARY KEY,   -- e.g. 2026.11.01_01
  DESCRIPTION VARCHAR(200),
  APPLIED_BY  VARCHAR(50),
  APPLIED_AT  TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP
);
CREATE TABLE RELEASE_LOG (
  RELEASE_ID  INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APP_NAME    VARCHAR(50) NOT NULL,
  ENVIRONMENT VARCHAR(10) NOT NULL,     -- DEV / UAT / PROD
  VERSION     VARCHAR(20) NOT NULL,
  DEPLOYED_BY VARCHAR(50),
  DEPLOYED_AT TIMESTAMP NOT NULL,
  STATUS      VARCHAR(10) NOT NULL      -- SUCCESS / FAILED / ROLLEDBACK
);`,
items:[
{t:"S73 · Versioned DB change script with a rollback script",p:"Release 2.5 needs an <code>EMAIL</code> column on <code>APPLICANT</code> with an index. Write a <b>versioned forward script</b> that records itself in <code>SCHEMA_VERSION</code>, and a matching <b>rollback script</b>. Mention DB2-specific steps.",
sol:{code:`-- DB2 · V2026.11.01_01__add_applicant_email.sql  (forward)
ALTER TABLE APPLICANT ADD COLUMN EMAIL VARCHAR(100);
CREATE INDEX IX_APPLICANT_EMAIL ON APPLICANT (EMAIL);
INSERT INTO SCHEMA_VERSION (VERSION_NO, DESCRIPTION, APPLIED_BY)
VALUES ('2026.11.01_01', 'Add APPLICANT.EMAIL + index', CURRENT USER);
COMMIT;

-- DB2 · R2026.11.01_01__rollback_applicant_email.sql  (rollback)
DROP INDEX IX_APPLICANT_EMAIL;
ALTER TABLE APPLICANT DROP COLUMN EMAIL;
-- DB2 LUW: DROP COLUMN leaves the table in reorg-pending state
CALL SYSPROC.ADMIN_CMD('REORG TABLE APPLICANT');
DELETE FROM SCHEMA_VERSION WHERE VERSION_NO = '2026.11.01_01';
COMMIT;

-- Pre-check before running forward (should return 0 rows)
SELECT 1 FROM SCHEMA_VERSION WHERE VERSION_NO = '2026.11.01_01';`,expl:"<p><b>Approach:</b> every change has a version number, a forward script and a tested rollback script, both stored in Git with the application code. SCHEMA_VERSION tells you exactly what's applied in each environment, so UAT and Prod can be compared.</p><p><b>DB2 notes:</b> adding a nullable column is quick. Dropping a column puts the table in reorg-pending state on DB2 LUW, so REORG is needed before normal use; plan that for a maintenance window. After big changes, RUNSTATS helps the optimizer. On z/OS, packages may need a rebind.</p><p><b>Safe design:</b> make changes backward-compatible (add a nullable column first, drop old columns in a later release) so the old application version still works if the app is rolled back. Rolling back a column that already holds data loses that data, so take a backup or copy first. Tools like Liquibase or Flyway automate this versioning.</p><p class=\"note\">Hinglish: Har DB change ka ek \"aage\" aur ek \"peeche\" script, dono test kiye hue. Version table batati hai kis environment mein kya laga hai.</p>"}},
{t:"S74 · Deployment audit: last deployment per environment",p:"From <code>RELEASE_LOG</code>, show for each application and environment the <b>latest successful deployment</b> (version, who, when). Also show the latest attempt of any status, so a failed deploy after the last success is visible.",
sol:{code:`-- DB2 · latest successful deployment per app + environment
SELECT APP_NAME, ENVIRONMENT, VERSION, DEPLOYED_BY, DEPLOYED_AT
FROM (
  SELECT R.*,
         ROW_NUMBER() OVER (PARTITION BY APP_NAME, ENVIRONMENT
                            ORDER BY DEPLOYED_AT DESC, RELEASE_ID DESC) AS RN
  FROM RELEASE_LOG R
  WHERE STATUS = 'SUCCESS'
) T
WHERE RN = 1
ORDER BY APP_NAME,
         CASE ENVIRONMENT WHEN 'DEV' THEN 1 WHEN 'UAT' THEN 2 WHEN 'PROD' THEN 3 ELSE 4 END;

-- DB2 · last attempt (any status) next to last success
SELECT A.APP_NAME, A.ENVIRONMENT,
       A.VERSION AS LAST_ATTEMPT_VERSION, A.STATUS AS LAST_ATTEMPT_STATUS,
       S.VERSION AS LIVE_VERSION, S.DEPLOYED_AT AS LIVE_SINCE
FROM (SELECT R.*, ROW_NUMBER() OVER (PARTITION BY APP_NAME, ENVIRONMENT
             ORDER BY DEPLOYED_AT DESC, RELEASE_ID DESC) RN FROM RELEASE_LOG R) A
LEFT JOIN (SELECT R.*, ROW_NUMBER() OVER (PARTITION BY APP_NAME, ENVIRONMENT
             ORDER BY DEPLOYED_AT DESC, RELEASE_ID DESC) RN
           FROM RELEASE_LOG R WHERE STATUS = 'SUCCESS') S
  ON S.APP_NAME = A.APP_NAME AND S.ENVIRONMENT = A.ENVIRONMENT AND S.RN = 1
WHERE A.RN = 1;`,expl:"<p><b>Approach:</b> ROW_NUMBER partitioned by app and environment, newest first, then keep row 1. Filtering STATUS before ranking gives the last success; ranking all rows gives the last attempt.</p><p><b>Ties:</b> two rows with the same DEPLOYED_AT would make ROW_NUMBER pick arbitrarily, so RELEASE_ID is added as a tiebreaker. Use RANK if you want to see both.</p><p><b>Edge cases:</b> an environment with only failed deployments has no success row, so the LEFT JOIN shows NULL for LIVE_VERSION instead of dropping it. The CASE in ORDER BY sorts environments in pipeline order rather than alphabetically. An index on (APP_NAME, ENVIRONMENT, DEPLOYED_AT) helps if the log grows.</p><p class=\"note\">Hinglish: Har app + environment ka group banao, sabse naya upar, aur pehli row uthao. Same time ho to RELEASE_ID se tie todo.</p>"}}]},
yourTurn:["What is the difference between severity and priority? Give one example where they differ.","What does git reset --hard HEAD~1 do, and when is it safe?","Why should the same build artifact be deployed to UAT and Production instead of rebuilding?","What happens in a sprint retrospective, and what makes it useful?","Scenario: a hotfix was deployed to production but the same bug reappears after the next regular release. What went wrong?"],
yourTurnAns:["Severity is the technical impact; priority is how soon it must be fixed. A spelling mistake in the department's name on the home page is low severity but high priority; a crash in a rarely used admin report can be high severity but lower priority.","It moves the branch back one commit and discards that commit's changes and any uncommitted work. It's safe only on a local branch whose commit hasn't been pushed or shared.","So that what was tested is exactly what goes live. Rebuilding can pick up different dependencies or code; only configuration should differ between environments.","The team reviews how the sprint went (what worked, what didn't) and agrees on a few concrete actions with owners. It's useful when it's honest, blame-free and the actions are actually followed up.","The hotfix was never merged back into develop (or the release branch), so the next release was built without it. Always merge or cherry-pick the hotfix back and add a test for the bug."],
revision:["Government projects are often hybrid: fixed SRS and sign-offs outside, sprints inside.","Scrum: PO, Scrum Master, developers; planning, daily standup, review, retrospective.","Story points are relative size, not hours; velocity is points per sprint.","Good tickets: clear title, steps, expected vs actual, environment, evidence, acceptance criteria.","fetch downloads; pull = fetch + merge/rebase.","GitFlow for scheduled releases; trunk-based needs strong CI and feature flags.","Never rebase or reset shared history; use revert on pushed commits.","Resolve conflicts by understanding both sides, then build and test.","Build once, deploy the same artifact to Dev, UAT, Prod; only config changes.","Hotfix from the prod tag, then merge back into develop."]};
