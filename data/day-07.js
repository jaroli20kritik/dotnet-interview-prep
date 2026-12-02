/* Day 7 */
DAYS[7]={title:"SOLID + DI, revision, Mock #1",week:"Week 1 · C# Fundamentals",
chips:["SRP & OCP","LSP & ISP","DIP vs DI vs IoC","Service locator","DI in MVC 5 vs Core","Mock #1 (Days 1–6)"],
concepts:`
<h2>Day 6 recap (2 minute)</h2>
<ul><li><code>await</code> thread chhod deta hai; classic ASP.NET mein <code>.Result</code> = deadlock ka khatra.</li><li>Independent calls ke liye <code>Task.WhenAll</code>; CancellationToken har layer tak pass karo.</li><li><code>lock</code> private object pe, async mein <code>SemaphoreSlim</code>, counter ke liye <code>Interlocked</code>.</li><li>Dispose unmanaged resources ke liye; HttpClient reuse karo; records = value equality + <code>with</code>.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>SOLID ek line mein</h3>
<ul><li><b>S</b>ingle Responsibility — ek class, badalne ki ek hi wajah.</li><li><b>O</b>pen/Closed — naya feature = naya code add karo, purana mat chhedo.</li><li><b>L</b>iskov Substitution — child ko parent ki jagah lagao to kuch na toote.</li><li><b>I</b>nterface Segregation — chhote, focused interfaces; kisi ko bekaar methods implement na karne padein.</li><li><b>D</b>ependency Inversion — high-level code abstraction pe depend kare, DB2 class jaise concrete detail pe nahi.</li></ul>
<p><b>Analogy:</b> Sarkari daftar. Har clerk ka ek kaam (SRP). Naya scheme aaye to naya counter kholo, purane counters mat todo (OCP). Leave pe gaye clerk ki jagah temporary clerk aaye to wahi kaam same rules se kare (LSP). Har form mein sirf us department ke sawaal (ISP). Officer ko farak nahi padta file kaun laaya, bas file proper format mein ho (DIP).</p>
<h3>DIP, IoC aur DI — fark</h3>
<p>DIP ek <b>principle</b> hai (abstraction pe depend karo). IoC ek <b>idea</b> hai (objects banane ka control framework/container ko de do). DI ek <b>technique</b> hai (dependencies constructor se bahar se do). Container (Autofac, Unity, ya Core ka built-in) yeh wiring automatic karta hai.</p>
<h3>MVC 5 vs ASP.NET Core</h3>
<p>MVC 5 mein DI built-in nahi hai: Autofac/Unity/Ninject jaisa container lagao aur <code>DependencyResolver.SetResolver</code> se register karo. ASP.NET Core mein DI pehle se andar hai: <code>builder.Services.AddScoped&lt;IRepo, Repo&gt;()</code>.</p>
<h3>Mock #1</h3>
<p>Aaj ke aakhri 5 sawaal "Mock:" se shuru hote hain aur Day 1–6 ko mila ke poochhte hain. Inhe timer laga ke bolo: har jawab 60 second ke andar, structure ke saath.</p>`,
qa:[
{t:"Your ApplicationController validates input, builds DB2 SQL, generates a PDF receipt and sends an SMS. Which principle does this break, and how would you refactor it?",s:1,
a:"It breaks the Single Responsibility Principle: the controller has four reasons to change, such as a new validation rule, a schema change, a receipt layout change or a new SMS vendor. I'd keep the controller thin, handling only HTTP concerns, and move work into focused classes: a validator, an IApplicationRepository for DB2 access, an IReceiptGenerator and an INotifier, coordinated by an ApplicationService. Each piece can then be tested and changed independently, and the controller just calls the service and returns a view.",
h:"Ek class, chaar kaam = chaar wajah badalne ki. SMS vendor badla to controller chhedna pad raha hai, yeh galat hai. Har kaam ki alag class banao, controller sirf HTTP sambhaale.",
c:`public class ApplicationController : Controller {
    private readonly IApplicationService _service;
    public ApplicationController(IApplicationService service) => _service = service;

    [HttpPost, ValidateAntiForgeryToken]
    public async Task<ActionResult> Submit(ApplicationVm vm) {
        if (!ModelState.IsValid) return View(vm);
        var result = await _service.SubmitAsync(vm);   // validation, DB2, PDF, SMS inside
        return RedirectToAction("Receipt", new { id = result.ApplicationNo });
    }
}`,
f:["Does SRP mean one method per class? (No, one reason to change / one responsibility.)","How do you spot SRP violations? (Huge classes, many dependencies, unrelated changes touching the same file.)"],
tip:"\"Reason to change\" phrase use karo — sirf \"ek kaam\" bolna weak lagta hai."},
{t:"Every month a new eligibility rule is added to a 400-line Validate() method full of if-blocks, and each change breaks something. How does Open/Closed help?",s:1,
a:"The method isn't closed for modification: every new rule means editing the same fragile code. I'd define an IEligibilityRule interface with one method returning a result, implement each rule as its own small class, and have the validator loop over all registered rules. Adding a rule then means adding a class and registering it, without touching existing ones. Each rule gets its own unit tests, and rules can even be enabled per scheme from configuration.",
h:"Har mahine purana method kholna = har baar kuch todne ka risk. Har rule ko apni class do; naya rule = nayi class. Purana code band (closed), naya add karna khula (open).",
c:`public interface IEligibilityRule {
    string Validate(ApplicationVm app);   // null = passed, else error message
}
public class AgeRule : IEligibilityRule {
    public string Validate(ApplicationVm a) => a.Age >= 18 ? null : "Applicant must be 18+";
}
public class IncomeRule : IEligibilityRule {
    public string Validate(ApplicationVm a) => a.AnnualIncome <= 300000 ? null : "Income limit exceeded";
}
public class EligibilityValidator {
    private readonly IEnumerable<IEligibilityRule> _rules;
    public EligibilityValidator(IEnumerable<IEligibilityRule> rules) => _rules = rules;
    public List<string> Check(ApplicationVm a) =>
        _rules.Select(r => r.Validate(a)).Where(e => e != null).ToList();
}`,
f:["Does OCP mean you never modify code? (No — bug fixes are fine; it's about extending behaviour.)","How does DI help here? (Register all rules; the container injects IEnumerable of them.)"],
tip:"Day 2 mein Strategy dekha tha; yahan \"rules collection\" pattern dikhao — alag example se depth lagti hai."},
{t:"Explain the Liskov Substitution Principle with a realistic violation.",s:0,
a:"LSP says a derived type must be usable anywhere its base type is expected without breaking correctness. A classic violation: a PaymentMode base class has a Refund method, and CashCounterPayment overrides it to throw NotSupportedException. Code that refunds any PaymentMode now crashes for cash payments. Callers start adding type checks, which is a smell. The fix is to model capabilities honestly: move Refund into an IRefundable interface that only refundable modes implement, so the type system prevents invalid calls.",
h:"Child ko parent ki jagah lagao to program same tarah chale. Agar child bolta hai \"yeh method mere liye nahi\" aur exception phenkta hai, to woh asli child nahi hai. Capability ko alag interface mein nikaalo.",
c:`// Violation
public class PaymentMode { public virtual void Refund(decimal amt) { /* ... */ } }
public class CashCounterPayment : PaymentMode {
    public override void Refund(decimal amt) => throw new NotSupportedException();
}

// Fix
public interface IRefundable { void Refund(decimal amt); }
public class UpiPayment : PaymentMode, IRefundable { public void Refund(decimal amt) { /* ... */ } }
public class CashCounterPayment : PaymentMode { }   // no Refund at all`,
f:["What are LSP warning signs? (NotSupportedException overrides, is-checks before calls, stronger preconditions in subclasses.)","Is Square : Rectangle an LSP violation? (Yes, if Rectangle has independent settable width and height.)"],
tip:"Rectangle-Square sab bolte hain. Real domain example (payment refund) zyada strong lagta hai."},
{t:"What is the Interface Segregation Principle? Give an example from a portal codebase.",s:0,
a:"ISP says clients shouldn't be forced to depend on methods they don't use. Suppose IApplicationService has fifteen methods: submit, approve, reject, export to Excel, send reminders and so on. The public-facing controller only needs Submit and GetStatus, yet it depends on all fifteen, and every test mock must deal with the whole interface. I'd split it into role-based interfaces like IApplicationSubmission, IApplicationApproval and IApplicationReports. One class can still implement several, but each consumer depends only on what it needs.",
h:"Moti interface = har consumer ko poora bojh. Chhote, role-wise interfaces banao. Ek class kai interfaces implement kar sakti hai, lekin consumer sirf apne kaam wala dekhe.",
c:`public interface IApplicationSubmission {
    Task<string> SubmitAsync(ApplicationVm vm);
    Task<string> GetStatusAsync(string appNo);
}
public interface IApplicationApproval {
    Task ApproveAsync(string appNo, string officerId);
    Task RejectAsync(string appNo, string reason);
}
public class ApplicationService : IApplicationSubmission, IApplicationApproval { /* ... */ }`,
f:["How does ISP relate to SRP? (Both reduce coupling; ISP looks from the consumer's side.)","Can too many tiny interfaces be a problem? (Yes — split by real client needs, not one method each.)"],
tip:"Consumer ke nazariye se bolo: \"controller ko sirf 2 methods chahiye, 15 kyun dekhe\"."},
{t:"Explain the Dependency Inversion Principle with a before-and-after example.",s:0,
a:"DIP says high-level policy shouldn't depend on low-level details; both should depend on abstractions, and the abstraction belongs with the high-level code. If ApplicationService does new Db2ApplicationRepository() internally, it's welded to DB2 and can't be unit tested without a database. Instead, the service depends on an IApplicationRepository interface it defines, and the DB2 implementation is supplied from outside, usually by constructor injection. Then I can test with a fake and swap the data access without touching business logic.",
h:"Business logic (high-level) ko DB2 class (detail) ka naam bhi nahi pata hona chahiye. Beech mein interface rakho. Ab test mein fake repository, production mein DB2 wali — service same rahegi.",
c:`// Before: tightly coupled
public class ApplicationService {
    private readonly Db2ApplicationRepository _repo = new Db2ApplicationRepository();
}

// After: depends on an abstraction
public interface IApplicationRepository { Task<Application> GetAsync(string appNo); }

public class ApplicationService {
    private readonly IApplicationRepository _repo;
    public ApplicationService(IApplicationRepository repo) => _repo = repo;
}
public class Db2ApplicationRepository : IApplicationRepository { /* IBM.Data.DB2 code */ }`,
f:["Who owns the interface? (The high-level layer that uses it.)","Does every class need an interface? (No — abstract things that vary or must be faked: data, external services, time.)"],
tip:"\"Inversion\" ka matlab samjhao: dependency ki direction ulti — detail abstraction ko implement karti hai."},
{t:"What's the difference between DIP, IoC and DI?",s:0,
a:"DIP is a design principle: depend on abstractions, not concrete details. Inversion of Control is a broader idea: instead of your code controlling object creation and flow, a framework or container does, like MVC creating controllers and calling your actions. Dependency Injection is a specific technique that implements IoC for dependencies: an object receives what it needs, usually through its constructor, rather than creating it. A DI container automates that wiring and manages lifetimes.",
h:"DIP = niyam (abstraction pe depend karo). IoC = control framework ko de do. DI = dependencies bahar se do (constructor se). Container = yeh sab automatic karne wali machine.",
f:["Can you do DI without a container? (Yes — pure DI, wiring by hand in the composition root.)","What is the composition root? (The one place near the entry point where the object graph is wired.)"],
tip:"Teeno ko ek-ek line mein alag karo. Log aksar teeno ko same samajhte hain."},
{t:"Constructor, property and method injection: when would you use each?",s:0,
a:"Constructor injection is the default: required dependencies are explicit, the object can't exist without them, and fields can be readonly. Property injection fits optional dependencies with a sensible default, like a logger that defaults to a null logger, but it hides requirements and allows half-initialized objects. Method injection passes a dependency to the one method that needs it, often when it varies per call, such as a CancellationToken or a specific file stream.",
h:"Zaroori cheez → constructor (bina iske object hi na bane). Optional → property. Sirf ek call ke liye → method parameter.",
c:`public class ReceiptService {
    private readonly IReceiptRepository _repo;          // required
    public ILogger Logger { get; set; } = NullLogger.Instance;   // optional
    public ReceiptService(IReceiptRepository repo) => _repo = repo;

    public Task<byte[]> RenderAsync(string appNo, IPdfRenderer renderer, CancellationToken ct)
        => /* method injection */ renderer.RenderAsync(appNo, ct);
}`,
f:["Does the ASP.NET Core container support property injection? (Not built-in; containers like Autofac do.)","Why can constructor injection expose design problems? (Long parameter lists reveal too many responsibilities.)"],
tip:"\"Constructor injection default hai, kyunki dependencies explicit hoti hain\" — yeh line zaroor bolo."},
{t:"What is the service locator pattern, and why is it considered an anti-pattern?",s:0,
a:"With a service locator, classes ask a global container for dependencies at run time, for example DependencyResolver.Current.GetService inside a method. It hides dependencies: the constructor looks empty, so you only discover what a class needs by reading every line or by a runtime failure. It couples code to the container and makes tests need a configured container. I'd use constructor injection instead and keep any container calls in the composition root or framework glue code, like a custom controller factory.",
h:"Service locator = class khud godown mein jaake saamaan dhoondhti hai, bahar se pata hi nahi chalta use kya chahiye. Constructor injection = saari zarurat pehle se list mein likhi hai.",
c:`// Anti-pattern
public class FeeService {
    public decimal GetFee(string scheme) {
        var repo = DependencyResolver.Current.GetService<IFeeRepository>(); // hidden
        return repo.GetFee(scheme);
    }
}

// Preferred
public class FeeService {
    private readonly IFeeRepository _repo;
    public FeeService(IFeeRepository repo) => _repo = repo;
}`,
f:["Is injecting IServiceProvider the same smell? (Usually yes, except in factories or framework code.)","Where is a locator acceptable? (Composition root, legacy code you can't change, framework integration points.)"],
tip:"\"Hidden dependencies\" aur \"runtime failure instead of compile-time clarity\" — dono points bolo."},
{t:"How do you set up DI in ASP.NET MVC 5 compared with ASP.NET Core?",s:0,
a:"MVC 5 on .NET Framework has no built-in container, only the IDependencyResolver hook. I'd add a container like Autofac or Unity through its MVC integration package, register controllers and services, choose lifetimes such as per-request, and call DependencyResolver.SetResolver in Application_Start. Web API 2 needs its own resolver set on HttpConfiguration. ASP.NET Core has DI built in: you register services in Program.cs with AddTransient, AddScoped or AddSingleton, and controllers, middleware and filters get dependencies automatically.",
h:"MVC 5 mein DI bahar se laana padta hai (Autofac/Unity) aur DependencyResolver mein lagana padta hai. Core mein DI pehle se hai, bas Program.cs mein register karo.",
c:`// MVC 5 + Autofac (Global.asax Application_Start)
var builder = new ContainerBuilder();
builder.RegisterControllers(typeof(MvcApplication).Assembly);
builder.RegisterType<Db2ApplicationRepository>().As<IApplicationRepository>().InstancePerRequest();
builder.RegisterType<ApplicationService>().As<IApplicationService>().InstancePerRequest();
DependencyResolver.SetResolver(new AutofacDependencyResolver(builder.Build()));

// ASP.NET Core (Program.cs)
builder.Services.AddScoped<IApplicationRepository, Db2ApplicationRepository>();
builder.Services.AddScoped<IApplicationService, ApplicationService>();`,
f:["Why does Web API 2 need a separate resolver? (It has its own pipeline and HttpConfiguration.DependencyResolver.)","Can you use Autofac with ASP.NET Core? (Yes, as a replacement container for advanced features.)"],
tip:"Legacy (MVC 5) + modern (Core) dono ka code dikhana aapki profile ke liye perfect hai."},
{t:"A singleton service holds a DbContext injected through its constructor, and you get random 'second operation started on this context' errors and stale data. What's wrong?",s:1,
a:"This is a captive dependency: a scoped service, DbContext, is captured by a singleton, so one context instance lives for the app's lifetime and is shared by all concurrent requests. DbContext isn't thread-safe and its change tracker keeps growing, which explains the errors and stale data. The rule is that a service shouldn't depend on something with a shorter lifetime. I'd make the consumer scoped, or if it must be a singleton, inject IServiceScopeFactory and create a scope per operation.",
h:"Singleton ne scoped DbContext ko qaid kar liya — ab ek hi context saare users share kar rahe hain. DbContext thread-safe nahi hai. Lambi umar wala object chhoti umar wale ko pakad ke na rakhe.",
c:`// Bug
builder.Services.AddSingleton<IReportCache, ReportCache>();  // ReportCache(AppDbContext db)

// Fix 1: match lifetimes
builder.Services.AddScoped<IReportCache, ReportCache>();

// Fix 2: create a scope per operation inside a singleton
public class ReportCache {
    private readonly IServiceScopeFactory _scopes;
    public ReportCache(IServiceScopeFactory scopes) => _scopes = scopes;
    public async Task RefreshAsync() {
        using var scope = _scopes.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        /* ... */
    }
}`,
f:["How does ASP.NET Core catch this? (Scope validation in Development throws when a singleton consumes a scoped service.)","Transient vs scoped vs singleton in one line each? (New every time / one per request / one for the app.)"],
tip:"\"Captive dependency\" term aur lifetime rule bolo — 4–5 saal wale se yeh expected hai."},
{t:"A class's constructor now takes nine dependencies. Is that a DI problem? What would you do?",s:1,
a:"It isn't a DI problem; DI is just making a design problem visible. Nine dependencies usually means the class has too many responsibilities, breaking SRP. I'd look at which dependencies are used together and extract them into cohesive services or a facade, for example grouping receipt generation, storage and notification into an IReceiptWorkflow. I'd also check for cross-cutting concerns like logging or auditing that could move into decorators or filters. Hiding the dependencies with a service locator would only hide the smell.",
h:"Nau dependencies = class bahut saare kaam kar rahi hai. DI ne sirf yeh sach dikha diya. Saath use hone wali dependencies ko ek service mein group karo; logging/audit jaise kaam filters mein le jao.",
f:["What is a facade service? (A class that wraps several collaborators behind one focused interface.)","How do MVC action filters help? (They move cross-cutting concerns like audit logging out of controllers.)"],
tip:"\"DI makes the smell visible\" — yeh line interviewer ko pasand aati hai. Service locator se chhupana galat answer hai."},
{t:"Mock: Walk me through what happens when an async MVC 5 action awaits a DB2 update and DB2 returns SQLCODE -911.",s:1,
a:"The action awaits the repository, and the request thread is released while DB2 works. DB2 detects a deadlock or timeout and rolls back the unit of work, returning SQLCODE -911; the provider surfaces it as a DB2Exception when the awaited task completes. The repository can catch it with an exception filter like when the code is -911 and retry a limited number of times with a short delay, because the transaction was rolled back. If retries fail, the exception bubbles with context, the global handler logs it and the user sees a friendly try-again page.",
h:"Await pe thread free; DB2 ne deadlock pakda, rollback kiya, -911 bheja. Exception filter se sirf -911 pakdo, 2–3 baar retry karo (poora transaction dobara), phir bhi fail to log karke friendly page.",
c:`for (int attempt = 1; ; attempt++) {
    try {
        await _repo.UpdateStatusAsync(appNo, "APPROVED", ct);
        break;
    }
    catch (DB2Exception ex) when (ex.Errors[0].NativeError == -911 && attempt < 3) {
        _log.Warn(ex, "Deadlock/timeout, retry " + attempt);
        await Task.Delay(200 * attempt, ct);
    }
}`,
f:["Is retry safe for any operation? (Only if the whole unit of work is retried and it's idempotent.)","How would you reduce -911s? (Short transactions, consistent access order, proper indexes, avoid long-held locks.)"],
tip:"Mock answer mein Day 4 (exception filter), Day 6 (async), aur DB2 knowledge — teeno jodo. Timer laga ke bolo."},
{t:"Mock: Code review — what's wrong with this snippet?",s:1,
a:"I see five problems. async void means the caller can't await or catch errors, so it should return Task. .Result inside an MVC 5 request risks a deadlock; await instead. List.Contains inside a loop is quadratic, so use a HashSet. throw ex resets the stack trace; use throw. And a static mutable list shared across requests is a thread-safety and data-leak bug; use a local or per-request collection. I'd also suggest a CancellationToken and passing dependencies via the constructor.",
h:"Code review mock: ek-ek bug pakdo aur fix bolo — async void, .Result, List.Contains in loop, throw ex, static list. Yeh sab Day 3–6 ka revision hai.",
c:`public static List<string> Errors = new List<string>();      // (5) shared static state

public async void Import(List<string> ids, List<string> existing) {  // (1) async void
    try {
        var cfg = _cfgService.LoadAsync().Result;                // (2) blocking
        foreach (var id in ids)
            if (existing.Contains(id)) Errors.Add(id);           // (3) O(n^2)
        await _repo.SaveAsync(ids);
    }
    catch (Exception ex) { throw ex; }                           // (4) loses stack trace
}`,
f:["Which of these would you fix first? (async void and .Result — they crash or hang production.)","How do you give review feedback politely? (Explain the risk, suggest the fix, link to a guideline.)"],
tip:"Bugs ko severity ke order mein bolo — production impact pehle. Yeh real code review jaisa lagta hai."},
{t:"Mock: For each case, would you choose a class, a struct or a record — an API response DTO, an EF entity for Application, and a small Money value with amount and currency?",s:0,
a:"For the API DTO, a record, on modern .NET, because it's pure data, immutable and value equality is handy in tests; on .NET Framework, a simple class. For the EF entity, a class: it has identity, its state changes over time and EF tracks it by reference, so value equality would be misleading. For Money, a small immutable value with value semantics, either a readonly struct or a record struct on C# 10, or a record class if it might grow. It should use decimal, never double.",
h:"DTO = data ka dabba → record. Entity = pehchaan wala, badalta rehta hai → class. Money = chhota value → readonly struct / record struct, aur decimal hi use karo.",
c:`public record ApplicationDto(string ApplicationNo, string Status, DateTime AppliedOn);

public class Application {           // EF entity: identity + changing state
    public int ApplicationId { get; set; }
    public string Status { get; private set; }
}

public readonly record struct Money(decimal Amount, string Currency);   // C# 10`,
f:["Why not a record for EF entities? (Value equality conflicts with identity-based tracking.)","What's the size guideline for structs? (Small, ideally around 16 bytes or less, and immutable.)"],
tip:"Day 1 (struct/class, decimal) + Day 6 (records) ka mix. Har choice ke saath \"kyun\" bolo."},
{t:"Mock: Should a repository return IQueryable<T> or IEnumerable<T>? Defend your choice.",s:0,
a:"I usually return materialized results, IReadOnlyList or a specific DTO, from repository methods with clear names like GetPendingByDistrict. Returning IQueryable is flexible, but it leaks data-access concerns: callers can compose queries that don't translate to SQL, trigger execution after the context is disposed, or run unindexed queries against DB2. Returning lazy IEnumerable over a query has the multiple-enumeration problem. Inside the data layer I keep IQueryable while composing filters and paging, and materialize at the boundary.",
h:"Repository se IQueryable bahar diya = query banane ki chaabi sabko de di; koi bhi kuch bhi chala dega. Named methods + ToList karke result do; IQueryable sirf data layer ke andar.",
f:["When is returning IQueryable acceptable? (Internal query helpers, OData-style APIs with strict limits.)","How do you support flexible filtering then? (A filter/specification object passed to the repository.)"],
tip:"Dono side ke arguments bolo, phir apna stance. Day 5 ka deferred execution yahan link karo."},
{t:"Mock: A third-party SMS SDK exposes only static methods and throws generic Exceptions. How do you integrate it so your code stays testable and robust?",s:1,
a:"I'd wrap it behind my own interface, ISmsSender with SendAsync, implemented by an adapter class that calls the static SDK. Business code depends only on the interface, so tests use a fake. Inside the adapter, I'd translate the SDK's generic exceptions into a custom SmsDeliveryException with the inner exception kept, add a timeout and limited retries, and log the message id. I'd register the adapter in the DI container. If the SDK is synchronous, I'd keep it synchronous or move sending to a background queue instead of faking async with Task.Run.",
h:"Static SDK ko apne interface ke peeche chhupao (adapter). Ab test mein fake, aur vendor badle to sirf adapter badlo. SDK ke generic errors ko apne custom exception mein wrap karo, inner exception ke saath.",
c:`public interface ISmsSender { Task SendAsync(string mobile, string text, CancellationToken ct); }

public class VendorSmsSender : ISmsSender {
    public Task SendAsync(string mobile, string text, CancellationToken ct) {
        try {
            VendorSms.Send(mobile, text);          // static, synchronous SDK
            return Task.CompletedTask;
        }
        catch (Exception ex) {
            throw new SmsDeliveryException("SMS to " + mobile.Substring(6) + " failed", ex);
        }
    }
}`,
f:["Which pattern is this? (Adapter, plus DIP.)","How would you avoid SMS slowing down form submission? (Queue it and send in a background job.)"],
tip:"Day 3 (static testability), Day 4 (custom exception), Day 7 (DIP/DI) — sab ek answer mein. Mock mein yahi integration dikhana hai."}
],
coding:[
{t:"C13 · Remove duplicates while preserving order",p:"Given <code>{5, 3, 5, 1, 3, 7, 1}</code>, return <code>{5, 3, 1, 7}</code> — duplicates removed, <b>first occurrence order kept</b>. Then do the same for a string (<code>\"programming\"</code> → <code>\"progamin\"</code>) and for a list of emails, case-insensitively.",hint:"HashSet.Add duplicate pe false deta hai. Jo pehli baar add hua, wahi result list mein daalo.",
sol:{code:`public static List<T> RemoveDuplicates<T>(IEnumerable<T> items,
                                         IEqualityComparer<T> comparer = null)
{
    var seen = new HashSet<T>(comparer ?? EqualityComparer<T>.Default);
    var result = new List<T>();
    foreach (var item in items)
        if (seen.Add(item))          // true only the first time
            result.Add(item);
    return result;
}

// Usage
var nums   = RemoveDuplicates(new[] { 5, 3, 5, 1, 3, 7, 1 });          // 5, 3, 1, 7
var word   = new string(RemoveDuplicates("programming").ToArray());     // "progamin"
var emails = RemoveDuplicates(emailList, StringComparer.OrdinalIgnoreCase);

// LINQ one-liner
var viaLinq = new[] { 5, 3, 5, 1, 3, 7, 1 }.Distinct().ToList();`,expl:"<p><b>Complexity:</b> O(n) time, O(n) space. A nested-loop or <code>List.Contains</code> version is O(n²).</p><p><b>Common mistakes:</b> putting everything into a HashSet and enumerating the set (order isn't guaranteed), forgetting case-insensitivity for emails/usernames, and removing items from the list while iterating it (Day 5).</p><p><b>About Distinct():</b> in LINQ to Objects it yields the first occurrence of each item in order, but the documentation describes the result as unordered, so in an interview the explicit HashSet loop is the safer answer to show. On an IQueryable (EF), Distinct becomes SQL DISTINCT and order is not preserved.</p><p><b>How to present:</b> \"Track what I've seen in a HashSet; add to the output only on first sight.\" Then make it generic with an optional comparer.</p><p class=\"note\">Hinglish: Ek \"dekh liya\" wali list (HashSet) rakho. Naya item mila to result mein daalo, purana mila to skip. Order apne aap bacha rehta hai.</p>"}},
{t:"C14 · Anagram check",p:"Write <code>bool AreAnagrams(string a, string b)</code> that ignores <b>case and spaces</b>. Examples: <code>\"Listen\"</code> / <code>\"Silent\"</code> → <code>true</code>, <code>\"Dormitory\"</code> / <code>\"Dirty room\"</code> → <code>true</code>, <code>\"Hello\"</code> / <code>\"World\"</code> → <code>false</code>.",hint:"Ek string ke characters ki ginti badhao, doosri ki ghatao. Aakhir mein sab zero = anagram. Ya dono ko sort karke compare karo.",
sol:{code:`// Approach 1: counting (O(n))
public static bool AreAnagrams(string a, string b)
{
    if (a == null || b == null) return false;

    var counts = new Dictionary<char, int>();
    foreach (char ch in a)
    {
        if (char.IsWhiteSpace(ch)) continue;
        char c = char.ToLowerInvariant(ch);
        counts[c] = counts.TryGetValue(c, out int n) ? n + 1 : 1;
    }
    foreach (char ch in b)
    {
        if (char.IsWhiteSpace(ch)) continue;
        char c = char.ToLowerInvariant(ch);
        if (!counts.TryGetValue(c, out int n) || n == 0) return false;
        counts[c] = n - 1;
    }
    return counts.Values.All(v => v == 0);
}

// Approach 2: sort and compare (O(n log n), very readable)
public static bool AreAnagramsSorted(string a, string b)
{
    if (a == null || b == null) return false;
    string Normalize(string s) =>
        new string(s.Where(c => !char.IsWhiteSpace(c))
                    .Select(char.ToLowerInvariant)
                    .OrderBy(c => c).ToArray());
    return Normalize(a) == Normalize(b);
}`,expl:"<p><b>Complexity:</b> counting is O(n) time, O(k) space; sorting is O(n log n). For only lowercase a–z, an <code>int[26]</code> array is the fastest version.</p><p><b>Common mistakes:</b> comparing lengths before removing spaces (\"Dirty room\" is longer than \"Dormitory\"), forgetting case, using a HashSet (it ignores counts: \"aab\" vs \"abb\" would wrongly match), and not checking the leftover counts at the end.</p><p><b>How to present:</b> give the sort version as the simple answer, then the counting version as the optimised one. Ask whether punctuation should be ignored too.</p><p class=\"note\">Hinglish: Anagram = same letters, same ginti, order alag. Pehli string se ginti badhao, doosri se ghatao — sab zero to anagram.</p>"}}],
sql:{schema:`-- DB2
CREATE TABLE APPLICATION (
  APPLICATION_ID INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APPLICATION_NO VARCHAR(20) NOT NULL UNIQUE,
  APPLICANT_ID   INTEGER NOT NULL,
  STATUS         VARCHAR(15) NOT NULL,
  APPLIED_ON     TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP
);
CREATE TABLE PAYMENT (
  PAYMENT_ID     INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APPLICATION_ID INTEGER REFERENCES APPLICATION(APPLICATION_ID),  -- nullable: e.g. unmatched gateway entries
  PAY_DATE       DATE NOT NULL,
  AMOUNT         DECIMAL(12,2) NOT NULL,
  STATUS         VARCHAR(10) NOT NULL      -- SUCCESS / FAILED / PENDING
);
CREATE INDEX IX_PAY_APP ON PAYMENT (APPLICATION_ID);
CREATE TABLE USER_LOGIN (
  LOGIN_ID INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  USER_ID  INTEGER NOT NULL,
  LOGIN_TS TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP
);
CREATE INDEX IX_LOGIN_USER ON USER_LOGIN (USER_ID, LOGIN_TS);`,
items:[
{t:"S13 · Applications without any payment",p:"List applications that have <b>no payment row at all</b>. Write it with <code>NOT EXISTS</code>, <code>LEFT JOIN</code> and <code>NOT IN</code>, and explain why <code>NOT IN</code> can silently return nothing. Bonus: applications without any <b>successful</b> payment.",
sol:{code:`-- DB2 · 1) NOT EXISTS (preferred)
SELECT A.APPLICATION_NO, A.STATUS
FROM APPLICATION A
WHERE NOT EXISTS (SELECT 1 FROM PAYMENT P
                  WHERE P.APPLICATION_ID = A.APPLICATION_ID);

-- DB2 · 2) LEFT JOIN anti-join
SELECT A.APPLICATION_NO, A.STATUS
FROM APPLICATION A
LEFT JOIN PAYMENT P ON P.APPLICATION_ID = A.APPLICATION_ID
WHERE P.PAYMENT_ID IS NULL;

-- DB2 · 3) NOT IN — TRAP: returns NO rows if any PAYMENT.APPLICATION_ID is NULL
SELECT A.APPLICATION_NO
FROM APPLICATION A
WHERE A.APPLICATION_ID NOT IN (SELECT P.APPLICATION_ID FROM PAYMENT P);
-- safe version:
--   ... NOT IN (SELECT P.APPLICATION_ID FROM PAYMENT P WHERE P.APPLICATION_ID IS NOT NULL)

-- DB2 · Bonus: no SUCCESSFUL payment (condition goes inside the subquery / ON)
SELECT A.APPLICATION_NO
FROM APPLICATION A
WHERE NOT EXISTS (SELECT 1 FROM PAYMENT P
                  WHERE P.APPLICATION_ID = A.APPLICATION_ID
                    AND P.STATUS = 'SUCCESS');`,expl:"<p><b>Approach:</b> all three express an anti-join (\"rows in A with no match in B\"). NOT EXISTS reads most clearly and handles NULLs correctly; the LEFT JOIN version checks a never-NULL column (the PK) of the right table.</p><p><b>The NULL trap:</b> <code>x NOT IN (1, 2, NULL)</code> means <code>x &lt;&gt; 1 AND x &lt;&gt; 2 AND x &lt;&gt; NULL</code>. The last comparison is UNKNOWN, so the whole condition is never TRUE and the query returns zero rows, with no error. That's why NOT EXISTS is the safe default whenever the subquery column is nullable.</p><p><b>Bonus pitfall:</b> for \"no successful payment\", putting <code>P.STATUS = 'SUCCESS'</code> in the WHERE of the LEFT JOIN version breaks it; it must go in the ON clause (<code>LEFT JOIN PAYMENT P ON P.APPLICATION_ID = A.APPLICATION_ID AND P.STATUS = 'SUCCESS'</code>).</p><p><b>Index:</b> IX_PAY_APP on PAYMENT(APPLICATION_ID) makes each existence check an index lookup.</p><p class=\"note\">Hinglish: NOT IN ki list mein ek bhi NULL aaya to poori query khaali — bina error ke. Isliye NOT EXISTS use karo. LEFT JOIN mein extra filter ON mein daalo, WHERE mein nahi.</p>"}},
{t:"S14 · Users who logged in on 3 consecutive days",p:"From <code>USER_LOGIN</code> (many logins per day possible), find users who logged in on <b>at least 3 consecutive calendar days</b>, with the start and end date of each such streak.",
sol:{code:`-- DB2 · Gaps-and-islands
WITH D (USER_ID, LOGIN_DATE) AS (
    SELECT DISTINCT USER_ID, DATE(LOGIN_TS)
    FROM USER_LOGIN
),
G (USER_ID, LOGIN_DATE, GRP) AS (
    SELECT USER_ID, LOGIN_DATE,
           DAYS(LOGIN_DATE)
             - ROW_NUMBER() OVER (PARTITION BY USER_ID ORDER BY LOGIN_DATE)
    FROM D
)
SELECT USER_ID,
       MIN(LOGIN_DATE) AS STREAK_START,
       MAX(LOGIN_DATE) AS STREAK_END,
       COUNT(*)        AS DAYS_IN_ROW
FROM G
GROUP BY USER_ID, GRP
HAVING COUNT(*) >= 3
ORDER BY USER_ID, STREAK_START;

-- DB2 · Simpler self-join (only answers "which users")
WITH D (USER_ID, LOGIN_DATE) AS (
    SELECT DISTINCT USER_ID, DATE(LOGIN_TS) FROM USER_LOGIN
)
SELECT DISTINCT D1.USER_ID
FROM D D1
JOIN D D2 ON D2.USER_ID = D1.USER_ID AND D2.LOGIN_DATE = D1.LOGIN_DATE + 1 DAY
JOIN D D3 ON D3.USER_ID = D1.USER_ID AND D3.LOGIN_DATE = D1.LOGIN_DATE + 2 DAYS;`,expl:"<p><b>Approach:</b> first reduce to one row per user per day with DISTINCT (several logins on one day must count once). Within a run of consecutive days, the day number <code>DAYS(LOGIN_DATE)</code> and the row number both go up by 1, so their difference stays constant. That constant (GRP) labels each \"island\"; grouping by it and keeping groups of 3 or more gives the streaks.</p><p><b>Common mistakes:</b> skipping DISTINCT (duplicate days break the row-number trick), using ROW_NUMBER without PARTITION BY USER_ID, and comparing timestamps instead of dates.</p><p><b>Self-join version:</b> uses DB2 labeled durations (<code>+ 1 DAY</code>); easy to explain but doesn't give streak lengths and gets clumsy for \"N consecutive days\".</p><p><b>Index:</b> (USER_ID, LOGIN_TS) supports the scan; for a large login table, restrict to a date range first.</p><p class=\"note\">Hinglish: Lagatar dinon mein date bhi 1 badhti hai aur row number bhi 1 — dono ka fark same rehta hai. Usi fark pe group karo, 3 ya zyada wale groups = streak.</p>"}}]},
yourTurn:["Name one sign in code review that a class violates the Liskov Substitution Principle.","Why is constructor injection preferred over the service locator?","What happens if you register a DbContext as a singleton in ASP.NET Core?","Mock: what's the difference between IEnumerable and IQueryable, in two sentences?","Scenario: your MVC 5 project has no DI container and controllers do new Db2Repository(). You have one sprint. How would you introduce DI safely?"],
yourTurnAns:["An override that throws NotSupportedException (or does nothing) for a method the base promises, or callers checking the concrete type with is before calling a base method.","Constructor injection makes dependencies explicit and checked when the object is created, keeps classes container-agnostic and easy to test with fakes. A service locator hides dependencies inside methods and fails only at run time.","One context instance is shared by all requests: it's not thread-safe, so concurrent requests throw errors, its change tracker grows forever and it serves stale data. DbContext should be scoped (one per request).","IEnumerable runs LINQ operators in memory as C# delegates. IQueryable builds expression trees that a provider like EF translates into SQL, so filtering happens in the database.","Add a container like Autofac with its MVC integration and set DependencyResolver in Application_Start. Start with one area: extract interfaces for the repositories, switch those controllers to constructor injection, register with per-request lifetime, and leave the rest unchanged. Test the migrated pages, then migrate other controllers incrementally in later sprints."],
revision:["SRP: one reason to change — thin controllers, focused services.","OCP: add behaviour by adding classes (rule collections, strategies), not editing fragile code.","LSP: subclasses must honour the base contract; NotSupportedException overrides are a smell.","ISP: role-based interfaces sized to each consumer.","DIP: high-level code owns abstractions; details implement them.","DIP = principle, IoC = idea, DI = technique, container = automation.","Prefer constructor injection; service locator hides dependencies.","MVC 5: Autofac/Unity + DependencyResolver.SetResolver; Core: built-in AddScoped/AddSingleton/AddTransient.","Captive dependency: never inject scoped (DbContext) into a singleton.","Too many constructor parameters = SRP problem that DI made visible."]};
