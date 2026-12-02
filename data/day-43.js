/* Day 43 */
DAYS[43]={title:"Full technical mock 2",week:"Week 7 · Final week",
chips:["Core pipeline & DI","Auth & policies","API design","EF Core pitfalls","Design: tracking system","Prod scenarios"],
concepts:`
<h2>Day 42 recap (2 minute)</h2>
<ul><li>Mock 1 ka score likha? Jin sawaalon pe 2 ya kam aaye, unki list aaj bhi saath rakho.</li><li>C#: leak = reachable objects, WhenAll ka exception behaviour, deferred execution ka double DB hit.</li><li>MVC: custom auth filter ko AllowAnonymous khud check karna padta hai; IDOR ka fix query mein ownership.</li><li>DB2: LEFT JOIN ka filter ON mein, -911 reason 2/68, batch ko chunk + checkpoint se chalao.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Mock 2 ka format (timing)</h3>
<p>Aaj ka mock thoda "modern stack" wala hai: ASP.NET Core, Web API, EF Core, aur ek <b>system design-lite</b> round. Total <b>100 minute</b>:</p>
<ul><li>0–25 min: ASP.NET Core pipeline, DI, auth (Q1–Q6).</li><li>25–45 min: Web API design + EF Core (Q7–Q12).</li><li>45–75 min: design round — application tracking system (Q13–Q16). Pehle 2 minute sirf requirement clear karne ke sawaal poochho.</li><li>75–100 min: production scenarios (Q17–Q18) + yourTurn.</li></ul>
<p>Coding (C85, C86) aur SQL (S85, S86) alag 45 minute mein, timer ke saath. Code likhte waqt <b>bol ke socho</b> — interviewer aapki thinking sunna chahta hai.</p>
<h3>Design round ko self-evaluate kaise karein</h3>
<p>Design answer ke liye ek fixed checklist use karo aur dekho kaunsa step chhoota:</p>
<ul><li><b>Requirements:</b> users kaun, kitne, peak kab (last date), kya out of scope.</li><li><b>Modules:</b> boxes ke naam aur har ek ki zimmedari.</li><li><b>Data:</b> main tables, keys, status history.</li><li><b>APIs:</b> 5–6 important endpoints with status codes.</li><li><b>Non-functional:</b> scale, security, audit, backup, monitoring.</li></ul>
<h3>Scoring rubric</h3>
<p>Normal sawaal: 0–4 (correctness, structure, depth, delivery — Day 42 jaisa). Design sawaal: har checklist step ka 1 point, yaani 0–5. Total 74 ke aas-paas: <b>60+</b> ready, <b>48–59</b> theek, usse kam to Day 44 drill pe zyada time do.</p>
<p><b>Analogy:</b> System design ek ghar ka naksha banane jaisa hai. Architect pehle poochhta hai kitne log rahenge, phir kamre (modules), phir plumbing (data flow), phir suraksha (security, audit). Seedha tiles ka colour (framework ka naam) batane se shuru mat karo.</p>
<p><b>Honesty rule:</b> agar kisi tech pe kaam nahi kiya (jaise ASP.NET Core production mein), to bolo "maine yeh seekha hai aur practice project mein use kiya hai" — jhooth pakda jaata hai follow-up mein.</p>`,
qa:[
{t:"Your logging middleware reads the request body, and after deploying it, controllers receive empty models. Why, and how do you fix it?",s:1,
a:"In ASP.NET Core, the request body is a forward-only stream by default. Once the middleware reads it to the end, model binding finds nothing left to read, so the model is empty or null. The fix is to call Request.EnableBuffering before reading, read it without disposing the stream, and set Body.Position back to zero before calling next. I'd also limit how much I log, skip large file uploads, and mask sensitive fields like Aadhaar numbers or passwords, because full body logging is a privacy and performance risk.",
h:"Request body ek baar padhne wali tape jaisi hai. Middleware ne poori tape chala di, to controller ko kuch nahi mila. EnableBuffering se tape rewind ho sakti hai — padho, phir Position = 0 karo.",
c:`app.Use(async (ctx, next) =>
{
    ctx.Request.EnableBuffering();
    using (var reader = new StreamReader(ctx.Request.Body, Encoding.UTF8,
               detectEncodingFromByteOrderMarks: false, bufferSize: 1024, leaveOpen: true))
    {
        var body = await reader.ReadToEndAsync();
        logger.LogDebug("Body length {Len}", body.Length);   // never log raw PII
    }
    ctx.Request.Body.Position = 0;    // rewind for model binding
    await next();
});`,
f:["Is there a built-in alternative? (HTTP logging middleware, AddHttpLogging, in .NET 6+, with configurable fields and body size limits.)","Why leaveOpen: true? (Disposing the reader would dispose the request stream.)"],
tip:"Stream forward-only hai — yeh root cause bolna zaroori hai. PII masking ka zikr karna senior soch dikhata hai."},
{t:"Middleware vs MVC filters in ASP.NET Core: how do you decide which to use?",s:0,
a:"Middleware sits in the general pipeline and sees every request, even static files or requests that never reach MVC. It only knows about HttpContext. Filters run inside the MVC or endpoint layer, so they know the selected action, its arguments, the model state and the result. I use middleware for cross-cutting HTTP concerns like exception handling, correlation IDs, security headers and request timing. I use filters when I need action context, like validating the model, auditing which action ran with which arguments, or applying a rule only to certain controllers through an attribute.",
h:"Middleware = building ka main gate, har aane wale ko dekhta hai lekin nahi jaanta woh kis kamre mein jaayega. Filter = kamre ke darwaze pe, jise pata hai andar kaunsa kaam (action) hone wala hai aur kya data aaya hai.",
f:["Can a filter short-circuit a request? (Yes, by setting context.Result.)","Which catches more: exception middleware or an exception filter? (Middleware; filters only catch exceptions from MVC actions and filters.)"],
tip:"\"Action context chahiye to filter, warna middleware\" — yeh ek line ka rule interviewer ko pasand aata hai."},
{t:"You have SMS, email and WhatsApp implementations of INotifier. How do you register them all in ASP.NET Core DI and pick one at run time?",s:0,
a:"I register all of them against the same interface. Injecting IEnumerable<INotifier> gives me every implementation, and I pick by a property like Channel, usually through a small factory that builds a dictionary once. Injecting a single INotifier gives only the last registration, which surprises people. In .NET 8 there are also keyed services: AddKeyedScoped with a key, and the consumer uses the FromKeyedServices attribute. I still prefer the factory when the choice depends on run-time data like the user's preference.",
h:"Ek interface, teen implementations. IEnumerable inject karo to teeno milte hain, phir Channel dekh ke chuno. Sirf INotifier inject kiya to aakhri register wala hi milega — yeh trap hai.",
c:`builder.Services.AddScoped<INotifier, SmsNotifier>();
builder.Services.AddScoped<INotifier, EmailNotifier>();
builder.Services.AddScoped<INotifier, WhatsAppNotifier>();
builder.Services.AddScoped<NotifierFactory>();

public class NotifierFactory {
    private readonly Dictionary<string, INotifier> _map;
    public NotifierFactory(IEnumerable<INotifier> all) => _map = all.ToDictionary(n => n.Channel);
    public INotifier For(string channel) => _map[channel];
}

// .NET 8 keyed alternative
// builder.Services.AddKeyedScoped<INotifier, SmsNotifier>("sms");
// public Foo([FromKeyedServices("sms")] INotifier sms) { }`,
f:["What does TryAddEnumerable do? (Adds an implementation only if that exact implementation type isn't already registered.)","Why not resolve from IServiceProvider inside the class? (Service locator hides dependencies and hurts testing.)"],
tip:"\"Last registration wins\" wala trap aur .NET 8 keyed services — dono bolo, version ke saath."},
{t:"A BackgroundService needs to use your DbContext to process pending SMS every minute, and it throws 'Cannot consume scoped service from singleton'. How do you fix it?",s:1,
a:"Hosted services are registered as singletons, and DbContext is scoped, so injecting it directly would make one DbContext live for the whole app, which isn't thread-safe and grows its change tracker forever. The DI container's scope validation catches that in development. The fix is to inject IServiceScopeFactory, create a new scope for each unit of work, resolve the DbContext from that scope, and dispose the scope at the end. Each iteration then gets a fresh context, just like a web request does.",
h:"Background service poori app ki zindagi jeeta hai, DbContext sirf ek request jitna. Lambi zindagi wale ke andar chhoti zindagi wala phans jaata hai. Har round mein naya scope banao, kaam karo, scope khatam.",
c:`public class SmsWorker : BackgroundService
{
    private readonly IServiceScopeFactory _scopes;
    public SmsWorker(IServiceScopeFactory scopes) => _scopes = scopes;

    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        while (!ct.IsCancellationRequested)
        {
            using (var scope = _scopes.CreateScope())
            {
                var db = scope.ServiceProvider.GetRequiredService<PortalDbContext>();
                await SendPendingAsync(db, ct);
            }
            await Task.Delay(TimeSpan.FromMinutes(1), ct);
        }
    }
}`,
f:["What happens if SendPendingAsync throws? (In .NET 6+, an unhandled exception in a BackgroundService stops the host by default; catch and log inside the loop.)","Which .NET 6+ class gives a cleaner timer loop? (PeriodicTimer.)"],
tip:"Scope validation ka error message pehchanna aur IServiceScopeFactory solution — yeh practical Core experience dikhata hai."},
{t:"One ASP.NET Core app must support cookie login for officers using the web UI and JWT bearer tokens for a mobile API. How do you set this up?",s:0,
a:"I register both schemes, cookies as the default for the MVC side and JWT bearer for the API. Then I tell each endpoint which scheme to use. API controllers get an Authorize attribute or a policy with AuthenticationSchemes set to the bearer scheme, so an unauthenticated API call returns 401 instead of a redirect to the login page. Policies can combine schemes if an endpoint must accept both. I also keep CSRF protection on cookie-based forms, while bearer endpoints don't need it because browsers don't attach that header automatically.",
h:"Do tarah ke darwaze: officers ke liye cookie, mobile ke liye JWT. Har endpoint ko batao kaunsa darwaza check karna hai. API pe galti se cookie scheme laga to 401 ke bajaye login page ka 302 redirect aa jaata hai.",
c:`builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(o => o.LoginPath = "/Account/Login")
    .AddJwtBearer(o => { o.TokenValidationParameters = new TokenValidationParameters {
        ValidateIssuer = true, ValidIssuer = "portal",
        ValidateAudience = true, ValidAudience = "mobile",
        ValidateIssuerSigningKey = true, IssuerSigningKey = signingKey } });

[Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
[ApiController, Route("api/applications")]
public class ApplicationsApiController : ControllerBase { }`,
f:["Why does an API sometimes return 302 instead of 401? (The cookie scheme's challenge redirects to the login path.)","What's the difference between authentication and the challenge? (Authenticate builds the user; challenge is what happens when an unauthenticated user hits a protected endpoint.)"],
tip:"302 vs 401 wala bug bahut common hai. Iska zikr karna real debugging experience jaisa lagta hai."},
{t:"An officer should approve only applications from their own district. How do you implement this with ASP.NET Core authorization rather than if-checks in every action?",s:1,
a:"This is resource-based authorization, because the decision depends on the application record, not only on the user's role. I'd create a requirement and an AuthorizationHandler that receives the application as the resource and compares the officer's district claim with the application's district. In the action, I load the application, call IAuthorizationService.AuthorizeAsync with the user, the resource and the policy name, and return Forbid if it fails. The rule then lives in one tested place, and every approve, reject or view action reuses it.",
h:"Role check (\"officer hai ya nahi\") attribute se ho jaata hai. Lekin \"yeh application uske district ki hai ya nahi\" — iske liye record dekhna padta hai. Handler mein yeh rule ek jagah likho, har action mein reuse karo.",
c:`public class SameDistrictRequirement : IAuthorizationRequirement { }

public class SameDistrictHandler : AuthorizationHandler<SameDistrictRequirement, Application>
{
    protected override Task HandleRequirementAsync(AuthorizationHandlerContext ctx,
        SameDistrictRequirement req, Application app)
    {
        if (ctx.User.FindFirst("district")?.Value == app.DistrictCode) ctx.Succeed(req);
        return Task.CompletedTask;
    }
}
// Program.cs: AddAuthorization(o => o.AddPolicy("SameDistrict", p => p.AddRequirements(new SameDistrictRequirement())));
//             AddSingleton<IAuthorizationHandler, SameDistrictHandler>();
// Action:
var result = await _auth.AuthorizeAsync(User, app, "SameDistrict");
if (!result.Succeeded) return Forbid();`,
f:["Why not put the district check in the SQL query instead? (You can, for lists; for single-record actions the handler keeps the rule explicit and testable. Many teams do both.)","Should a failure return 403 or 404? (403 for officers who know the record exists; 404 if you don't want to reveal it exists.)"],
tip:"\"Resource-based authorization\" term aur AuthorizeAsync(User, resource, policy) — yahi sunna chahta hai interviewer."},
{t:"Which HTTP status codes would you return for: application created, validation failure, already-submitted application, concurrency conflict, and accessing someone else's application?",s:0,
a:"Created is 201 with a Location header pointing to the new resource and the body. A validation failure is 400 with a ProblemDetails or ValidationProblemDetails body listing field errors. An already-submitted application is a business-state conflict, so I use 409 Conflict; some teams use 422 for business-rule failures, and either is fine if it's consistent and documented. A concurrency conflict is 409, or 412 Precondition Failed if the client sent an If-Match ETag. For someone else's application, I return 404 so I don't reveal that it exists, or 403 for internal users.",
h:"Status code client ke liye signal hai: 2xx = ho gaya, 4xx = tumhari galti, 5xx = hamari galti. Business rule ke liye 200 ke andar error message bhejna sabse badi galti hai.",
c:`[HttpPost]
public async Task<IActionResult> Create(CreateApplicationDto dto)
{
    if (await _svc.AlreadySubmittedAsync(dto.ApplicantId, dto.ServiceCode))
        return Problem(statusCode: 409, title: "Application already submitted");

    var app = await _svc.CreateAsync(dto);
    return CreatedAtAction(nameof(GetById), new { id = app.Id }, app);   // 201 + Location
}`,
f:["When is 204 appropriate? (Successful update or delete with no body.)","What's the difference between 401 and 403? (401: not authenticated; 403: authenticated but not allowed.)"],
tip:"Consistency aur documentation pe zor do. \"Sab kuch 200 + success:false\" wala design mat bolna."},
{t:"Mobile apps already use v1 of your API. How would you introduce breaking changes and retire v1?",s:0,
a:"First I'd avoid breaking changes where possible: adding optional fields or new endpoints doesn't need a new version. For a real breaking change, I'd introduce v2 side by side, usually through a URL segment like api/v2, because it's visible and easy to route and cache, though a header or query string also works. In ASP.NET Core I'd use the Asp.Versioning package, report supported and deprecated versions in response headers, mark v1 as deprecated in Swagger, monitor v1 traffic, give clients a fixed retirement date, and only remove v1 after usage drops.",
h:"Purane mobile app users turant update nahi karte. Isliye v1 aur v2 saath chalao, v1 ko deprecated batao, usage monitor karo, aur date de ke band karo. Naya optional field add karna breaking change nahi hai.",
c:`builder.Services.AddApiVersioning(o => {
    o.DefaultApiVersion = new ApiVersion(1, 0);
    o.AssumeDefaultVersionWhenUnspecified = true;
    o.ReportApiVersions = true;     // api-supported-versions / api-deprecated-versions headers
}).AddMvc();

[ApiController, ApiVersion("1.0", Deprecated = true), ApiVersion("2.0")]
[Route("api/v{version:apiVersion}/applications")]
public class ApplicationsController : ControllerBase { }`,
f:["Is renaming a JSON field a breaking change? (Yes.)","URL vs header versioning trade-off? (URL is visible and cache-friendly; header keeps URLs clean but is harder to test in a browser.)"],
tip:"Pehle \"breaking change se bacho\" bolo, phir versioning. Retirement plan (monitor + date) bolna maturity dikhata hai."},
{t:"On a flaky mobile network, the app retries POST /applications and creates duplicate applications. Design an idempotency mechanism.",s:1,
a:"I'd make the client generate an idempotency key, a GUID, once per user action and send it in a header on every retry. On the server I store the key, a hash of the request body and the resulting response in a table with a unique constraint on the key and the user. On a request, if the key is new, I process it and save the response in the same transaction. If the key already exists with the same body, I return the saved response instead of creating another record. If the body differs, I return 422 or 409. Keys expire after a day or so.",
h:"Retry hona normal hai, duplicate banna bug hai. Client har \"Submit\" click ke liye ek unique key bheje. Server pe woh key pehle aa chuki hai to wahi purana response lauta do, naya record mat banao.",
c:`-- DB2
CREATE TABLE IDEMPOTENCY_KEY (
  IDEM_KEY      CHAR(36)     NOT NULL,
  USER_ID       INTEGER      NOT NULL,
  REQUEST_HASH  CHAR(64)     NOT NULL,
  RESPONSE_CODE SMALLINT,
  RESPONSE_BODY CLOB(64K),
  CREATED_AT    TIMESTAMP    NOT NULL DEFAULT CURRENT TIMESTAMP,
  PRIMARY KEY (IDEM_KEY, USER_ID)
);
-- Two parallel retries: the second INSERT fails with -803, so only one wins.`,
f:["Which HTTP methods are idempotent by definition? (GET, PUT, DELETE, HEAD, OPTIONS; POST and PATCH are not guaranteed.)","What if the first request is still processing when the retry arrives? (Insert the key first with a 'processing' state; the retry gets 409 or waits.)"],
tip:"Unique constraint + stored response — dono zaroori. Sirf \"pehle check kar lenge\" race condition mein fail hota hai."},
{t:"When do you use AsNoTracking in EF Core, and what causes the error 'another instance with the same key value is already being tracked'?",s:0,
a:"AsNoTracking skips the change tracker, so it's faster and uses less memory for read-only queries like lists, reports and API GETs. Tracking is needed when you load an entity, modify it and call SaveChanges. The error happens when the context already tracks an entity with a given key, and you try to Attach or Update a different object instance with the same key, typically a DTO mapped to a new entity in an update action after the same entity was loaded earlier in that request. The fix is to load the tracked entity and copy values onto it, or not load it twice.",
h:"Change tracker ek register hai jisme har loaded entity ka ek hi copy likha hota hai. Same ID ka doosra object register mein daalne ki koshish ki to EF bolta hai \"yeh pehle se hai\". Read-only kaam ke liye register mein likhwao hi mat — AsNoTracking.",
c:`// Read-only list: no tracking
var list = await db.Applications.AsNoTracking()
                   .Where(a => a.Status == "PEND").ToListAsync();

// Update: load tracked entity, copy allowed fields
var app = await db.Applications.FindAsync(dto.Id);
if (app == null) return NotFound();
db.Entry(app).CurrentValues.SetValues(dto);   // no second instance
await db.SaveChangesAsync();`,
f:["What does AsNoTrackingWithIdentityResolution do? (EF Core 5+: no tracking, but the same key returns the same instance within the query.)","Can you set no-tracking as the default? (Yes, UseQueryTrackingBehavior on the options.)"],
tip:"Error message pehchanna aur uska real cause (DTO se naya instance) batana — yeh hands-on experience lagta hai."},
{t:"An endpoint that lists 50 applications with their documents runs 51 SQL queries. How do you detect and fix it, and when would you use a split query?",s:1,
a:"That's the N+1 problem: one query for the applications, then one per application when lazy loading or a loop touches Documents. I'd detect it by turning on EF Core SQL logging or using a profiler and counting queries per request. The fix is to load what you need up front, either with Include or, better for APIs, a Select projection into a DTO that fetches only needed columns. Including several collections in one query can cause a cartesian explosion of duplicated rows, so in EF Core 5+ I'd use AsSplitQuery, which runs one query per collection instead.",
h:"Ek list ke liye 1 query, phir har item ke liye ek aur = N+1. Include ya projection se ek-do query mein sab le aao. Do-teen collections ek saath Include kiye to rows guna ho jaati hain — wahan split query.",
c:`var result = await db.Applications
    .Where(a => a.DistrictCode == district)
    .OrderByDescending(a => a.CreatedAt)
    .Take(50)
    .Select(a => new ApplicationListDto {
        Id = a.Id, ApplicantName = a.Applicant.Name, Status = a.Status,
        DocumentCount = a.Documents.Count()       // done in SQL, no N+1
    })
    .AsNoTracking()
    .ToListAsync();

// Multiple collection Includes: one query per collection (EF Core 5+)
var full = await db.Applications.Include(a => a.Documents).Include(a => a.Payments)
                   .AsSplitQuery().FirstAsync(a => a.Id == id);`,
f:["What is the downside of split queries? (Several round trips, and data can change between them without a transaction.)","How do you log EF Core SQL? (LogTo or the Microsoft.EntityFrameworkCore.Database.Command log category.)"],
tip:"Detection (logging/profiler) bhi bolo, sirf fix nahi. Projection ko Include se behtar batana API ke liye sahi answer hai."},
{t:"Two officers edit the same application at the same time, and one silently overwrites the other's changes. How do you handle this in EF Core on DB2?",s:1,
a:"I'd use optimistic concurrency. SQL Server has rowversion, but on DB2 I'd add an integer VERSION column and mark it as a concurrency token. EF Core then adds WHERE VERSION = original to the UPDATE, and I increment the version on each save. If no row matches, EF throws DbUpdateConcurrencyException. I catch it, return 409 Conflict or show the officer the latest values, and let them retry. DB2 also supports a ROW CHANGE TIMESTAMP column that updates automatically and can serve the same purpose. Pessimistic locking is the alternative, but it holds locks while users think, so I avoid it for web screens.",
h:"Dono ne same purana record padha, dono ne save kiya — baad wale ne pehle ka kaam mita diya. VERSION column se UPDATE tabhi chalega jab version wahi ho jo padha tha. Nahi to exception, aur user ko batao \"kisi ne pehle badal diya\".",
c:`public class Application {
    public int Id { get; set; }
    public string Status { get; set; }
    [ConcurrencyCheck] public int Version { get; set; }
}

app.Status = "APPROVED";
app.Version++;                       // new version
try { await db.SaveChangesAsync(); }  // UPDATE ... WHERE ID = ? AND VERSION = <original>
catch (DbUpdateConcurrencyException) {
    return Conflict("This application was updated by someone else. Please reload.");
}`,
f:["How does the original version reach the server in a web app? (Hidden field or ETag/If-Match header.)","Optimistic vs pessimistic: when is pessimistic right? (Short, high-contention operations like allotting the last available plot, usually inside one transaction.)"],
tip:"rowversion SQL Server-specific hai — DB2 pe version column bolna accuracy dikhata hai. Lost update term bhi bolo."},
{t:"System design: design an application tracking system for a government portal. What modules would you have?",s:0,
a:"I'd first confirm scope: which services, how many applications a year, how many offices, and peak times like last dates. Then the modules. A citizen portal for registration, the application form, document upload, payment and status tracking. A workflow module with configurable stages per service, such as clerk, verifier and approver, and assignment rules by office and role. An officer workbench with task inbox and SLA indicators. Payments with gateway integration and reconciliation. Notifications by SMS and email. Document storage. Masters and admin. Reports and MIS. Across all of these, authentication, role and jurisdiction authorization, and an audit trail.",
h:"Pehle sawaal poochho — kitne users, kitni services, peak kab. Phir modules: citizen side, workflow engine, officer inbox, payment, notification, documents, reports, admin. Audit aur security har module ke neeche ki zameen hai.",
f:["Why make the workflow configurable per service? (New services can be added through data, not code changes.)","Would you build it as microservices? (Usually a well-structured modular monolith first; split only where scale or team boundaries demand it.)"],
tip:"Seedha diagram mat banao, pehle requirement ke 2–3 sawaal poochho. \"Modular monolith first\" bolna practical lagta hai."},
{t:"For that tracking system, what core tables and APIs would you define?",s:0,
a:"Core tables: APPLICANT, APPLICATION with service code, current status and office, APPLICATION_STATUS_HISTORY for every transition, WF_STAGE and WF_TRANSITION for the configurable workflow, WF_TASK for the work item assigned to a user or role at an office, DOCUMENT with metadata and a storage path, PAYMENT with a unique gateway transaction ID, USER, ROLE and OFFICE, and AUDIT_LOG. Key APIs: POST applications, GET applications/{id}, POST applications/{id}/documents, POST applications/{id}/submit, GET tasks/mine with paging, POST tasks/{id}/actions for approve, reject or return with remarks, and GET applications/{id}/timeline for the citizen.",
h:"Current status APPLICATION mein, poori kahani STATUS_HISTORY mein. Officer ka kaam WF_TASK mein. Approve/reject ko alag-alag endpoint ke bajaye ek \"action\" endpoint pe bhejo, jisme action type aur remarks ho.",
c:`POST /api/v1/applications                   -> 201 draft created
POST /api/v1/applications/{id}/submit       -> 200 / 409 already submitted
POST /api/v1/applications/{id}/documents    -> 201 (multipart)
GET  /api/v1/tasks/mine?page=1&size=20      -> 200 officer inbox
POST /api/v1/tasks/{taskId}/actions         -> 200 { action: "APPROVE", remarks: "..." }
GET  /api/v1/applications/{id}/timeline     -> 200 status history for the citizen`,
f:["Why keep both CURRENT_STATUS and a history table? (Fast filtering on current status, full trail in history.)","Store documents in DB2 BLOBs or file/object storage? (Usually storage with metadata and a hash in the DB; keeps the database small and backups fast.)"],
tip:"Status history table bhoolna common galti hai. Action endpoint design (verb in body) REST pe practical samajh dikhata hai."},
{t:"On the last date of submission, traffic is about ten times normal. How would you make the tracking system cope?",s:1,
a:"First, keep the web tier stateless, with session state in a shared store or tokens, so I can add servers behind the load balancer. Cache masters like districts and service lists. Move slow work out of the request: receipts, PDFs, SMS and emails go to a queue and a background worker. Upload documents straight to storage rather than through DB2 BLOB writes. On the database side, make sure the hot queries are indexed, keep transactions short, and run heavy MIS reports on a replica or off-peak. Add rate limiting per user, load test at the expected peak beforehand, and monitor with alerts.",
h:"Last date = sab ek saath aate hain. Server badhao (stateless hone chahiye), bhaari kaam queue mein daalo, masters cache karo, reports ko live DB se hatao, aur pehle se load test karo.",
f:["What would you monitor during the peak? (Response time, error rate, DB connections, lock waits, queue length.)","Why is in-process session a problem here? (Users are tied to one server; recycles lose sessions; scaling out breaks without sticky sessions.)"],
tip:"Sirf \"server badha denge\" mat bolo — stateless, queue, cache, DB aur load test, har layer pe ek point do."},
{t:"How would you design the audit trail so that every status change and data edit is traceable and hard to tamper with?",s:0,
a:"I'd write audit records to an append-only AUDIT_LOG table in the same transaction as the business change, so neither can exist without the other. Each record has who, the role, when, the IP or device, the entity and ID, the action, and old and new values for changed fields, plus a correlation ID linking it to application logs. The application's database user gets INSERT and SELECT on that table but no UPDATE or DELETE. For stronger tamper evidence, each row can store a hash of its content plus the previous row's hash, so any edit breaks the chain. I'd archive old audit data by partition, never delete it casually.",
h:"Audit = CCTV recording. Business change aur audit ek hi transaction mein, warna ek ho aur doosra na ho. App user ko audit table pe delete/update ki permission hi mat do. Hash chain se chhed-chhaad pakdi jaati hai.",
c:`-- DB2
CREATE TABLE AUDIT_LOG (
  AUDIT_ID    BIGINT NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ENTITY_NAME VARCHAR(40) NOT NULL,
  ENTITY_ID   BIGINT      NOT NULL,
  ACTION      VARCHAR(20) NOT NULL,
  OLD_VALUE   CLOB(32K),
  NEW_VALUE   CLOB(32K),
  USER_ID     INTEGER     NOT NULL,
  CLIENT_IP   VARCHAR(45),
  ACTED_AT    TIMESTAMP   NOT NULL DEFAULT CURRENT TIMESTAMP,
  ROW_HASH    CHAR(64)
);
GRANT INSERT, SELECT ON AUDIT_LOG TO USER PORTAL_APP;   -- no UPDATE/DELETE`,
f:["Triggers or application code for auditing? (Triggers catch every change, including manual fixes; the app knows the real user and reason. Often both.)","Does DB2 have anything built in? (Yes, system-period temporal tables keep row history automatically, DB2 10+.)"],
tip:"\"Same transaction\" aur \"no UPDATE/DELETE grant\" — yeh do points sabse zyada weight rakhte hain."},
{t:"After moving the app behind a reverse proxy that terminates HTTPS, redirects go to http:// URLs and every log shows the proxy's IP as the client IP. What's wrong?",s:1,
a:"The proxy terminates TLS and forwards plain HTTP, so the app thinks the scheme is http and the remote IP is the proxy's. The proxy sends the original values in X-Forwarded-For and X-Forwarded-Proto headers, but ASP.NET Core ignores them unless you add the Forwarded Headers middleware early in the pipeline. I'd configure it with the proxy's address as a known proxy, so the headers can't be spoofed by clients, and place it before authentication, HTTPS redirection and logging. In classic ASP.NET on IIS, you'd read X-Forwarded-For yourself or use an IIS module.",
h:"Proxy beech mein khada hai, isliye app ko lagta hai saari request proxy se aayi aur HTTP pe aayi. Asli jaankari headers mein aati hai — Forwarded Headers middleware lagao aur sirf trusted proxy ke headers maano.",
c:`builder.Services.Configure<ForwardedHeadersOptions>(o =>
{
    o.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    o.KnownProxies.Add(IPAddress.Parse("10.0.0.5"));   // only trust our proxy
});

var app = builder.Build();
app.UseForwardedHeaders();      // very early
app.UseHttpsRedirection();
app.UseAuthentication();`,
f:["Why does the wrong scheme matter for security? (Cookies may lose the Secure flag and OAuth redirect URIs break.)","Why restrict known proxies? (Otherwise any client can fake X-Forwarded-For and hide their IP in audit logs.)"],
tip:"Audit log mein galat IP government portal ke liye serious issue hai — yeh link karke bolo."},
{t:"Calls to an external SMS gateway get slower through the day and then fail with socket errors, although the gateway is fine. The code creates a new HttpClient in a using block per call. What's happening?",s:1,
a:"Disposing HttpClient closes its connection, but each socket stays in TIME_WAIT for a while, so creating one per call under load exhausts the available sockets, and every new connection also pays the TCP and TLS handshake cost. The opposite mistake, one static HttpClient forever, avoids that but doesn't pick up DNS changes. The right fix in ASP.NET Core is IHttpClientFactory with a typed client. It pools and recycles handlers, and lets me configure base address, timeouts and retry policies in one place. On .NET Framework, I'd use a single shared HttpClient instance.",
h:"Har call pe naya HttpClient = har baar naya phone connection lagana aur kaat dena. Kati hui lines kuch der busy rehti hain, aur ek din lines khatam. IHttpClientFactory connections ko pool aur recycle karta hai.",
c:`builder.Services.AddHttpClient<SmsGatewayClient>(c =>
{
    c.BaseAddress = new Uri("https://sms.example.gov/");
    c.Timeout = TimeSpan.FromSeconds(10);
});

public class SmsGatewayClient
{
    private readonly HttpClient _http;
    public SmsGatewayClient(HttpClient http) => _http = http;   // from the factory
    public Task<HttpResponseMessage> SendAsync(SmsDto dto) => _http.PostAsJsonAsync("send", dto);
}`,
f:["Why not a single static HttpClient in .NET Core? (Works, but DNS changes aren't seen unless you set PooledConnectionLifetime on SocketsHttpHandler.)","How would you add retries? (A Polly policy or the .NET 8 resilience handler on the typed client, only for transient errors.)"],
tip:"Socket exhaustion + DNS issue — dono taraf ki galti bolna balanced answer hai. Framework vs Core ka fark bhi."}
],
coding:[
{t:"C85 · Thread-safe in-memory rate limiter (fixed window)",p:"Implement <code>FixedWindowRateLimiter</code> with <code>bool TryAcquire(string clientKey)</code>. Each client may make at most <code>limit</code> requests per <code>window</code> (for example 5 per minute). Windows are fixed and aligned (12:00:00–12:00:59, 12:01:00–12:01:59). It must be safe when many threads call it at once, and testable without waiting for real time.",hint:"ConcurrentDictionary mein har client ka counter. Counter ko update karte waqt lock lagao. Time ko constructor mein Func se inject karo taaki test mein ghadi aage badha sako.",
sol:{code:`public sealed class FixedWindowRateLimiter
{
    private sealed class Counter { public long WindowStartTicks; public int Count; }

    private readonly int _limit;
    private readonly long _windowTicks;
    private readonly Func<DateTime> _utcNow;
    private readonly ConcurrentDictionary<string, Counter> _counters =
        new ConcurrentDictionary<string, Counter>();

    public FixedWindowRateLimiter(int limit, TimeSpan window, Func<DateTime> utcNow = null)
    {
        if (limit <= 0) throw new ArgumentOutOfRangeException(nameof(limit));
        if (window <= TimeSpan.Zero) throw new ArgumentOutOfRangeException(nameof(window));
        _limit = limit;
        _windowTicks = window.Ticks;
        _utcNow = utcNow ?? (() => DateTime.UtcNow);
    }

    public bool TryAcquire(string clientKey)
    {
        long now = _utcNow().Ticks;
        long windowStart = now - (now % _windowTicks);       // aligned window

        var counter = _counters.GetOrAdd(clientKey, _ => new Counter { WindowStartTicks = windowStart });
        lock (counter)                                       // per-client lock, not global
        {
            if (counter.WindowStartTicks != windowStart)     // new window: reset
            {
                counter.WindowStartTicks = windowStart;
                counter.Count = 0;
            }
            if (counter.Count >= _limit) return false;
            counter.Count++;
            return true;
        }
    }

    // Call from a timer to stop the dictionary growing forever.
    public void RemoveExpired()
    {
        long current = _utcNow().Ticks;
        current -= current % _windowTicks;
        foreach (var kv in _counters)
            if (kv.Value.WindowStartTicks < current) _counters.TryRemove(kv.Key, out _);
    }
}`,expl:"<p><b>Complexity:</b> O(1) per call. Memory is O(active clients), kept in check by <code>RemoveExpired</code>.</p><p><b>Thread safety:</b> <code>GetOrAdd</code> makes sure every caller ends up with the same counter object for a key, even if the factory runs twice in a race. The <code>lock</code> on that counter makes the check-reset-increment sequence atomic. Locking per client avoids one global lock becoming a bottleneck. A rare race with <code>RemoveExpired</code> can lose one count for a client at a window boundary, which is acceptable for rate limiting; say so.</p><p><b>Common mistakes:</b> <code>if (Count &lt; limit) Count++</code> without a lock (two threads both pass), using <code>DateTime.Now</code> (time-zone and DST jumps), sliding windows by accident, and never cleaning up keys.</p><p><b>How to present:</b> mention the known weakness of fixed windows: a client can send <code>limit</code> requests at the end of one window and <code>limit</code> more at the start of the next. Sliding window or token bucket fixes that. In production, ASP.NET Core .NET 7+ has built-in rate limiting middleware (<code>AddRateLimiter</code> with a fixed window, sliding window or token bucket limiter), and an in-memory limiter only works per server; with several servers you'd need a shared store such as Redis.</p><p class=\"note\">Hinglish: Har client ka ek counter, har minute naya. Counter ko chhoote waqt lock lagao taaki do thread ek saath limit cross na karein. Ghadi inject karo, test mein time aage khisakao.</p>"}},
{t:"C86 · Validate and parse a CSV of applications with per-line errors",p:"A district office uploads a CSV with header <code>ApplicationNo,ApplicantName,Mobile,AppliedOn,Fee</code>. Parse it into <code>ApplicationRow</code> objects. Rules: all fields required; <code>Mobile</code> is exactly 10 digits; <code>AppliedOn</code> is <code>dd-MM-yyyy</code> and not in the future; <code>Fee</code> is a decimal &gt;= 0; <code>ApplicationNo</code> must be unique in the file. Names may be quoted and contain commas (<code>\"Sharma, Ravi\"</code>). Return the valid rows plus <b>all</b> errors for each bad line (line number + messages). One bad line must not stop the rest.",hint:"Line by line padho, line number gino. Har line ke liye errors ki list banao, saare rules check karo, list khaali ho tabhi object banao. Quotes ke liye chhota sa state-machine splitter.",
sol:{code:`public record ApplicationRow(string ApplicationNo, string ApplicantName, string Mobile, DateTime AppliedOn, decimal Fee);
public record LineError(int LineNo, IReadOnlyList<string> Messages);

public static (List<ApplicationRow> Valid, List<LineError> Errors) Parse(TextReader reader, DateTime today)
{
    var valid = new List<ApplicationRow>(); var errors = new List<LineError>();
    var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
    string header = reader.ReadLine();
    if (header?.Trim() != "ApplicationNo,ApplicantName,Mobile,AppliedOn,Fee")
    { errors.Add(new LineError(1, new[] { "Invalid or missing header" })); return (valid, errors); }

    string line; int lineNo = 1;
    while ((line = reader.ReadLine()) != null)
    {
        lineNo++;
        if (string.IsNullOrWhiteSpace(line)) continue;
        var msgs = new List<string>();
        var f = SplitCsvLine(line);
        if (f.Count != 5) { errors.Add(new LineError(lineNo, new[] { $"Expected 5 fields, found {f.Count}" })); continue; }

        string appNo = f[0].Trim(), name = f[1].Trim(), mobile = f[2].Trim();
        if (appNo.Length == 0) msgs.Add("ApplicationNo is required");
        else if (!seen.Add(appNo)) msgs.Add($"Duplicate ApplicationNo {appNo}");
        if (name.Length == 0) msgs.Add("ApplicantName is required");
        if (mobile.Length != 10 || !mobile.All(char.IsDigit)) msgs.Add("Mobile must be 10 digits");
        if (!DateTime.TryParseExact(f[3].Trim(), "dd-MM-yyyy", CultureInfo.InvariantCulture, DateTimeStyles.None, out var applied))
            msgs.Add("AppliedOn must be dd-MM-yyyy");
        else if (applied.Date > today.Date) msgs.Add("AppliedOn cannot be in the future");
        if (!decimal.TryParse(f[4].Trim(), NumberStyles.Number, CultureInfo.InvariantCulture, out var fee) || fee < 0)
            msgs.Add("Fee must be a number >= 0");

        if (msgs.Count > 0) errors.Add(new LineError(lineNo, msgs));
        else valid.Add(new ApplicationRow(appNo, name, mobile, applied, fee));
    }
    return (valid, errors);
}

// Handles quoted fields with commas and doubled quotes ("") inside quotes.
static List<string> SplitCsvLine(string line)
{
    var fields = new List<string>(); var sb = new StringBuilder(); bool inQuotes = false;
    for (int i = 0; i < line.Length; i++)
    {
        char c = line[i];
        if (inQuotes)
        {
            if (c == '"' && i + 1 < line.Length && line[i + 1] == '"') { sb.Append('"'); i++; }
            else if (c == '"') inQuotes = false;
            else sb.Append(c);
        }
        else if (c == '"') inQuotes = true;
        else if (c == ',') { fields.Add(sb.ToString()); sb.Clear(); }
        else sb.Append(c);
    }
    fields.Add(sb.ToString());
    return fields;
}`,expl:"<p><b>Complexity:</b> O(total characters) time; O(rows) space for results and the duplicate set. Reading through a <code>TextReader</code> streams the file instead of loading it all at once.</p><p><b>Design points:</b> every rule runs and all messages are collected, so the office can fix a line in one go. The duplicate check uses a <code>HashSet</code>. <code>today</code> is passed in, so tests are deterministic. <code>InvariantCulture</code> means a server running in another culture doesn't misread dates or decimals. Records need C# 9; on older C# use small classes.</p><p><b>Common mistakes:</b> <code>line.Split(',')</code> (breaks on <code>\"Sharma, Ravi\"</code>), <code>DateTime.Parse</code> (culture-dependent, accepts MM-dd), throwing on the first bad line, reporting the wrong line number, and <code>char.IsDigit</code> accepting non-ASCII digits (use <code>c &gt;= '0' &amp;&amp; c &lt;= '9'</code> to be strict). This splitter doesn't support line breaks inside quoted fields.</p><p><b>How to present:</b> say you'd use a tested library (CsvHelper, or <code>TextFieldParser</code> on .NET Framework) in production, but the validation and error-report design stays the same. Then insert valid rows in one transaction, or in batches, and give the user a downloadable error report.</p><p class=\"note\">Hinglish: Har line ka apna errors ka thaila. Saare rules chalao, thaila khaali hai to row valid. Ek kharab line poori file nahi rokti.</p>"}}],
sql:{schema:`-- DB2
CREATE TABLE OFFICE (
  OFFICE_ID     INTEGER NOT NULL PRIMARY KEY,
  OFFICE_NAME   VARCHAR(100) NOT NULL,
  DISTRICT_CODE CHAR(4) NOT NULL
);
CREATE TABLE APP_USER (
  USER_ID   INTEGER NOT NULL PRIMARY KEY,
  USER_NAME VARCHAR(100) NOT NULL,
  ROLE_CODE VARCHAR(20) NOT NULL,          -- CLERK, VERIFIER, APPROVER
  OFFICE_ID INTEGER NOT NULL REFERENCES OFFICE(OFFICE_ID)
);
CREATE TABLE APPLICATION (
  APP_ID         BIGINT NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APPLICATION_NO VARCHAR(20) NOT NULL UNIQUE,
  APPLICANT_ID   BIGINT NOT NULL,
  SERVICE_CODE   VARCHAR(10) NOT NULL,
  OFFICE_ID      INTEGER NOT NULL REFERENCES OFFICE(OFFICE_ID),
  CURRENT_STATUS VARCHAR(20) NOT NULL,
  SUBMITTED_AT   TIMESTAMP,
  VERSION        INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE PLOT (
  PLOT_ID   INTEGER NOT NULL PRIMARY KEY,
  PLOT_NO   VARCHAR(20) NOT NULL,
  SCHEME_ID INTEGER NOT NULL
);
CREATE TABLE PLOT_LEASE (
  LEASE_ID   INTEGER NOT NULL PRIMARY KEY,
  PLOT_ID    INTEGER NOT NULL REFERENCES PLOT(PLOT_ID),
  LESSEE_ID  BIGINT  NOT NULL,
  START_DATE DATE    NOT NULL,
  END_DATE   DATE,                         -- NULL = open-ended; END_DATE is inclusive
  CHECK (END_DATE IS NULL OR END_DATE >= START_DATE)
);`,
items:[
{t:"S85 · Tables + indexes for the tracking system, and the 'my pending tasks' query",p:"Using <code>OFFICE</code>, <code>APP_USER</code> and <code>APPLICATION</code> from the schema, design the workflow task table and its status history, with indexes. Then write the officer inbox query: open tasks assigned <b>directly to me</b>, plus open, <b>unclaimed</b> tasks assigned to <b>my role in my office</b>. Show application number, service, stage, due date and days overdue, oldest due first, 20 per page.",
sol:{code:`-- DB2 · Workflow task and history
CREATE TABLE WF_TASK (
  TASK_ID          BIGINT NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APP_ID           BIGINT NOT NULL REFERENCES APPLICATION(APP_ID),
  STAGE_CODE       VARCHAR(20) NOT NULL,       -- VERIFY, APPROVE ...
  OFFICE_ID        INTEGER NOT NULL REFERENCES OFFICE(OFFICE_ID),
  ASSIGNED_ROLE    VARCHAR(20) NOT NULL,
  ASSIGNED_USER_ID INTEGER REFERENCES APP_USER(USER_ID),  -- NULL = in the role pool
  TASK_STATUS      CHAR(4) NOT NULL DEFAULT 'OPEN',       -- OPEN / DONE / CANC
  CREATED_AT       TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP,
  DUE_DATE         DATE NOT NULL,
  COMPLETED_AT     TIMESTAMP
);
CREATE TABLE APPLICATION_STATUS_HISTORY (
  HIST_ID     BIGINT NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APP_ID      BIGINT NOT NULL REFERENCES APPLICATION(APP_ID),
  FROM_STATUS VARCHAR(20),
  TO_STATUS   VARCHAR(20) NOT NULL,
  ACTED_BY    INTEGER NOT NULL REFERENCES APP_USER(USER_ID),
  REMARKS     VARCHAR(500),
  ACTED_AT    TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP
);
-- One index per access path of the inbox
CREATE INDEX IX_TASK_USER ON WF_TASK (ASSIGNED_USER_ID, TASK_STATUS, DUE_DATE);
CREATE INDEX IX_TASK_POOL ON WF_TASK (OFFICE_ID, ASSIGNED_ROLE, TASK_STATUS, DUE_DATE);
CREATE INDEX IX_TASK_APP  ON WF_TASK (APP_ID);
CREATE INDEX IX_HIST_APP  ON APPLICATION_STATUS_HISTORY (APP_ID, ACTED_AT);

-- My pending tasks (parameter ? = my USER_ID, used three times)
WITH ME (USER_ID, ROLE_CODE, OFFICE_ID) AS (
    SELECT USER_ID, ROLE_CODE, OFFICE_ID FROM APP_USER WHERE USER_ID = ?
),
MY_TASKS AS (
    SELECT T.* FROM WF_TASK T, ME
    WHERE T.ASSIGNED_USER_ID = ME.USER_ID AND T.TASK_STATUS = 'OPEN'
    UNION ALL
    SELECT T.* FROM WF_TASK T, ME
    WHERE T.OFFICE_ID = ME.OFFICE_ID AND T.ASSIGNED_ROLE = ME.ROLE_CODE
      AND T.ASSIGNED_USER_ID IS NULL AND T.TASK_STATUS = 'OPEN'
)
SELECT M.TASK_ID, A.APPLICATION_NO, A.SERVICE_CODE, M.STAGE_CODE, M.DUE_DATE,
       CASE WHEN M.DUE_DATE < CURRENT DATE
            THEN DAYS(CURRENT DATE) - DAYS(M.DUE_DATE) ELSE 0 END AS DAYS_OVERDUE,
       CASE WHEN M.ASSIGNED_USER_ID IS NULL THEN 'POOL' ELSE 'MINE' END AS SOURCE
FROM MY_TASKS M
JOIN APPLICATION A ON A.APP_ID = M.APP_ID
ORDER BY M.DUE_DATE, M.TASK_ID
FETCH FIRST 20 ROWS ONLY;
-- Page 2+: add OFFSET 20 ROWS before FETCH (DB2 LUW 11.1+ / z/OS 12+),
-- or keyset paging: WHERE (DUE_DATE, TASK_ID) > (last values) on older versions.`,expl:"<p><b>Design:</b> the task table separates <i>who must act now</i> from the application itself. A NULL <code>ASSIGNED_USER_ID</code> means the task sits in a role pool until someone claims it (claiming = <code>UPDATE ... SET ASSIGNED_USER_ID = ? WHERE TASK_ID = ? AND ASSIGNED_USER_ID IS NULL</code>, which is safe against two officers claiming together). History is append-only for the timeline and audit.</p><p><b>Why UNION ALL, not OR:</b> the two branches match two different indexes. An <code>OR</code> across different columns often pushes the optimizer to a scan; <code>UNION ALL</code> lets each branch do an index seek on <code>IX_TASK_USER</code> or <code>IX_TASK_POOL</code>. The branches can't overlap (one requires a user, the other requires NULL), so ALL is correct and avoids a sort.</p><p><b>Index order:</b> equality columns first (<code>OFFICE_ID, ASSIGNED_ROLE, TASK_STATUS</code>), then <code>DUE_DATE</code> so rows come out already ordered.</p><p><b>Ties and paging:</b> <code>TASK_ID</code> in ORDER BY makes paging stable when many tasks share a due date. DAYS() difference gives whole days.</p><p class=\"note\">Hinglish: Officer ka inbox = mere naam ke kaam + mere role ke pool ke kaam. Dono ke liye alag index, aur OR ki jagah UNION ALL taaki dono index kaam aayein.</p>"}},
{t:"S86 · Detect overlapping lease periods for the same plot",p:"Using <code>PLOT_LEASE</code>, find every pair of leases on the <b>same plot</b> whose periods overlap. <code>END_DATE</code> is inclusive and NULL means the lease is still running. Show each pair once, with plot number and both date ranges. Then say how you'd prevent new overlaps.",
sol:{code:`-- DB2 · Approach 1: self-join, every overlapping pair once
SELECT P.PLOT_NO,
       A.LEASE_ID AS LEASE_1, A.START_DATE AS START_1, A.END_DATE AS END_1,
       B.LEASE_ID AS LEASE_2, B.START_DATE AS START_2, B.END_DATE AS END_2
FROM PLOT_LEASE A
JOIN PLOT_LEASE B
  ON  B.PLOT_ID  = A.PLOT_ID
  AND B.LEASE_ID > A.LEASE_ID                                   -- each pair once
  AND A.START_DATE <= COALESCE(B.END_DATE, DATE('9999-12-31'))
  AND B.START_DATE <= COALESCE(A.END_DATE, DATE('9999-12-31'))
JOIN PLOT P ON P.PLOT_ID = A.PLOT_ID
ORDER BY P.PLOT_NO, A.START_DATE;

-- DB2 · Approach 2: window function, flags leases that start before an earlier one ended
SELECT PLOT_ID, LEASE_ID, START_DATE, END_DATE
FROM (
    SELECT L.*,
           MAX(COALESCE(END_DATE, DATE('9999-12-31')))
             OVER (PARTITION BY PLOT_ID ORDER BY START_DATE, LEASE_ID
                   ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) AS MAX_PREV_END
    FROM PLOT_LEASE L
) X
WHERE START_DATE <= MAX_PREV_END;`,expl:"<p><b>Approach:</b> two ranges overlap when each starts on or before the other ends: <code>A.start &lt;= B.end AND B.start &lt;= A.end</code>. This one rule covers every case (partial, contained, identical). <code>COALESCE</code> turns an open-ended lease into a far-future date. <code>B.LEASE_ID &gt; A.LEASE_ID</code> avoids comparing a lease with itself and listing each pair twice.</p><p><b>Inclusive vs exclusive ends:</b> with inclusive ends, a lease ending 31-03 and the next starting 31-03 overlap by a day; one starting 01-04 doesn't. If ends were exclusive, use <code>&lt;</code> instead of <code>&lt;=</code>. Say your assumption aloud.</p><p><b>Approach 2</b> is O(n log n) per plot and better for big tables when you only need to flag offending leases, not list pairs. The running MAX of previous end dates catches overlaps with any earlier lease, not just the immediately previous one.</p><p><b>Prevention:</b> DB2 has no exclusion constraint like PostgreSQL. Options: in the insert procedure, lock the plot row (<code>SELECT ... FROM PLOT WHERE PLOT_ID = ? FOR UPDATE</code>), check with the overlap condition, then insert, all in one transaction; or use a DB2 10+ application-period temporal table with <code>PRIMARY KEY (PLOT_ID, BUSINESS_TIME WITHOUT OVERLAPS)</code> (business-time end is exclusive there). An index on <code>(PLOT_ID, START_DATE)</code> supports both queries.</p><p class=\"note\">Hinglish: Do lease tab takraate hain jab dono ek-dusre ke khatam hone se pehle shuru ho jaayein. NULL end ko door ki date maano, aur pair ek hi baar dikhane ke liye LEASE_ID &gt; wali condition.</p>"}}]},
yourTurn:["What is the difference between app.Use, app.Run and app.Map in ASP.NET Core?","Why should a Web API return ProblemDetails for errors instead of a custom error object per controller?","In EF Core, what does SaveChanges do in terms of transactions when you've modified five entities?","For the tracking system, how would you handle SLA breach alerts for tasks that are overdue?","Scenario: the interviewer asks 'Your idempotency table will grow forever and slow inserts. What do you do?' Answer it."],
yourTurnAns:["Use adds middleware that can call next; Run adds terminal middleware that never calls next; Map branches the pipeline by path prefix so a separate sub-pipeline handles those requests.","ProblemDetails (RFC 7807, updated by RFC 9457) is a standard JSON shape with type, title, status, detail and extensions, so every client parses errors the same way. ASP.NET Core produces it for validation errors with [ApiController], and AddProblemDetails (.NET 7+) standardises other errors too.","It wraps all the pending INSERT, UPDATE and DELETE statements in a single transaction by default, so either all five changes are saved or none are. You need an explicit transaction only to span several SaveChanges calls or raw SQL.","A scheduled background job queries open tasks with DUE_DATE before today using the task status and due date index, sends notifications to the officer and their supervisor, and records an escalation row so the same alert isn't sent repeatedly. Optionally it reassigns or escalates the task after a further threshold.","Keys only need to live as long as clients may retry, typically 24 to 72 hours. Add an index on CREATED_AT and run a nightly job that deletes expired keys in small committed batches, or partition the table by date and detach old partitions. The primary key index keeps lookups fast meanwhile."],
revision:["Request body is forward-only: EnableBuffering, read, then Position = 0.","Middleware for HTTP-wide concerns; filters when you need action context.","Multiple registrations: IEnumerable<T> gets all, single T gets the last; .NET 8 adds keyed services.","Scoped service in a BackgroundService: create a scope with IServiceScopeFactory per unit of work.","Resource-based auth: AuthorizationHandler<TRequirement, TResource> + IAuthorizationService.AuthorizeAsync.","201 + Location, 400 ProblemDetails, 409 conflict, 404 for others' records.","Idempotency key + unique constraint + stored response stops duplicate POSTs.","N+1: projection or Include; AsSplitQuery for multiple collections (EF Core 5+).","On DB2, optimistic concurrency uses a version column or ROW CHANGE TIMESTAMP, not rowversion.","Design answers: requirements, modules, data, APIs, then scale, security and audit."]};
