/* Day 44 */
DAYS[44]={title:"Weak-areas drill",week:"Week 7 · Final week",
chips:["Most-fumbled C#","MVC & Core order","DI captive","NULLs & ranking","Isolation & indexes","Security & REST"],
concepts:`
<h2>Day 43 recap (2 minute)</h2>
<ul><li>ASP.NET Core: body stream ek baar padha jaata hai (EnableBuffering), BackgroundService mein scope khud banao.</li><li>Auth: officer district check = resource-based authorization handler.</li><li>API: 201 + Location, 409 conflict, idempotency key + unique constraint.</li><li>EF Core: AsNoTracking for reads, projection for N+1, DB2 pe concurrency ke liye VERSION column.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Drill kya hai</h3>
<p>Aaj ke 18 sawaal woh hain jo interview mein <b>sabse zyada poochhe jaate hain</b> aur jin pe log <b>sabse zyada atakte hain</b>. Aisa nahi ki log jawab nahi jaante — woh ek chhota sa trap miss kar dete hain (jaise NOT IN with NULL, ya UseAuthorization ka order). Har sawaal ke <code>tip</code> mein woh <b>fumble</b> clearly likha hai.</p>
<p><b>Analogy:</b> Driving test mein log gaadi chala lete hain, lekin reverse parking ya signal dena bhool jaate hain — fail wahin hote hain. Aaj sirf woh reverse parking practice karni hai.</p>
<h3>Drill kaise chalayein (timing)</h3>
<ul><li><b>Round 1 (35 min):</b> har sawaal pe <b>30–40 second</b> ka crisp jawab bolo. Pehli line mein seedha answer, phir ek example. Lamba lecture nahi.</li><li><b>Round 2 (15 min):</b> sirf tips padho aur khud se poochho: "kya maine yeh fumble kiya?"</li><li><b>Round 3 (shaam ko, 15 min):</b> jo sawaal galat gaye, unhe phir se bolo. Ek din mein do baar dohraana yaad rakhne ke liye bahut asardaar hai.</li><li>Coding (C87, C88) aur SQL (S87, S88): 40 minute, notepad pe.</li></ul>
<h3>Scoring rubric (har sawaal 0–3)</h3>
<ul><li><b>1 point:</b> pehli 10 second mein sahi core answer.</li><li><b>1 point:</b> fumble avoid kiya (tip wala trap khud bola).</li><li><b>1 point:</b> ek concrete example ya code line di.</li></ul>
<p>Total 54 mein se <b>45+</b> = bahut badhiya. Jin sawaalon pe 0 ya 1 aaya, unhe ek index card pe likho (sawaal ek taraf, fumble doosri taraf) aur kal interview se pehle sirf woh cards dekho.</p>
<h3>Crisp answer ka formula</h3>
<p><b>Definition (1 line) → difference/trap (1 line) → example (1 line) → kab kya use karein (1 line).</b> Agar interviewer aur sunna chahega to khud follow-up poochhega. Lamba bolne se galti ka chance badhta hai.</p>`,
qa:[
{t:"IEnumerable vs IQueryable: what's the difference, and how does it cause performance bugs?",s:0,
a:"IQueryable builds an expression tree that a provider like Entity Framework translates into SQL, so filters, sorting and paging run in the database. IEnumerable runs LINQ in memory over objects that are already loaded. The classic bug is a repository method returning IEnumerable from a DbSet: the caller then adds Where and Take, but by then the whole table has been pulled into memory. I keep queries as IQueryable inside the data layer, apply filters and paging there, and return a materialised list or DTOs.",
h:"IQueryable = order abhi kitchen (database) mein ja raha hai, jo chahiye wahi banega. IEnumerable = poora khaana table pe aa gaya, ab plate mein se chhaant rahe ho. Galat jagah IEnumerable = poori table memory mein.",
c:`// Bug: whole APPLICATION table loaded, then filtered in memory
IEnumerable<Application> All() => db.Applications;
var top = repo.All().Where(a => a.Status == "PEND").Take(20).ToList();

// Fix: filter and page in SQL
var top2 = db.Applications.Where(a => a.Status == "PEND")
             .OrderBy(a => a.Id).Take(20).ToList();`,
f:["What happens if Where calls a custom C# method on an IQueryable in EF Core 3+? (Throws a translation error, except in the final Select, which can run on the client.)","Is IQueryable always better? (No; it leaks query logic upward and can be enumerated twice.)"],
tip:"Fumble: sirf \"IQueryable lazy hai, IEnumerable nahi\" bolna — dono deferred hain! Asli fark: kahan chalta hai (DB vs memory)."},
{t:"An MVC 5 action calls an async service method with .Result and the request hangs forever. Explain exactly why.",s:1,
a:"In classic ASP.NET, each request has a SynchronizationContext that allows only one thread in at a time. The action blocks the request thread on .Result. Inside the service, await captured that context, so when the awaited work finishes, the continuation must run on the same context, but the context is occupied by the blocked thread. Each waits for the other: a deadlock. The real fix is async all the way: make the action async Task<ActionResult> and await the call. ConfigureAwait(false) inside the library avoids it too, but it's a mitigation, not the design.",
h:"Ek hi darwaza hai (context). Request thread darwaze pe khade ho ke wait kar raha hai (.Result). Andar ka kaam khatam hua aur bahar aane ke liye usi darwaze ka intezaar — dono ek doosre ko rok rahe hain.",
c:`// Deadlocks in MVC 5
public ActionResult Details(int id) {
    var app = _svc.GetAsync(id).Result;      // blocks the request thread
    return View(app);
}
// Fix: async all the way
public async Task<ActionResult> Details(int id) {
    var app = await _svc.GetAsync(id);
    return View(app);
}`,
f:["Does the same code deadlock in ASP.NET Core? (No, there's no SynchronizationContext, but blocking still wastes thread-pool threads and can cause starvation under load.)","Is .GetAwaiter().GetResult() safer? (It unwraps the exception instead of AggregateException, but it deadlocks the same way.)"],
tip:"Fumble: \"ConfigureAwait(false) laga do, fix ho gaya\" — asli fix async all the way hai. Aur Core mein deadlock nahi, starvation hota hai."},
{t:"In modern C#, interfaces can have default methods and static abstract members. So what is still different from an abstract class?",s:0,
a:"Interfaces still can't hold instance state: no instance fields and no constructors, so default methods can only work through other interface members. An abstract class can have protected fields, constructors that enforce invariants, and non-public members that derived classes share. A class can inherit only one abstract class but implement many interfaces. Default interface methods need C# 8 and .NET Core 3.0 or later, and static abstract members need C# 11 and .NET 7, so on .NET Framework 4.8 none of this exists. I use interfaces for contracts and capabilities, and abstract classes for shared state and a template workflow.",
h:"Interface ab thoda code rakh sakta hai, lekin apna data (instance fields) aur constructor nahi. Abstract class ke paas apni tijori (state) hai. MVC 5 / .NET Framework projects mein yeh naye features chalte hi nahi.",
c:`public interface IFeeRule {
    decimal Rate { get; }
    decimal Calculate(decimal area) => area * Rate;   // C# 8+: default method, no fields
    static abstract string Code { get; }              // C# 11 / .NET 7+
}
public abstract class FeeRuleBase {
    protected readonly decimal MinFee;                 // state: only here
    protected FeeRuleBase(decimal minFee) => MinFee = minFee;
}`,
f:["Can a default interface method be called on a class reference? (No, only through the interface type unless the class implements it.)","What are static abstract members used for? (Generic math, e.g. T.Zero or operators in generic code.)"],
tip:"Fumble: \"interface mein implementation nahi hota\" (purana) ya \"ab dono same hain\" (galat). Version + state ka fark bolo."},
{t:"Session vs TempData: how long does each live and where is it stored?",s:0,
a:"Session is per user and lives across requests until it times out or is abandoned. In MVC 5 it's stored in-process by default, or in a state server or SQL Server. TempData isn't strictly one request: an item lives until it's read, and is removed at the end of the request that read it, which makes it ideal for the redirect-after-post pattern. Peek reads without marking it for deletion, and Keep retains it. In MVC 5, TempData is stored in Session by default, so it breaks if session is disabled. In ASP.NET Core, the default TempData provider is cookie-based.",
h:"Session = locker jo poori visit tak tumhara hai. TempData = chit jo padhte hi phat jaati hai (Peek se dekho to bachi rehti hai). MVC 5 mein TempData session ke andar hi rakha hota hai.",
c:`[HttpPost]
public ActionResult Submit(ApplicationVm vm) {
    var no = _svc.Save(vm);
    TempData["Msg"] = "Application " + no + " submitted";
    return RedirectToAction("Status");        // PRG pattern
}
public ActionResult Status() {
    var msg = TempData.Peek("Msg");           // read, but keep for next request
    return View();
}`,
f:["Why is InProc session a problem in a web farm? (Each server has its own memory; use sticky sessions or an out-of-process store.)","What's the size concern with cookie TempData in Core? (Cookies are limited to roughly 4 KB; keep messages small.)"],
tip:"Fumble: \"TempData sirf next request tak\" — galat, jab tak padha na jaaye tab tak. Aur MVC 5 mein TempData ka session pe depend hona."},
{t:"In what order do filters run in MVC 5 and in ASP.NET Core, and how do scope and Order affect it?",s:0,
a:"In MVC 5 the order is authentication filters, authorization filters, action filters around the action, then result filters around the result; exception filters run when something throws. In ASP.NET Core it's authorization, resource filters, model binding, action filters, then result filters, with exception filters handling exceptions from the action stage. Within one filter type, global filters run first, then controller, then action for the before stage, and the after stage runs in reverse, like nested layers. The Order property overrides scope: a lower Order runs first.",
h:"Filters pyaaz ki parton jaise hain: bahar wali parat (global) pehle khulti hai, andar wali (action) baad mein, aur wapas aate waqt ulta. Order number se line badal sakte ho.",
c:`// Global → Controller → Action on the way in, reverse on the way out:
// Global.OnActionExecuting
//   Controller.OnActionExecuting
//     Action.OnActionExecuting
//       [action runs]
//     Action.OnActionExecuted
//   Controller.OnActionExecuted
// Global.OnActionExecuted`,
f:["Where does model binding happen relative to resource filters in Core? (After resource filters, before action filters.)","Do Core exception filters catch exceptions thrown while executing the result? (No; use exception-handling middleware as the safety net.)"],
tip:"Fumble: \"Executed bhi same order mein chalta hai\" — nahi, reverse. Aur exception filter ko sab kuch pakadne wala samajhna."},
{t:"After a refactor, every request to an [Authorize] API returns 401 even with a valid JWT, and CORS preflight calls fail. What would you check first?",s:1,
a:"Middleware order in Program.cs. UseAuthentication must come before UseAuthorization, otherwise the user is never populated from the token and authorization sees an anonymous user, which gives 401. CORS must come after UseRouting and before UseAuthentication and UseAuthorization, otherwise preflight OPTIONS requests, which carry no token, get rejected before CORS can answer them. The usual safe order is exception handler, HSTS, HTTPS redirection, static files, routing, CORS, authentication, authorization, then endpoints. Then I'd check the token itself: issuer, audience, expiry, and clock skew.",
h:"Middleware ek line mein khade guard hain. Pehle pehchaan (authentication), phir permission (authorization). Ulta khada kiya to permission wala guard har kisi ko anjaan samajh ke 401 dega. CORS ka guard auth se pehle chahiye.",
c:`app.UseExceptionHandler("/error");
app.UseHsts();
app.UseHttpsRedirection();
app.UseStaticFiles();
app.UseRouting();
app.UseCors("PortalSpa");
app.UseAuthentication();     // who are you?
app.UseAuthorization();      // are you allowed?
app.MapControllers();`,
f:["Why should UseExceptionHandler be first? (So it can catch exceptions from every later middleware.)","Why is UseStaticFiles before authentication? (Public files are served without running auth; protected files need a different approach.)"],
tip:"Fumble: UseAuthorization ko UseAuthentication se pehle likhna, ya CORS ko auth ke baad. Order ratna nahi, reason ke saath samjhao."},
{t:"What is a captive dependency in ASP.NET Core DI, and how does it show up as a bug?",s:1,
a:"A captive dependency is when a longer-lived service holds a shorter-lived one, like a singleton taking a scoped DbContext or a transient in its constructor. The singleton is created once, so the injected object is effectively a singleton too. With a DbContext, that means one context shared across all requests and threads, giving random concurrency exceptions, stale data and growing memory. In the Development environment, scope validation throws for scoped-into-singleton. Transients aren't checked, so that case slips through silently. The fix is to align lifetimes, or inject IServiceScopeFactory and create a scope per operation.",
h:"Singleton jail hai jo kabhi khatam nahi hoti. Usme scoped ya transient object daal diya to woh bhi umr bhar ka qaidi ban gaya. Rule: lamba jeene wala chhote jeene wale ko constructor mein na le.",
c:`// Bug: CacheService is a singleton, DbContext is scoped
builder.Services.AddSingleton<MasterCacheService>();
public class MasterCacheService {
    public MasterCacheService(PortalDbContext db) { }   // captive DbContext
}
// Fix: create a scope when you need the database
public class MasterCacheService {
    private readonly IServiceScopeFactory _f;
    public MasterCacheService(IServiceScopeFactory f) => _f = f;
}`,
f:["Can a scoped service depend on a singleton? (Yes, the safe direction.)","How do you turn on scope validation outside Development? (ValidateScopes and ValidateOnBuild in the host's service provider options.)"],
tip:"Fumble: \"transient singleton mein inject karo to har baar naya milega\" — nahi, ek hi baar banta hai. Woh bhi captive hai."},
{t:"A report using NOT IN returns zero rows, but you know matching data exists. What's going on?",s:1,
a:"The subquery almost certainly returns a NULL. x NOT IN (1, 2, NULL) means x <> 1 AND x <> 2 AND x <> NULL, and comparing with NULL gives unknown, so the whole condition is never true and no rows come back. NOT EXISTS doesn't have this problem because it only checks whether a matching row exists. So for anti-joins I use NOT EXISTS, or filter NULLs out inside the subquery. For positive checks, IN and EXISTS usually give the same result, and modern optimizers often produce similar plans, though EXISTS stops at the first match.",
h:"NULL = \"pata nahi\". \"Kya x is list mein nahi hai?\" — list mein ek \"pata nahi\" hai, to jawab bhi \"pata nahi\" aata hai, aur WHERE sirf pakka true wali rows rakhta hai. NOT EXISTS is jhanjhat se door hai.",
c:`-- DB2 · Returns nothing if any PAYMENT.APP_ID is NULL
SELECT APP_ID FROM APPLICATION
WHERE APP_ID NOT IN (SELECT APP_ID FROM PAYMENT);

-- Safe: applications with no payment
SELECT A.APP_ID FROM APPLICATION A
WHERE NOT EXISTS (SELECT 1 FROM PAYMENT P WHERE P.APP_ID = A.APP_ID);`,
f:["Does IN have the same NULL problem? (No; x IN (1, NULL) is true when x = 1.)","What's a third way to write the anti-join? (LEFT JOIN ... WHERE P.APP_ID IS NULL.)"],
tip:"Fumble: EXISTS vs IN ko sirf performance ka sawaal samajhna. Asli trap NOT IN + NULL hai — yeh line pehle bolo."},
{t:"ROW_NUMBER vs RANK vs DENSE_RANK: what does each return for salaries 100, 90, 90, 80?",s:0,
a:"ROW_NUMBER gives 1, 2, 3, 4: unique numbers, and between the two 90s the order is arbitrary unless the ORDER BY has a tie-breaker. RANK gives 1, 2, 2, 4: ties share a rank, then it skips. DENSE_RANK gives 1, 2, 2, 3: ties share a rank, no gaps. So for the nth highest distinct salary I use DENSE_RANK, for top N per group where exactly N rows are needed I use ROW_NUMBER with a unique tie-breaker, and RANK for competition-style ranking where a tie pushes the next person down.",
h:"Race mein do log barabar aaye. RANK: dono second, agla fourth. DENSE_RANK: dono second, agla third. ROW_NUMBER: zabardasti 2 aur 3, chahe barabar hon.",
c:`-- DB2
SELECT SALARY,
       ROW_NUMBER() OVER (ORDER BY SALARY DESC, EMP_ID) AS RN,   -- 1,2,3,4
       RANK()       OVER (ORDER BY SALARY DESC)         AS RNK,  -- 1,2,2,4
       DENSE_RANK() OVER (ORDER BY SALARY DESC)         AS DRNK  -- 1,2,2,3
FROM EMPLOYEE;`,
f:["Which one would you use to delete duplicates? (ROW_NUMBER, keep RN = 1.)","Why add EMP_ID to ROW_NUMBER's ORDER BY? (Deterministic results across runs and pages.)"],
tip:"Fumble: nth highest ke liye ROW_NUMBER use karna (ties mein galat), aur ROW_NUMBER bina tie-breaker ke (har run mein alag result)."},
{t:"Clustered vs non-clustered index, and how does DB2's clustering index differ from SQL Server's clustered index?",s:0,
a:"In SQL Server, a clustered index is the table itself, stored in key order, so there's only one, and non-clustered indexes are separate structures pointing back to the rows. By default the primary key becomes clustered there. DB2 LUW tables are not stored inside an index. A CLUSTER index only asks DB2 to place new rows near rows with similar keys. Over time inserts break that order, the cluster ratio drops, and REORG restores it. You can have one clustering index per table, and the primary key isn't automatically the clustering one. For guaranteed clustering by dimensions, DB2 LUW has multidimensional clustering tables.",
h:"SQL Server clustered = kitaab khud page number ke order mein chhapi hai. DB2 clustering index = librarian ko bola \"nayi kitaabein isi order ke paas rakhna\" — koshish karta hai, lekin time ke saath bikhar jaati hain, REORG se phir sajao.",
c:`-- DB2 LUW
CREATE INDEX IX_APP_DIST_DT ON APPLICATION (DISTRICT_CODE, CREATED_DATE) CLUSTER;

-- After many inserts, restore physical order and refresh statistics
REORG TABLE PORTAL.APPLICATION INDEX PORTAL.IX_APP_DIST_DT;
RUNSTATS ON TABLE PORTAL.APPLICATION WITH DISTRIBUTION AND DETAILED INDEXES ALL;`,
f:["Which columns make a good clustering key? (Ones used in range scans, like district plus date, that the hot reports read together.)","How do you see clustering quality? (CLUSTERRATIO or CLUSTERFACTOR in the index statistics.)"],
tip:"Fumble: \"primary key hamesha clustered hota hai\" (sirf SQL Server ka default) aur DB2 clustering ko hamesha-sorted samajhna."},
{t:"Map DB2's isolation levels to the ANSI names, and say which problems each prevents.",s:0,
a:"DB2 has four. Uncommitted Read, UR, equals ANSI Read Uncommitted and allows dirty reads. Cursor Stability, CS, the default, equals Read Committed: no dirty reads, but a re-read row may change. Read Stability, RS, equals ANSI Repeatable Read: rows you read stay locked, but new phantom rows can appear. Repeatable Read, RR, equals ANSI Serializable: no phantoms either, at the cost of the most locking. In DB2 LUW, currently committed semantics let CS readers see the last committed version instead of waiting on writers, which reduces lock waits. You can override per statement with WITH UR, for example.",
h:"Naam ka jaal: DB2 ka RR asal mein ANSI ka Serializable hai, aur DB2 ka RS ANSI ka Repeatable Read. Upar jaate jaao, galat-padhna kam, locking zyada.",
c:`-- DB2 · Statement-level isolation
SELECT COUNT(*) FROM APPLICATION WHERE STATUS = 'PEND' WITH UR;   -- dashboard count

SELECT BALANCE FROM ACCOUNT WHERE ACCOUNT_ID = ? WITH RS;         -- keep read rows stable`,
f:["What's a phantom read? (A re-run query returns new rows inserted by another transaction.)","Where else can isolation be set? (Package bind option, connection or CURRENT ISOLATION special register.)"],
tip:"Fumble: DB2 RR ko ANSI Repeatable Read bol dena. Yeh naming trap interviewer jaan-boojh ke poochhte hain."},
{t:"Your code uses parameterised queries everywhere, but a penetration test still found SQL injection in a report's sort option. How?",s:1,
a:"Parameters only protect values. Identifiers like column names, table names and the ASC or DESC keyword can't be parameters, so developers often concatenate the sort column from the query string, and that's the hole. The fix is a whitelist: map allowed sort keys to fixed column names and reject anything else. The same applies to stored procedures that build dynamic SQL by concatenation, which are still injectable. For LIKE searches, I pass the whole pattern as a parameter. And the application's database user should have only the privileges it needs.",
h:"Parameter sirf value ke liye hota hai, column ke naam ke liye nahi. Sort column URL se seedha jod diya to wahi darwaza khula reh gaya. Allowed list (whitelist) se map karo.",
c:`private static readonly Dictionary<string, string> SortMap =
    new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase) {
        ["date"] = "CREATED_DATE", ["status"] = "STATUS", ["no"] = "APPLICATION_NO" };

string col = SortMap.TryGetValue(sort, out var c) ? c : "CREATED_DATE";
string dir = desc ? "DESC" : "ASC";
string sql = "SELECT APP_ID, STATUS FROM APPLICATION WHERE APPLICANT_NAME LIKE ? " +
             "ORDER BY " + col + " " + dir + " FETCH FIRST 50 ROWS ONLY";
cmd.Parameters.Add(new DB2Parameter("name", "%" + term + "%"));`,
f:["Are stored procedures automatically safe? (Only if they don't concatenate inputs into dynamic SQL.)","Does an ORM remove the risk? (Mostly, but raw SQL methods like FromSqlRaw with concatenation are still vulnerable.)"],
tip:"Fumble: \"parameters use karte hain, to injection impossible hai\" bolna. Identifier injection aur dynamic SQL in procs bolo."},
{t:"Where should a browser app store a JWT: localStorage or a cookie? Defend your choice.",s:1,
a:"localStorage is readable by any JavaScript on the page, so a single XSS bug lets an attacker steal the token and use it from anywhere until it expires. An HttpOnly, Secure, SameSite cookie can't be read by JavaScript, so it can't be stolen that way, but the browser sends it automatically, so I need CSRF protection through SameSite and antiforgery tokens. For a server-rendered or same-site app, I prefer the HttpOnly cookie. For a SPA, a backend-for-frontend that keeps tokens on the server is the safest pattern. In every case: short-lived access tokens, refresh token rotation, and strong XSS defences.",
h:"localStorage = chaabi table pe rakhi hai, koi bhi script utha le. HttpOnly cookie = chaabi tijori mein hai, script nahi utha sakti, lekin browser khud use karta hai, isliye CSRF se bachao chahiye. XSS hua to dono mein nuksaan hai, bas kam ya zyada.",
c:`Response.Cookies.Append("access_token", token, new CookieOptions
{
    HttpOnly = true,                 // not readable by JS
    Secure = true,                   // HTTPS only
    SameSite = SameSiteMode.Strict,  // not sent on cross-site requests
    Expires = DateTimeOffset.UtcNow.AddMinutes(15)
});`,
f:["Does an HttpOnly cookie make XSS harmless? (No; injected script can still make requests as the user, it just can't steal the token.)","How do you revoke a JWT early? (Short expiry plus refresh token revocation, or a deny-list checked on sensitive actions.)"],
tip:"Fumble: \"localStorage safe hai kyunki HTTPS hai\" ya \"cookie hai to koi risk nahi\". Trade-off (XSS vs CSRF) clearly bolo."},
{t:"PUT vs PATCH: what's the real difference, and what goes wrong with a naive PATCH?",s:0,
a:"PUT replaces the whole resource with the representation sent, and it's idempotent: sending it twice leaves the same state. Fields you leave out are reset, not preserved. PATCH applies a partial change and isn't guaranteed to be idempotent, for example an operation that appends to a list. The naive bug is binding PATCH to a normal DTO: a missing field and an explicit null both arrive as null, so you can't tell 'don't change' from 'clear this value'. Standard formats solve that: JSON Merge Patch, where null means remove, or JSON Patch, a list of operations like replace and add.",
h:"PUT = poora form dobara bharo, jo khaali chhoda woh khaali ho jaayega. PATCH = sirf ek field badlo. Lekin simple DTO mein \"bheja nahi\" aur \"null bheja\" ek jaise dikhte hain — yahi trap hai.",
c:`PUT /api/applications/42          (full replace)
{ "mobile": "9876543210", "email": null, "address": "..." }

PATCH /api/applications/42        (JSON Patch, application/json-patch+json)
[ { "op": "replace", "path": "/mobile", "value": "9876543210" } ]`,
f:["Is POST idempotent? (No; use an idempotency key if retries matter.)","Which status code for a successful PATCH with no body? (204.)"],
tip:"Fumble: \"PUT update ke liye, PATCH bhi update ke liye\" — itna kaafi nahi. Full replace vs partial aur null ka confusion bolo."},
{t:"An MVC 5 page using EF6 is slow, and the SQL log shows hundreds of small queries, one per row, fired from the Razor view. Explain and fix.",s:1,
a:"That's N+1 caused by lazy loading. In EF6, virtual navigation properties are lazily loaded by default, so when the view loops over applications and touches item.Applicant.Name, each row fires its own query. If the context was disposed before the view ran, you'd get an ObjectDisposedException instead. The fix is to shape the data in the controller: project into a view model with Select, or use Include for the needed navigation, and pass the view a materialised list. The view should never trigger database calls. The same problem happens with ADO.NET when code calls a stored procedure inside a loop; there, return the joined data in one call.",
h:"View mein loop chala, har row pe item.Applicant.Name likha, aur EF chupke se har baar DB gaya. Controller mein hi poora data ek query mein laao (projection), view ko sirf dikhana chahiye.",
c:`// Controller: one query, no lazy loading in the view
var model = db.Applications
    .Where(a => a.DistrictCode == district)
    .Select(a => new ApplicationRowVm {
        AppNo = a.ApplicationNo,
        ApplicantName = a.Applicant.Name,
        Status = a.Status })
    .ToList();
return View(model);`,
f:["How do you turn off lazy loading in EF6? (Configuration.LazyLoadingEnabled = false, or don't mark navigations virtual.)","Why not just Include everything? (It loads columns and rows you don't need and can multiply rows across collections.)"],
tip:"Fumble: sirf \"Include laga do\" bolna, ya lazy loading globally band karke views ko null navigation pe crash karwana. Projection best answer hai."},
{t:"Why is async void dangerous, and where is it acceptable?",s:0,
a:"An async void method can't be awaited, so the caller doesn't know when it finishes and can't catch its exceptions. An exception thrown inside goes straight to the SynchronizationContext or thread pool, which in many hosts crashes the process or is silently lost. In classic ASP.NET it can also fail with 'an asynchronous operation cannot be started at this time' errors. The only legitimate use is event handlers, where the signature is fixed. Everywhere else, return Task. For fire-and-forget work like sending an email after submission, use a queue or a background service, not async void.",
h:"async void = aisa kaam jiska koi hisaab nahi: kab khatam hua, fail hua ya nahi, kisi ko pata nahi. Error aaya to seedha process gira sakta hai. Sirf button-click jaise event handlers mein chalega.",
c:`// Bad: exception escapes, caller can't await
public async void SendReceiptEmail(int appId) { await _mail.SendAsync(appId); }

// Good
public async Task SendReceiptEmailAsync(int appId) { await _mail.SendAsync(appId); }

// Fire-and-forget in Core: hand off to a queue consumed by a BackgroundService
await _emailQueue.Writer.WriteAsync(appId);   // System.Threading.Channels`,
f:["What about an async lambda passed to a parameter of type Action? (It becomes async void; prefer overloads taking Func<Task>.)","What does Task.Run inside a web request do? (Uses another thread-pool thread; it doesn't make the request faster and work can be lost on recycle.)"],
tip:"Fumble: fire-and-forget ke liye async void ko \"shortcut\" batana. Event handler ka exception bolna mat bhoolna."},
{t:"To stop two users getting the same application number, a developer wrapped the generation code in a static lock. It worked in testing but duplicates appear in production. Why?",s:1,
a:"A lock is a Monitor on an object in one process's memory, so it only serialises threads inside that one app instance. In production there are probably multiple servers in a web farm, or the IIS app pool runs more than one worker process, so each instance has its own lock and they don't see each other. Also, you can't await inside a lock; that's compiler error CS1996, so async code needs SemaphoreSlim, which is still per-process. The correct fix is to let the database generate the number with a DB2 sequence or identity, and back it up with a unique constraint.",
h:"Static lock sirf ek ghar ka taala hai. Production mein kai ghar (servers) hain, har ek ka apna taala. Number database se lo (sequence) — woh sabke liye ek hi counter hai.",
c:`-- DB2
CREATE SEQUENCE APP_NO_SEQ START WITH 1 INCREMENT BY 1 NO CYCLE CACHE 20;

SELECT 'RJ-' || VARCHAR_FORMAT(CURRENT DATE, 'YYYY') || '-' ||
       LPAD(TRIM(CHAR(NEXT VALUE FOR APP_NO_SEQ)), 7, '0') AS APPLICATION_NO
FROM SYSIBM.SYSDUMMY1;

ALTER TABLE APPLICATION ADD CONSTRAINT UQ_APP_NO UNIQUE (APPLICATION_NO);`,
f:["Why might sequence numbers have gaps? (Cached values are lost on restart and rolled-back transactions don't return numbers.)","When do you still need an in-process async lock? (Protecting in-memory state, e.g. refreshing a cache, with SemaphoreSlim.)"],
tip:"Fumble: lock ko distributed problem ka solution samajhna. \"lock is per process\" aur \"can't await inside lock\" — dono bolo."},
{t:"A department headcount report shows 1 employee for departments that actually have none. The query uses LEFT JOIN and COUNT(*). What's wrong?",s:1,
a:"COUNT(*) counts rows, and a LEFT JOIN produces one row for an unmatched department, with NULLs on the employee side. So that department counts as 1. COUNT on a column from the right table, like COUNT(E.EMP_ID), skips NULLs and correctly gives 0. Related trap: COUNT(column) ignores NULLs in general, so COUNT(EMAIL) isn't the number of employees. And conditions on aggregates go in HAVING, while row filters go in WHERE, before grouping.",
h:"LEFT JOIN khaali department ke liye bhi ek row banata hai (NULL employee ke saath). COUNT(*) us row ko bhi gin leta hai. COUNT(E.EMP_ID) NULL ko nahi ginta — 0 aayega.",
c:`-- DB2 · Wrong: empty departments show 1
SELECT D.DEPT_NAME, COUNT(*) AS HEADCOUNT
FROM DEPARTMENT D LEFT JOIN EMPLOYEE E ON E.DEPT_ID = D.DEPT_ID
GROUP BY D.DEPT_NAME;

-- Right
SELECT D.DEPT_NAME, COUNT(E.EMP_ID) AS HEADCOUNT
FROM DEPARTMENT D LEFT JOIN EMPLOYEE E ON E.DEPT_ID = D.DEPT_ID
GROUP BY D.DEPT_NAME
HAVING COUNT(E.EMP_ID) < 5;          -- small departments only`,
f:["What does SUM return for a group with only NULLs? (NULL, not 0; wrap with COALESCE.)","Can you rely on a SELECT alias in HAVING in DB2? (Not portably; repeat the expression or wrap it in a subquery.)"],
tip:"Fumble: COUNT(*) aur COUNT(col) ko same samajhna. LEFT JOIN + COUNT(*) wala bug real reports mein bahut milta hai."}
],
coding:[
{t:"C87 · Longest substring without repeating characters",p:"Given a string, return the <b>length</b> (and the substring itself) of the longest substring with all distinct characters. Examples: <code>\"abcabcbb\"</code> → 3 (<code>\"abc\"</code>), <code>\"bbbbb\"</code> → 1, <code>\"pwwkew\"</code> → 3 (<code>\"wke\"</code>), <code>\"\"</code> → 0. Aim for O(n).",hint:"Sliding window: do pointer, left aur right. Har character ka last index Dictionary mein rakho. Repeat mile to left ko us repeat ke aage kood do — kabhi peeche nahi.",
sol:{code:`public static (int Length, string Value) LongestUnique(string s)
{
    if (string.IsNullOrEmpty(s)) return (0, string.Empty);

    var lastIndex = new Dictionary<char, int>();
    int left = 0, bestLen = 0, bestStart = 0;

    for (int right = 0; right < s.Length; right++)
    {
        char c = s[right];
        if (lastIndex.TryGetValue(c, out int prev) && prev >= left)
            left = prev + 1;                 // jump past the earlier copy

        lastIndex[c] = right;

        int len = right - left + 1;
        if (len > bestLen) { bestLen = len; bestStart = left; }
    }
    return (bestLen, s.Substring(bestStart, bestLen));
}
// LongestUnique("abcabcbb") -> (3, "abc")
// LongestUnique("abba")     -> (2, "ab")  // prev >= left check matters here`,expl:"<p><b>Complexity:</b> O(n) time: each index is visited once by <code>right</code>, and <code>left</code> only moves forward. Space is O(k) for k distinct characters (bounded by the alphabet).</p><p><b>Common mistakes:</b> the brute force O(n³) or O(n²) with a HashSet per start; moving <code>left</code> backwards when the repeated character's old index is already outside the window (the <code>prev &gt;= left</code> check; test with <code>\"abba\"</code>); off-by-one in <code>right - left + 1</code>; and forgetting the empty string.</p><p><b>How to present:</b> mention the brute force in one line, then \"I'll keep a window with no repeats and the last index of each character. When I see a repeat inside the window, I move the left edge just past it.\" Walk through <code>\"pwwkew\"</code> on paper. If the input is limited to ASCII, an <code>int[128]</code> array is faster than a dictionary.</p><p class=\"note\">Hinglish: Ek khidki (window) jisme koi character dobara nahi. Repeat aaya to khidki ka left kinara repeat ke aage le jao. Har step pe sabse badi khidki yaad rakho.</p>"}},
{t:"C88 · Check if an array is sorted and rotated",p:"Chosen problem: given an int array, return <code>true</code> if it is a <b>non-decreasing sorted array rotated</b> some number of positions (zero rotations counts). Duplicates are allowed. Examples: <code>{3,4,5,1,2}</code> → true, <code>{2,1,3,4}</code> → false, <code>{1,1,1}</code> → true, <code>{1,2,3}</code> → true. Bonus: return the rotation point (index of the smallest element's start).",hint:"Array ko circle samjho. Sorted-rotated array mein \"neeche girne\" wali jagah (a[i] &gt; a[i+1]) zyada se zyada EK hoti hai, last se first tak ka jump bhi gino.",
sol:{code:`public static bool IsSortedAndRotated(int[] a)
{
    if (a == null) throw new ArgumentNullException(nameof(a));
    int n = a.Length, drops = 0;

    for (int i = 0; i < n; i++)
    {
        if (a[i] > a[(i + 1) % n])          // wrap-around compares last with first
            if (++drops > 1) return false;
    }
    return true;                             // 0 drops: all equal; 1 drop: rotated sorted
}

// Bonus: rotation point (start of the original sorted array), -1 if not valid
public static int RotationPoint(int[] a)
{
    int n = a.Length, point = 0, drops = 0;
    for (int i = 0; i < n; i++)
    {
        if (a[i] > a[(i + 1) % n])
        {
            drops++;
            point = (i + 1) % n;
        }
    }
    return drops <= 1 ? point : -1;
}
// {3,4,5,1,2} -> true, point 3   {2,1,3,4} -> false   {1,2,3} -> true, point 0`,expl:"<p><b>Complexity:</b> O(n) time, O(1) space.</p><p><b>Why it works:</b> a sorted array has no drops between neighbours. Rotating it creates exactly one drop, at the join between the old end and the old start. Comparing the last element with the first (the <code>% n</code>) covers the wrap-around: <code>{1,2,3}</code> has its single drop at 3 → 1, which is fine. Two or more drops means it can't be one rotated sorted run. All-equal arrays have zero drops and are valid.</p><p><b>Common mistakes:</b> forgetting the wrap-around comparison (then <code>{2,1,3,4}</code> looks valid with one inner drop, but 4 → 2 is a second drop); using <code>&gt;=</code> so duplicates count as drops; and actually rotating or sorting the array (O(n log n), unnecessary). Empty and single-element arrays return true.</p><p><b>How to present:</b> \"Think of the array as a circle. A rotated sorted array goes up all the way round except one step down.\" Then trace <code>{3,4,5,1,2}</code> and <code>{2,1,3,4}</code>. Follow-up you may get: search in a rotated sorted array in O(log n) with a modified binary search.</p><p class=\"note\">Hinglish: Array ko gol ghera samjho. Seedhi chadhai hai, bas ek jagah neeche girna allowed hai (jahan ghumaya tha). Do jagah gira to galat.</p>"}}],
sql:{schema:`-- DB2
CREATE TABLE APPLICATION_STAGING (
  STG_ID         BIGINT NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APPLICATION_NO VARCHAR(20) NOT NULL,
  MOBILE         CHAR(10),
  STATUS         VARCHAR(20),
  UPDATED_AT     TIMESTAMP NOT NULL
);
CREATE INDEX IX_STG_APPNO ON APPLICATION_STAGING (APPLICATION_NO, UPDATED_AT);

CREATE TABLE ACCOUNT_TXN (
  TXN_ID     BIGINT NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ACCOUNT_ID INTEGER NOT NULL,
  TXN_DATE   DATE NOT NULL,
  TXN_TYPE   CHAR(2) NOT NULL CHECK (TXN_TYPE IN ('CR', 'DR')),
  AMOUNT     DECIMAL(12,2) NOT NULL CHECK (AMOUNT > 0)
);
CREATE INDEX IX_TXN_ACC_DT ON ACCOUNT_TXN (ACCOUNT_ID, TXN_DATE, TXN_ID);`,
items:[
{t:"S87 · Delete duplicates keeping the latest by timestamp (one statement, DB2)",p:"<code>APPLICATION_STAGING</code> received the same <code>APPLICATION_NO</code> several times from a nightly feed. In <b>one DELETE statement</b>, keep only the row with the latest <code>UPDATED_AT</code> per application number. If two rows share the latest timestamp, keep the one with the highest <code>STG_ID</code>.",
sol:{code:`-- DB2 LUW · Approach 1: delete from a fullselect with ROW_NUMBER
DELETE FROM (
    SELECT ROW_NUMBER() OVER (PARTITION BY APPLICATION_NO
                              ORDER BY UPDATED_AT DESC, STG_ID DESC) AS RN
    FROM APPLICATION_STAGING
) AS T
WHERE RN > 1;

-- Approach 2 (portable, also fine on z/OS): delete if a "newer" row exists
DELETE FROM APPLICATION_STAGING S
WHERE EXISTS (
    SELECT 1 FROM APPLICATION_STAGING N
    WHERE N.APPLICATION_NO = S.APPLICATION_NO
      AND (N.UPDATED_AT > S.UPDATED_AT
           OR (N.UPDATED_AT = S.UPDATED_AT AND N.STG_ID > S.STG_ID))
);

-- Check first (always run this before a mass delete)
SELECT APPLICATION_NO, COUNT(*) FROM APPLICATION_STAGING
GROUP BY APPLICATION_NO HAVING COUNT(*) > 1;`,expl:"<p><b>Approach 1:</b> DB2 LUW lets you DELETE from a fullselect when each result row maps back to one base-table row. ROW_NUMBER numbers the copies per application number, newest first, and everything after row 1 is deleted. <code>STG_ID DESC</code> is the tie-breaker; without it, which copy survives a timestamp tie is unpredictable.</p><p><b>Approach 2:</b> a row is deleted if another row for the same number is newer, or equally new with a higher ID. That leaves exactly one survivor per group. It works on most databases (in MySQL you'd need a join-delete). The <code>(APPLICATION_NO, UPDATED_AT)</code> index makes the EXISTS probe cheap.</p><p><b>NULLs:</b> <code>UPDATED_AT</code> is NOT NULL here. If it could be NULL, decide whether NULL means oldest and add <code>NULLS LAST</code> or a COALESCE, because DB2 sorts NULL as the highest value.</p><p><b>Safety:</b> run the SELECT first, take a backup or copy of the rows, and on a big table delete in committed batches to avoid log-full (SQL0964C) and lock escalation. Then add a unique constraint so it can't happen again.</p><p class=\"note\">Hinglish: Har application number ke copies ko number do, sabse naya 1. Jo 1 nahi, woh delete. Tie ke liye STG_ID, warna kaunsa bachega pata nahi.</p>"}},
{t:"S88 · Running balance per account, reset every financial year (April–March)",p:"From <code>ACCOUNT_TXN</code>, show every transaction with a running balance per account, where <code>CR</code> adds and <code>DR</code> subtracts. The balance <b>restarts at zero on 1 April</b> each year (Indian financial year April–March). Show the FY label like <code>2024-25</code>. Several transactions can fall on the same date.",
sol:{code:`-- DB2
WITH T (TXN_ID, ACCOUNT_ID, TXN_DATE, TXN_TYPE, SIGNED_AMT, FY_START) AS (
    SELECT TXN_ID, ACCOUNT_ID, TXN_DATE, TXN_TYPE,
           CASE TXN_TYPE WHEN 'CR' THEN AMOUNT ELSE -AMOUNT END,
           YEAR(TXN_DATE) - CASE WHEN MONTH(TXN_DATE) < 4 THEN 1 ELSE 0 END
    FROM ACCOUNT_TXN
)
SELECT ACCOUNT_ID,
       TRIM(CHAR(FY_START)) || '-' || RIGHT(TRIM(CHAR(FY_START + 1)), 2) AS FIN_YEAR,
       TXN_DATE, TXN_ID, TXN_TYPE, SIGNED_AMT,
       SUM(SIGNED_AMT) OVER (PARTITION BY ACCOUNT_ID, FY_START
                             ORDER BY TXN_DATE, TXN_ID
                             ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS RUNNING_BALANCE
FROM T
ORDER BY ACCOUNT_ID, TXN_DATE, TXN_ID;`,expl:"<p><b>Approach:</b> the reset comes from the PARTITION, not from any special logic. Each financial year is identified by the calendar year it starts in: January to March belong to the previous year's FY, so <code>YEAR - 1</code> when the month is below 4. Partitioning by account <i>and</i> FY makes the running SUM restart on 1 April.</p><p><b>Ties:</b> several transactions on one date need <code>TXN_ID</code> in the ORDER BY and an explicit <code>ROWS</code> frame. With the default RANGE frame, all same-day rows would show the same end-of-day balance instead of a line-by-line balance.</p><p><b>Edge cases:</b> CR/DR sign handled once in the CTE, so the window stays simple. If the business wants an <i>opening balance</i> carried forward instead of zero, compute last year's closing balance per account and add it, which is a good follow-up to mention. Accounts with no transactions in a year simply have no rows.</p><p><b>Index use:</b> <code>(ACCOUNT_ID, TXN_DATE, TXN_ID)</code> matches the window's partition and order; the FY expression is derived, so add a <code>TXN_DATE</code> range filter when reporting one year.</p><p class=\"note\">Hinglish: Financial year ko ek number banao (Jan–Mar ko pichhle saal mein daalo). Account + FY se partition karo, to 1 April ko balance apne aap zero se shuru. Same din ki entries ke liye TXN_ID se order.</p>"}}]},
yourTurn:["Is IEnumerable<T> returned from a method that does 'yield return' executed when the method is called?","What's the difference between TempData.Keep() and TempData.Peek()?","Which is the default isolation level in DB2 and in SQL Server, and what does WITH UR do?","Why can't you write await inside a lock block, and what do you use instead?","Scenario: your report must show applications that have no matching record in an exclusion list table, and the list's column allows NULLs. Write the safe WHERE clause."],
yourTurnAns:["No. An iterator method doesn't run any of its body until the result is enumerated, and it re-runs on each enumeration. Argument validation inside it is also delayed unless you split it into a non-iterator wrapper.","Peek reads a value without marking it for deletion. Keep is called after a normal read (or with no key, for all values) to un-mark values so they survive into the next request.","Both default to the equivalent of Read Committed: Cursor Stability in DB2, Read Committed in SQL Server. WITH UR runs that single DB2 statement with uncommitted read, so it doesn't wait for row locks but can see uncommitted data.","A lock (Monitor) must be released by the same thread that took it, but code after await can resume on a different thread, so the compiler forbids it (CS1996). Use SemaphoreSlim(1,1) with await WaitAsync() and Release() in a finally block.","WHERE NOT EXISTS (SELECT 1 FROM EXCLUSION_LIST X WHERE X.APP_ID = A.APP_ID). Avoid NOT IN, because a single NULL in the list would make it return no rows."],
revision:["IQueryable runs in the DB, IEnumerable in memory; both are deferred.",".Result on async in MVC 5 = deadlock; go async all the way.","Interfaces still have no instance state or constructors; DIMs need C# 8 / .NET Core 3.0+.","TempData lives until read (Peek/Keep), stored in Session in MVC 5, cookies in Core.","Filters: in-stage global → controller → action, after-stage reversed; Order overrides.","Middleware: routing → CORS → authentication → authorization → endpoints.","Captive dependency: never inject scoped or transient into a singleton.","NOT IN + NULL = no rows; use NOT EXISTS.","DB2 RR = ANSI Serializable, RS = ANSI Repeatable Read; clustering index is best-effort, REORG restores it.","Parameters protect values, not identifiers: whitelist sort columns."]};
