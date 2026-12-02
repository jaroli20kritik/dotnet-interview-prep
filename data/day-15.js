/* Day 15 */
DAYS[15]={title:"ASP.NET MVC architecture, request lifecycle, routing",week:"Week 3 · ASP.NET MVC",
chips:["MVC vs WebForms","Request lifecycle","RouteConfig","Route order & constraints","Attribute routing","Areas & 404s"],
concepts:`
<h2>Week 2 recap (2 minute)</h2>
<ul><li>Joins, EXISTS vs IN, CTE aur CASE se almost har report query ban jaati hai; DB2 mein <code>FETCH FIRST n ROWS ONLY</code>, TOP nahi.</li><li>Window functions (ROW_NUMBER, DENSE_RANK, SUM OVER) running totals aur "latest per group" ke liye.</li><li>Index + EXPLAIN se slow query pakdo; SQLCODE -803 duplicate, -911/-913 deadlock/timeout.</li><li>Transactions ACID hote hain; SQL injection se bachne ka ek hi pakka tareeka: parameterized queries.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>MVC kya hai</h3>
<p><b>Model</b> = data aur business rules, <b>View</b> = HTML dikhana, <b>Controller</b> = request lena, model se baat karna, aur decide karna kaunsa view/result jaayega. WebForms mein page + code-behind + ViewState + postback events the; MVC mein clean URLs, koi ViewState nahi, HTML pe poora control, aur controllers unit test ho jaate hain.</p>
<p><b>Analogy:</b> Sarkari office. Reception (routing) batata hai kaunsi khidki jaana hai, clerk (controller) file leta hai, records room (model) se data laata hai, aur printed certificate (view) haath mein deta hai. Clerk khud certificate design nahi karta.</p>
<h3>Request lifecycle (MVC 5, System.Web)</h3>
<ul><li>IIS request leta hai, ASP.NET pipeline mein <code>UrlRoutingModule</code> RouteTable mein pehla matching route dhoondhta hai.</li><li><code>MvcRouteHandler</code> ek <code>MvcHandler</code> deta hai; woh <b>controller factory</b> se controller banata hai (DI yahin plug hota hai).</li><li><b>ControllerActionInvoker</b> action choose karta hai, model binding karta hai, aur filters chalata hai: authentication, authorization, action, result, exception.</li><li>Action ek <code>ActionResult</code> return karta hai; <code>ExecuteResult</code> chalta hai. ViewResult ho to <b>view engine</b> (Razor) .cshtml dhoondh ke HTML render karta hai.</li></ul>
<h3>Routing</h3>
<p><code>RouteConfig.RegisterRoutes</code> mein routes <b>upar se neeche</b> match hote hain, pehla match jeetta hai. Isliye specific routes upar, generic "Default" neeche. Defaults khaali segments bharte hain, constraints galat values rok dete hain. MVC 5 mein <code>[Route]</code> aur <code>[RoutePrefix]</code> attribute routing bhi hai, bas <code>routes.MapMvcAttributeRoutes()</code> call karna padta hai. Bade portal ke modules (Admin, Citizen) ke liye <b>Areas</b> use hote hain.</p>
<p><b>Core note:</b> ASP.NET Core mein IIS modules/handlers ki jagah middleware pipeline hai, aur routing endpoint routing (UseRouting/MapControllerRoute) se hoti hai.</p>`,
qa:[
{t:"What is the MVC pattern and how does ASP.NET MVC implement it?",s:0,
a:"MVC separates an application into three parts. The model holds data and business rules, the view renders the UI, and the controller handles the incoming request, works with the model and picks the result to return. In ASP.NET MVC, requests are mapped by routing to a controller action, the action builds a view model and returns an ActionResult, and the Razor view engine renders HTML. That separation keeps UI code thin and makes controllers testable without a browser.",
h:"Model = data aur rules, View = sirf dikhana, Controller = traffic police jo decide karta hai kya karna hai. ASP.NET MVC mein URL se controller ka action chalta hai, woh model banata hai aur view ko de deta hai.",
c:`public class ApplicationController : Controller
{
    private readonly IApplicationService _svc;
    public ApplicationController(IApplicationService svc) { _svc = svc; }

    public ActionResult Details(int id)          // /Application/Details/42
    {
        var vm = _svc.GetDetails(id);            // model layer
        if (vm == null) return HttpNotFound();
        return View(vm);                         // Views/Application/Details.cshtml
    }
}`,
f:["Where should business logic live: controller or model/service layer? (Service layer; keep controllers thin.)","Is MVC a design pattern or an architecture? (A UI presentation pattern.)"],
tip:"Sirf M-V-C ki definition mat bolo; ASP.NET mein yeh kaise map hota hai (routing → action → ActionResult → view engine) woh batao."},
{t:"How is ASP.NET MVC different from Web Forms?",s:0,
a:"Web Forms is event-driven: a page with server controls, code-behind, ViewState and postbacks, which hides HTTP but gives you heavy pages and little control over the HTML. MVC works with HTTP directly: clean, routable URLs, no ViewState, full control over markup, and a clear separation that makes controllers unit-testable. Web Forms can be faster for quick data-entry screens with rich controls, but MVC fits modern, SEO-friendly and JavaScript-heavy sites better. Both run on System.Web and can even live in the same application.",
h:"WebForms = Windows app jaisa feel, button click event, ViewState mein sab chhupa hua. MVC = seedha HTTP, saaf URL, HTML apne haath mein. Testing MVC mein aasaan hai kyunki controller ek normal class hai.",
f:["Can Web Forms and MVC coexist in one project? (Yes, both on System.Web; routing ignores physical .aspx files by default.)","What is ViewState and why is it a problem? (Hidden field with serialized control state; page size and tampering concerns.)"],
tip:"Migration ka angle bolo: legacy government portals mein dono saath milte hain. Ek side ko \"bad\" mat bolo, trade-off batao."},
{t:"Walk me through the lifecycle of a request in ASP.NET MVC 5.",s:0,
a:"IIS receives the request and hands it to the ASP.NET pipeline. The UrlRoutingModule matches the URL against the route table and gets the route handler, which for MVC is MvcRouteHandler. That returns an MvcHandler, which uses the controller factory to create the controller. The ControllerActionInvoker selects the action, runs authentication and authorization filters, does model binding, runs action filters around the action, then result filters around result execution. If it's a ViewResult, the view engine locates the Razor view and renders the HTML into the response. Exception filters handle errors along the way.",
h:"Ek line mein yaad rakho: IIS → UrlRoutingModule → MvcRouteHandler → MvcHandler → ControllerFactory → ActionInvoker → filters + model binding → action → ActionResult → view engine → response. Jaise passport office: gate, token, counter, verification, printing.",
c:`// Order inside ControllerActionInvoker (MVC 5)
// 1. Authentication filters   (IAuthenticationFilter)
// 2. Authorization filters    (IAuthorizationFilter, e.g. [Authorize])
// 3. Model binding            (action parameters)
// 4. Action filters           OnActionExecuting → action → OnActionExecuted
// 5. Result filters           OnResultExecuting → ExecuteResult → OnResultExecuted
// 6. Exception filters        if anything above throws`,
f:["Where would you plug in dependency injection? (Custom IControllerFactory or DependencyResolver.SetResolver.)","Does model binding run before or after authorization filters? (After.)"],
tip:"Order galat bola to interviewer pakad leta hai. Authorization model binding se pehle hota hai, yeh point khaas hai."},
{t:"What do UrlRoutingModule, MvcRouteHandler and MvcHandler each do?",s:0,
a:"UrlRoutingModule is an HTTP module that runs early in the pipeline, looks up the first matching route in RouteTable.Routes, and remaps the request to the handler the route provides. MvcRouteHandler is the IRouteHandler registered by MapRoute; its job is simply to return an MvcHandler for that request context. MvcHandler is the IHttpHandler that does the MVC work: it reads the controller name from route data, asks the controller factory for an instance, executes it and releases it afterwards.",
h:"Module = gatekeeper jo URL dekh ke route chunta hai. RouteHandler = woh chit jo bolti hai kaunsa handler use hoga. MvcHandler = asli worker jo controller banata aur chalata hai.",
f:["What's the difference between an HTTP module and an HTTP handler? (Modules see every request; a handler processes the request it's mapped to.)","How would you route some URLs to a non-MVC handler? (Custom IRouteHandler or routes.Ignore/IgnoreRoute.)"],
tip:"Module vs handler ka difference saath mein bolo, yeh classic follow-up hai."},
{t:"Explain conventional routing in RouteConfig: defaults, optional parameters and constraints.",s:0,
a:"In RouteConfig.RegisterRoutes we call MapRoute with a name, a URL pattern made of segments, defaults and optional constraints. Defaults fill missing segments, so a request for the root goes to Home/Index. UrlParameter.Optional means the segment can be absent and won't be added to route values. Constraints are regular expressions or IRouteConstraint objects that a segment must satisfy, so a route like application/{id} with id constrained to digits won't match text and the next route gets a chance.",
h:"Pattern = URL ka dhaancha. Defaults = khaali jagah bharne wale values. Constraint = darwaan, galat value aayi to yeh route match hi nahi hoga aur agla route try hoga.",
c:`public static void RegisterRoutes(RouteCollection routes)
{
    routes.IgnoreRoute("{resource}.axd/{*pathInfo}");

    routes.MapRoute(
        name: "ApplicationDetails",
        url: "application/{id}",
        defaults: new { controller = "Application", action = "Details" },
        constraints: new { id = @"\\d+" });

    routes.MapRoute(
        name: "Default",
        url: "{controller}/{action}/{id}",
        defaults: new { controller = "Home", action = "Index", id = UrlParameter.Optional });
}`,
f:["What does IgnoreRoute(\"{resource}.axd/{*pathInfo}\") do? (Lets .axd handlers like trace/WebResource bypass MVC routing.)","What is a catch-all parameter? ({*path} captures the rest of the URL.)"],
tip:"Constraint fail hone pe 404 nahi, agla route try hota hai — yeh nuance bolna strong lagta hai."},
{t:"Why does route order matter? Give an example of a bug it causes.",s:1,
a:"Routes are evaluated top to bottom and the first match wins, with no best-match scoring. If the generic Default route is registered before a specific one, it swallows URLs meant for the specific route. For example, with Default first, application/2024 matches controller Application, action 2024, and fails with a 404 because there's no action named 2024. The fix is to register specific routes first and the catch-all Default last, and to use constraints so a route only matches what it should.",
h:"Route table ek line mein khadi queue hai; pehla jo \"haan main le lunga\" bole, request usi ki. Generic route upar rakha to woh sab kuch le jaata hai.",
c:`// WRONG order
routes.MapRoute("Default", "{controller}/{action}/{id}", ...);
routes.MapRoute("ByYear", "reports/{year}",
    new { controller = "Reports", action = "ByYear" });   // never reached

// /reports/2024 → Reports controller, action "2024" → 404
// FIX: register "ByYear" above "Default"`,
f:["How would you debug which route matched? (RouteDebugger/Glimpse-style tools, or inspect RouteData in a breakpoint.)","Does route order matter for attribute routes? (They get an Order property and are generally ranked by specificity.)"],
tip:"Bug ka concrete URL example do. Interviewer ko yeh dikhta hai ki aapne yeh problem real mein face ki hai ya samjhi hai."},
{t:"What is attribute routing in MVC 5 and when would you use it over conventional routing?",s:0,
a:"Attribute routing, added in MVC 5, lets you define routes right on the controller or action with [Route] and a shared prefix with [RoutePrefix]. You must enable it with routes.MapMvcAttributeRoutes() before the conventional routes. It supports inline constraints like {id:int} and optional or default values. I use it when URLs don't follow the controller/action shape, for nested resources like applications/5/documents, or for versioned API-style URLs. Conventional routing is still fine for standard CRUD screens, and both can be mixed.",
h:"Conventional = ek central naksha sab ke liye. Attribute = har action ke upar uska apna address likh diya. Custom ya nested URLs ke liye attribute routing zyada saaf hai.",
c:`[RoutePrefix("applications")]
public class ApplicationsController : Controller
{
    [Route("")]                          // /applications
    public ActionResult Index() { ... }

    [Route("{id:int}")]                  // /applications/42
    public ActionResult Details(int id) { ... }

    [Route("{id:int}/documents")]        // /applications/42/documents
    public ActionResult Documents(int id) { ... }
}
// RouteConfig: routes.MapMvcAttributeRoutes(); before MapRoute(...)`,
f:["What does [Route(\"~/status\")] do inside a RoutePrefix controller? (~ overrides the prefix.)","Name some inline constraints. (int, alpha, min, max, range, length, regex, datetime.)"],
tip:"MapMvcAttributeRoutes() bhool gaye to saare attribute routes 404 dete hain — yeh common debugging point hai."},
{t:"What are Areas and when have you seen them used?",s:0,
a:"Areas split a large MVC application into functional modules, each with its own Controllers, Models and Views folders and its own AreaRegistration class that maps routes. In a government portal you might have an Admin area for officers and a Citizen area for applicants. You register them with AreaRegistration.RegisterAllAreas() in Application_Start. The main gotcha is that controllers with the same name in different areas need namespace hints, and links across areas need the area route value.",
h:"Area = bade office ke alag department, jinki apni files aur counters hain. Admin aur Citizen ka code mix nahi hota.",
c:`public class AdminAreaRegistration : AreaRegistration
{
    public override string AreaName => "Admin";
    public override void RegisterArea(AreaRegistrationContext context)
    {
        context.MapRoute("Admin_default", "Admin/{controller}/{action}/{id}",
            new { action = "Index", id = UrlParameter.Optional });
    }
}
// Link across areas:
// @Html.ActionLink("Approvals", "Index", "Approval", new { area = "Admin" }, null)`,
f:["Why do you get \"Multiple types were found that match the controller named Home\"? (Same controller name in root and area; add namespaces to MapRoute.)","How do you link from an area back to the root? (area = \"\".)"],
tip:"Duplicate controller name wala error mention karna practical experience jaisa lagta hai."},
{t:"Users get a yellow-screen 404 for mistyped URLs. How do you show a proper Not Found page in MVC 5?",s:1,
a:"404s can come from IIS when no route matches a static path, or from ASP.NET when a controller or action isn't found or an action returns HttpNotFound. I'd handle both. In Web.config, customErrors handles ASP.NET errors and httpErrors with existingResponse set to Replace handles IIS-level errors, pointing both to an Error/NotFound action that sets Response.StatusCode to 404. Inside actions I return HttpNotFound() for missing records, never a 200 with an error message, so search engines and monitoring see the right status.",
h:"404 do jagah se aa sakta hai: IIS level aur ASP.NET level. Dono ko configure karo, aur NotFound page ka status code bhi 404 hi rakho, 200 nahi, warna monitoring ko pata hi nahi chalega.",
c:`<!-- Web.config -->
<system.web>
  <customErrors mode="On" redirectMode="ResponseRewrite">
    <error statusCode="404" path="/Error/NotFound" />
  </customErrors>
</system.web>
<system.webServer>
  <httpErrors errorMode="Custom" existingResponse="Replace">
    <remove statusCode="404" />
    <error statusCode="404" path="/Error/NotFound" responseMode="ExecuteURL" />
  </httpErrors>
</system.webServer>`,
f:["Why is a 302 redirect to an error page bad for 404s? (Original status is lost; crawlers see 302 then 200.)","What is a catch-all route for 404s and its downside? ({*url} last; it only catches URLs no other route matched.)"],
tip:"\"Soft 404\" (200 status with error text) ka problem bolna senior lagta hai."},
{t:"Two actions named Submit exist in one controller, and you get \"The current request for action 'Submit' is ambiguous\". How do you resolve it?",s:1,
a:"The action invoker found more than one method that matches the name and the HTTP verb, so it can't choose. Usually it's a GET and a POST version where one is missing an attribute. I'd mark them with [HttpGet] and [HttpPost] so the action method selectors filter them. If both are really POSTs, I'd rename one or use [ActionName] to give it a different public name. Overloads differing only by parameters don't help, because MVC doesn't select actions by parameter types.",
h:"MVC action ko naam + HTTP verb se chunta hai, parameter types se nahi. Do same naam aur same verb mile to confuse. [HttpGet]/[HttpPost] laga do ya [ActionName] se naam alag kar do.",
c:`[HttpGet]
public ActionResult Submit(int id) { ... }               // shows form

[HttpPost, ValidateAntiForgeryToken]
public ActionResult Submit(ApplicationVm vm) { ... }     // handles post

// Same verb, different public names
[HttpPost, ActionName("SubmitDraft")]
public ActionResult Submit(ApplicationVm vm, bool draft) { ... }`,
f:["What are action method selectors? (HttpGet/HttpPost, ActionName, NonAction, AcceptVerbs.)","Can C# overloads by parameter type be distinct MVC actions? (Not reliably; MVC doesn't resolve by parameter type.)"],
tip:"\"MVC doesn't pick actions by parameter type\" — yeh line clarity dikhati hai."},
{t:"A new [Route] attribute on an action returns 404 although the URL looks correct. How do you debug it?",s:1,
a:"First I'd check that routes.MapMvcAttributeRoutes() is called, and before the conventional routes. Then I'd check the RoutePrefix plus Route combine to the URL I expect, including any tilde overrides, and that inline constraints like {id:int} actually match the value. I'd confirm the HTTP verb matches the selector attribute and that no earlier route is catching the URL first. Finally I'd check IIS: a URL with a dot or certain extensions may be treated as a static file and never reach routing.",
h:"Checklist: attribute routing enabled hai? prefix + route ka URL sahi bana? constraint value se match karti hai? verb sahi hai? koi upar wala route chura to nahi raha? Dot wale URL IIS static file samajh leta hai.",
f:["Why do URLs ending in .pdf not hit your action by default? (IIS static file handler; need runAllManagedModulesForAllRequests or a specific handler mapping.)","How would you list all registered routes at runtime? (Iterate RouteTable.Routes.)"],
tip:"Debugging question mein structured checklist do. Random guess mat karo."},
{t:"How does MVC 5 create controllers, and how do you add dependency injection?",s:0,
a:"By default MvcHandler uses DefaultControllerFactory, which finds the controller type by name and creates it with Activator, so it needs a parameterless constructor. To inject dependencies, you plug in a container such as Unity, Autofac or Simple Injector, either through DependencyResolver.SetResolver or by writing a custom IControllerFactory. Then controllers can take services like IApplicationService in their constructors. In ASP.NET Core this is built in: the framework's own DI container creates controllers.",
h:"MVC 5 mein DI built-in nahi tha; container ko DependencyResolver ya custom factory se jodna padta tha. Core mein DI by default hai.",
c:`// Global.asax Application_Start (Autofac example)
var builder = new ContainerBuilder();
builder.RegisterControllers(typeof(MvcApplication).Assembly);
builder.RegisterType<ApplicationService>().As<IApplicationService>().InstancePerRequest();
DependencyResolver.SetResolver(new AutofacDependencyResolver(builder.Build()));`,
f:["What error do you get without DI when a controller has only a parameterized constructor? (No parameterless constructor defined for this object.)","Why per-request lifetime for a DbContext or DB2 connection wrapper?"],
tip:"Error message \"No parameterless constructor defined\" yaad rakho, yeh exact symptom interviewer poochta hai."},
{t:"How do you generate URLs instead of hard-coding them, and why does it matter?",s:0,
a:"I use Url.Action, Html.ActionLink, Url.RouteUrl or Html.BeginForm, which generate URLs from the route table using controller, action and route values. If the routes change, for example moving to attribute routes or an area, the links still work. Hard-coded strings like /Application/Details?id=5 break silently and also ignore the application's virtual directory, which is a real problem when a portal is deployed under a sub-path in IIS.",
h:"URL haath se likhoge to route badalte hi link toot jaayenge, aur virtual directory (jaise /portal/) bhi miss ho jaayegi. Helpers route table se sahi URL banate hain.",
c:`<a href="@Url.Action("Details", "Application", new { id = Model.AppId })">View</a>
@Html.RouteLink("Year report", "ByYear", new { year = 2024 })

// In JS: emit the base URL from Razor once
// var detailsUrl = '@Url.Action("Details", "Application")';`,
f:["What's outbound routing? (Generating URLs from route values; same route table, first route that can produce the URL is used.)","Why can Url.Action pick the wrong route? (Route order again; name the route with RouteUrl.)"],
tip:"Virtual directory wala point legacy IIS deployment ka real issue hai, zaroor bolo."},
{t:"A URL like /approval/approve?id=10 works through a GET link. What's wrong with that design?",s:1,
a:"State-changing operations shouldn't be GETs. Browsers prefetch links, crawlers follow them, and GETs are easy to trigger from another site with an image tag, which makes CSRF trivial. Approval should be a POST action with [HttpPost] and [ValidateAntiForgeryToken], triggered by a form button, and the server should check that the logged-in officer is allowed to approve that specific application. GET should stay safe and idempotent: it only reads.",
h:"GET sirf padhne ke liye hai. Approve/delete jaisa kaam GET pe rakha to koi bhi link ya img tag se kaam karwa sakta hai (CSRF). POST + anti-forgery token + authorization check lagao.",
c:`@using (Html.BeginForm("Approve", "Approval", new { id = Model.AppId }, FormMethod.Post))
{
    @Html.AntiForgeryToken()
    <button type="submit">Approve</button>
}

[HttpPost, ValidateAntiForgeryToken, Authorize(Roles = "Approver")]
public ActionResult Approve(int id) { ... }`,
f:["What does idempotent mean? (Repeating the request has the same effect as doing it once.)","Is PUT idempotent? POST? (PUT yes, POST no.)"],
tip:"HTTP semantics + security dono jodo; sirf \"POST use karo\" kehna adhoora hai."},
{t:"How does the Razor view engine locate a view, and what happens when it can't?",s:0,
a:"For View() with no name, it uses the action name; then RazorViewEngine searches location formats in order: Views/{controller}/{view}.cshtml, Views/Shared/{view}.cshtml, plus the area equivalents when an area is in route data. If nothing is found, you get an InvalidOperationException listing every path it searched, which is the quickest way to debug. You can register a custom view engine or extend the location formats, and removing the WebForms engine from ViewEngines.Engines avoids searching .aspx and .ascx paths unnecessarily.",
h:"View engine pehle controller ke folder mein dhoondhta hai, phir Shared mein. Nahi mila to error mein saari searched paths dikhti hain, wahi padho.",
c:`// Global.asax: keep only Razor
ViewEngines.Engines.Clear();
ViewEngines.Engines.Add(new RazorViewEngine());`,
f:["Can a view be returned from another folder? (Yes, pass the full path: View(\"~/Views/Shared/Print.cshtml\", vm).)","Are .cshtml views compiled at build time by default? (No, at runtime; enable MvcBuildViews to catch errors at build.)"],
tip:"MvcBuildViews ka mention build pe view errors pakadne ke liye accha practical point hai."},
{t:"If an interviewer asks how this maps to ASP.NET Core, what would you say?",s:0,
a:"The concepts carry over but the plumbing changes. Core has no System.Web, no Global.asax and no IIS modules or handlers; requests flow through a middleware pipeline defined in Program.cs. Routing is endpoint routing with UseRouting and MapControllerRoute or attribute routes, and MVC and Web API controllers are unified. DI is built in, filters still exist with similar types, and configuration moves from Web.config to appsettings.json. Core can run behind IIS through the ASP.NET Core Module, or self-hosted on Kestrel.",
h:"Idea same hai (controller, action, view), lekin andar ka engine naya: modules/handlers ki jagah middleware, Web.config ki jagah appsettings.json, DI built-in.",
c:`// Program.cs (.NET 6+ style)
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
var app = builder.Build();
app.UseStaticFiles();
app.UseRouting();
app.UseAuthorization();
app.MapControllerRoute("default", "{controller=Home}/{action=Index}/{id?}");
app.Run();`,
f:["What replaced HTTP modules in Core? (Middleware.)","Is Web.config still used with Core on IIS? (Only a small one for the ASP.NET Core Module settings.)"],
tip:"Comparison short rakho; Day 28–29 mein Core detail mein aayega. Galat version claims mat karo."}
],
coding:[
{t:"C29 · Custom route constraint (4-digit year)",p:"Write a custom <code>IRouteConstraint</code> so that <code>reports/{year}</code> only matches a 4-digit year between 2000 and the current year. Register the route in <code>RouteConfig</code> and show what happens for <code>/reports/24</code> and <code>/reports/2024</code>.",hint:"IRouteConstraint ka Match method values dictionary se year nikaal ke true/false deta hai. Regex se 4 digit check, phir int range check.",
sol:{code:`using System;
using System.Text.RegularExpressions;
using System.Web;
using System.Web.Routing;

public class YearConstraint : IRouteConstraint
{
    private static readonly Regex FourDigits = new Regex(@"^\\d{4}$", RegexOptions.Compiled);
    private readonly int _minYear;

    public YearConstraint(int minYear = 2000) { _minYear = minYear; }

    public bool Match(HttpContextBase httpContext, Route route, string parameterName,
                      RouteValueDictionary values, RouteDirection routeDirection)
    {
        object raw;
        if (!values.TryGetValue(parameterName, out raw) || raw == null) return false;

        var text = Convert.ToString(raw);
        if (!FourDigits.IsMatch(text)) return false;

        int year = int.Parse(text);
        return year >= _minYear && year <= DateTime.Today.Year;
    }
}

// RouteConfig.RegisterRoutes - above the Default route
routes.MapRoute(
    name: "ReportsByYear",
    url: "reports/{year}",
    defaults: new { controller = "Reports", action = "ByYear" },
    constraints: new { year = new YearConstraint(2000) });

// Controller
public class ReportsController : Controller
{
    public ActionResult ByYear(int year) => View(model: year);
}

// /reports/2024 -> ReportsController.ByYear(2024)
// /reports/24   -> constraint fails, next routes are tried (usually ends in 404)

// Attribute-routing alternative without a custom class:
// [Route("reports/{year:regex(^\\\\d{4}$)}")]`,expl:"<p><b>Complexity:</b> O(1) per route evaluation; the compiled static regex avoids re-parsing on every request.</p><p><b>Common mistakes:</b> registering the route below Default (it never gets a chance), assuming a failed constraint returns 404 directly (it just moves to the next route), not handling a missing value, and forgetting that the constraint also runs for <b>outbound</b> URL generation (<code>RouteDirection.UrlGeneration</code>).</p><p><b>How to present:</b> \"The constraint keeps bad URLs from ever reaching the action, so the action doesn't need defensive parsing. I put the route above the default route because the first match wins.\"</p><p class=\"note\">Hinglish: Constraint ek darwaan hai: 4 digit aur valid range ho tabhi andar aane do, warna agla route dekho.</p>"}},
{t:"C30 · Paginated list action with validation",p:"Write a controller action <code>GET /applications?page=2&amp;size=20</code> that returns a page of applications. Rules: <code>page</code> defaults to 1 and must be &gt;= 1; <code>size</code> defaults to 20 and must be between 1 and 100 (clamp or reject, decide and explain). Return items plus total count and total pages. Use an <code>IApplicationRepository</code> that pages in the database, not in memory.",hint:"Nullable int parameters lo, defaults lagao, range check karo. Repository mein OFFSET/FETCH (DB2 11.1+) ya ROW_NUMBER se DB-side paging.",
sol:{code:`public class PagedResult<T>
{
    public IReadOnlyList<T> Items { get; set; }
    public int Page { get; set; }
    public int Size { get; set; }
    public int TotalCount { get; set; }
    public int TotalPages => (int)Math.Ceiling(TotalCount / (double)Size);
}

public class ApplicationsController : Controller
{
    private const int MaxSize = 100;
    private readonly IApplicationRepository _repo;
    public ApplicationsController(IApplicationRepository repo) { _repo = repo; }

    [HttpGet]
    public async Task<ActionResult> Index(int? page, int? size)
    {
        int p = page ?? 1;
        int s = size ?? 20;

        if (p < 1 || s < 1 || s > MaxSize)
            return new HttpStatusCodeResult(400, "page must be >= 1 and size between 1 and 100");

        int total = await _repo.CountAsync();
        var items = await _repo.GetPageAsync(offset: (p - 1) * s, size: s);

        var result = new PagedResult<ApplicationRow> { Items = items, Page = p, Size = s, TotalCount = total };

        if (Request.IsAjaxRequest())
            return Json(result, JsonRequestBehavior.AllowGet);
        return View(result);
    }
}

/* Repository SQL (DB2 LUW 11.1+ / z/OS 12+):
   SELECT APP_ID, APPLICANT_NAME, STATUS, SUBMITTED_ON
   FROM APPLICATION
   ORDER BY SUBMITTED_ON DESC, APP_ID DESC      -- stable order
   OFFSET ? ROWS FETCH FIRST ? ROWS ONLY;
   Older DB2: wrap with ROW_NUMBER() OVER (ORDER BY ...) and filter RN BETWEEN ? AND ? */`,expl:"<p><b>Complexity:</b> the DB does O(offset + size) work per page with OFFSET; for very deep pages, keyset paging (<code>WHERE SUBMITTED_ON &lt; ?</code>) scales better.</p><p><b>Common mistakes:</b> loading all rows and calling <code>Skip/Take</code> in memory, no upper bound on <code>size</code> (someone asks for size=100000), non-unique ORDER BY so rows repeat or vanish between pages, and integer division in total pages.</p><p><b>How to present:</b> \"I validate at the boundary and return 400 for bad input instead of silently guessing. Clamping is also acceptable for a UI, but I'd document it. Paging happens in DB2 with a stable sort, and I return total count so the UI can draw the pager.\"</p><p class=\"note\">Hinglish: Page aur size pe limit lagao, paging database mein karo, aur ORDER BY mein unique column zaroor daalo taaki rows do pages mein na dikhein.</p>"}}],
sql:{schema:`-- DB2
CREATE TABLE DISTRICT (
  DISTRICT_ID   INTEGER NOT NULL PRIMARY KEY,
  DISTRICT_NAME VARCHAR(60) NOT NULL
);
CREATE TABLE APPLICATION (
  APP_ID         INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APPLICANT_NAME VARCHAR(100) NOT NULL,
  DISTRICT_ID    INTEGER REFERENCES DISTRICT(DISTRICT_ID),
  STATUS         VARCHAR(20) NOT NULL,      -- SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED
  SUBMITTED_ON   DATE NOT NULL
);
CREATE TABLE PAYMENT (
  PAYMENT_ID   INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APP_ID       INTEGER NOT NULL REFERENCES APPLICATION(APP_ID),
  AMOUNT       DECIMAL(12,2) NOT NULL,
  PAYMENT_MODE VARCHAR(20) NOT NULL,        -- UPI, CARD, NETBANKING, CASH
  STATUS       VARCHAR(20) NOT NULL,        -- SUCCESS, FAILED, PENDING
  PAID_AT      TIMESTAMP NOT NULL
);
CREATE INDEX IX_APP_SEARCH ON APPLICATION (STATUS, DISTRICT_ID, SUBMITTED_ON);`,
items:[
{t:"S29 · Search with optional filters",p:"The search screen has optional filters: status, district and a from/to date range. Any filter left blank should be ignored. Write <b>one</b> parameterized query using NULL-tolerant predicates, sorted newest first. Then explain the performance trade-off.",
sol:{code:`-- DB2 · one static query; pass NULL for a blank filter
SELECT A.APP_ID, A.APPLICANT_NAME, D.DISTRICT_NAME, A.STATUS, A.SUBMITTED_ON
FROM APPLICATION A
JOIN DISTRICT D ON D.DISTRICT_ID = A.DISTRICT_ID
WHERE (CAST(? AS VARCHAR(20)) IS NULL OR A.STATUS = ?)
  AND (CAST(? AS INTEGER)     IS NULL OR A.DISTRICT_ID = ?)
  AND (CAST(? AS DATE)        IS NULL OR A.SUBMITTED_ON >= ?)
  AND (CAST(? AS DATE)        IS NULL OR A.SUBMITTED_ON <= ?)
ORDER BY A.SUBMITTED_ON DESC, A.APP_ID DESC
FETCH FIRST 200 ROWS ONLY;

-- Each filter value is bound twice (positional markers).
-- Alternative: build the WHERE clause in C# with only the filters supplied,
-- still using parameters (never string-concatenate user values).`,expl:"<p><b>Approach:</b> each predicate becomes \"parameter is NULL OR column matches\", so a blank filter evaluates to true and drops out. The <code>CAST(? AS type)</code> is needed because DB2 can't infer the type of an untyped parameter marker in <code>? IS NULL</code>.</p><p><b>Index use:</b> catch-all OR predicates often stop the optimizer from using the index well, because one plan must serve every combination. For a busy screen, build the WHERE clause dynamically in C# (still parameterized) or use <code>REOPT ONCE/ALWAYS</code> bind options so the plan fits the actual values.</p><p><b>NULLs:</b> rows with NULL DISTRICT_ID are excluded by the inner join; use LEFT JOIN if they must show.</p><p class=\"note\">Hinglish: Filter khaali to NULL bhejo, condition apne aap true ho jaayegi. Lekin performance ke liye dynamic WHERE (parameters ke saath) aksar behtar hota hai.</p>"}},
{t:"S30 · Daily collection report by payment mode",p:"For a given date, show total successful collection per payment mode (UPI, CARD, NETBANKING, CASH) with the number of transactions, plus a grand total row. Modes with zero collections that day should still appear with 0.",
sol:{code:`-- DB2
WITH MODES (PAYMENT_MODE) AS (
  VALUES ('UPI'), ('CARD'), ('NETBANKING'), ('CASH')
)
SELECT COALESCE(M.PAYMENT_MODE, 'TOTAL')   AS PAYMENT_MODE,
       COUNT(P.PAYMENT_ID)                AS TXN_COUNT,
       COALESCE(SUM(P.AMOUNT), 0)         AS TOTAL_AMOUNT
FROM MODES M
LEFT JOIN PAYMENT P
       ON P.PAYMENT_MODE = M.PAYMENT_MODE
      AND P.STATUS = 'SUCCESS'
      AND P.PAID_AT >= TIMESTAMP(CAST(? AS DATE), '00:00:00')
      AND P.PAID_AT <  TIMESTAMP(CAST(? AS DATE) + 1 DAY, '00:00:00')
GROUP BY ROLLUP (M.PAYMENT_MODE)
ORDER BY GROUPING(M.PAYMENT_MODE), M.PAYMENT_MODE;`,expl:"<p><b>Approach:</b> a VALUES list of all modes is the driving table, so a LEFT JOIN keeps modes with no payments (COUNT of a nullable column gives 0, SUM gives NULL so we COALESCE it). <code>ROLLUP</code> adds the grand-total row; <code>GROUPING()</code> pushes it to the end.</p><p><b>Filters in the ON clause:</b> putting STATUS and date in WHERE would turn the LEFT JOIN back into an inner join and drop zero rows.</p><p><b>Index use:</b> a half-open range on PAID_AT (&gt;= day start, &lt; next day start) is sargable; <code>DATE(PAID_AT) = ?</code> applies a function to the column and usually blocks the index. An index on (STATUS, PAID_AT) helps.</p><p class=\"note\">Hinglish: Saare modes ki list se LEFT JOIN karo taaki zero wale bhi dikhein, aur filters ON mein rakho, WHERE mein nahi. ROLLUP se total row free mein milti hai.</p>"}}]},
yourTurn:["What is the difference between an HTTP module and an HTTP handler in System.Web?","Where in the MVC 5 lifecycle does model binding happen relative to authorization filters?","How do you enable attribute routing in MVC 5, and can it be mixed with conventional routes?","What does UrlParameter.Optional do that a default of null doesn't?","Scenario: after adding a new route, half the existing links in the portal now point to wrong URLs. What happened and how do you fix it?"],
yourTurnAns:["A module participates in every request through pipeline events (like UrlRoutingModule or FormsAuthenticationModule). A handler is the endpoint that actually processes a request it's mapped to (like MvcHandler).","After. Authentication and authorization filters run first; model binding runs only if they pass, then action filters wrap the action.","Call routes.MapMvcAttributeRoutes() in RegisterRoutes, before the MapRoute calls. Yes, both can be used in the same application.","An optional segment that's missing is simply left out of the route values, so it doesn't clash with other parameters and doesn't appear in generated URLs; it's the recommended way to mark an optional {id}.","Outbound URL generation uses the first route that can produce a URL from the given values. The new route, registered high in the table, now matches those values. Fix it by moving it below, adding constraints, or generating its links with a named route via Url.RouteUrl/Html.RouteLink."],
revision:["MVC: model = data/rules, view = HTML, controller = handles request and picks the result.","Lifecycle: IIS → UrlRoutingModule → MvcRouteHandler → MvcHandler → controller factory → action invoker → filters → result → view engine.","Filter order: authentication, authorization, (model binding), action, result; exception filters on errors.","Routes match top to bottom; first match wins, so specific routes go before Default.","A failed constraint doesn't 404, it lets the next route try.","Attribute routing needs MapMvcAttributeRoutes(); use RoutePrefix and inline constraints like {id:int}.","Areas split big portals into modules; watch for duplicate controller names.","Return HttpNotFound() for missing records, and configure both customErrors and httpErrors.","Never put state-changing actions on GET.","Core: middleware + endpoint routing + built-in DI replace modules/handlers and Global.asax."]};
