/* Day 30 */
DAYS[30]={title:"DI lifetimes, configuration, environments",week:"Week 5 · ASP.NET Core",
chips:["Singleton / Scoped / Transient","Captive dependency","IServiceScopeFactory","Keyed services (.NET 8)","Config providers & order","Options pattern + validation"],
concepts:`
<h2>Day 29 recap (2 minute)</h2>
<ul><li>Middleware = chain of components; code before <code>next</code> runs going in, after it coming out.</li><li>Order: exception handler → HSTS → HTTPS → static files → routing → CORS → authN → authZ → endpoints.</li><li>Convention-based middleware is created once: scoped services go into <code>InvokeAsync</code>.</li><li>Global errors via <code>UseExceptionHandler</code> + ProblemDetails; set headers before <code>next</code> or in <code>OnStarting</code>.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Built-in DI container</h3>
<p>MVC 5 mein DI ke liye Unity, Autofac ya Ninject jodna padta tha. ASP.NET Core mein container <b>built-in</b> hai: <code>builder.Services</code> mein register karo, constructor mein maango.</p>
<h3>Teen lifetimes</h3>
<ul><li><b>Singleton:</b> poori app mein ek object. Example: in-memory cache, config reader, <code>HttpClient</code> factory. Thread-safe hona zaroori.</li><li><b>Scoped:</b> har HTTP request mein ek object. Example: <code>DbContext</code>, current-user service, unit of work.</li><li><b>Transient:</b> har baar naya. Example: halki, stateless helper classes jaise validators ya mappers.</li></ul>
<p><b>Analogy:</b> Daftar mein <b>singleton</b> = building ka ek hi lift, sab share karte hain. <b>Scoped</b> = har visitor ko ek token/file, uski visit khatam to file band. <b>Transient</b> = paani ka disposable glass, har baar naya.</p>
<h3>Captive dependency</h3>
<p>Agar singleton ke constructor mein scoped service (jaise DbContext) inject ki, to woh scoped object singleton ke andar <b>qaid</b> ho jaata hai aur saari requests ek hi DbContext share karti hain: stale data aur threading bugs. Rule: <b>lambi umar wala, chhoti umar wale ko constructor mein na pakde</b>. Fix: <code>IServiceScopeFactory</code> se naya scope banao.</p>
<h3>Configuration aur environments</h3>
<p>Config kai providers se aata hai, aur <b>baad wala jeetata hai</b>: <code>appsettings.json</code> → <code>appsettings.{Environment}.json</code> → user secrets (sirf Development) → environment variables → command line. Environment <code>ASPNETCORE_ENVIRONMENT</code> se tay hota hai; set na ho to <b>Production</b> maana jaata hai. MVC 5 ke web.config transforms ki jagah yeh layering hai.</p>
<h3>Options pattern</h3>
<p>Har jagah <code>config["Sla:Days"]</code> likhne ke bajay ek class banao aur bind karo. <code>IOptions</code> = startup pe ek baar, <code>IOptionsSnapshot</code> = har request pe fresh, <code>IOptionsMonitor</code> = live change notifications. Validation + <code>ValidateOnStart()</code> se galat config app start hote hi pakda jaata hai, pehli request pe nahi.</p>`,
qa:[
{t:"Explain Singleton, Scoped and Transient with real examples from a web portal.",s:0,
a:"Singleton creates one instance for the whole application lifetime, so it must be thread-safe; good examples are a reference-data cache of districts, a configuration-based fee calculator, or IHttpClientFactory itself. Scoped creates one instance per request scope, which in ASP.NET Core means per HTTP request; DbContext, a current-user service and a unit of work are typical. Transient creates a new instance every time it's resolved; it suits lightweight, stateless services like a validator or a mapper. Choosing correctly is about state and thread safety, not performance alone.",
h:"Singleton = sab ka ek. Scoped = har request ka apna. Transient = har baar naya. DbContext scoped isliye hai kyunki woh thread-safe nahi hai aur ek request ke changes track karta hai.",
c:`builder.Services.AddSingleton<IDistrictCache, DistrictCache>();
builder.Services.AddScoped<ICurrentUser, CurrentUser>();
builder.Services.AddDbContext<PortalDbContext>(o => o.UseDb2(cs, b => { }));  // scoped by default
builder.Services.AddTransient<IFeeValidator, FeeValidator>();`,
f:["What lifetime does AddDbContext use? (Scoped.)","If a transient is injected into a singleton, how long does it live? (As long as the singleton.)"],
tip:"Har lifetime ke saath ek real example aur \"thread-safety\" word — yahi interviewer sunna chahta hai."},
{t:"What is a captive dependency, and how does ASP.NET Core help you detect it?",s:1,
a:"A captive dependency happens when a longer-lived service holds a shorter-lived one, typically a singleton that receives a scoped service in its constructor. The scoped object then lives forever and is shared across all requests, causing stale data, cross-user leaks and thread-safety bugs, especially with DbContext. When the app runs in the Development environment, scope validation is on, so resolving a scoped service from a singleton or the root provider throws at startup or first resolve. In Production that check is off by default, so the bug can slip through silently.",
h:"Lambi umar wala (singleton) chhoti umar wale (scoped) ko pakad ke baith gaya — ab woh kabhi release nahi hoga aur sabki requests ek hi DbContext use karengi. Development mein .NET error de deta hai, Production mein chupchap chalta rehta hai.",
c:`// Bug: singleton captures scoped DbContext
public class DistrictCache(PortalDbContext db) { /* db lives forever */ }
builder.Services.AddSingleton<DistrictCache>();
// Development: "Cannot consume scoped service 'PortalDbContext' from singleton 'DistrictCache'."`,
f:["How do you enable scope validation everywhere? (builder.Host.UseDefaultServiceProvider(o => { o.ValidateScopes = true; o.ValidateOnBuild = true; }).)","Is transient-in-singleton also captive? (Yes, it becomes effectively singleton.)"],
tip:"\"Dev mein error, Prod mein silent\" — yeh line batati hai ki aapne yeh bug sach mein samjha hai."},
{t:"A singleton or a background service needs a DbContext. How do you do it correctly?",s:1,
a:"I inject IServiceScopeFactory, which is a singleton, and create a scope for each unit of work, for example each loop iteration or each message. Inside the scope I resolve the DbContext, do the work and dispose the scope, which disposes the context. Alternatively, with EF Core I can register IDbContextFactory and create short-lived contexts directly. The key is that each operation gets its own fresh context instead of one shared forever.",
h:"Singleton khud DbContext nahi rakhega; jab kaam ho tab ek naya scope kholo, DbContext lo, kaam karo, scope band. Jaise har kaam ke liye naya token lena.",
c:`public class ReminderService(IServiceScopeFactory scopeFactory)
{
    public async Task SendDueRemindersAsync(CancellationToken ct)
    {
        using var scope = scopeFactory.CreateScope();      // or CreateAsyncScope()
        var db = scope.ServiceProvider.GetRequiredService<PortalDbContext>();
        var due = await db.Applications.Where(a => a.Status == "PENDING").ToListAsync(ct);
        // ...
    }   // scope disposed → DbContext disposed
}`,
f:["Why prefer CreateAsyncScope? (Disposes IAsyncDisposable services asynchronously.)","Is IServiceProvider in a singleton the same thing? (It is the root provider; resolving scoped services from it is the bug.)"],
tip:"Scope ka using block dikhao. Bina dispose ke scope banana bhi memory leak hai."},
{t:"What are keyed services in .NET 8, and when would you use them?",s:0,
a:"Keyed services, added in .NET 8, let you register several implementations of the same interface under different keys and resolve a specific one by key. You register with AddKeyedScoped or similar and inject with the FromKeyedServices attribute, or resolve with GetRequiredKeyedService. They're useful when the choice is known at design time, like separate SMS and email notifiers or two payment gateways. When the choice depends on runtime data, I still often inject IEnumerable of the interface and select by a property, the Strategy approach.",
h:"Ek interface, kai implementations, har ek ka naam (key). Pehle iske liye Autofac jaisi library ya dictionary ka jugaad chahiye tha; .NET 8 mein built-in hai.",
c:`builder.Services.AddKeyedScoped<INotifier, SmsNotifier>("sms");
builder.Services.AddKeyedScoped<INotifier, EmailNotifier>("email");

public class OtpService([FromKeyedServices("sms")] INotifier notifier) { }

// runtime choice
var n = sp.GetRequiredKeyedService<INotifier>(channel);`,
f:["What happens if you inject INotifier without a key? (Only non-keyed registrations are considered.)","Alternative before .NET 8? (IEnumerable<T> plus a selector, or a factory delegate.)"],
tip:".NET 8 version zaroor bolo. Day 2 wala Strategy pattern yahan connect karo."},
{t:"You register two implementations of the same interface. Which one gets injected, and how do you get all of them?",s:0,
a:"With the default container, the last registration wins when you inject the single interface. If you inject IEnumerable of the interface, you get all registrations in the order they were added. To avoid accidental overrides, especially in libraries, use TryAddScoped or TryAddSingleton, which only register if nothing exists yet, and TryAddEnumerable to avoid duplicate implementations in a collection.",
h:"Do baar register kiya to aakhri wala milega. Sab chahiye to IEnumerable maango. Library likh rahe ho to TryAdd use karo taaki user ka registration override na ho.",
c:`builder.Services.AddScoped<IFeeRule, StandardFeeRule>();
builder.Services.AddScoped<IFeeRule, CornerPlotFeeRule>();

public class FeeEngine(IFeeRule rule, IEnumerable<IFeeRule> allRules) { }
// rule     -> CornerPlotFeeRule (last wins)
// allRules -> both, in registration order`,
f:["What does Replace do? (services.Replace(ServiceDescriptor...) swaps an existing registration.)","How would you implement a decorator? (Manually with a factory, or a library like Scrutor.)"],
tip:"\"Last wins\" + IEnumerable + TryAdd — teen points mein answer complete."},
{t:"What are the limitations of the built-in container, and when would you bring in Autofac?",s:0,
a:"The built-in container covers constructor injection, the three lifetimes, open generics, factories and, from .NET 8, keyed services. It doesn't offer property injection, convention-based assembly scanning, built-in decorators, child containers or interception. For most apps that's enough, and Scrutor adds scanning and decoration on top. I'd bring in Autofac when migrating an MVC 5 app that already relies heavily on Autofac modules or when I genuinely need advanced features; it plugs in through UseServiceProviderFactory.",
h:"Built-in container simple aur fast hai, 90% kaam ke liye kaafi. Property injection ya decorators chahiye to Scrutor ya Autofac. MVC 5 se Autofac modules aa rahe hain to Autofac rakhna bhi theek hai.",
f:["What are open generics? (Register IRepository<> to Repository<> once for all T.)","Why avoid property injection? (Hidden dependencies, objects can be half-initialized.)"],
tip:"Library ke naam lene se pehle built-in ki capability batao; bina reason third-party mat suggest karo."},
{t:"A transient IDisposable resolved from the root provider causes memory to grow. Why?",s:1,
a:"The container tracks disposable services it creates so it can dispose them when their scope ends. If you resolve a transient IDisposable from the root provider, for example through app.Services in a loop or a singleton calling GetService, its owner is the root scope, which only ends when the app stops. So every instance stays referenced and memory grows. The fix is to resolve it inside a created scope that you dispose, or to create the object yourself with new or a factory when you own its lifetime.",
h:"Container disposable objects ko yaad rakhta hai taaki baad mein Dispose kar sake. Root se banaya to \"baad mein\" matlab app band hone pe — tab tak sab memory mein pade rahenge.",
c:`// Leak: each call adds one more tracked instance to the root scope
var exporter = app.Services.GetRequiredService<PdfExporter>();   // transient, IDisposable

// Fix
using var scope = app.Services.CreateScope();
var exporter2 = scope.ServiceProvider.GetRequiredService<PdfExporter>();`,
f:["Are singletons disposed? (Yes, when the root provider is disposed at shutdown, if the container created them.)","Does the container dispose an instance you registered with AddSingleton(instance)? (No, you own it.)"],
tip:"Yeh tricky memory-leak scenario hai; \"root scope tracks it\" bolna key hai."},
{t:"Explain the configuration providers in ASP.NET Core and their precedence.",s:0,
a:"WebApplication.CreateBuilder loads, in order: appsettings.json, appsettings.{Environment}.json, user secrets when the environment is Development, environment variables, and command-line arguments. Later providers override earlier ones for the same key, so a command-line argument beats an environment variable, which beats the JSON files. All of them flatten into one key-value view with colon-separated keys like Sla:Days. You can add more providers, such as Azure Key Vault or a database, and their position decides their precedence.",
h:"Config ek layered cake hai: neeche appsettings.json, upar environment wali file, phir secrets, env vars, aur sabse upar command line. Upar wali layer neeche wali ko dhak deti hai.",
c:`// appsettings.json            "Sla": { "Days": 30 }
// appsettings.Production.json "Sla": { "Days": 21 }
// environment variable        Sla__Days=15
// command line                --Sla:Days=10
var days = builder.Configuration.GetValue<int>("Sla:Days");   // 10`,
f:["How do arrays look in configuration? (Index keys like Admins:0, Admins:1.)","Where does web.config fit? (It doesn't feed IConfiguration; only IIS/ANCM read it.)"],
tip:"\"Later wins\" rule + example. Web.config transforms se compare karoge to MVC 5 background ka fayda dikhega."},
{t:"You set an environment variable on the production server but the app still uses the value from appsettings.json. How do you debug?",s:1,
a:"First I'd check the key name: nested keys need a double underscore, like Sla__Days, because colons don't work in all shells. Then where it's set: on IIS, a machine or user variable may not reach the app pool until it is recycled or the server is restarted, and per-app values are better set in the environmentVariables section of web.config or the app pool. In containers, check the docker run or compose file. Finally I'd temporarily log the configuration source, for example with IConfigurationRoot.GetDebugView in a protected endpoint or at startup in a non-production copy, without printing secrets.",
h:"Sabse common galti: Sla:Days ki jagah Sla__Days likhna. Doosri: IIS app pool restart nahi hua, isliye naya env var dikha hi nahi. GetDebugView se pata chalta hai value kis provider se aa rahi hai.",
c:`<!-- web.config (generated on publish), per-app environment variables for IIS -->
<aspNetCore processPath="dotnet" arguments=".\\Portal.Api.dll" hostingModel="inprocess">
  <environmentVariables>
    <environmentVariable name="Sla__Days" value="15" />
  </environmentVariables>
</aspNetCore>`,
f:["What does GetDebugView show? (Every key, its value and the provider it came from.)","Why not print it in production? (It exposes secrets.)"],
tip:"Step-by-step debugging dikhao: naam → scope/restart → source check. Secrets print na karne ki baat zaroor bolo."},
{t:"IOptions vs IOptionsSnapshot vs IOptionsMonitor: what's the difference?",s:0,
a:"IOptions is a singleton; the value is computed once and never changes for the app's lifetime. IOptionsSnapshot is scoped; it is recomputed per request, so a changed appsettings.json is picked up on the next request, but it can't be injected into singletons. IOptionsMonitor is a singleton that always returns the current value through CurrentValue and raises OnChange notifications, so it's the right choice for singletons and background services that need live updates. All three support named options.",
h:"IOptions = ek baar padha, bas. Snapshot = har request pe taaza. Monitor = hamesha live, change hone pe ghanti bhi bajata hai. Singleton mein Snapshot nahi chalega, wahan Monitor lo.",
c:`public class FeeService(IOptionsMonitor<FeeOptions> fees)    // singleton-safe
{
    public decimal BaseFee => fees.CurrentValue.BaseFee;
}
public class SlaController(IOptionsSnapshot<SlaOptions> sla) : ControllerBase
{
    // sla.Value reflects appsettings changes on each request
}`,
f:["Does reload work for environment variables? (No; reload-on-change applies to file providers like JSON.)","What are named options? (Multiple configs of the same type, e.g. Get(\"Primary\") and Get(\"Backup\").)"],
tip:"Lifetimes (singleton/scoped/singleton) ke saath answer do — yahi Day ka theme connect karta hai."},
{t:"Why should you validate options at startup, and how?",s:0,
a:"Without validation, a missing or wrong setting surfaces only when the first request touches it, possibly hours after deployment and in a confusing way. With AddOptions, Bind, ValidateDataAnnotations or a custom Validate delegate, plus ValidateOnStart, available since .NET 6, the app fails fast during startup with a clear message, and the deployment pipeline catches it before users do. For complex rules I implement IValidateOptions, and .NET 8 also offers a source-generated validator for options.",
h:"Galat config ke saath app chalu ho gaya to baad mein ajeeb error aayega. ValidateOnStart se app start hi nahi hoga aur saaf message milega: \"PaymentGateway:BaseUrl missing\". Fail fast.",
c:`builder.Services.AddOptions<SmsOptions>()
    .BindConfiguration("Sms")
    .ValidateDataAnnotations()
    .Validate(o => o.SenderId.Length == 6, "SenderId must be 6 characters")
    .ValidateOnStart();`,
f:["What exception is thrown? (OptionsValidationException.)","Without ValidateOnStart, when does validation run? (The first time .Value is accessed.)"],
tip:"\"Fail fast\" phrase aur ValidateOnStart ka version (.NET 6) bolo."},
{t:"How is the environment determined in ASP.NET Core, and how do you set it on IIS and in Docker?",s:0,
a:"The environment comes from ASPNETCORE_ENVIRONMENT, or DOTNET_ENVIRONMENT for the generic host, and defaults to Production when nothing is set. Built-in names are Development, Staging and Production, but you can use custom ones like UAT. On IIS I set it in the environmentVariables section of web.config, usually via the publish profile, or on the app pool. In Docker I pass it with -e or in the compose file. In code, IWebHostEnvironment exposes IsDevelopment, IsProduction and IsEnvironment for custom names.",
h:"Environment variable nahi mila to app khud ko Production maanta hai — isliye safe default hai. UAT jaisa custom naam bhi chalta hai, bas appsettings.UAT.json banao aur IsEnvironment(\"UAT\") use karo.",
c:`if (app.Environment.IsDevelopment()) app.UseDeveloperExceptionPage();
if (app.Environment.IsEnvironment("UAT")) app.UseSwagger();

// Docker
// docker run -e ASPNETCORE_ENVIRONMENT=UAT portal-api`,
f:["Is the environment name case-sensitive for file names? (On Linux, appsettings.UAT.json must match the casing.)","Why is defaulting to Production a good thing? (Fails safe: no developer error pages.)"],
tip:"\"Default Production\" — yeh fact bahut log galat bolte hain (kehte hain Development)."},
{t:"How do you manage secrets like DB2 passwords and API keys across environments? Compare with MVC 5.",s:0,
a:"In MVC 5, secrets often sat in web.config, sometimes encrypted with aspnet_regiis. In Core, nothing secret goes into appsettings.json in source control. On a developer machine I use the Secret Manager, user secrets, which stores values outside the project folder; it is not encryption and is meant only for development. In servers I use a vault such as Azure Key Vault or HashiCorp Vault, or environment variables set by the deployment pipeline, with managed identities where possible. I also rotate secrets and restrict who can read them.",
h:"Password kabhi Git mein nahi. Developer machine pe user secrets, server pe vault ya pipeline ke environment variables. User secrets encrypted nahi hote — sirf project folder se bahar rakhte hain.",
c:`dotnet user-secrets init
dotnet user-secrets set "ConnectionStrings:Db2" "Server=localhost:50000;Database=PORTAL;UID=dev;PWD=..."
// Read normally: builder.Configuration.GetConnectionString("Db2")`,
f:["Are user secrets loaded in Production? (No, only when the environment is Development, by default.)","What is a managed identity? (The cloud platform gives the app an identity, so no password is stored.)"],
tip:"\"User secrets are not encrypted\" — yeh nuance bolna aapko alag karta hai."},
{t:"A developer accidentally committed the production DB2 password to Git. What do you do?",s:1,
a:"Treat it as compromised immediately. First rotate the password and update it in the vault or deployment variables, then check DB2 audit logs for unexpected access. Removing the commit alone isn't enough because clones and forks keep the history, but I'd still purge it from history with a tool like git filter-repo and coordinate a force push. Then prevent recurrence: move the value to a vault or environment variables, add secret scanning to the pipeline and pre-commit hooks, and document the incident honestly.",
h:"Sabse pehle password badlo — history saaf karna baad ki baat hai, kyunki copies pehle hi ban chuki ho sakti hain. Phir audit logs dekho, history clean karo, aur secret scanning lagao taaki dobara na ho.",
f:["Why is rotation more important than deleting the commit? (Anyone may already have cloned it.)","What tools detect secrets? (Secret scanning in the Git host, pre-commit scanners.)"],
tip:"Order important hai: rotate → investigate → clean → prevent. Blame game mat karo, process fix pe focus karo."},
{t:"A singleton service stores the current applicant's ID in a field, and users start seeing each other's data. Why?",s:1,
a:"A singleton is shared by every request at the same time, so a field set by one request is overwritten by another, and reads see whichever value was written last. That's a race condition and a data leak. Per-request data must live in a scoped service, in method parameters, or in HttpContext, not in singleton fields. I'd change the service to scoped or make it stateless and pass the applicant ID in, then search for similar mutable state in other singletons.",
h:"Singleton = sabka common register. Ek user ne ID likhi, doosre ne mita ke apni likh di — ab pehle user ko doosre ka data dikh gaya. Request ka data scoped service ya parameter mein rakho.",
c:`// Bug
public class ApplicantContext { public int ApplicantId { get; set; } }
builder.Services.AddSingleton<ApplicantContext>();   // shared by all users!
// Fix
builder.Services.AddScoped<ApplicantContext>();`,
f:["How would you catch this in review? (Look for settable fields or properties on singletons.)","Is static state any different? (No, static fields have the same problem.)"],
tip:"Security angle (data leak) zaroor bolo — government portal mein yeh bahut serious hai."},
{t:"You get \"A second operation was started on this context instance before a previous operation completed\". What's wrong?",s:1,
a:"DbContext is not thread-safe, and EF Core detects two concurrent operations on the same instance. Common causes are starting several queries with Task.WhenAll on one context, forgetting to await an async call, or a captive DbContext shared across requests by a singleton. The fix is to await each operation sequentially on one context, or to use separate contexts, for example from IDbContextFactory or separate scopes, when you truly need parallel queries, and to make sure the context is scoped, not captured.",
h:"DbContext ek waqt mein ek hi kaam kar sakta hai. Task.WhenAll se do queries saath chala di ya await bhool gaye, ya singleton ne DbContext pakad rakha hai — teeno se yeh error aata hai.",
c:`// Bug: two queries in parallel on one context
var t1 = db.Applications.CountAsync();
var t2 = db.Payments.SumAsync(p => p.Amount);
await Task.WhenAll(t1, t2);

// Fix: sequential awaits (or separate contexts from IDbContextFactory)
var count = await db.Applications.CountAsync();
var total = await db.Payments.SumAsync(p => p.Amount);`,
f:["How does IDbContextFactory help? (Each task gets its own short-lived context.)","Is parallelism usually needed here? (Rarely; one round trip per query is fine for most pages.)"],
tip:"Teen causes listed karo; sirf \"await lagao\" bolna adhoora hai."},
{t:"What is the service locator anti-pattern, and when is resolving from IServiceProvider acceptable?",s:0,
a:"Service locator means classes ask a container for their dependencies, like calling GetService inside methods, instead of declaring them in the constructor. Dependencies become hidden, tests need a container, and missing registrations fail at runtime deep inside the code. It's acceptable at composition boundaries: factories, middleware InvokeAsync, hosted services creating scopes, or framework extension points. In application classes I keep constructor injection, and if a constructor grows past five or six parameters, I treat that as a sign the class does too much.",
h:"Har method mein container se cheezein maangna = chhupi hui dependencies. Constructor mein saaf likho kya chahiye. Sirf factories ya scope banane wali jagah pe IServiceProvider theek hai.",
f:["What does a constructor with 10 dependencies suggest? (Single Responsibility violation; split the class.)","Is ActivatorUtilities.CreateInstance a service locator? (It's a factory helper; fine at boundaries.)"],
tip:"Anti-pattern ka naam + kab acceptable hai, dono bolo. Black-and-white answer se bacho."}
],
coding:[
{t:"C59 · Demonstrate and fix a captive dependency",p:"<code>DistrictCache</code> is registered as a <b>singleton</b> and takes <code>PortalDbContext</code> (scoped) in its constructor to load district names. (1) Explain what goes wrong and how the Development environment reports it. (2) Fix it two ways: with <code>IServiceScopeFactory</code>, and with <code>IDbContextFactory</code>. Keep the cache refreshable every 30 minutes and thread-safe.",hint:"Singleton ke andar DbContext field nahi. Refresh ke waqt naya scope ya factory se naya context. Cache ke liye immutable dictionary ko atomically swap karo.",
sol:{code:`// BUG: singleton captures a scoped DbContext
public class DistrictCacheBuggy(PortalDbContext db)            // db lives forever, shared by all threads
{
    public string? GetName(string code) =>
        db.Districts.FirstOrDefault(d => d.Code == code)?.Name; // concurrent use -> exceptions, stale tracking
}
// builder.Services.AddSingleton<DistrictCacheBuggy>();
// Development: InvalidOperationException "Cannot consume scoped service ... from singleton ..."

// FIX 1: IServiceScopeFactory, one scope per refresh
public sealed class DistrictCache(IServiceScopeFactory scopeFactory, TimeProvider clock)
{
    private volatile IReadOnlyDictionary<string, string> _map = new Dictionary<string, string>();
    private DateTimeOffset _loadedAt = DateTimeOffset.MinValue;
    private readonly SemaphoreSlim _lock = new(1, 1);

    public async Task<string?> GetNameAsync(string code, CancellationToken ct = default)
    {
        if (clock.GetUtcNow() - _loadedAt > TimeSpan.FromMinutes(30))
            await RefreshAsync(ct);
        return _map.TryGetValue(code, out var name) ? name : null;
    }

    private async Task RefreshAsync(CancellationToken ct)
    {
        await _lock.WaitAsync(ct);
        try
        {
            if (clock.GetUtcNow() - _loadedAt <= TimeSpan.FromMinutes(30)) return; // another thread refreshed
            await using var scope = scopeFactory.CreateAsyncScope();
            var db = scope.ServiceProvider.GetRequiredService<PortalDbContext>();
            _map = await db.Districts.AsNoTracking()
                                     .ToDictionaryAsync(d => d.Code, d => d.Name, ct);
            _loadedAt = clock.GetUtcNow();
        }
        finally { _lock.Release(); }
    }
}

// FIX 2: IDbContextFactory (the factory is safe to use from a singleton)
// builder.Services.AddDbContextFactory<PortalDbContext>(o => ...);
// inside RefreshAsync:
//   await using var db = await dbFactory.CreateDbContextAsync(ct);

// Registration
builder.Services.AddSingleton(TimeProvider.System);   // .NET 8
builder.Services.AddSingleton<DistrictCache>();`,expl:"<p><b>Complexity:</b> lookups are O(1) dictionary reads with no locking; a refresh runs one query every 30 minutes, guarded by a semaphore with a double-check so concurrent callers don't all hit DB2.</p><p><b>Common mistakes:</b> \"fixing\" the error by making the cache scoped (then it reloads on every request and isn't a cache), resolving <code>PortalDbContext</code> from the root <code>IServiceProvider</code> (same captive problem), forgetting to dispose the scope, mutating a shared <code>Dictionary</code> while others read it (swap a new one instead), and using <code>lock</code> around an <code>await</code> (not allowed; use <code>SemaphoreSlim</code>). If you register both <code>AddDbContext</code> and <code>AddDbContextFactory</code>, register the factory with a compatible lifetime. <code>TimeProvider</code> is .NET 8+; on older versions inject your own clock interface.</p><p><b>How to present:</b> \"Rule: a service can only depend on services that live at least as long. A singleton gets a scope factory or a context factory, never the context itself.\"</p><p class=\"note\">Hinglish: Singleton ko DbContext ka \"permanent\" haq mat do. Jab data chahiye tab naya scope kholo, query chalao, scope band. Cache ko poora naya bana ke swap karo, taaki readers ko adhoora data na dikhe.</p>"}},
{t:"C60 · Strongly typed options with validation on start",p:"The portal calls a payment gateway configured in <code>appsettings.json</code> under <code>PaymentGateway</code> (<code>BaseUrl</code>, <code>MerchantId</code>, <code>TimeoutSeconds</code>, <code>ApiKey</code>). Create an options class, bind it, validate that BaseUrl is an HTTPS URL, MerchantId is required, TimeoutSeconds is 5–120, and ApiKey is present (from user secrets or environment variables, not JSON). The app must <b>fail at startup</b> if invalid. Show how a service consumes it.",hint:"AddOptions&lt;T&gt;().BindConfiguration().ValidateDataAnnotations().Validate(...).ValidateOnStart(). Complex rule ke liye IValidateOptions&lt;T&gt;.",
sol:{code:`using System.ComponentModel.DataAnnotations;
using Microsoft.Extensions.Options;

public sealed class PaymentGatewayOptions
{
    public const string Section = "PaymentGateway";

    [Required, Url]           public string BaseUrl { get; set; } = "";
    [Required]                public string MerchantId { get; set; } = "";
    [Range(5, 120)]           public int TimeoutSeconds { get; set; } = 30;
    [Required, MinLength(16)] public string ApiKey { get; set; } = "";    // from secrets/env vars
}

// Complex or cross-field rules in a dedicated validator
public sealed class PaymentGatewayOptionsValidator(IHostEnvironment env)
    : IValidateOptions<PaymentGatewayOptions>
{
    public ValidateOptionsResult Validate(string? name, PaymentGatewayOptions o)
    {
        if (!o.BaseUrl.StartsWith("https://", StringComparison.OrdinalIgnoreCase))
            return ValidateOptionsResult.Fail("PaymentGateway:BaseUrl must use HTTPS.");
        if (env.IsProduction() && o.BaseUrl.Contains("sandbox", StringComparison.OrdinalIgnoreCase))
            return ValidateOptionsResult.Fail("Production must not point to the sandbox gateway.");
        return ValidateOptionsResult.Success;
    }
}

// Program.cs
builder.Services.AddOptions<PaymentGatewayOptions>()
    .BindConfiguration(PaymentGatewayOptions.Section)
    .ValidateDataAnnotations()
    .ValidateOnStart();                                   // .NET 6+: fail fast
builder.Services.AddSingleton<IValidateOptions<PaymentGatewayOptions>, PaymentGatewayOptionsValidator>();

builder.Services.AddHttpClient<PaymentGatewayClient>((sp, http) =>
{
    var o = sp.GetRequiredService<IOptions<PaymentGatewayOptions>>().Value;
    http.BaseAddress = new Uri(o.BaseUrl);
    http.Timeout = TimeSpan.FromSeconds(o.TimeoutSeconds);
});

public sealed class PaymentGatewayClient(HttpClient http, IOptions<PaymentGatewayOptions> options)
{
    public Task<HttpResponseMessage> CreateOrderAsync(decimal amount, CancellationToken ct)
    {
        var req = new HttpRequestMessage(HttpMethod.Post, "orders")
        {
            Content = JsonContent.Create(new { merchantId = options.Value.MerchantId, amount })
        };
        req.Headers.Add("X-Api-Key", options.Value.ApiKey);
        return http.SendAsync(req, ct);
    }
}

// appsettings.json (no secret here):
// "PaymentGateway": { "BaseUrl": "https://pg.example.gov/api/", "MerchantId": "RJPORTAL01", "TimeoutSeconds": 30 }
// Secret: dotnet user-secrets set "PaymentGateway:ApiKey" "..."  or env var PaymentGateway__ApiKey`,expl:"<p><b>Complexity:</b> validation runs once at startup (and again if the options are reloaded and read via snapshot/monitor).</p><p><b>Common mistakes:</b> forgetting <code>ValidateOnStart()</code> (validation then happens only on first <code>.Value</code> access), putting the API key in appsettings.json, reading <code>IConfiguration[\"PaymentGateway:BaseUrl\"]</code> all over the code instead of one options class, using <code>IOptionsSnapshot</code> inside a singleton (not allowed, it's scoped), and missing the trailing slash in BaseAddress (relative URLs then drop the last segment). In .NET 8 you can also use a source-generated validator marked with <code>[OptionsValidator]</code>, which is trimming/AOT friendly.</p><p><b>How to present:</b> \"One typed class per section, attributes for simple rules, IValidateOptions for business rules, ValidateOnStart so a bad deployment fails in the pipeline, and secrets layered in from user secrets or environment variables.\"</p><p class=\"note\">Hinglish: Config ko ek class mein bandh do, rules attributes se lagao, aur ValidateOnStart se galat config pe app start hi na ho. Secret JSON mein nahi, env var ya user secrets mein.</p>"}}],
sql:{schema:`-- DB2 LUW
CREATE TABLE FEATURE_FLAG (
  FLAG_KEY        VARCHAR(100) NOT NULL PRIMARY KEY,
  DESCRIPTION     VARCHAR(400),
  DEFAULT_ENABLED SMALLINT NOT NULL DEFAULT 0 CHECK (DEFAULT_ENABLED IN (0,1)),
  CREATED_AT      TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP
);
CREATE TABLE FEATURE_FLAG_ENV (
  FLAG_KEY    VARCHAR(100) NOT NULL REFERENCES FEATURE_FLAG(FLAG_KEY),
  ENV_NAME    VARCHAR(20)  NOT NULL,        -- Development, UAT, Production
  IS_ENABLED  SMALLINT NOT NULL CHECK (IS_ENABLED IN (0,1)),
  UPDATED_BY  VARCHAR(50),
  UPDATED_AT  TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP,
  PRIMARY KEY (FLAG_KEY, ENV_NAME)
);
CREATE TABLE CONFIG_HISTORY (
  HIST_ID      BIGINT NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ENV_NAME     VARCHAR(20)  NOT NULL,
  CONFIG_KEY   VARCHAR(200) NOT NULL,       -- e.g. Sla:Days
  CONFIG_VALUE VARCHAR(1000),               -- NULL = key removed
  CHANGED_BY   VARCHAR(50)  NOT NULL,
  CHANGED_AT   TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP
);
CREATE INDEX IX_CFGHIST ON CONFIG_HISTORY (ENV_NAME, CONFIG_KEY, CHANGED_AT DESC);`,
items:[
{t:"S59 · Feature flags enabled per environment",p:"Using <code>FEATURE_FLAG</code> (with a default) and <code>FEATURE_FLAG_ENV</code> (overrides per environment): (a) list the flags that are <b>effectively enabled</b> in a given environment (override if present, else default); (b) show a matrix with one row per flag and columns for Development, UAT and Production.",
sol:{code:`-- DB2 LUW · (a) effective flags for one environment (parameter from the app)
SELECT F.FLAG_KEY,
       COALESCE(E.IS_ENABLED, F.DEFAULT_ENABLED) AS IS_ENABLED,
       CASE WHEN E.FLAG_KEY IS NULL THEN 'DEFAULT' ELSE 'OVERRIDE' END AS SOURCE
FROM FEATURE_FLAG F
LEFT JOIN FEATURE_FLAG_ENV E
       ON E.FLAG_KEY = F.FLAG_KEY
      AND E.ENV_NAME = ?                       -- e.g. 'UAT'; condition in ON, not WHERE
WHERE COALESCE(E.IS_ENABLED, F.DEFAULT_ENABLED) = 1
ORDER BY F.FLAG_KEY;

-- DB2 LUW · (b) matrix across environments
SELECT F.FLAG_KEY,
       COALESCE(MAX(CASE WHEN E.ENV_NAME = 'Development' THEN E.IS_ENABLED END), F.DEFAULT_ENABLED) AS DEV,
       COALESCE(MAX(CASE WHEN E.ENV_NAME = 'UAT'         THEN E.IS_ENABLED END), F.DEFAULT_ENABLED) AS UAT,
       COALESCE(MAX(CASE WHEN E.ENV_NAME = 'Production'  THEN E.IS_ENABLED END), F.DEFAULT_ENABLED) AS PROD
FROM FEATURE_FLAG F
LEFT JOIN FEATURE_FLAG_ENV E ON E.FLAG_KEY = F.FLAG_KEY
GROUP BY F.FLAG_KEY, F.DEFAULT_ENABLED
ORDER BY F.FLAG_KEY;`,expl:"<p><b>Approach:</b> a LEFT JOIN keeps every flag; <code>COALESCE</code> picks the environment override and falls back to the default. The environment filter must be in the <code>ON</code> clause; putting <code>E.ENV_NAME = ?</code> in WHERE turns the LEFT JOIN into an inner join and silently drops flags that only have defaults. The matrix uses conditional aggregation (DB2 has no PIVOT keyword).</p><p><b>Gotchas:</b> environment names must match exactly (case and spelling) what the app uses in <code>ASPNETCORE_ENVIRONMENT</code>; consider a CHECK constraint or lookup table. Use a parameter marker from .NET, never string concatenation. The primary key (FLAG_KEY, ENV_NAME) guarantees at most one override per environment.</p><p><b>How to present:</b> \"Defaults plus overrides, resolved with LEFT JOIN + COALESCE, which mirrors how ASP.NET Core layers appsettings.json and appsettings.{Env}.json.\"</p><p class=\"note\">Hinglish: Default ek jagah, environment-wise override doosri jagah. LEFT JOIN + COALESCE = \"override hai to woh, warna default\" — bilkul appsettings layering jaisa.</p>"}},
{t:"S60 · Config audit: latest value per key",p:"<code>CONFIG_HISTORY</code> keeps every change to every config key per environment. Return the <b>current</b> value of each key per environment (latest change wins), excluding keys whose latest change removed them (value NULL). Show who changed it and when.",
sol:{code:`-- DB2 LUW · ROW_NUMBER approach
WITH RANKED AS (
  SELECT H.*,
         ROW_NUMBER() OVER (PARTITION BY ENV_NAME, CONFIG_KEY
                            ORDER BY CHANGED_AT DESC, HIST_ID DESC) AS RN
  FROM CONFIG_HISTORY H
)
SELECT ENV_NAME, CONFIG_KEY, CONFIG_VALUE, CHANGED_BY, CHANGED_AT
FROM RANKED
WHERE RN = 1
  AND CONFIG_VALUE IS NOT NULL            -- latest change was not a removal
ORDER BY ENV_NAME, CONFIG_KEY;

-- DB2 LUW · NOT EXISTS alternative (no newer row for the same key)
SELECT H.ENV_NAME, H.CONFIG_KEY, H.CONFIG_VALUE, H.CHANGED_BY, H.CHANGED_AT
FROM CONFIG_HISTORY H
WHERE H.CONFIG_VALUE IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM CONFIG_HISTORY N
                  WHERE N.ENV_NAME = H.ENV_NAME
                    AND N.CONFIG_KEY = H.CONFIG_KEY
                    AND (N.CHANGED_AT > H.CHANGED_AT
                         OR (N.CHANGED_AT = H.CHANGED_AT AND N.HIST_ID > H.HIST_ID)));`,expl:"<p><b>Approach:</b> \"latest row per group\" is a classic: ROW_NUMBER partitioned by (environment, key) ordered by time descending, keep RN = 1. The <code>HIST_ID</code> tie-breaker makes the result deterministic when two changes share the same timestamp. Filter the NULL (removal) <b>after</b> ranking; filtering before ranking would wrongly resurrect the previous value of a deleted key.</p><p><b>Index use:</b> <code>IX_CFGHIST (ENV_NAME, CONFIG_KEY, CHANGED_AT DESC)</code> matches both the partition/order and the NOT EXISTS probe. A <code>GROUP BY</code> + <code>MAX(CHANGED_AT)</code> join also works but breaks on ties.</p><p><b>How to present:</b> give ROW_NUMBER first, mention the tie-breaker and the NULL-after-ranking point; those two details show care.</p><p class=\"note\">Hinglish: Har key ki history mein se sabse naya record chahiye — ROW_NUMBER se 1 number wala uthao. NULL (deleted) ko ranking ke baad hatao, pehle hataya to purani value galti se wapas aa jayegi.</p>"}}]},
yourTurn:["Which lifetime would you choose for: DbContext, an in-memory list of districts loaded once, a stateless PAN-format validator? Why?","What is the configuration precedence in a default .NET 8 web app, from lowest to highest?","Why can't you inject IOptionsSnapshot<T> into a singleton, and what do you use instead?","What is the default environment if ASPNETCORE_ENVIRONMENT is not set, and why is that a sensible default?","Scenario: a hosted service injects IApplicationRepository (scoped) in its constructor; it works on your machine in Production mode but behaves strangely in UAT under load. Explain and fix."],
yourTurnAns:["DbContext: scoped (not thread-safe, per-request unit of work). District list: singleton (shared, read-only, thread-safe). Validator: transient or singleton, since it is stateless.","appsettings.json, then appsettings.{Environment}.json, then user secrets (Development only), then environment variables, then command-line arguments; later providers override earlier ones.","IOptionsSnapshot is scoped (recomputed per request), so a singleton would capture it. Use IOptionsMonitor<T>.CurrentValue, which is a singleton and tracks changes.","Production. Failing safe means no developer exception page or development-only features are exposed if someone forgets to set the variable.","Hosted services are singletons, so the scoped repository (and its DbContext) is captured and shared across iterations and threads; scope validation only fails in Development. Inject IServiceScopeFactory and create a scope per iteration or per message, resolving the repository inside it."],
revision:["Singleton = one per app (thread-safe); Scoped = one per request; Transient = new each time.","A service may only depend on services that live at least as long; otherwise it's a captive dependency.","Scope validation catches captive dependencies in Development only, unless enabled explicitly.","Singletons and hosted services use IServiceScopeFactory or IDbContextFactory for per-operation contexts.","Keyed services (.NET 8): AddKeyedScoped + [FromKeyedServices(\"key\")].","Last registration wins; IEnumerable<T> returns all; TryAdd avoids overriding.","Config precedence: appsettings → appsettings.{Env} → user secrets → env vars → command line; later wins.","Use double underscore in environment variable names: Section__Key.","IOptions = once, IOptionsSnapshot = per request, IOptionsMonitor = live + OnChange.","Validate options with ValidateOnStart; keep secrets in user secrets (dev) and vaults or env vars (servers)."]};
