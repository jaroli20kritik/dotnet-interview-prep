/* Day 24 */
DAYS[24]={title:"Loading strategies, tracking, N+1, Repository/UoW",week:"Week 4 · Data access & Web API",
chips:["Lazy / eager / explicit","N+1 problem","Projection & AsNoTracking","Split & compiled queries","Optimistic concurrency","Repository + Unit of Work"],
concepts:`
<h2>Day 23 recap (2 minute)</h2>
<ul><li>EF6 = mature, EDMX, maintenance mode; EF Core = modern rewrite, no EDMX, scaffold instead.</li><li>DbContext scoped per request; states Added/Unchanged/Modified/Deleted/Detached.</li><li>Migrations: add → review → idempotent script → DBA; rename ko drop+add mat banne do.</li><li>Raw SQL: interpolated APIs parameters banate hain; concatenation = SQL injection.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Related data kaise load ho</h3>
<ul><li><b>Eager:</b> <code>Include</code>/<code>ThenInclude</code> — saath mein hi le aao (JOIN).</li><li><b>Lazy:</b> navigation property touch karte hi alag query chalti hai. EF6 mein default on (virtual properties + proxies); EF Core mein opt-in (<code>UseLazyLoadingProxies</code>).</li><li><b>Explicit:</b> <code>Entry(x).Collection(...).Load()</code> — jab tum decide karo tab load.</li></ul>
<h3>N+1 problem</h3>
<p>Ek query list laati hai (1), phir loop mein har item ke liye ek aur query (N). 100 applications = 101 round trips. <b>Analogy:</b> Kirane ki dukaan se 100 cheezein lani hain aur tum har cheez ke liye alag chakkar lagate ho. Ek list leke ek baar jao — yahi <code>Include</code> ya projection hai.</p>
<h3>Tracking</h3>
<p>Default query entities ko change tracker mein rakhti hai (memory + CPU). Read-only screen ke liye <code>AsNoTracking()</code> fast hai. Best for read screens: <b>projection</b> — <code>Select</code> se sirf woh columns lao jo page pe chahiye.</p>
<h3>Concurrency</h3>
<p>Do officers ek hi application ek saath edit karein to baad wala pehle wale ka change overwrite kar deta hai ("last write wins"). Optimistic concurrency mein ek version column (<code>RowVersion</code> / concurrency token) WHERE clause mein jaata hai. Row badal chuki ho to 0 rows update → <code>DbUpdateConcurrencyException</code>.</p>
<h3>Repository + Unit of Work</h3>
<p>DbSet already ek repository hai aur DbContext already ek unit of work. Iske upar generic repository banana aksar sirf extra layer hai. Specific repositories (jaise <code>IApplicationRepository.GetPendingForDistrict</code>) tab useful hain jab query logic centralise karna ho ya EF ko domain se chhupana ho. <code>IQueryable</code> bahar leak karoge to abstraction ka matlab khatam.</p>`,
qa:[
{t:"Explain lazy, eager and explicit loading, and how defaults differ between EF6 and EF Core.",s:0,
a:"Eager loading fetches related data in the same query using Include and ThenInclude. Lazy loading fetches a navigation property automatically the first time you access it, with a separate query. Explicit loading means you call Load on the entry's Collection or Reference when you decide you need it. In EF6 lazy loading is on by default when navigation properties are virtual and proxies are enabled. In EF Core it's off by default, and you opt in with the Proxies package and UseLazyLoadingProxies, or with the ILazyLoader service.",
h:"Eager = shaadi ka poora menu pehle se order. Lazy = jab bhook lage tab ek-ek dish mangwao (har baar waiter ka chakkar). Explicit = tum khud bolo kab kya chahiye. EF6 mein lazy by default, EF Core mein nahi.",
c:`// Eager
var apps = db.Applications.Include(a => a.Applicant)
                          .Include(a => a.Payments).ToList();
// Explicit
var app = db.Applications.Find(id);
db.Entry(app).Collection(a => a.Payments).Load();
db.Entry(app).Reference(a => a.Applicant).Load();
// Lazy (EF Core opt-in; navigations must be virtual)
options.UseLazyLoadingProxies();`,
f:["Why must navigation properties be virtual for lazy loading? (Proxies override them.)","What is ThenInclude for? (Loading the next level, e.g. Payments then Refunds.)"],
tip:"EF6 vs EF Core default ka fark bolna is question ka main point hai."},
{t:"What is the N+1 problem and how do you detect it?",s:1,
a:"N+1 happens when one query loads a list and then each item triggers another query, usually through lazy loading or a query inside a loop, so a page with N rows makes N+1 round trips. It often looks fine in development with ten rows and becomes slow in production. I detect it by logging EF's SQL and seeing the same statement repeated with different parameters, by profilers or APM traces showing many short queries per request, or by DB2 monitoring showing high execution counts for one statement.",
h:"Ek list ki query, phir har row ke liye ek aur query — 100 rows = 101 queries. Dev mein 10 rows thi, kuch pata nahi chala; production mein page slow. Logs mein ek hi SQL baar-baar dikhe to samajh jao.",
c:`// N+1: one query for apps, then one per app for the applicant (lazy loading)
foreach (var app in db.Applications.Where(a => a.Status == "PENDING").ToList())
    Console.WriteLine(app.Applicant.FullName);   // query per iteration`,
f:["How do you make lazy loading fail loudly in EF Core? (Don't enable it, or log the lazy-load warning event.)","Can N+1 happen without EF? (Yes, any loop calling the DB or an API.)"],
tip:"Detection ka tareeka (SQL logging, repeated statements) batana zaroori hai, sirf definition nahi."},
{t:"How do you fix N+1? Compare Include with projection.",s:0,
a:"Two main fixes. Include loads full related entities in the same query, which is fine if you really need the entities, for example to update them. Projection with Select loads only the columns the screen needs into a DTO, in one query, without tracking, and usually generates the leanest SQL. For read-only lists I prefer projection. For deep or multiple collection includes I watch for a cartesian explosion and consider split queries.",
h:"Include = poora saamaan le aao. Select projection = sirf jo chahiye woh le aao. List page ke liye projection sabse halka aur fast hota hai.",
c:`// Projection: one query, only needed columns, no tracking
var rows = await db.Applications
    .Where(a => a.Status == "PENDING")
    .Select(a => new PendingRowDto {
        AppId = a.AppId,
        ApplicantName = a.Applicant.FullName,
        PaidTotal = a.Payments.Sum(p => p.Amount)
    })
    .ToListAsync();`,
f:["Does Include work with Select? (Include is ignored when you project into a non-entity type.)","Is projection tracked? (Not if the result isn't an entity type.)"],
tip:"\"Read screens pe projection\" — yeh senior-level default hai. Include ko hathoda mat banao."},
{t:"What are AsNoTracking and AsNoTrackingWithIdentityResolution?",s:0,
a:"AsNoTracking tells EF not to add returned entities to the change tracker, which saves memory and CPU for read-only queries. The side effect is that the same database row can be materialised as separate object instances if it appears multiple times in the results. AsNoTrackingWithIdentityResolution, added in EF Core 5, still doesn't track, but it uses a temporary identity map during the query so each row becomes one instance. You can also set the default with UseQueryTrackingBehavior. EF6 has AsNoTracking but not the identity-resolution variant.",
h:"AsNoTracking = sirf padhne ke liye, register mein mat likho, isliye fast. Lekin ek hi applicant do baar aaye to do alag objects. IdentityResolution wala ek hi object deta hai, bina tracking ke.",
c:`var list = db.Applications.AsNoTracking()
             .Include(a => a.Applicant).ToList();
// two applications of the same applicant -> two Applicant instances

var list2 = db.Applications.AsNoTrackingWithIdentityResolution()
              .Include(a => a.Applicant).ToList();
// same applicant -> one shared instance`,
f:["What happens if you modify a no-tracking entity and call SaveChanges? (Nothing, unless you Attach/Update it.)","Can you make no-tracking the default? (UseQueryTrackingBehavior(QueryTrackingBehavior.NoTracking).)"],
tip:"Identity resolution ka fark bolna EF Core 5+ knowledge dikhata hai."},
{t:"What is cartesian explosion, and when would you use split queries?",s:1,
a:"When you Include two or more collections in one query, the SQL joins them, so the row count multiplies: an application with 10 payments and 20 documents returns 200 rows, repeating the parent data each time. That's a cartesian explosion. AsSplitQuery, available since EF Core 5, runs one query per included collection instead, which avoids the duplication. The trade-offs are more round trips and possible inconsistency if data changes between the queries, unless you use a transaction with suitable isolation. EF6 always uses a single query.",
h:"Do collections ek JOIN mein = rows ka guna-bhaag (10 x 20 = 200). Split query har collection ke liye alag query chalati hai — zyada round trips, lekin duplicate data nahi.",
c:`var apps = await db.Applications
    .Include(a => a.Payments)
    .Include(a => a.Documents)
    .AsSplitQuery()            // EF Core 5+
    .Where(a => a.DistrictId == districtId)
    .ToListAsync();

// global default
options.UseSqlServer(cs, o => o.UseQuerySplittingBehavior(QuerySplittingBehavior.SplitQuery));`,
f:["Does split query need ordering? (EF adds ordering; paging with Skip/Take needs a stable OrderBy.)","Which is better for one collection? (Usually a single query.)"],
tip:"Trade-off (round trips + consistency) bolna zaroori hai. Version EF Core 5+ bolo."},
{t:"What are compiled queries in EF Core, and when are they worth it?",s:0,
a:"EF caches the translation of a LINQ query, but each execution still has to compute a cache key from the expression tree. EF.CompileQuery and EF.CompileAsyncQuery do that work once and give you a delegate you call with the context and parameters. It's worth it for very hot, simple queries, like a lookup by key on a high-traffic endpoint, where profiling shows query preparation overhead. For most apps the regular cache is enough. EF Core also supports compiled models for faster startup with large models.",
h:"Compiled query = ek baar recipe likh lo, phir bas ingredients (parameters) badlo. Har request pe LINQ ko dobara samajhne ka kaam bachta hai. Sirf bahut hot queries ke liye zaroorat hai.",
c:`private static readonly Func<PortalContext, int, Task<Application?>> GetById =
    EF.CompileAsyncQuery((PortalContext db, int id) =>
        db.Applications.AsNoTracking().FirstOrDefault(a => a.AppId == id));

var app = await GetById(db, 42);`,
f:["Can compiled queries use Include? (Yes.)","What's a compiled model? (Pre-built model for startup time, via dotnet ef dbcontext optimize.)"],
tip:"\"Measure first\" bolo — premature optimisation ka impression mat do."},
{t:"Does EF batch statements on SaveChanges? How do you update thousands of rows efficiently?",s:1,
a:"EF Core batches multiple insert, update and delete statements into fewer round trips where the provider supports it; EF6 sends one statement per entity. But SaveChanges still has to load and track every entity first. For set-based changes like closing all expired applications, EF Core 7 added ExecuteUpdate and ExecuteDelete, which run a single UPDATE or DELETE without loading anything. They bypass the change tracker, so tracked entities in memory won't reflect the change. Otherwise I'd use raw SQL or a stored procedure.",
h:"Hazaar rows load karke ek-ek update karna = bekaar. EF Core 7+ ka ExecuteUpdate seedha ek UPDATE query chalata hai. Dhyan raho: tracker ko pata nahi chalta.",
c:`// EF Core 7+: one UPDATE statement, no entities loaded
int n = await db.Applications
    .Where(a => a.Status == "SUBMITTED" && a.SubmittedOn < cutoff)
    .ExecuteUpdateAsync(s => s
        .SetProperty(a => a.Status, "EXPIRED")
        .SetProperty(a => a.Remarks, "Auto-expired"));`,
f:["Does ExecuteUpdate fire SaveChanges interceptors or concurrency checks? (No.)","How would you do this in EF6? (Raw SQL via ExecuteSqlCommand or a procedure.)"],
tip:"Version bolo (EF Core 7) aur change tracker bypass hone ka caveat zaroor batao."},
{t:"Two officers open the same application, both edit it and save. How do you prevent the second save from silently overwriting the first?",s:1,
a:"I use optimistic concurrency. The table gets a version column, and EF includes the original value in the WHERE clause of the UPDATE. If someone else changed the row, zero rows are affected and EF throws DbUpdateConcurrencyException. In SQL Server you'd use rowversion with IsRowVersion or the Timestamp attribute. In DB2 there's no rowversion type, so I either mark a column with IsConcurrencyToken and change it in code on every save, or use a ROW CHANGE TIMESTAMP column that DB2 updates automatically. In MVC the version value travels in a hidden field.",
h:"Dono ne purana version dekha. Pehle wale ne save kiya, version badal gaya. Doosre ka UPDATE ... WHERE VERSION = purana — 0 rows, exception. Ab user ko batao \"kisi aur ne badal diya\".",
c:`// EF Core: SQL Server style
modelBuilder.Entity<Application>().Property(a => a.RowVersion).IsRowVersion();

// DB2 style: app-managed token
modelBuilder.Entity<Application>().Property(a => a.VersionNo).IsConcurrencyToken();
// in SaveChanges override: entry.Property("VersionNo").CurrentValue = old + 1

// Generated SQL shape
// UPDATE APP.APPLICATION SET STATUS = ?, VERSION_NO = ? WHERE APP_ID = ? AND VERSION_NO = ?`,
f:["Pessimistic alternative? (SELECT ... FOR UPDATE with a held lock — bad for web UIs.)","Where does the original version come from in a web form? (Hidden field, or the If-Match ETag in an API.)"],
tip:"DB2 mein rowversion type nahi hai — ROW CHANGE TIMESTAMP ya app-managed token. Yeh DB2-specific detail aapko alag karegi."},
{t:"How do you handle DbUpdateConcurrencyException? Explain client wins vs store wins.",s:0,
a:"I catch the exception, take the conflicting entry from ex.Entries, and get the current database values with GetDatabaseValues. If they're null, the row was deleted. Store wins means I discard my changes and reload the entity with the database values, then show the user the latest data. Client wins means I set the original values to the database values so the version matches, then call SaveChanges again, overwriting the other user's change. Often the best UX is a merge: show both versions and let the user decide.",
h:"Store wins = database sahi hai, meri changes chhodo. Client wins = meri baat final, dobara save karo. Asli duniya mein aksar user ko dono dikhakar choose karwaate hain.",
f:["Which is safer for payments? (Store wins, or a manual merge.)","How many retries? (Limit it, e.g. three, then give up.)"],
tip:"GetDatabaseValues null = row delete ho chuki — yeh edge case bolna achha lagta hai. Code C48 mein hai."},
{t:"Should you build a generic Repository and Unit of Work on top of EF? What are the pros and cons?",s:1,
a:"DbContext already implements Unit of Work and DbSet already acts as a repository, so a thin generic wrapper often adds code without value and hides EF features like Include, AsNoTracking or projection. Reasons to add one are to keep domain code independent of EF, centralise complex queries in named methods, or enforce rules like soft delete. If I add repositories, I make them specific, like GetPendingForDistrict, return materialised results or DTOs, and let a single DbContext per request act as the unit of work. For testing, EF Core's in-memory or SQLite providers or a real test database are often better than mocking repositories.",
h:"EF already repository + UoW hai. Upar se generic repo = aksar sirf extra layer. Specific repo methods (naam wale queries) useful hain. Testing ke liye real/test database aksar mocks se zyada sach batata hai.",
c:`// Thin generic wrapper: little value
public interface IRepository<T> { IQueryable<T> GetAll(); void Add(T e); }

// Specific repository: intention-revealing, returns materialised data
public interface IApplicationRepository
{
    Task<IReadOnlyList<PendingRowDto>> GetPendingForDistrictAsync(int districtId, int page, int size);
    Task<Application?> GetForApprovalAsync(int appId);   // includes what approval needs
}`,
f:["Where does SaveChanges live with repositories? (In a unit of work or the service, not in each repository method.)","Is mocking DbSet a good idea? (Fragile; LINQ to Objects behaves differently from SQL.)"],
tip:"\"It depends\" + clear pros/cons. Blindly \"always use repository\" ya \"never\" — dono weak answers hain."},
{t:"What is IQueryable leakage, and why is it a problem?",s:1,
a:"If a repository or service returns IQueryable, callers can keep composing queries, so the actual SQL is decided in the controller or view, far from the data layer. That leads to queries executing late, sometimes after the DbContext is disposed, N+1 in views, untestable SQL, and filters or security rules being bypassed. It also ties the UI to EF. I return IEnumerable, lists or DTOs from data-access methods and take filters and paging as parameters, keeping IQueryable internal.",
h:"IQueryable bahar diya = adhoori query bahar di. Ab koi bhi kahin bhi kuch bhi jod de, aur query view mein jaake chale jab DbContext band ho chuka. List/DTO lautao, IQueryable andar rakho.",
c:`// Leaky
public IQueryable<Application> GetApplications() => _db.Applications;
// in a Razor view: Model.Where(...).Count() runs SQL during rendering

// Contained
public Task<List<PendingRowDto>> GetPendingAsync(PendingFilter f) =>
    _db.Applications.Where(a => a.Status == "PENDING" && a.DistrictId == f.DistrictId)
       .OrderBy(a => a.AppId).Skip(f.Skip).Take(f.Take)
       .Select(a => new PendingRowDto { AppId = a.AppId }).ToListAsync();`,
f:["IEnumerable vs IQueryable? (In-memory LINQ vs expression tree translated to SQL.)","What error appears when the context is disposed? (ObjectDisposedException.)"],
tip:"IQueryable vs IEnumerable ka fark yahan practical tareeke se jodo."},
{t:"How do you handle transient database failures with EF (connection resiliency)?",s:0,
a:"EF Core has execution strategies that retry operations on transient errors. SQL Server and some other providers have a built-in EnableRetryOnFailure, and you can write a custom ExecutionStrategy for others, with DB2 I'd check what the IBM provider offers. EF6 has DbExecutionStrategy and SetExecutionStrategy in DbConfiguration. When you use your own transaction with a retrying strategy, you must wrap the whole unit in strategy.Execute so it can be retried as one block. Only idempotent work should be retried, otherwise you risk double inserts.",
h:"Network ka chhota sa jhatka aaye to retry karo. Lekin agar tumne khud transaction kholi hai to poora block retry hona chahiye, beech se nahi. Payment jaise kaam double na ho, isliye idempotency dekho.",
c:`var strategy = db.Database.CreateExecutionStrategy();
await strategy.ExecuteAsync(async () =>
{
    await using var tx = await db.Database.BeginTransactionAsync();
    db.Applications.Add(app);
    await db.SaveChangesAsync();
    db.Payments.Add(payment);
    await db.SaveChangesAsync();
    await tx.CommitAsync();
});`,
f:["Which DB2 errors are transient? (Connection drops, -911/-913 deadlock or timeout can be retried.)","What else adds resilience? (Polly policies around HTTP and DB calls.)"],
tip:"\"User transaction + retry = strategy.Execute\" — yeh common runtime error ka reason hai, interviewer ko pata hota hai."},
{t:"An application list page takes 8 seconds in production but 200 ms on your machine. Walk through how you'd investigate the EF side.",s:1,
a:"First I'd reproduce with production-like data volume, because N+1 and missing indexes only show at scale. Then I'd log EF's generated SQL for that request and count statements: many repeated statements mean N+1, one huge statement with many joins may mean cartesian explosion. I'd check whether it loads full entities with tracking where a projection would do, whether paging happens in SQL or after ToList, and whether filters run in memory. Then I'd take the heaviest SQL to DB2, check the access plan with EXPLAIN, and add indexes or rewrite the query.",
h:"Pehle data volume match karo. Phir SQL logs dekho: kitni queries, kitni badi. ToList() pehle aur Where/Skip baad mein = sab data memory mein aa raha hai. Phir DB2 EXPLAIN se plan aur index dekho.",
c:`// Classic hidden problem: filtering and paging in memory
var page = db.Applications.ToList()           // loads the whole table
             .Where(a => a.DistrictId == d)
             .Skip(100).Take(20);

// Fixed: everything translated to SQL
var page2 = await db.Applications.AsNoTracking()
    .Where(a => a.DistrictId == d)
    .OrderBy(a => a.AppId).Skip(100).Take(20)
    .Select(a => new { a.AppId, a.Status }).ToListAsync();`,
f:["How do you get the plan in DB2? (EXPLAIN tables, db2exfmt, or Data Studio visual explain.)","What's wrong with ToList().Count()? (Loads all rows to count.)"],
tip:"Structured approach do: reproduce → measure → SQL dekho → DB plan → fix → verify. Random guesses mat do."},
{t:"How does change tracking cost scale, and what would you do in a long-running import that adds 100,000 entities?",s:1,
a:"Every tracked entity costs memory, and DetectChanges scans tracked entities, so a single context that keeps adding grows slower with every SaveChanges. For a big import I'd save in batches of a few hundred or thousand, then clear the tracker with ChangeTracker.Clear, available from EF Core 5, or create a new context per batch. I'd also consider turning off AutoDetectChangesEnabled during the loop. For really large loads, bulk copy or DB2 LOAD into a staging table is far faster than EF.",
h:"Tracker mein jitni entities, utna slow. Batch mein save karo, phir tracker saaf karo ya naya context lo. Lakhon rows ke liye EF ki jagah bulk load better hai.",
c:`for (int i = 0; i < rows.Count; i++)
{
    db.Applications.Add(Map(rows[i]));
    if ((i + 1) % 1000 == 0)
    {
        await db.SaveChangesAsync();
        db.ChangeTracker.Clear();      // EF Core 5+
    }
}
await db.SaveChangesAsync();`,
f:["What does AutoDetectChangesEnabled = false risk? (Changes to tracked entities may be missed unless you call DetectChanges.)","EF6 equivalent of Clear? (Dispose and recreate the context.)"],
tip:"ChangeTracker.Clear version (EF Core 5) aur bulk load alternative — dono bolo."},
{t:"What is a filtered Include, and how does it differ from filtering in the main Where?",s:0,
a:"Filtered Include, added in EF Core 5, lets you filter, sort or limit the related collection being loaded, for example only successful payments or the last five status changes. A Where on the main query filters which parents come back, not which children are loaded with them. One caution: with tracking, if the same entities were already loaded by an earlier query in the same context, the navigation may contain more items than the filter suggests, because the context fixes up relationships.",
h:"Main Where = kaun se applications aayenge. Filtered Include = har application ke saath kaun se payments aayenge. Dono alag kaam hain.",
c:`var apps = await db.Applications
    .Where(a => a.DistrictId == d)                                   // which parents
    .Include(a => a.Payments.Where(p => p.Status == "SUCCESS")
                            .OrderByDescending(p => p.PaidOn).Take(5)) // which children
    .AsNoTracking()
    .ToListAsync();`,
f:["Was this possible in EF6? (Not with Include; you'd project or load explicitly with a query.)","How do you filter explicit loading? (Entry(x).Collection(c).Query().Where(...).Load().)"],
tip:"Version (EF Core 5) aur tracking fix-up caveat — dono bolna depth dikhata hai."}
],
coding:[
{t:"C47 · Fix an N+1 loop with Include and with projection",p:"This MVC action is slow:<br><code>var apps = db.Applications.Where(a =&gt; a.Status == \"PENDING\").ToList();<br>foreach (var a in apps) rows.Add(new Row(a.AppId, a.Applicant.FullName, a.Payments.Sum(p =&gt; p.Amount)));</code><br>Explain why (lazy loading on), then rewrite it twice: with <code>Include</code>, and with a <code>Select</code> projection. Say which you'd ship.",hint:"Har a.Applicant aur a.Payments ek nayi query hai. Include se ek query, projection se ek aur bhi halki query (Sum DB mein hi).",
sol:{code:`// Before: 1 query for apps + up to 2 queries per app (Applicant, Payments) = 2N + 1
var apps = db.Applications.Where(a => a.Status == "PENDING").ToList();
foreach (var a in apps)
    rows.Add(new Row(a.AppId, a.Applicant.FullName, a.Payments.Sum(p => p.Amount)));

// Fix 1: eager loading - one query, but loads full entities and all payment rows
var apps1 = await db.Applications
    .AsNoTracking()
    .Where(a => a.Status == "PENDING")
    .Include(a => a.Applicant)
    .Include(a => a.Payments)
    .ToListAsync();
var rows1 = apps1.Select(a => new Row(a.AppId, a.Applicant.FullName,
                                      a.Payments.Sum(p => p.Amount))).ToList();

// Fix 2: projection - one query, only 3 columns, SUM computed by DB2
var rows2 = await db.Applications
    .Where(a => a.Status == "PENDING")
    .OrderBy(a => a.AppId)
    .Select(a => new Row(
        a.AppId,
        a.Applicant.FullName,
        a.Payments.Sum(p => (decimal?)p.Amount) ?? 0m))
    .ToListAsync();

public record Row(int AppId, string ApplicantName, decimal PaidTotal);`,expl:"<p><b>Complexity:</b> round trips drop from 2N+1 to 1. Fix 1 still transfers every payment row and the full entities; Fix 2 transfers one row per application with the sum done in SQL.</p><p><b>Common mistakes:</b> adding Include but keeping <code>.ToList()</code> before <code>.Where()</code>; Include with Select (Include is ignored for projections, which is fine — the projection already pulls what it references); <code>Sum</code> on an empty set in SQL returns NULL, hence the <code>(decimal?)</code> cast with <code>?? 0m</code>; no <code>OrderBy</code> (unstable order, breaks paging).</p><p><b>How to present:</b> \"Lazy loading caused 2N+1 queries. Include fixes the round trips; projection fixes round trips and over-fetching, so for a read-only list I ship the projection. I'd confirm with the SQL log.\" Records need C# 9+.</p><p class=\"note\">Hinglish: Loop ke andar navigation touch = har baar query. Projection se ek hi query mein naam aur total aa jaata hai, DB2 hi SUM kar deta hai.</p>"}},
{t:"C48 · Handle DbUpdateConcurrencyException with a client-wins / store-wins choice",p:"Write <code>SaveWithConcurrencyAsync(PortalContext db, ConflictPolicy policy)</code> that saves changes and, on <code>DbUpdateConcurrencyException</code>, applies either <b>StoreWins</b> (discard local changes, reload) or <b>ClientWins</b> (overwrite the database) with at most 3 attempts. Handle the case where the row was deleted by someone else.",hint:"ex.Entries se entry lo, GetDatabaseValuesAsync() karo. null = delete ho gaya. ClientWins: OriginalValues.SetValues(dbValues) phir retry. StoreWins: CurrentValues + OriginalValues = dbValues.",
sol:{code:`public enum ConflictPolicy { StoreWins, ClientWins }

public static async Task<bool> SaveWithConcurrencyAsync(PortalContext db, ConflictPolicy policy)
{
    for (int attempt = 1; attempt <= 3; attempt++)
    {
        try
        {
            await db.SaveChangesAsync();
            return true;                                  // saved
        }
        catch (DbUpdateConcurrencyException ex)
        {
            foreach (var entry in ex.Entries)
            {
                PropertyValues? dbValues = await entry.GetDatabaseValuesAsync();

                if (dbValues == null)                     // deleted by another user
                {
                    entry.State = EntityState.Detached;
                    throw new InvalidOperationException(
                        "The record was deleted by another user.", ex);
                }

                if (policy == ConflictPolicy.StoreWins)
                {
                    entry.CurrentValues.SetValues(dbValues);   // drop my edits
                    entry.OriginalValues.SetValues(dbValues);
                    entry.State = EntityState.Unchanged;
                }
                else // ClientWins
                {
                    // keep my current values, but accept the new token so the WHERE matches
                    entry.OriginalValues.SetValues(dbValues);
                }
            }
            if (policy == ConflictPolicy.StoreWins) return false;   // caller re-displays fresh data
        }
    }
    throw new InvalidOperationException("Could not save after 3 attempts due to concurrent edits.");
}

// Usage in an MVC POST action
// db.Entry(app).Property(a => a.VersionNo).OriginalValue = model.VersionNo; // from hidden field
// app.Status = model.Status;
// bool saved = await SaveWithConcurrencyAsync(db, ConflictPolicy.StoreWins);
// if (!saved) { ModelState.AddModelError("", "Someone else updated this application. Review the latest data."); }`,expl:"<p><b>Complexity:</b> one extra SELECT per conflicting entity, at most 3 save attempts.</p><p><b>Common mistakes:</b> catching the exception and simply calling SaveChanges again (fails again because the original token is unchanged); infinite retry loops; ignoring the deleted-row case (<code>GetDatabaseValues</code> returns null); forgetting to set the original token from the posted hidden field in a disconnected MVC/API update, so the check compares against the freshly loaded value and never detects a conflict.</p><p><b>How to present:</b> \"Optimistic concurrency puts the token in the WHERE clause. On conflict I read the database values. Store wins reloads them and tells the user; client wins copies them into OriginalValues so my retry overwrites. For financial data I default to store wins or a manual merge.\" In EF6 the same API exists (<code>ex.Entries</code>, <code>GetDatabaseValues</code>, <code>OriginalValues.SetValues</code>) under <code>System.Data.Entity.Infrastructure</code>.</p><p class=\"note\">Hinglish: Store wins = DB ki value maan lo, user ko naya data dikhao. Client wins = DB ki value ko \"original\" bana do taaki WHERE match ho aur meri value save ho jaaye.</p>"}}],
sql:{schema:`-- DB2 LUW
CREATE TABLE APP.APPLICATION (
  APP_ID        INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APPLICANT_ID  INTEGER NOT NULL,
  DISTRICT_ID   INTEGER NOT NULL,
  STATUS        VARCHAR(20) NOT NULL,
  SUBMITTED_ON  TIMESTAMP NOT NULL,
  VERSION_NO    INTEGER NOT NULL DEFAULT 1,           -- app-managed concurrency token
  ROW_CHANGED   TIMESTAMP NOT NULL
                GENERATED ALWAYS FOR EACH ROW ON UPDATE AS ROW CHANGE TIMESTAMP  -- DB2-managed alternative
);
CREATE TABLE APP.APPLICANT (
  APPLICANT_ID  INTEGER NOT NULL PRIMARY KEY,
  FULL_NAME     VARCHAR(100) NOT NULL
);
CREATE TABLE APP.PAYMENT (
  PAYMENT_ID    INTEGER NOT NULL PRIMARY KEY,
  APP_ID        INTEGER NOT NULL REFERENCES APP.APPLICATION(APP_ID),
  AMOUNT        DECIMAL(10,2) NOT NULL,
  STATUS        VARCHAR(20) NOT NULL,
  PAID_ON       TIMESTAMP
);
CREATE INDEX APP.IX_PAYMENT_APP ON APP.PAYMENT (APP_ID);
CREATE INDEX APP.IX_APP_SUBMITTED ON APP.APPLICATION (SUBMITTED_ON DESC, APP_ID DESC);`,
items:[
{t:"S47 · The SQL generated for eager vs N+1 (show both) and why one round trip is better",p:"For C47, write the SQL statements that hit DB2 in the N+1 version and in the projection version. Explain the difference in round trips, network latency and DB2 work.",
sol:{code:`-- N+1 version (what the SQL log shows)
-- 1 query for the list
SELECT A.APP_ID, A.APPLICANT_ID, A.DISTRICT_ID, A.STATUS, A.SUBMITTED_ON, A.VERSION_NO
FROM APP.APPLICATION A
WHERE A.STATUS = 'PENDING';
-- then, for EACH application (repeated N times with different values):
SELECT P.APPLICANT_ID, P.FULL_NAME FROM APP.APPLICANT P WHERE P.APPLICANT_ID = ?;
SELECT Y.PAYMENT_ID, Y.APP_ID, Y.AMOUNT, Y.STATUS, Y.PAID_ON FROM APP.PAYMENT Y WHERE Y.APP_ID = ?;

-- Projection version: ONE statement
SELECT A.APP_ID,
       P.FULL_NAME,
       COALESCE((SELECT SUM(Y.AMOUNT) FROM APP.PAYMENT Y WHERE Y.APP_ID = A.APP_ID), 0) AS PAID_TOTAL
FROM APP.APPLICATION A
JOIN APP.APPLICANT P ON P.APPLICANT_ID = A.APPLICANT_ID
WHERE A.STATUS = 'PENDING'
ORDER BY A.APP_ID;

-- Equivalent hand-written form with GROUP BY
SELECT A.APP_ID, P.FULL_NAME, COALESCE(SUM(Y.AMOUNT), 0) AS PAID_TOTAL
FROM APP.APPLICATION A
JOIN APP.APPLICANT P ON P.APPLICANT_ID = A.APPLICANT_ID
LEFT JOIN APP.PAYMENT Y ON Y.APP_ID = A.APP_ID
WHERE A.STATUS = 'PENDING'
GROUP BY A.APP_ID, P.FULL_NAME
ORDER BY A.APP_ID;`,expl:"<p><b>Approach:</b> the N+1 version sends 1 + 2N statements. Each one pays network latency, statement execution overhead and connection time, so 500 pending applications mean about 1,001 round trips; even at a few milliseconds each that's seconds. The projection is one statement that DB2 can optimise as a whole (join method, index on <code>PAYMENT.APP_ID</code>), transferring only three columns per row.</p><p><b>NULLs:</b> applications without payments: <code>SUM</code> returns NULL, so <code>COALESCE(…, 0)</code>. The LEFT JOIN keeps them; an inner join would drop them.</p><p><b>Index use:</b> <code>IX_PAYMENT_APP</code> makes the correlated SUM or join cheap; an index on <code>APPLICATION(STATUS)</code> helps the filter if PENDING is selective.</p><p><b>Exact SQL</b> generated by EF depends on the provider; read it from the log rather than assuming.</p><p class=\"note\">Hinglish: 1,001 chhoti queries vs 1 achhi query. Har query ka network aur overhead ka kharcha hota hai. DB2 ek query ko poora samajh ke behtar plan bana sakta hai.</p>"}},
{t:"S48 · Keyset pagination query for a large table",p:"The applications list (millions of rows) is ordered by <code>SUBMITTED_ON DESC, APP_ID DESC</code>. OFFSET paging gets slow on later pages. Write a keyset (seek) query for the first page and the next page given the last row's <code>SUBMITTED_ON</code> and <code>APP_ID</code>. Explain the index it needs.",
sol:{code:`-- DB2: first page
SELECT APP_ID, STATUS, SUBMITTED_ON
FROM APP.APPLICATION
WHERE DISTRICT_ID = ?
ORDER BY SUBMITTED_ON DESC, APP_ID DESC
FETCH FIRST 20 ROWS ONLY;

-- Next page: rows strictly "after" the last row shown
-- (:lastTs = last SUBMITTED_ON, :lastId = last APP_ID; host variables in SQL PL,
--  or positional ? markers from .NET, passing lastTs twice)
SELECT APP_ID, STATUS, SUBMITTED_ON
FROM APP.APPLICATION
WHERE DISTRICT_ID = :district
  AND (  SUBMITTED_ON < :lastTs
      OR (SUBMITTED_ON = :lastTs AND APP_ID < :lastId) )
ORDER BY SUBMITTED_ON DESC, APP_ID DESC
FETCH FIRST 20 ROWS ONLY;

-- Supporting index (equality column first, then the sort columns)
CREATE INDEX APP.IX_APP_DIST_SEEK
  ON APP.APPLICATION (DISTRICT_ID, SUBMITTED_ON DESC, APP_ID DESC);

-- For comparison, OFFSET paging (DB2 LUW 11.1+ / z/OS 12+): reads and discards 100,000 rows
-- SELECT ... ORDER BY SUBMITTED_ON DESC, APP_ID DESC OFFSET 100000 ROWS FETCH FIRST 20 ROWS ONLY;`,expl:"<p><b>Approach:</b> instead of telling DB2 to skip N rows, remember where the last page ended and seek to it with the index. Cost per page stays roughly constant, while OFFSET cost grows with the page number.</p><p><b>Ties:</b> <code>SUBMITTED_ON</code> isn't unique, so <code>APP_ID</code> is the tie-breaker; without it rows with the same timestamp can be skipped or repeated. The <code>OR</code> form is written out explicitly because it's portable; check the access plan to ensure it uses a range scan on the index.</p><p><b>NULLs:</b> keep sort columns NOT NULL, otherwise the comparison skips NULL rows.</p><p><b>Trade-offs:</b> no \"jump to page 57\"; ideal for infinite scroll, \"next/previous\" and APIs with a <code>cursor</code> token (encode the last key, e.g. base64). In EF Core: <code>.Where(a =&gt; a.SubmittedOn &lt; t || (a.SubmittedOn == t &amp;&amp; a.AppId &lt; id)).OrderByDescending(...).ThenByDescending(...).Take(20)</code>.</p><p class=\"note\">Hinglish: OFFSET = har baar shuru se ginti karke aage badhna. Keyset = bookmark lagao aur seedha wahan se padho. Tie-breaker (APP_ID) zaroori hai.</p>"}}]},
yourTurn:["Is lazy loading enabled by default in EF Core? What do you need to turn it on?","What does AsSplitQuery solve, and what does it cost?","Which EF Core API would you use to mark 20,000 expired applications in one statement, and what is its caveat?","DB2 has no rowversion type. Name two ways to implement an optimistic concurrency token.","Scenario: a dashboard shows each district with its application count and latest payment, and it runs 75 queries per page load. How do you find and fix it?"],
yourTurnAns:["No. Install Microsoft.EntityFrameworkCore.Proxies and call UseLazyLoadingProxies (with virtual navigation properties), or inject ILazyLoader into entities.","It avoids cartesian explosion when including multiple collections by running one query per collection. Costs: more round trips and possible inconsistency between queries without a suitable transaction.","ExecuteUpdate/ExecuteUpdateAsync (EF Core 7+). It bypasses the change tracker, SaveChanges and concurrency tokens, so tracked entities in memory aren't updated.","An integer or timestamp column marked IsConcurrencyToken and changed by the application on every save, or a DB2 ROW CHANGE TIMESTAMP column (GENERATED ALWAYS FOR EACH ROW ON UPDATE) that DB2 maintains automatically, mapped as a concurrency token.","Log the SQL for the request and confirm the repeated per-district statements (N+1). Replace the loop with a single projection that groups by district and computes COUNT and MAX in SQL, use AsNoTracking, add indexes on the FK columns, and verify the page now runs one or two queries."],
revision:["Eager = Include/ThenInclude; lazy = on access (EF6 default, EF Core opt-in); explicit = Entry().Collection().Load().","N+1 = 1 list query + 1 per row; detect by repeated SQL in logs; fix with Include or projection.","Read-only screens: projection with Select + AsNoTracking.","AsNoTrackingWithIdentityResolution (EF Core 5+) = no tracking but one instance per row.","Multiple collection Includes → cartesian explosion → AsSplitQuery (EF Core 5+).","Bulk set-based changes: ExecuteUpdate/ExecuteDelete (EF Core 7+), bypassing the tracker.","Optimistic concurrency: token in WHERE, 0 rows → DbUpdateConcurrencyException; DB2 has no rowversion.","Store wins = reload; client wins = copy DB values into OriginalValues and retry.","DbContext is already a Unit of Work; prefer specific repositories returning DTOs, never leak IQueryable.","Large tables: keyset pagination with a unique tie-breaker beats OFFSET."]};
