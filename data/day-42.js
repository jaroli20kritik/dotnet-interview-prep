/* Day 42 */
DAYS[42]={title:"Full technical mock 1",week:"Week 7 · Final week",
chips:["Mock timing","Memory & async","LINQ & SOLID","MVC pipeline & security","DB2 joins, windows, locks","Production scenarios"],
concepts:`
<h2>Week 6 recap (2 minute)</h2>
<ul><li>JavaScript: closures, hoisting, promises aur jQuery AJAX — frontend sawaal mein bhi 1–2 round aate hain.</li><li>SDLC, Agile, Git branching, code review aur unit testing = "engineering maturity" dikhane ka mauka.</li><li>Project day: apna role, module aur data flow (UI → controller → DB2) 2 minute mein clearly bolna.</li><li>Scenario day + HR: slow page, slow query, prod bug ka structured approach — reproduce, measure, fix, prevent.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Mock kaise chalayein (timing)</h3>
<p>Aaj naya topic nahi padhna. Aaj <b>real interview simulate</b> karna hai. Ek shaant jagah, phone pe timer, aur recording on. Total <b>90 minute</b>:</p>
<ul><li>0–5 min: intro warmup (Q1).</li><li>5–35 min: C# deep dive (Q2–Q6).</li><li>35–55 min: ASP.NET MVC (Q7–Q10).</li><li>55–75 min: SQL / DB2 (Q11–Q14).</li><li>75–90 min: scenarios (Q15–Q18).</li><li>Phir alag se 40 min: 2 coding + 2 SQL, notepad pe, bina IDE ke.</li></ul>
<p>Har sawaal pe pehle sirf <b>question</b> padho, answer chhupa ke rakho. <b>Bol ke</b> jawab do, 45–60 second. Uske baad hi model answer kholo.</p>
<h3>Self-evaluation kaise karein</h3>
<p>Recording sun ke check karo: kya pehli line mein seedha answer tha? Kya ek example ya code diya? Kya "umm" aur repeat zyada tha? Follow-up (<code>f</code>) bhi khud se poochho — real interviewer wahi karta hai.</p>
<h3>Scoring rubric (har sawaal 0–4)</h3>
<ul><li><b>1 point — Correctness:</b> koi galat fact nahi (version, syntax, DB2 vs SQL Server).</li><li><b>1 point — Structure:</b> answer → reason → example, is order mein.</li><li><b>1 point — Depth:</b> ek nuance ya trade-off bola (jaise "Framework mein yeh, Core mein woh").</li><li><b>1 point — Delivery:</b> 60 second ke andar, confident, bina ratta-feel ke.</li></ul>
<p>Total 72 mein se: <b>58+</b> = ready, <b>45–57</b> = weak sawaal dobara karo, <b>45 se kam</b> = woh module Day 44 drill se pehle revise karo. Jin sawaalon pe 2 ya kam aaye, unhe ek list mein likho.</p>
<p><b>Analogy:</b> Mock ek net practice jaisa hai. Match se pehle bowler ko asli speed pe khelna padta hai, sirf video dekh ke batting nahi aati. Waise hi answer padhna aur answer bolna do alag skills hain.</p>`,
qa:[
{t:"Give me a two-minute overview of yourself and the project you're currently working on.",s:0,
a:"I'm a .NET developer with [X] years of experience, mainly on ASP.NET MVC with IBM DB2 for [type of] government portals. In my current project, [project name], citizens apply for [service] online, and officers process the applications through a multi-level workflow. I own [your module], which covers [two or three features]. Technically, it's MVC 5 on .NET Framework [4.x], with ADO.NET and stored procedures on DB2, and jQuery on the front end. Recently I [one real, specific contribution, such as optimising a slow report]. I'm now looking to work more on [ASP.NET Core / APIs].",
h:"Yeh warmup hai, lekin pehla impression yahin banta hai. Formula: kaun ho → project kya karta hai → aapka module → tech stack → ek real contribution → aage kya chahte ho. Placeholders apne sach se bharo, kuch bhi badha-chadha ke mat bolo.",
f:["What was the hardest bug in that module?","How many users or applications does the system handle? (Give a real, approximate figure only if you know it.)"],
tip:"Interviewer yahin se agle sawaal uthata hai, isliye jo bhi bolo uspe 3 follow-up jhel sako. Jo kaam aapne nahi kiya, woh mat bolo."},
{t:"Memory usage of your service keeps growing until the app pool recycles. How do you find a managed memory leak in .NET?",s:1,
a:"In .NET, a leak means objects stay reachable, so the GC can't collect them. The usual suspects are static collections or caches with no eviction, event handlers subscribed to a long-lived publisher and never removed, undisposed timers, and closures that capture large objects. To find it, I take two memory snapshots some time apart under load, using Visual Studio Diagnostic Tools or PerfView on .NET Framework, or dotnet-gcdump on .NET Core. Then I compare which types keep growing and follow their GC root path to see who is still holding them.",
h:"GC sirf unhi objects ko saaf karta hai jinka koi reference nahi bacha. Static list ya static event ek aisa khoonta hai jisse bandhe objects kabhi free nahi hote. Do snapshot lo, compare karo, aur dekho kaun sa type badhta ja raha hai aur kaun usse pakad ke baitha hai.",
c:`public static class StatusNotifier {
    public static event EventHandler StatusChanged;   // lives forever
}
public class ApplicationViewModel : IDisposable {
    public ApplicationViewModel() => StatusNotifier.StatusChanged += OnChanged; // leak
    private void OnChanged(object s, EventArgs e) { }
    public void Dispose() => StatusNotifier.StatusChanged -= OnChanged;       // fix
}`,
f:["What are GC generations and the Large Object Heap? (Gen 0/1/2; objects of 85,000 bytes or more go to the LOH, which is collected with Gen 2.)","Does calling GC.Collect() fix a leak? (No, reachable objects survive.)"],
tip:"\"GC root\" aur \"reachable\" words bolna zaroori hai. Common galti: leak ko unmanaged memory se confuse karna, ya GC.Collect() ko solution batana."},
{t:"What does ConfigureAwait(false) do, and when should you use it?",s:0,
a:"By default, await captures the current SynchronizationContext and resumes the rest of the method on it. ConfigureAwait(false) says I don't need to come back to that context, so the continuation can run on any thread-pool thread. In library code, I use it to avoid unnecessary context switches and the classic sync-over-async deadlock. In classic ASP.NET, the catch is that HttpContext.Current may not be available after such an await. ASP.NET Core has no SynchronizationContext, so it makes little difference in app code there, but it still matters for shared libraries.",
h:"await ke baad code wapas usi \"context\" pe chalta hai jahan se gaya tha — jaise UI thread ya classic ASP.NET request context. ConfigureAwait(false) bolta hai: wapas aane ki zarurat nahi, koi bhi thread chalega. Library ke liye achha hai, lekin MVC 5 mein uske baad HttpContext.Current pe bharosa mat karo.",
c:`// Shared library used by MVC 5 and a console job
public async Task<string> GetStatusAsync(int appId)
{
    var json = await _http.GetStringAsync("api/status/" + appId)
                          .ConfigureAwait(false);   // no context capture
    return Parse(json);
}`,
f:["Does ConfigureAwait(false) make code run in parallel? (No.)","Why is there no SynchronizationContext in ASP.NET Core? (The request isn't tied to a context; any thread-pool thread can continue it.)"],
tip:"Framework vs Core ka fark bolna is answer ko 4–5 saal wala banata hai. Galti: \"har jagah lagao\" bolna bina reason ke."},
{t:"You call three independent services for a dashboard. What's the difference between awaiting them one by one and using Task.WhenAll, and how are exceptions handled?",s:0,
a:"Awaiting them one by one runs them sequentially, so the total time is the sum of the three. If I start all three tasks first and then await Task.WhenAll, they run concurrently, and the total is roughly the slowest one. With WhenAll, await throws only the first exception, but the returned task's Exception property holds an AggregateException with all of them, so I log those if I need every failure. One caution: don't run parallel queries on the same DbContext or the same open DB2 connection, because they aren't thread-safe.",
h:"Ek-ek await = line mein khade ho ke teen counter pe kaam karwana. WhenAll = teen counter pe ek saath teen log bhejna. Exception mein await sirf pehla dikhata hai, baaki task.Exception mein milte hain.",
c:`var pendingTask = _apps.GetPendingCountAsync();
var paymentsTask = _payments.GetTodayTotalAsync();
var alertsTask  = _alerts.GetOpenAsync();

var all = Task.WhenAll(pendingTask, paymentsTask, alertsTask);
try { await all; }
catch {
    foreach (var ex in all.Exception.InnerExceptions) _log.Error(ex);
    throw;
}
var model = new Dashboard(pendingTask.Result, paymentsTask.Result, alertsTask.Result); // safe: already completed`,
f:["Is .Result safe after WhenAll completes? (Yes, the tasks are already finished, so it doesn't block.)","How would you limit concurrency for 500 calls? (SemaphoreSlim or Parallel.ForEachAsync in .NET 6+.)"],
tip:"\"First exception only\" wala nuance aur DbContext thread-safety — dono bolo, yahi interviewer sunna chahta hai."},
{t:"Explain LINQ deferred execution with a real bug it can cause.",s:1,
a:"Most LINQ operators like Where and Select don't run when you write them. They build a query that executes only when you enumerate it with foreach, ToList, Count and so on. Bugs come from that. If you enumerate an IQueryable twice, you hit the database twice. If a captured variable changes before enumeration, the query uses the new value. And an exception thrown inside the query appears later, far from where it was written. The fix is to materialise once with ToList when you need a stable snapshot.",
h:"LINQ query ek recipe hai, khaana nahi. Khaana tab banta hai jab aap enumerate karte ho. Recipe ko do baar use karoge to do baar khaana banega — yaani DB pe do query.",
c:`int minFee = 100;
var query = applications.Where(a => a.Fee > minFee); // not executed yet
minFee = 1000;                                        // changed before run
var list = query.ToList();      // uses 1000, not 100

var pending = db.Applications.Where(a => a.Status == "P");
if (pending.Any()) {                  // DB call 1
    foreach (var a in pending) { }    // DB call 2 (may see different rows)
}`,
f:["Which operators execute immediately? (ToList, ToArray, Count, First, Sum, Max...)","What does the 'possible multiple enumeration' warning mean?"],
tip:"Sirf definition nahi, ek bug example do. Do baar DB hit wala example sabse practical lagta hai."},
{t:"Give an example of a Liskov Substitution Principle violation you could see in real code, and how you'd fix it.",s:0,
a:"LSP says a subclass must be usable wherever its base type is expected without breaking callers. A common violation is a subclass that throws NotSupportedException for an inherited method. For example, a PaymentGateway base has Refund, but CashCounterPayment can't refund online, so it throws. Any code looping over gateways and calling Refund now breaks. The fix is to split the contract: keep IPayment for pay, and add a separate IRefundable that only refundable gateways implement. The caller then asks for exactly what it needs.",
h:"Base class ka wada hai ki Refund chalega. Child ne kaha \"main nahi karunga\" aur exception phenk diya — yeh wada todna hai. Contract ko chhote interfaces mein todo, taaki jo kar sakta hai wahi implement kare.",
c:`public interface IPayment    { Task PayAsync(decimal amount); }
public interface IRefundable { Task RefundAsync(string txnId); }

public class OnlineGateway : IPayment, IRefundable { /* both */ }
public class CashCounterPayment : IPayment { /* no Refund at all */ }`,
f:["Which other SOLID principle does this fix touch? (Interface Segregation.)","Is the Square-Rectangle example an LSP violation? Why?"],
tip:"Classic Square/Rectangle se aage jao, apne domain ka example do. NotSupportedException wala pattern pehchan-na senior signal hai."},
{t:"In ASP.NET MVC 5, where would you plug in custom logic: an HttpModule, a controller factory, an action filter or a model binder? Give one use for each.",s:0,
a:"It depends on how early and how widely the logic must run. An HttpModule runs for every request at the IIS/ASP.NET level, even before routing, so it suits things like adding security headers or request logging. A controller factory or DependencyResolver controls how controllers are created, which is where dependency injection hooks in. Action filters wrap specific actions or controllers, which suits audit logging or checking that a user owns a resource. A custom model binder controls how request data becomes a parameter, for example parsing a dd-MM-yyyy date or trimming input globally.",
h:"Pipeline ek building jaisi hai. HttpModule = main gate ka guard, sabko check karta hai. Controller factory = HR jo officer (controller) appoint karta hai. Action filter = ek specific room ke bahar ka guard. Model binder = form ko seedha object mein badalne wala clerk.",
f:["What runs first: an HttpModule or an action filter? (HttpModule.)","How do you register a custom model binder globally? (ModelBinders.Binders.Add in Application_Start.)"],
tip:"Lifecycle ratne ke bajaye \"kis kaam ke liye kaunsa hook\" batao. Yeh practical understanding dikhata hai."},
{t:"Your custom authorization filter blocks everyone, including the Login page that has [AllowAnonymous]. Why?",s:1,
a:"In MVC 5, AllowAnonymous isn't enforced by the framework on its own. The built-in AuthorizeAttribute checks for it inside OnAuthorization. If you write your own IAuthorizationFilter and register it globally, it has no idea about AllowAnonymous unless you check for it yourself. So I'd look for the attribute on both the action and the controller and skip the check if it's there. Even better, I'd derive from AuthorizeAttribute and override AuthorizeCore, so I keep that behaviour for free.",
h:"AllowAnonymous khud kuch nahi karta, woh sirf ek label hai. Built-in Authorize filter us label ko padhta hai. Aapka custom filter label padhta hi nahi, isliye Login bhi block ho gaya.",
c:`public class RoleCheckFilter : IAuthorizationFilter
{
    public void OnAuthorization(AuthorizationContext ctx)
    {
        bool skip = ctx.ActionDescriptor.IsDefined(typeof(AllowAnonymousAttribute), true)
                 || ctx.ActionDescriptor.ControllerDescriptor.IsDefined(typeof(AllowAnonymousAttribute), true);
        if (skip) return;

        if (!ctx.HttpContext.User.Identity.IsAuthenticated)
            ctx.Result = new HttpUnauthorizedResult();
    }
}`,
f:["In what order do MVC 5 filter types run? (Authentication, authorization, action, result; exception filters when something throws.)","How is this handled in ASP.NET Core? (Policies and endpoint metadata; AllowAnonymous is honoured by the authorization middleware.)"],
tip:"Yeh real debugging sawaal hai. \"Attribute sirf metadata hai, koi use padhta hai tab kaam karta hai\" — yeh line samajh dikhati hai."},
{t:"How does the anti-forgery token work in MVC, and how do you make it work with AJAX posts?",s:0,
a:"Html.AntiForgeryToken writes a hidden form field and sets a matching cookie. ValidateAntiForgeryToken checks that both are present and match, and that they belong to the current user. A forged request from another site can send the cookie automatically, but it can't read or produce the hidden field value, so it fails. For AJAX, I read the hidden field and send it with the request. With form-encoded data the attribute works as is. With a JSON body, the MVC 5 attribute reads only form fields, so I send the token in a header and validate it in a small custom filter using AntiForgery.Validate.",
h:"CSRF mein dusri site user ke browser se request bhejti hai, cookie apne aap chali jaati hai. Lekin hidden token woh site padh nahi sakti. Server dono match karta hai — cookie + form token. AJAX JSON mein token header mein bhejo aur custom filter mein check karo.",
c:`// JS: send token in a header
$.ajax({ url: '/Application/Approve', type: 'POST',
  contentType: 'application/json', data: JSON.stringify({ id: 42 }),
  headers: { 'RequestVerificationToken': $('input[name=__RequestVerificationToken]').val() } });

// C#: custom filter (MVC 5)
var cookie = req.Cookies[AntiForgeryConfig.CookieName]?.Value;
AntiForgery.Validate(cookie, req.Headers["RequestVerificationToken"]);`,
f:["Does CSRF matter for a JWT-in-header API? (Much less, because the browser doesn't attach the header automatically.)","What does SameSite cookie do for CSRF?"],
tip:"Mechanism (cookie + hidden field) clearly batao. AJAX JSON wala gap bahut log nahi jaante — bolne se points milte hain."},
{t:"A security auditor shows that a citizen can open another applicant's application by changing the ID in the URL. How do you fix it?",s:1,
a:"That's an insecure direct object reference, a broken access control issue. Hiding or encrypting the ID isn't a fix. The server must check ownership on every request. I'd take the applicant ID from the authenticated identity, never from the request, and include it in the query, so another person's record simply isn't found. I'd return 404 so record existence isn't leaked, apply the same check to downloads and edit actions, log the attempt, and add a reusable filter or service method so new actions get the check by default.",
h:"URL ka ID badalna sabse aasaan attack hai. Fix: database query mein hi likho \"yeh application isi user ki honi chahiye\". User ID session/claims se lo, URL ya form se kabhi nahi.",
c:`-- DB2: ownership is part of the query
SELECT APP_ID, SERVICE_CODE, STATUS
FROM APPLICATION
WHERE APP_ID = ?
  AND APPLICANT_ID = ?;   -- from the logged-in identity, not the URL

// C#
var app = repo.GetForApplicant(id, CurrentUser.ApplicantId);
if (app == null) return HttpNotFound();`,
f:["How do officers fit in? (Role plus jurisdiction check, for example the officer's district must match the application's district.)","Are GUID IDs enough? (No, that's obscurity, not authorization.)"],
tip:"IDOR / broken access control term bolo. Galti: \"ID encrypt kar denge\" — yeh fix nahi, sirf parda hai."},
{t:"A teammate added a filter to a LEFT JOIN report, and now applications without payments disappear. Why?",s:1,
a:"In a LEFT JOIN, unmatched rows get NULLs for the right table's columns. If the new filter on the right table, like PAYMENT.STATUS = 'SUCCESS', goes in the WHERE clause, it runs after the join, and NULL = 'SUCCESS' isn't true, so those rows are thrown away. The LEFT JOIN effectively becomes an INNER JOIN. The fix is to move the right-table condition into the ON clause, so it only limits which payments match, while every application still appears.",
h:"WHERE join ke baad chalta hai. Jinka payment nahi, unke PAYMENT columns NULL hain, aur NULL kisi value ke barabar nahi hota — isliye woh rows gayab. Right table ki condition ON mein daalo.",
c:`-- DB2 · Wrong: behaves like an INNER JOIN
SELECT A.APP_ID, P.AMOUNT
FROM APPLICATION A
LEFT JOIN PAYMENT P ON P.APP_ID = A.APP_ID
WHERE P.STATUS = 'SUCCESS';

-- Right: filter the right table inside ON
SELECT A.APP_ID, P.AMOUNT
FROM APPLICATION A
LEFT JOIN PAYMENT P ON P.APP_ID = A.APP_ID AND P.STATUS = 'SUCCESS';`,
f:["Where should a filter on the left table go? (WHERE is fine.)","How would you list only applications with no successful payment? (Add WHERE P.APP_ID IS NULL to the corrected query.)"],
tip:"Yeh bahut common bug hai. Interviewer dekhta hai ki aap ON vs WHERE ka execution order samajhte ho ya nahi."},
{t:"In a window function, what's the difference between ROWS and RANGE, and why does it matter for a running total?",s:0,
a:"When you specify ORDER BY in a window without a frame, the default is RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW. RANGE treats all rows with the same ORDER BY value as peers, so two payments on the same date get the same running total, which already includes both. ROWS counts physical rows, so each row adds one at a time. For a statement-style running balance, I use ROWS together with a unique tie-breaker, like the payment ID, in the ORDER BY, so the result is deterministic.",
h:"RANGE = same date wale sab ek group, sabko ek hi total. ROWS = har row alag, ek-ek karke jodo. Bank passbook jaisa balance chahiye to ROWS + unique tie-breaker.",
c:`-- DB2
SELECT ACCOUNT_ID, PAID_ON, AMOUNT,
       SUM(AMOUNT) OVER (PARTITION BY ACCOUNT_ID
                         ORDER BY PAID_ON, PAYMENT_ID
                         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS RUNNING_TOTAL
FROM PAYMENT;`,
f:["How would you compute a 3-row moving average? (ROWS BETWEEN 2 PRECEDING AND CURRENT ROW.)","What does a window SUM without ORDER BY give? (The total of the whole partition on every row.)"],
tip:"Default frame RANGE hai — yeh fact bahut log nahi jaante. Ties ka example de ke samjhao."},
{t:"You have an index on (STATUS, CREATED_DATE), but a query filtering only on CREATED_DATE, and another using YEAR(CREATED_DATE) = 2024, are slow. Why?",s:0,
a:"A composite index is sorted by the first column, then the second, like a phone book sorted by surname then first name. A filter only on the second column can't seek directly. The optimizer may scan the whole index, or, in newer DB2 LUW versions, sometimes use a jump scan, but you can't rely on that. Wrapping the column in a function like YEAR() hides the raw value from the index. I'd rewrite it as a sargable range, CREATED_DATE >= '2024-01-01' AND CREATED_DATE < '2025-01-01', and if date-only searches are common, add an index that leads with CREATED_DATE. Equality columns go first, range columns after.",
h:"Phone directory surname se sorted hai. Sirf first name se dhoondhoge to poori directory padhni padegi. Aur column pe function lagaya to index ki sorted value kaam nahi aati — isliye range likho.",
c:`-- DB2 · Not index-friendly
SELECT APP_ID FROM APPLICATION WHERE YEAR(CREATED_DATE) = 2024;

-- Index-friendly range
SELECT APP_ID FROM APPLICATION
WHERE CREATED_DATE >= '2024-01-01' AND CREATED_DATE < '2025-01-01';

-- Equality first, range second
CREATE INDEX IX_APP_STATUS_DT ON APPLICATION (STATUS, CREATED_DATE);`,
f:["How do you confirm which index is used? (EXPLAIN / db2exfmt, Visual Explain.)","Why might DB2 ignore a good index? (Stale statistics; run RUNSTATS.)"],
tip:"\"Leftmost prefix\" aur \"sargable\" words bolo. Function-on-column wali galti real projects mein sabse common hai."},
{t:"At peak load, users get SQLCODE -911. What does it mean in DB2, and how do you reduce it?",s:1,
a:"-911 means the transaction was rolled back because of a deadlock or a lock timeout. On DB2 LUW the reason code tells you which: 2 is a deadlock, 68 is a lock timeout. Typical causes are long transactions, two code paths updating the same tables in opposite order, table scans that lock far more rows than needed, and lock escalation when the lock list fills up. I'd keep transactions short, access tables in a consistent order, add indexes so fewer rows are scanned, use cursor stability rather than repeatable read unless needed, commit batch jobs in chunks, and retry the whole unit of work on -911.",
h:"-911 = DB2 ne aapki transaction rollback kar di, kyunki ya to do log ek dusre ka intezaar kar rahe the (deadlock), ya bahut der wait kiya (timeout). Transactions chhoti rakho, same order mein tables chhuo, aur index lagao taaki kam rows lock hon.",
c:`// Retry the whole unit of work on deadlock/timeout
for (int attempt = 1; ; attempt++) {
    try { SaveApproval(appId); break; }
    catch (DB2Exception ex) when (ex.Errors[0].NativeError == -911 && attempt < 3) {
        Thread.Sleep(200 * attempt);   // short backoff, then retry
    }
}`,
f:["What's the difference between -911 and -913? (-913 rolls back only the statement, not the whole unit of work; you must decide to commit or roll back. Mostly seen on z/OS.)","What is lock escalation? (Many row locks converted to a table lock when lock memory runs short.)"],
tip:"Reason code 2 vs 68 bolna DB2 ki real knowledge dikhata hai. Retry ke saath \"poora unit of work\" bolna mat bhoolna."},
{t:"After a deployment, the application list page takes 20 seconds, but only for one large district. Other districts are fast. How do you approach it?",s:1,
a:"I'd first reproduce it with that district's data and measure where the time goes: application code, the database, or rendering. Usually it's the query. One district may hold a large share of rows, so the plan that suits small districts, like an index lookup with nested loops, is terrible for it. I'd capture the SQL and run EXPLAIN with that value. Fixes include running RUNSTATS with distribution statistics so the optimizer knows about the skew, adding a better index, paging the results instead of loading everything, and checking for N+1 queries per row. Then I'd compare before and after timings.",
h:"Ek district mein data bahut zyada hai (skew). Jo plan chhote district ke liye achha hai, woh bade ke liye bekaar ho sakta hai. Measure karo, EXPLAIN dekho, statistics update karo, aur pagination lagao.",
f:["What is data skew?","Why might the page have been fine before the deployment? (New query, new column without an index, or removed paging; compare the diffs.)"],
tip:"Structured approach bolo: reproduce → measure → root cause → fix → verify. Seedha \"index laga denge\" bolna jaldbaazi lagti hai."},
{t:"A bank payment callback is sometimes received twice, and the applicant gets two receipts. How do you fix it?",s:1,
a:"Gateways retry callbacks, so the handler must be idempotent. I'd put a unique constraint on the gateway transaction ID in the payment table. In the handler, inside one transaction, I'd insert or update by that ID, and only on the first successful insert would I mark the application paid and generate the receipt. If a duplicate arrives, DB2 raises SQLCODE -803, which I catch and treat as already processed, still returning success so the gateway stops retrying. I'd also verify the callback signature and amount before trusting it.",
h:"Bank ek hi callback do baar bhej sakta hai — yeh normal hai. Database mein gateway transaction ID unique rakho. Doosri baar insert fail hoga (-803), use \"pehle hi ho gaya\" maano aur receipt dobara mat banao.",
c:`-- DB2
ALTER TABLE PAYMENT ADD CONSTRAINT UQ_PAY_GW_TXN UNIQUE (GATEWAY_TXN_ID);

// C#
try {
    InsertPayment(cb);          // fails on second call
    MarkPaidAndCreateReceipt(cb.AppId);
    tx.Commit();
} catch (DB2Exception ex) when (ex.Errors[0].NativeError == -803) {
    tx.Rollback();              // duplicate: already processed, return 200
}`,
f:["Why not just check 'if exists' first? (Two callbacks can both pass the check at the same time; the unique constraint is the real guard.)","What if the callback never arrives? (A reconciliation job polls the gateway's status API.)"],
tip:"\"Idempotent\" word aur DB-level unique constraint — dono zaroori. Sirf code mein if-check race condition se nahi bachata."},
{t:"A nightly batch updates the status of about two lakh applications in one transaction and fails with a 'transaction log full' error (SQL0964C). How would you redesign it?",s:1,
a:"One huge transaction holds every log record and lock until the end, so it fills the active log and often escalates to a table lock that blocks daytime users. I'd process in chunks of a few thousand rows by key range, commit after each chunk, and record progress, either in a status column or a checkpoint table, so a failure can restart from the last chunk instead of from zero. I'd keep each chunk's update set-based rather than row by row, run it off-peak, log counts per chunk, and test on prod-like volume.",
h:"Ek hi transaction mein do lakh rows = DB2 ka log bhar gaya. Kaam ko chhote batch mein todo, har batch ke baad commit, aur yaad rakho kahan tak pahunche, taaki fail hone pe wahin se shuru ho.",
c:`long from = minId;
while (from <= maxId) {
    long to = from + 4999;
    using (var tx = conn.BeginTransaction()) {
        Exec("UPDATE APPLICATION SET STATUS = 'EXP' " +
             "WHERE APP_ID BETWEEN ? AND ? AND STATUS = 'PEND' AND DUE_DATE < CURRENT DATE",
             from, to, tx);
        Exec("UPDATE BATCH_CHECKPOINT SET LAST_ID = ? WHERE JOB = 'EXPIRE'", to, tx);
        tx.Commit();
    }
    from = to + 1;
}`,
f:["Why is the checkpoint updated in the same transaction? (So the progress and the data can never disagree.)","What other DB2 error can a huge update cause? (-911 from lock escalation and timeouts for other users.)"],
tip:"Restartability (checkpoint) bolna is answer ka sabse strong point hai. Sirf \"batch mein karenge\" kaafi nahi."},
{t:"Your manager asks you to add a new 'Returned for correction' status to an existing MVC + DB2 workflow without breaking reports. How do you plan the change?",s:1,
a:"I'd start with impact analysis: search the code, stored procedures and report queries for hard-coded status values, CASE expressions and IN lists, because reports that count 'pending' may now miss the new status. Ideally statuses live in a lookup table, so the change is a new row plus any check-constraint update. I'd write an idempotent migration script with a rollback, update the enum or constants and the workflow transitions, decide with the business how existing reports should classify it, add tests for each transition, verify on UAT with prod-like data, and tell report owners before release.",
h:"Naya status jodna chhota lagta hai, lekin reports aur stored procedures mein hard-coded values tooti hain to numbers galat aayenge. Pehle impact dhoondo, phir script + rollback, business se poochho reports mein kahan ginein, aur UAT pe test karo.",
f:["Where would you store allowed transitions? (A transition table: FROM_STATUS, TO_STATUS, ROLE.)","How do you deploy the DB change and the code change safely? (Make the DB change backward compatible first, then deploy code.)"],
tip:"Managerial-technical sawaal hai. Interviewer dekhta hai ki aap sirf code nahi, reports aur stakeholders ke baare mein bhi sochte ho."}
],
coding:[
{t:"C83 · LRU cache using Dictionary + LinkedList",p:"Implement <code>LruCache</code> with a fixed <code>capacity</code>, <code>int? Get(int key)</code> and <code>void Put(int key, int value)</code>. Both must be <b>O(1)</b>. When the cache is full, <code>Put</code> removes the <b>least recently used</b> key. A <code>Get</code> counts as a use. Example: capacity 2, Put(1,1), Put(2,2), Get(1), Put(3,3) → key 2 is evicted.",hint:"Dictionary se node turant milta hai, LinkedList se order. Jo use hua use list ke aage le jao, aur peeche wala sabse purana hai.",
sol:{code:`public class LruCache
{
    private readonly int _capacity;
    private readonly Dictionary<int, LinkedListNode<(int Key, int Value)>> _map;
    private readonly LinkedList<(int Key, int Value)> _order = new LinkedList<(int Key, int Value)>();

    public LruCache(int capacity)
    {
        if (capacity <= 0) throw new ArgumentOutOfRangeException(nameof(capacity));
        _capacity = capacity;
        _map = new Dictionary<int, LinkedListNode<(int Key, int Value)>>(capacity);
    }

    public int? Get(int key)
    {
        if (!_map.TryGetValue(key, out var node)) return null;
        _order.Remove(node);          // O(1): we already hold the node
        _order.AddFirst(node);        // most recently used at the front
        return node.Value.Value;
    }

    public void Put(int key, int value)
    {
        if (_map.TryGetValue(key, out var existing))
        {
            _order.Remove(existing);
            _map.Remove(key);
        }
        else if (_map.Count == _capacity)
        {
            var lru = _order.Last;    // least recently used at the back
            _order.RemoveLast();
            _map.Remove(lru.Value.Key);
        }
        _map[key] = _order.AddFirst((key, value));
    }
}`,expl:"<p><b>Complexity:</b> O(1) for Get and Put. Dictionary lookup is O(1) on average, and <code>LinkedList.Remove(node)</code>, <code>AddFirst</code> and <code>RemoveLast</code> are O(1) because we hold the node reference. Space is O(capacity).</p><p><b>Common mistakes:</b> using <code>List&lt;T&gt;</code> or <code>LinkedList.Remove(value)</code> (both O(n)), forgetting to store the key in the node (so you can't remove it from the dictionary on eviction), not moving the item on <code>Get</code>, and not handling an update to an existing key. This version isn't thread-safe; wrap the methods in a <code>lock</code> if shared.</p><p><b>How to present:</b> \"The dictionary gives O(1) lookup, and the doubly linked list keeps usage order. Front is most recent, back is least recent. Every access moves the node to the front, and eviction removes from the back.\" Then mention thread safety and that <code>MemoryCache</code> exists for production use.</p><p class=\"note\">Hinglish: Dictionary = index card, turant node milta hai. LinkedList = line, jo abhi use hua woh aage, jo sabse purana woh peeche — bhar jaaye to peeche wale ko nikaalo.</p>"}},
{t:"C84 · Top K frequent words",p:"Given a list of words and <code>k</code>, return the <code>k</code> most frequent words, ordered by frequency (highest first). Words with the same frequency are ordered alphabetically. Comparison is case-insensitive. Example: <code>[\"pending\",\"approved\",\"Pending\",\"rejected\",\"approved\",\"pending\"]</code>, k = 2 → <code>[\"pending\",\"approved\"]</code>.",hint:"Pehle Dictionary se ginti karo (case-insensitive comparer ke saath). Phir count desc, word asc se sort karke k lo. Bonus: PriorityQueue se O(n log k).",
sol:{code:`// Version 1: count + sort, O(n + m log m) where m = distinct words
public static List<string> TopKFrequent(IEnumerable<string> words, int k)
{
    var counts = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
    foreach (var w in words)
    {
        if (string.IsNullOrWhiteSpace(w)) continue;
        var key = w.Trim().ToLowerInvariant();
        counts[key] = counts.TryGetValue(key, out int c) ? c + 1 : 1;
    }
    return counts.OrderByDescending(kv => kv.Value)
                 .ThenBy(kv => kv.Key, StringComparer.Ordinal)
                 .Take(k)
                 .Select(kv => kv.Key)
                 .ToList();
}

// Version 2 (.NET 6+): min-heap of size k, O(m log k)
// Priority = (count, word); the "worst" item sits on top and is removed first.
var heap = new PriorityQueue<string, (int Count, string Word)>(
    Comparer<(int Count, string Word)>.Create((a, b) =>
        a.Count != b.Count ? a.Count.CompareTo(b.Count)
                           : string.CompareOrdinal(b.Word, a.Word)));
foreach (var kv in counts)
{
    heap.Enqueue(kv.Key, (kv.Value, kv.Key));
    if (heap.Count > k) heap.Dequeue();
}
var result = new List<string>();
while (heap.Count > 0) result.Add(heap.Dequeue());
result.Reverse();   // best first`,expl:"<p><b>Complexity:</b> counting is O(n). Sorting the distinct words is O(m log m). The heap version is O(m log k), which is better when k is much smaller than m. Space is O(m).</p><p><b>Common mistakes:</b> forgetting the alphabetical tie-break, which makes the output non-deterministic; a case-sensitive count when the problem says case-insensitive; using a culture-sensitive comparison for ordering; and an inverted heap comparer that keeps the best item on top so it gets thrown away.</p><p><b>How to present:</b> start with the LINQ version because it's clear and correct, state its complexity, then offer the heap as the optimisation and mention <code>PriorityQueue</code> needs .NET 6+. On .NET Framework you'd use a <code>SortedSet</code> or just the sort.</p><p class=\"note\">Hinglish: Pehle har word gino, phir sabse zyada wale upar. Barabar ginti ho to alphabet se. Heap mein sirf k sabse achhe rakho, kharab wala upar se nikalta rahe.</p>"}}],
sql:{schema:`-- DB2
CREATE TABLE CUSTOMER (
  CUSTOMER_ID INTEGER NOT NULL PRIMARY KEY,
  CUST_NAME   VARCHAR(100) NOT NULL
);
CREATE TABLE PAYMENT (
  PAYMENT_ID  BIGINT NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  CUSTOMER_ID INTEGER NOT NULL REFERENCES CUSTOMER(CUSTOMER_ID),
  AMOUNT      DECIMAL(12,2) NOT NULL,
  PAID_ON     DATE NOT NULL
);
CREATE INDEX IX_PAY_CUST_DT ON PAYMENT (CUSTOMER_ID, PAID_ON);

CREATE TABLE DEPARTMENT (
  DEPT_ID   INTEGER NOT NULL PRIMARY KEY,
  DEPT_NAME VARCHAR(50)
);
CREATE TABLE EMPLOYEE (
  EMP_ID   INTEGER NOT NULL PRIMARY KEY,
  EMP_NAME VARCHAR(50),
  DEPT_ID  INTEGER REFERENCES DEPARTMENT(DEPT_ID),
  SALARY   DECIMAL(10,2)
);`,
items:[
{t:"S83 · Customers whose spend increased three months in a row",p:"Using <code>PAYMENT</code>, find customers whose <b>total monthly spend</b> increased for three consecutive calendar months, meaning month1 &lt; month2 &lt; month3. A month with no payments breaks the streak. Show customer ID, name and the month in which the streak was reached.",
sol:{code:`-- DB2
WITH MONTHLY (CUSTOMER_ID, MON_NO, SPEND) AS (
    SELECT CUSTOMER_ID,
           YEAR(PAID_ON) * 12 + MONTH(PAID_ON),      -- month number, easy to compare
           SUM(AMOUNT)
    FROM PAYMENT
    GROUP BY CUSTOMER_ID, YEAR(PAID_ON) * 12 + MONTH(PAID_ON)
),
LAGGED AS (
    SELECT CUSTOMER_ID, MON_NO, SPEND,
           LAG(SPEND, 1)  OVER (PARTITION BY CUSTOMER_ID ORDER BY MON_NO) AS PREV1,
           LAG(SPEND, 2)  OVER (PARTITION BY CUSTOMER_ID ORDER BY MON_NO) AS PREV2,
           LAG(MON_NO, 2) OVER (PARTITION BY CUSTOMER_ID ORDER BY MON_NO) AS PREV2_MON
    FROM MONTHLY
)
SELECT L.CUSTOMER_ID, C.CUST_NAME,
       (L.MON_NO - 1) / 12 AS STREAK_YEAR,
       MOD(L.MON_NO - 1, 12) + 1 AS STREAK_MONTH
FROM LAGGED L
JOIN CUSTOMER C ON C.CUSTOMER_ID = L.CUSTOMER_ID
WHERE L.PREV2_MON = L.MON_NO - 2          -- three consecutive calendar months
  AND L.PREV2 < L.PREV1
  AND L.PREV1 < L.SPEND
ORDER BY L.CUSTOMER_ID, L.MON_NO;`,expl:"<p><b>Approach:</b> first aggregate to one row per customer per month. Converting year and month into one number (<code>YEAR*12 + MONTH</code>) makes \"previous month\" simple arithmetic, even across December to January. <code>LAG</code> brings the previous two months' spend onto the current row. Because months are distinct per customer, <code>PREV2_MON = MON_NO - 2</code> proves that the three months are consecutive, so a gap breaks the streak.</p><p><b>Edge cases:</b> strict <code>&lt;</code> means equal spend doesn't count as an increase; say this assumption aloud. A customer with a four-month rise appears twice (two streak months); use <code>SELECT DISTINCT L.CUSTOMER_ID, C.CUST_NAME</code> if you only need names. Refunds stored as negative amounts are included in SUM; clarify with the interviewer.</p><p><b>Index use:</b> <code>(CUSTOMER_ID, PAID_ON)</code> supports the grouping. For big tables, add a <code>WHERE PAID_ON &gt;= ...</code> to limit the period.</p><p class=\"note\">Hinglish: Pehle har mahine ka total banao, phir LAG se pichhle do mahine ki value same row pe le aao. Check karo ki mahine lagaatar hain aur har baar spend badha hai.</p>"}},
{t:"S84 · Second highest salary per department with ties shown",p:"For every department, list all employees who earn the <b>second highest distinct salary</b> in that department. If two people share that salary, show both. Departments with only one distinct salary simply don't appear (say how you'd show them if asked).",
sol:{code:`-- DB2
SELECT D.DEPT_NAME, R.EMP_NAME, R.SALARY
FROM (
    SELECT E.EMP_NAME, E.DEPT_ID, E.SALARY,
           DENSE_RANK() OVER (PARTITION BY E.DEPT_ID ORDER BY E.SALARY DESC) AS RNK
    FROM EMPLOYEE E
    WHERE E.SALARY IS NOT NULL
) R
JOIN DEPARTMENT D ON D.DEPT_ID = R.DEPT_ID
WHERE R.RNK = 2
ORDER BY D.DEPT_NAME, R.EMP_NAME;

-- Variant: show every department, NULL when there is no second salary
SELECT D.DEPT_NAME, R.EMP_NAME, R.SALARY
FROM DEPARTMENT D
LEFT JOIN (
    SELECT EMP_NAME, DEPT_ID, SALARY,
           DENSE_RANK() OVER (PARTITION BY DEPT_ID ORDER BY SALARY DESC) AS RNK
    FROM EMPLOYEE WHERE SALARY IS NOT NULL
) R ON R.DEPT_ID = D.DEPT_ID AND R.RNK = 2;`,expl:"<p><b>Approach:</b> <code>DENSE_RANK</code> partitioned by department gives tied salaries the same rank with no gaps, so rank 2 is always the second highest <i>distinct</i> salary, and everyone on it is returned.</p><p><b>Why not the others:</b> <code>ROW_NUMBER</code> picks one arbitrary person and drops ties. <code>RANK</code> leaves gaps: if two people tie at the top, the next salary gets rank 3 and \"rank 2\" returns nothing.</p><p><b>NULLs:</b> in DB2, NULLs sort as the highest value in ascending order, so with <code>ORDER BY SALARY DESC</code> they would come first and take rank 1. Filter them out, or add <code>NULLS LAST</code> inside the window ORDER BY.</p><p><b>Variant:</b> the <code>RNK = 2</code> condition goes in the <code>ON</code> clause of the LEFT JOIN, not in WHERE, or the LEFT JOIN turns into an INNER JOIN (see Q11).</p><p class=\"note\">Hinglish: Har department ka alag ranking, barabar salary ko same rank. Rank 2 wale sab dikhao — tie mein dono aayenge.</p>"}}]},
yourTurn:["Why is Dictionary + List (instead of LinkedList) not O(1) for an LRU cache?","What happens if you await a task that has already completed? Is there any overhead?","What is the difference between Html.AntiForgeryToken in MVC 5 and antiforgery in ASP.NET Core Razor Pages forms?","In DB2, what's the difference between cursor stability (CS) and uncommitted read (UR), and when is UR acceptable?","Scenario: the interviewer says 'Your approach to the slow district page didn't fix it; the query is now fast but the page is still slow.' What do you check next?"],
yourTurnAns:["Moving an item to the front of a List<T> means removing it from the middle, which shifts elements and is O(n). A LinkedList removes a node it already holds in O(1).","It continues synchronously on the same thread without scheduling a continuation, so the overhead is very small. Task.FromResult and cached completed tasks rely on this.","MVC 5 needs @Html.AntiForgeryToken() in the form plus [ValidateAntiForgeryToken] on the action. In ASP.NET Core, the form tag helper adds the token automatically for POST forms, and Razor Pages validate it by default.","CS locks the current row only while the cursor is on it and reads only committed data. UR reads without waiting for locks and can see uncommitted changes. UR is acceptable for approximate counts or dashboards, never for money or status decisions.","Measure the non-DB parts: server-side code after the query (N+1 calls per row, heavy loops, large ViewBag data), view rendering of thousands of rows, response size and missing compression, and client-side JS or large DataTables. Use browser dev tools and server timing logs to see where the time goes, then page or trim the data."],
revision:["Mock: 90 minutes, answer aloud, then score 0–4 on correctness, structure, depth and delivery.","Memory leak in .NET = objects still reachable; static events and caches are common roots.","ConfigureAwait(false) skips context capture; matters in classic ASP.NET and libraries, little in ASP.NET Core apps.","Task.WhenAll: concurrent, await throws the first exception, task.Exception has all of them.","Deferred execution: enumerate an IQueryable twice = two DB calls; materialise once.","Custom MVC 5 auth filters must check AllowAnonymous themselves.","IDOR fix = ownership check in the query, user ID from identity, not the URL.","Right-table filter of a LEFT JOIN goes in ON, not WHERE.","Window ORDER BY default frame is RANGE; use ROWS + a tie-breaker for running balances.","DB2 -911: reason 2 deadlock, 68 timeout; short transactions, consistent order, retry the unit of work."]};
