/* Day 28 */
DAYS[28]={title:"Framework vs Core vs modern .NET, hosting",week:"Week 5 · ASP.NET Core",
chips:["Framework 4.8 vs .NET 8","LTS vs STS","Kestrel + reverse proxy","IIS in-process vs out-of-process","Program.cs & generic host","Migrating from MVC 5"],
concepts:`
<h2>Week 4 recap (2 minute)</h2>
<ul><li>ADO.NET with DB2: parameterized commands, <code>using</code> for connections, stored procedures via <code>CommandType.StoredProcedure</code>.</li><li>EF Core vs EF6: lighter, cross-platform; watch tracking, loading strategy and N+1.</li><li>REST: correct verbs and status codes (201 + Location, 204, 400, 404, 409); pagination and Swagger for discoverability.</li><li>JWT = signed token, stateless auth; WCF/SOAP = contract-heavy legacy, REST = resource-oriented.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Teen naam, ek kahani</h3>
<p><b>.NET Framework 4.8</b> sirf Windows pe chalta hai aur ab sirf maintenance mode mein hai (bug/security fixes, naye features nahi). <b>.NET Core</b> (1.0 se 3.1) naya, open-source, cross-platform rewrite tha. <b>.NET 5</b> se "Core" word hata diya gaya aur ek hi line bani: .NET 5, 6, 7, 8, 9, 10... Even-numbered releases (6, 8, 10) <b>LTS</b> hain (3 saal support), odd-numbered <b>STS</b>.</p>
<p><b>Analogy:</b> Framework purana sarkari bhawan hai: majboot, lekin sirf ek sheher (Windows) mein. Modern .NET ek modular prefab building hai jo kisi bhi sheher (Windows, Linux, Docker) mein khadi ho sakti hai.</p>
<h3>Hosting: Kestrel aur reverse proxy</h3>
<p>ASP.NET Core app ke andar apna web server hota hai: <b>Kestrel</b>. MVC 5 mein IIS hi sab kuch tha (System.Web, Global.asax, HttpModules). Core mein app khud ek console process hai jo <code>dotnet MyApp.dll</code> se chalta hai. Production mein aage IIS, Nginx ya Apache <b>reverse proxy</b> ki tarah baithte hain: TLS, port sharing, process management.</p>
<ul><li><b>IIS in-process</b> (default since 3.0): app IIS worker process (w3wp) ke andar chalti hai, fastest.</li><li><b>IIS out-of-process:</b> IIS request ko Kestrel tak forward karta hai (ASP.NET Core Module ke through).</li></ul>
<h3>Program.cs: minimal hosting model (.NET 6+)</h3>
<p>Na Global.asax, na Startup.cs zaroori. <code>WebApplication.CreateBuilder(args)</code> configuration, logging aur DI container ready karta hai; <code>builder.Services</code> mein services register karo, <code>builder.Build()</code> ke baad <code>app.Use...</code> se pipeline banao. Neeche <b>generic host</b> (<code>IHost</code>) hai, wahi jo background workers bhi use karte hain.</p>
<h3>Kya port nahi hota</h3>
<p><code>System.Web</code> (isliye <code>HttpContext.Current</code> bhi nahi), WebForms, WCF server side (community <b>CoreWCF</b> ya gRPC/REST alternative), <code>web.config</code> appSettings (ab <code>appsettings.json</code>). Shared libraries ke liye <b>.NET Standard 2.0</b> bridge ka kaam karta hai jab tak Framework aur Core dono saath chal rahe hain.</p>`,
qa:[
{t:"Explain the difference between .NET Framework 4.8, .NET Core and .NET 5+.",s:0,
a:".NET Framework is the original Windows-only runtime; 4.8 (and 4.8.1) is the last major version and only gets servicing fixes. .NET Core was a cross-platform, open-source rewrite with a modular design, running from 1.0 to 3.1. From .NET 5, Microsoft dropped the word Core and unified everything into one platform: .NET 5, 6, 7, 8 and onwards. New ASP.NET Core development targets modern .NET, while existing System.Web apps like MVC 5 and WebForms stay on Framework.",
h:"Framework = purana, sirf Windows, ab naye features nahi. Core = naya cross-platform version. .NET 5 se dono ka naam ek ho gaya, bas \".NET\". Naya project matlab modern .NET (jaise .NET 8).",
f:["Will .NET Framework 4.8 stop working? (No, it is supported as part of Windows; it just gets no new features.)","Why was there no .NET Core 4? (To avoid confusion with .NET Framework 4.x.)"],
tip:"Timeline clear bolo: Framework 4.8 → Core 1–3.1 → .NET 5+. \"Core matlab sirf Linux\" jaisi galat line mat bolo."},
{t:"What do LTS and STS mean, and which version would you pick for a government portal?",s:0,
a:"LTS releases get three years of support and STS releases get a shorter window; STS was 18 months and Microsoft extended it to 24 months starting with .NET 9. Even-numbered versions like .NET 6, 8 and 10 are LTS. For a government portal that must run for years with a slow change process, I'd pick the current LTS and plan the upgrade to the next LTS well before end of support. I'd always confirm the exact dates on Microsoft's official support policy page.",
h:"LTS = lambi warranty, STS = chhoti warranty. Sarkari project mein change approval slow hota hai, isliye LTS lo aur next LTS pe upgrade ka plan pehle se banao.",
f:["What happens after end of support? (No security patches; audits usually flag it.)","Is upgrading .NET 8 to .NET 10 like a Framework-to-Core migration? (No, it is usually small: change the target framework, update packages, fix breaking changes.)"],
tip:"Exact end dates yaad na ho to guess mat karo, bolo \"official support policy check karunga\". Interviewer planning mindset dekhta hai."},
{t:"What is Kestrel, and why would you still put IIS or Nginx in front of it?",s:0,
a:"Kestrel is the cross-platform web server built into ASP.NET Core; the app itself listens for HTTP. It is fast and production-ready and can be exposed directly, but a reverse proxy is still common because it handles TLS termination, lets many apps share ports 80 and 443, manages process start and restart, adds request filtering, and fits existing operations practices. On Windows that is usually IIS with the ASP.NET Core Module; on Linux it's Nginx or a load balancer.",
h:"Kestrel = app ka apna engine. Reverse proxy = gate pe security guard: HTTPS certificate, port sharing, crash pe restart sab woh sambhalta hai. MVC 5 mein IIS hi engine bhi tha aur guard bhi.",
f:["What header problem appears behind a proxy? (Scheme and client IP are lost; use ForwardedHeaders middleware.)","Can Kestrel be used directly on the internet? (Yes, since 2.0, but a proxy is still often preferred.)"],
tip:"Forwarded headers ka zikr karo, real deployment experience jaisa lagta hai."},
{t:"IIS in-process vs out-of-process hosting: what is the difference?",s:0,
a:"In-process hosting, the default since ASP.NET Core 3.0, runs the app inside the IIS worker process using IIS HTTP Server instead of Kestrel, which avoids a network hop and gives better throughput. Out-of-process hosting runs the app as a separate dotnet process with Kestrel, and the ASP.NET Core Module forwards requests from IIS to it. You choose with AspNetCoreHostingModel in the project file or hostingModel in web.config. Out-of-process is useful when you need Kestrel-specific behaviour or process isolation.",
h:"In-process = app IIS ke ghar (w3wp) ke andar rehti hai, fast. Out-of-process = app alag ghar mein, IIS beech mein dakiya (forwarder) hai. Dono mein web.config sirf ANCM ki settings ke liye hota hai.",
c:`<!-- .csproj -->
<PropertyGroup>
  <TargetFramework>net8.0</TargetFramework>
  <AspNetCoreHostingModel>InProcess</AspNetCoreHostingModel> <!-- or OutOfProcess -->
</PropertyGroup>`,
f:["What installs the ASP.NET Core Module on a server? (The .NET Hosting Bundle.)","Can two in-process apps share one app pool? (No, one app per app pool for in-process.)"],
tip:"\"One app per app pool in-process\" bolna practical knowledge dikhata hai, kyunki MVC 5 mein log app pools share karte the."},
{t:"Walk me through the minimal hosting model in Program.cs. How does it compare to Global.asax and Startup.cs?",s:0,
a:"Since .NET 6, Program.cs uses top-level statements. WebApplication.CreateBuilder sets up configuration, logging and the DI container. I register services on builder.Services, call Build, then configure the middleware pipeline and endpoints on the app, and finally call Run. In MVC 5, Global.asax Application_Start registered routes, filters and bundles, and the pipeline lived in IIS modules. The older Startup class split this into ConfigureServices and Configure; it still works but is no longer the template default.",
h:"Do hisse yaad rakho: Build() se pehle = services (kya chahiye), Build() ke baad = pipeline (request kaise guzregi). Global.asax ka Application_Start ab Program.cs ke upar wala hissa hai.",
c:`var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();      // was RegisterRoutes/Filters in Global.asax
var app = builder.Build();
app.UseStaticFiles();
app.UseRouting();
app.UseAuthorization();
app.MapControllerRoute("default", "{controller=Home}/{action=Index}/{id?}");
app.Run();`,
f:["Can you still use Startup.cs in .NET 8? (Yes, with the generic host builder.)","What happens if you add a service after Build()? (The service collection is read-only; it throws.)"],
tip:"Before/after Build ka rule bolo. MVC 5 se mapping (RouteConfig, FilterConfig) dikhana bonus hai."},
{t:"What is the generic host, and why does ASP.NET Core sit on top of it?",s:0,
a:"The generic host, IHost, is a common container for any long-running .NET app. It provides dependency injection, configuration, logging, lifetime management and hosted services. ASP.NET Core plugs its web server and pipeline into that host, so a web app and a worker service share the same building blocks. That's why a BackgroundService or graceful shutdown works the same way in a website and in a console worker.",
h:"Generic host = ek common chassis jisme DI, config, logging aur start/stop ka system already fitted hai. Web app ho ya background worker, dono isi chassis pe bante hain.",
f:["What was WebHost? (The older web-only host from ASP.NET Core 1.x/2.x.)","Which interface lets you hook into start and stop events? (IHostApplicationLifetime.)"],
tip:"\"Same host for web and worker\" — yeh one-liner concept ko clear kar deta hai."},
{t:"Which parts of a classic ASP.NET application do not port to ASP.NET Core, and what replaces them?",s:0,
a:"System.Web doesn't exist, so HttpContext.Current, HttpModules, HttpHandlers and Global.asax go away; middleware and Program.cs replace them. WebForms has no Core version; the usual targets are Razor Pages, MVC or Blazor. WCF server hosting isn't in modern .NET; options are CoreWCF, a community project supported by Microsoft, or moving to REST or gRPC. Web.config appSettings and ConfigurationManager become appsettings.json and IConfiguration, and MVC and Web API are unified into one controller model.",
h:"Sabse bada fark: System.Web gaya. Isliye HttpContext.Current, modules, handlers sab ka replacement middleware aur DI hai. WebForms ka direct port nahi, rewrite hi karna padta hai.",
f:["Is WCF client supported in .NET 8? (Yes, the client libraries are available; server hosting is not built in.)","What replaces HttpHandlers? (Middleware or endpoints.)"],
tip:"List ke saath replacement bhi batao. Sirf \"yeh nahi chalta\" bolna aadha answer hai."},
{t:"What is .NET Standard, and do you still need it?",s:0,
a:".NET Standard is a specification of APIs that multiple .NET implementations promise to support. A library targeting netstandard2.0 can be used by .NET Framework 4.6.1+ (4.7.2 or later is recommended) and by .NET Core and .NET 5+. It is still useful during a migration, when a shared library like a DB2 data-access layer must serve both the old MVC 5 app and the new Core app. For new code that only runs on modern .NET, you just target net8.0 directly.",
h:".NET Standard = ek common bhasha jo Framework aur Core dono samajhte hain. Migration ke beech mein shared library isi pe rakho; jab purana app band ho jaaye to seedha net8.0 target karo.",
c:`<!-- Shared library used by both MVC 5 and ASP.NET Core during migration -->
<TargetFramework>netstandard2.0</TargetFramework>
<!-- Or multi-target -->
<TargetFrameworks>net48;net8.0</TargetFrameworks>`,
f:["Why not netstandard2.1? (.NET Framework doesn't support it.)","What is multi-targeting? (One project compiled for several frameworks.)"],
tip:"netstandard2.1 Framework pe nahi chalta — yeh trap hai, isse mention karna strong signal hai."},
{t:"Why doesn't the classic .Result deadlock from MVC 5 happen in ASP.NET Core, and is blocking on async now fine?",s:1,
a:"Classic ASP.NET had a SynchronizationContext that allowed only one thread at a time per request, so blocking on .Result while the awaited continuation needed that same context caused a deadlock. ASP.NET Core has no SynchronizationContext, so continuations run on any thread pool thread and that specific deadlock disappears. Blocking is still bad, though: each blocked request holds a thread pool thread, and under load that leads to thread pool starvation and slow responses. So async all the way is still the rule.",
h:"MVC 5 mein request ka ek hi \"darwaza\" tha; .Result ne darwaza pakad liya aur continuation andar aa hi nahi paaya — deadlock. Core mein woh darwaza hi nahi hai, lekin threads block karoge to load pe threads khatam ho jayenge.",
c:`// Avoid in both worlds
var data = _client.GetStringAsync(url).Result;   // blocks a thread
// Prefer
var data2 = await _client.GetStringAsync(url);`,
f:["What is thread pool starvation? (All threads blocked waiting; new requests queue up.)","Do you still need ConfigureAwait(false) in ASP.NET Core app code? (Not for the deadlock; library code may still use it.)"],
tip:"Do cheezein bolo: deadlock gaya, lekin starvation risk bacha. Yeh nuance 4–5 saal wala answer hai."},
{t:"You need to migrate a large MVC 5 portal to ASP.NET Core without a big-bang rewrite. What approach would you take?",s:1,
a:"I'd use an incremental, strangler-fig approach. First, move shared business and data-access code into netstandard2.0 or multi-targeted libraries and remove System.Web dependencies from them. Then stand up a new ASP.NET Core app in front, using YARP as a reverse proxy that forwards unmigrated routes to the old MVC 5 app. Migrate module by module, starting with low-risk ones, share authentication through a common cookie or token, and retire the old app when traffic reaches zero. Microsoft also provides System.Web adapters to ease porting code that uses HttpContext.",
h:"Strangler fig = naya ped purane ped ke upar dheere dheere ugta hai. Naya Core app aage, jo route abhi migrate nahi hua woh purane MVC 5 app ko forward. Ek-ek module shift karo, big-bang rewrite ka risk mat lo.",
f:["How do users stay logged in across both apps? (Shared auth cookie or a central identity provider.)","What would you migrate first? (Read-only, low-risk pages or APIs with good test coverage.)"],
tip:"YARP aur strangler fig ke naam lo, saath mein risk-reduction ka logic. Apna experience mat banao: \"I would\" bolo agar kiya nahi hai."},
{t:"Legacy code calls HttpContext.Current inside a static helper. How do you port it?",s:1,
a:"HttpContext.Current doesn't exist in Core. The best fix is to stop the helper from reaching into the context: pass the values it needs, like the user name or district, as parameters from the controller. If many layers need request data, I'd register IHttpContextAccessor and inject it into a non-static service, never storing HttpContext in a field of a singleton beyond the request. Static helpers become regular services registered in DI.",
h:"Helper ko khud HttpContext dhoondhne mat do; controller se zaroori value parameter mein bhejo. Bahut jagah chahiye to IHttpContextAccessor inject karo, lekin static class se nahi, DI service se.",
c:`builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ICurrentUser, CurrentUser>();

public class CurrentUser(IHttpContextAccessor accessor) : ICurrentUser   // C# 12 primary ctor
{
    public string? Name => accessor.HttpContext?.User.Identity?.Name;
}`,
f:["Why is IHttpContextAccessor slower or riskier? (Uses AsyncLocal; HttpContext is not thread-safe and is invalid after the request.)","Inside a controller, what do you use instead? (The HttpContext and User properties.)"],
tip:"Pehle design fix (parameter pass karo), phir accessor. Ulta order bolna common galti hai."},
{t:"The app reads settings with ConfigurationManager.AppSettings. How do you move this to ASP.NET Core?",s:1,
a:"Move the keys from web.config into appsettings.json, ideally grouped into sections, and read them through IConfiguration or, better, a strongly typed options class bound with builder.Services.Configure. Connection strings go under ConnectionStrings and are read with GetConnectionString. Environment-specific values go into appsettings.Production.json or environment variables instead of web.config transforms, and secrets stay out of source control entirely.",
h:"web.config ka appSettings ab appsettings.json mein. Har jagah string key likhne ke bajay ek class banao (options pattern), Day 30 mein detail aayegi. Config transform ki jagah environment-wise JSON files.",
c:`// appsettings.json
// { "ConnectionStrings": { "Db2": "Server=db2host:50000;Database=PORTAL;" },
//   "Sla": { "MaxDays": 30 } }

var cs = builder.Configuration.GetConnectionString("Db2");
builder.Services.Configure<SlaOptions>(builder.Configuration.GetSection("Sla"));`,
f:["Is web.config still used at all? (Only by IIS and the ASP.NET Core Module.)","How do you override a JSON value with an environment variable? (Use a double underscore: Sla__MaxDays.)"],
tip:"Sla__MaxDays wala double underscore detail kaafi log nahi jaante — bolo to impression banta hai."},
{t:"Where do Global.asax, RouteConfig, FilterConfig and BundleConfig code go in ASP.NET Core?",s:1,
a:"Application_Start logic moves into Program.cs. RouteConfig becomes MapControllerRoute or attribute routing. FilterConfig becomes options.Filters.Add inside AddControllers or AddControllersWithViews. BundleConfig has no built-in equivalent: you either reference files directly, use a build step like a front-end bundler, or a library such as WebOptimizer. Application_Error is replaced by exception-handling middleware, and HttpModules become middleware.",
h:"Global.asax ka har kaam Program.cs mein shift. Bundling built-in nahi rahi, yeh common surprise hai. Error handling ab middleware ka kaam hai (Day 29).",
c:`builder.Services.AddControllersWithViews(o =>
{
    o.Filters.Add<AuditActionFilter>();        // was FilterConfig
});
var app = builder.Build();
app.UseExceptionHandler("/Home/Error");         // was Application_Error
app.MapControllerRoute("default", "{controller=Home}/{action=Index}/{id?}"); // was RouteConfig`,
f:["What replaces Session_Start? (Nothing built-in; handle it in middleware or on first access.)","Where do HttpModules go? (Custom middleware.)"],
tip:"Mapping table jaisa jawab do: purana → naya. Interviewer MVC 5 background wale se yahi expect karta hai."},
{t:"Your ASP.NET Core app works on Windows but fails in a Linux container. What do you check?",s:1,
a:"First, file paths: Linux is case-sensitive and uses forward slashes, so I'd use Path.Combine and consistent casing. Second, Windows-only APIs, like the registry, Windows event log or System.Drawing.Common, which is Windows-only from .NET 6. Third, Windows authentication and integrated security, which need a different setup. Fourth, native drivers: the DB2 provider needs the Linux package and its client libraries in the image. Then time zone IDs and culture differences. I'd read the container logs first to see the actual exception.",
h:"Linux mein \"Report.PDF\" aur \"report.pdf\" alag files hain. Windows-only cheezein (registry, System.Drawing) wahan nahi chalti. DB2 driver ka Linux wala package aur native libraries image mein chahiye.",
f:["How do you get time zones portably? (TimeZoneInfo with IANA IDs; .NET 6+ can convert between Windows and IANA IDs.)","How would you see logs from the container? (docker logs, or a centralized log sink.)"],
tip:"Pehle logs dekho, phir checklist. Structured thinking dikhao, random guesses nahi."},
{t:"After deploying to IIS you get HTTP Error 500.30 or 502.5. How do you troubleshoot?",s:1,
a:"These mean the ASP.NET Core process failed to start: 500.30 for in-process start failure, 502.5 for out-of-process. I'd check that the correct .NET Hosting Bundle is installed and IIS was restarted after installing it, and that the app's target runtime matches what's installed. Then I'd enable stdoutLogEnabled in web.config temporarily, check the Windows Event Log, and run dotnet MyApp.dll from the publish folder to see the real exception, which is often a bad connection string, missing config or a startup exception.",
h:"500.30/502.5 = app start hi nahi hui. Pehle hosting bundle aur runtime version check karo, phir stdout log on karo ya console se app chala ke asli error dekho. Mostly config ya startup exception hota hai.",
c:`<!-- web.config: enable temporarily, then turn off -->
<aspNetCore processPath="dotnet" arguments=".\\Portal.Web.dll"
            stdoutLogEnabled="true" stdoutLogFile=".\\logs\\stdout"
            hostingModel="inprocess" />`,
f:["What does 500.19 usually mean here? (Config error, often the ASP.NET Core Module not installed.)","Why turn stdout logging off afterwards? (The files grow without rotation.)"],
tip:"Error code ka matlab + step-by-step checklist. \"Console se chala ke dekho\" sabse useful practical tip hai."},
{t:"How are MVC and Web API different in ASP.NET Core compared with MVC 5?",s:0,
a:"In MVC 5 there were two stacks: System.Web.Mvc controllers and System.Web.Http ApiControllers, with separate routing, filters and model binding. ASP.NET Core unifies them. Controller derives from ControllerBase and adds view support, while API controllers derive from ControllerBase and usually carry the ApiController attribute for automatic model validation and binding-source inference. One pipeline, one set of filters and one DI container serve both.",
h:"Pehle do alag duniya thi (Mvc aur Http namespace, alag filters). Core mein ek hi: ControllerBase sabka base, views chahiye to Controller. Filter ek baar likho, dono jagah chalega.",
f:["What does [ApiController] add? (Automatic 400 on invalid model, attribute routing requirement, binding source inference.)","Should an API controller inherit Controller? (No, ControllerBase; it doesn't need view support.)"],
tip:"Ek line mein \"unified\" bolo, phir Controller vs ControllerBase ka fark."},
{t:"Your team asks whether to rewrite the portal as Minimal APIs, MVC or Razor Pages in Core. How do you decide?",s:1,
a:"It depends on the UI and the team. For a server-rendered portal with many forms, MVC is the closest fit for an MVC 5 team and keeps controllers and views familiar; Razor Pages suits page-focused CRUD screens with less ceremony. For a pure JSON backend, either API controllers or Minimal APIs work: controllers give conventions and filters for larger teams, while Minimal APIs are lighter for small, focused services. Consistency matters more than fashion, so I'd pick one primary style and document it.",
h:"Purani MVC 5 team ke liye MVC sabse aasaan transition hai. Sirf JSON API banana hai to controllers ya Minimal APIs. Sabse zaroori: ek style chuno aur poori team usi pe chale.",
f:["Can MVC and Razor Pages live in the same app? (Yes.)","When did Minimal APIs arrive? (.NET 6.)"],
tip:"\"It depends\" ke baad clear criteria do: UI type, team familiarity, project size."}
],
coding:[
{t:"C55 · Port an MVC 5 action to ASP.NET Core",p:"Port this MVC 5 action to ASP.NET Core (.NET 8). It uses <code>HttpContext.Current</code>, <code>Session</code> and <code>ConfigurationManager</code>:<br><code>public JsonResult Status(int id) { var user = HttpContext.Current.User.Identity.Name; var district = (string)Session[\"District\"]; var cs = ConfigurationManager.ConnectionStrings[\"Db2\"].ConnectionString; var sla = int.Parse(ConfigurationManager.AppSettings[\"SlaDays\"]); ... return Json(result, JsonRequestBehavior.AllowGet); }</code><br>Use DI, options and Core session. Show the Program.cs registrations.",hint:"Teen replacements: HttpContext.Current → User/HttpContext property, Session[] → HttpContext.Session.GetString, ConfigurationManager → IOptions + GetConnectionString. Session ke liye AddSession + UseSession bhoolna mat.",
sol:{code:`// appsettings.json
// { "ConnectionStrings": { "Db2": "..." }, "Sla": { "Days": 30 } }

public class SlaOptions { public int Days { get; set; } }

public interface IApplicationRepository
{
    Task<ApplicationStatusDto?> GetStatusAsync(int id, string district);
}

public class ApplicationController : Controller
{
    private readonly IApplicationRepository _repo;
    private readonly SlaOptions _sla;

    public ApplicationController(IApplicationRepository repo, IOptions<SlaOptions> sla)
    {
        _repo = repo;
        _sla = sla.Value;
    }

    [HttpGet]
    public async Task<IActionResult> Status(int id)
    {
        var user = User.Identity?.Name;                          // was HttpContext.Current.User
        var district = HttpContext.Session.GetString("District"); // was Session["District"]
        if (district is null) return Unauthorized();

        var result = await _repo.GetStatusAsync(id, district);
        if (result is null) return NotFound();

        result.IsOverdue = result.DaysPending > _sla.Days;
        return Json(result);                                     // GET allowed by default
    }
}

// Program.cs
builder.Services.AddControllersWithViews();
builder.Services.Configure<SlaOptions>(builder.Configuration.GetSection("Sla"));
builder.Services.AddScoped<IApplicationRepository>(_ =>
    new Db2ApplicationRepository(builder.Configuration.GetConnectionString("Db2")!));
builder.Services.AddDistributedMemoryCache();   // session needs a backing store
builder.Services.AddSession(o => { o.IdleTimeout = TimeSpan.FromMinutes(20); o.Cookie.HttpOnly = true; });

var app = builder.Build();
app.UseRouting();
app.UseSession();            // before endpoints that use session
app.UseAuthorization();
app.MapDefaultControllerRoute();
app.Run();`,expl:"<p><b>Complexity:</b> not algorithmic; the point is moving from static, global access to injected dependencies, which makes the action unit-testable (mock the repository, pass fake options).</p><p><b>Common mistakes:</b> forgetting <code>AddSession</code>/<code>UseSession</code> (you get an InvalidOperationException), expecting Core session to store objects (it stores strings, ints and byte arrays; serialize to JSON for objects), keeping <code>JsonRequestBehavior</code> (it doesn't exist; GET JSON is allowed), and using <code>.Result</code> on the repository call. The DB2 connection now comes from IBM's .NET Db2 provider for modern .NET, not the Framework provider.</p><p><b>How to present:</b> \"I replaced three global dependencies with injected ones: User and HttpContext from the controller, session via ISession, and settings via IOptions. Data access moved into a repository so the action is thin and testable.\"</p><p class=\"note\">Hinglish: Har global cheez (HttpContext.Current, ConfigurationManager) ko constructor ya controller property se lo. Session Core mein opt-in hai, pehle register karo.</p>"}},
{t:"C56 · Minimal Program.cs with controllers, Swagger and health check",p:"Write a .NET 8 <code>Program.cs</code> for an API that: registers controllers, Swagger (only in Development), a liveness health check at <code>/health</code>, and a DB2 readiness check at <code>/health/ready</code> that runs <code>SELECT 1 FROM SYSIBM.SYSDUMMY1</code>.",hint:"AddHealthChecks() pe AddCheck chain karo, tags se live/ready alag karo. MapHealthChecks mein Predicate se filter.",
sol:{code:`using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.Extensions.Diagnostics.HealthChecks;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();                         // Swashbuckle package
builder.Services.AddHealthChecks()
    .AddCheck("self", () => HealthCheckResult.Healthy(), tags: new[] { "live" })
    .AddCheck<Db2HealthCheck>("db2", tags: new[] { "ready" });

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();
app.MapHealthChecks("/health", new HealthCheckOptions { Predicate = c => c.Tags.Contains("live") });
app.MapHealthChecks("/health/ready", new HealthCheckOptions { Predicate = c => c.Tags.Contains("ready") });
app.Run();

public class Db2HealthCheck(IConfiguration config) : IHealthCheck
{
    public async Task<HealthCheckResult> CheckHealthAsync(HealthCheckContext context, CancellationToken ct = default)
    {
        try
        {
            await using var conn = new DB2Connection(config.GetConnectionString("Db2"));
            await conn.OpenAsync(ct);
            await using var cmd = new DB2Command("SELECT 1 FROM SYSIBM.SYSDUMMY1", conn);
            await cmd.ExecuteScalarAsync(ct);
            return HealthCheckResult.Healthy();
        }
        catch (Exception ex)
        {
            return HealthCheckResult.Unhealthy("DB2 unreachable", ex);
        }
    }
}`,expl:"<p><b>Complexity:</b> the readiness check opens one pooled connection per probe, so keep probe intervals sensible (for example 10–30 seconds).</p><p><b>Common mistakes:</b> exposing Swagger in production without thinking, putting the database check on the liveness endpoint (a DB blip then makes the orchestrator restart healthy app instances), returning exception details publicly, and forgetting <code>MapControllers()</code>. Note: from .NET 9 the web API template uses <code>Microsoft.AspNetCore.OpenApi</code> (<code>AddOpenApi</code>/<code>MapOpenApi</code>) instead of Swashbuckle; on .NET 8 Swashbuckle is the template default.</p><p><b>How to present:</b> \"Services above Build, pipeline below. Liveness says the process is up; readiness says it can serve traffic because DB2 answers.\"</p><p class=\"note\">Hinglish: Live = app zinda hai? Ready = app kaam karne layak hai (DB2 connect ho raha hai)? Dono alag endpoints pe rakho.</p>"}}],
sql:{schema:`-- DB2 LUW
-- Application tables used in smoke tests
CREATE TABLE APPLICANT (
  APPLICANT_ID INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  FULL_NAME    VARCHAR(100) NOT NULL,
  DISTRICT     VARCHAR(50)
);
CREATE TABLE APPLICATION (
  APP_ID       INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APPLICANT_ID INTEGER NOT NULL REFERENCES APPLICANT(APPLICANT_ID),
  STATUS       VARCHAR(20) NOT NULL,
  SUBMITTED_AT TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP
);
CREATE TABLE AUDIT_STAGING (     -- note: no primary key (legacy)
  APP_ID     INTEGER,
  ACTION     VARCHAR(30),
  ACTION_AT  TIMESTAMP
);
-- Catalog views (read-only, provided by DB2 LUW):
-- SYSCAT.TABLES   (TABSCHEMA, TABNAME, TYPE, CARD, STATS_TIME)
-- SYSCAT.TABCONST (TABSCHEMA, TABNAME, CONSTNAME, TYPE: 'P' primary, 'U' unique, 'F' foreign, 'K' check)`,
items:[
{t:"S55 · Environment-friendly smoke test: rows per table",p:"After deploying to a new environment (Dev, UAT, Prod), you want a quick smoke test that lists each table in the <b>current schema</b> with its row count, without hard-coding the schema name (so the same script works with each environment's connection string). Give a fast catalog-based version and an exact version.",
sol:{code:`-- DB2 LUW · Fast: catalog statistics (estimate, as of last RUNSTATS)
SELECT TABNAME, CARD AS EST_ROWS, STATS_TIME
FROM SYSCAT.TABLES
WHERE TABSCHEMA = CURRENT SCHEMA
  AND TYPE = 'T'                      -- base tables only (no views/aliases)
ORDER BY TABNAME;

-- DB2 LUW · Exact: generate one COUNT(*) per table, then run the output
SELECT 'SELECT ''' || RTRIM(TABNAME) || ''' AS TABNAME, COUNT(*) AS ROW_CNT FROM "'
       || RTRIM(TABSCHEMA) || '"."' || RTRIM(TABNAME) || '" UNION ALL'
FROM SYSCAT.TABLES
WHERE TABSCHEMA = CURRENT SCHEMA AND TYPE = 'T'
ORDER BY TABNAME;
-- (remove the last UNION ALL before running)

-- Exact, for a fixed list of key tables (no schema prefix = uses CURRENT SCHEMA)
SELECT 'APPLICANT' AS TABNAME, COUNT(*) AS ROW_CNT FROM APPLICANT
UNION ALL
SELECT 'APPLICATION', COUNT(*) FROM APPLICATION;`,expl:"<p><b>Approach:</b> <code>CURRENT SCHEMA</code> follows the connection (the <code>CurrentSchema</code> connection-string keyword or the user ID), so the script needs no environment-specific edits. <code>CARD</code> is a statistic, not a live count: it is <code>-1</code> if RUNSTATS never ran, and it can be stale. Use exact <code>COUNT(*)</code> when the smoke test must be precise.</p><p><b>Gotchas:</b> TABNAME is stored in upper case unless created with quotes; quote identifiers in generated SQL. On DB2 for z/OS the catalog is different (<code>SYSIBM.SYSTABLES</code> with <code>CREATOR</code> and <code>CARDF</code>). COUNT(*) on huge tables can be slow, so run exact counts off-peak.</p><p><b>How to present:</b> \"Catalog CARD for a quick sanity check, exact counts for critical tables, and no hard-coded schema so one script works everywhere.\"</p><p class=\"note\">Hinglish: CARD ek andaaza hai jo RUNSTATS se aata hai. Pakka number chahiye to COUNT(*) chalao. CURRENT SCHEMA se script har environment mein bina badle chalegi.</p>"}},
{t:"S56 · Tables without primary keys",p:"Before migrating to EF Core (which wants a key on every entity), find all base tables in the current schema that have <b>no primary key</b>. Also show whether each one at least has a unique index.",
sol:{code:`-- DB2 LUW
SELECT T.TABNAME,
       CASE WHEN EXISTS (SELECT 1 FROM SYSCAT.INDEXES I
                         WHERE I.TABSCHEMA = T.TABSCHEMA
                           AND I.TABNAME   = T.TABNAME
                           AND I.UNIQUERULE = 'U')
            THEN 'Y' ELSE 'N' END AS HAS_UNIQUE_INDEX,
       T.CARD AS EST_ROWS
FROM SYSCAT.TABLES T
WHERE T.TABSCHEMA = CURRENT SCHEMA
  AND T.TYPE = 'T'
  AND NOT EXISTS (SELECT 1 FROM SYSCAT.TABCONST C
                  WHERE C.TABSCHEMA = T.TABSCHEMA
                    AND C.TABNAME   = T.TABNAME
                    AND C.TYPE      = 'P')
ORDER BY T.TABNAME;`,expl:"<p><b>Approach:</b> anti-join with <code>NOT EXISTS</code> against <code>SYSCAT.TABCONST</code> where <code>TYPE = 'P'</code>. In <code>SYSCAT.INDEXES</code>, <code>UNIQUERULE</code> is <code>'P'</code> for the primary key index, <code>'U'</code> for unique and <code>'D'</code> for duplicates allowed. A table with a unique index on NOT NULL columns can usually be given a PK cheaply.</p><p><b>Why it matters:</b> EF Core needs a key (or <code>HasNoKey()</code> for read-only/keyless entities); tables without a PK also allow duplicate rows and make updates risky. With the sample schema the result is <code>AUDIT_STAGING</code>.</p><p><b>How to present:</b> \"NOT EXISTS is NULL-safe and clear; I'd then decide per table: add a PK, use a unique index, or map as keyless.\"</p><p class=\"note\">Hinglish: Catalog se pucho \"kis table ka P constraint nahi hai\". EF Core migration se pehle yeh list banana bahut kaam aata hai.</p>"}}]},
yourTurn:["What is the default IIS hosting model for a new ASP.NET Core app, and what is the main benefit?","Name three things from System.Web that you will not find in ASP.NET Core and their replacements.","Why would a shared class library target netstandard2.0 instead of net8.0 during a migration?","What is the difference between WebApplication.CreateBuilder and the older Startup class?","Scenario: after a deployment, IIS shows HTTP Error 500.30 for the new Core API while the old MVC 5 site on the same server works fine. What are your first three checks?"],
yourTurnAns:["In-process (default since ASP.NET Core 3.0). The app runs inside w3wp using IIS HTTP Server, avoiding the extra hop to Kestrel, so throughput is better.","HttpContext.Current → inject IHttpContextAccessor or pass values; HttpModules/Global.asax events → middleware and Program.cs; web.config appSettings/ConfigurationManager → appsettings.json with IConfiguration and options.","Because .NET Framework 4.7.2+ and modern .NET can both consume netstandard2.0, so the old MVC 5 app and the new Core app can share the same DB2 data-access code until the old app is retired.","CreateBuilder (.NET 6+ minimal hosting) puts service registration and pipeline setup in top-level statements in Program.cs; Startup split them into ConfigureServices and Configure. Both sit on the generic host and both still work.","Check that the right .NET Hosting Bundle is installed (and IIS restarted), that the runtime version matches the app's target, and read the real startup exception via stdout logging, the Event Log or by running dotnet App.dll from the publish folder."],
revision:[".NET Framework 4.8 = Windows-only, maintenance mode; .NET 5+ = unified, cross-platform, open-source.","Even versions (6, 8, 10) are LTS with 3 years of support; pick LTS for long-lived portals and confirm dates on the official policy page.","Kestrel is the built-in server; IIS/Nginx act as reverse proxies (TLS, ports, process management).","IIS in-process (default since 3.0) is fastest; out-of-process forwards to Kestrel via the ASP.NET Core Module.","Program.cs: register services before Build(), build the pipeline after it.","The generic host gives DI, config, logging and lifetime to both web apps and workers.","No System.Web: HttpContext.Current, modules, handlers and Global.asax become DI, middleware and Program.cs.","WebForms and WCF server don't port; use Razor Pages/MVC/Blazor and CoreWCF, REST or gRPC.","netstandard2.0 shares libraries between Framework and Core during an incremental (strangler fig) migration.","No SynchronizationContext in Core: the .Result deadlock is gone, but blocking still starves the thread pool."]};
