/* Day 19 */
DAYS[19]={title:"Filters, authentication/authorization, session, cookies",week:"Week 3 · ASP.NET MVC",
chips:["Filter types & order","Custom action filters","Exception handling filters","Forms auth vs OWIN/Identity","Session modes & web farms","Cookie flags"],
concepts:`
<h2>Day 18 recap (2 minute)</h2>
<ul><li>Binder naam se strings ko types mein badalta hai; errors ModelState mein.</li><li>Over-posting se bachne ke liye ViewModel ya whitelist.</li><li><code>ModelState.IsValid</code> server pe hamesha; client validation sirf UX.</li><li>Dynamic rows ke liye hidden <code>.Index</code> field.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Filters</h3>
<p>Filter = woh code jo action ke <b>pehle/baad</b> apne aap chalta hai, taaki logging, auth, error handling har action mein copy na karna pade. MVC 5 order:</p>
<ul><li><b>Authentication</b> (MVC 5 mein naya) → <b>Authorization</b> (<code>[Authorize]</code>) → <b>Action</b> (OnActionExecuting/Executed) → <b>Result</b> (view render ke aas-paas) → <b>Exception</b> (error aaye to).</li><li>Register teen level pe: <b>global</b> (FilterConfig), <b>controller</b>, <b>action</b>.</li></ul>
<p><b>Analogy:</b> Sarkari building. Gate pe ID check (authentication), floor pe permission (authorization), counter pe register entry (action filter), certificate pe stamp (result filter), aur kuch gadbad ho to complaint desk (exception filter).</p>
<h3>Authentication</h3>
<p><b>Forms authentication</b> (purana) encrypted cookie mein user ka naam rakhta hai. <b>ASP.NET Identity + OWIN cookie</b> (MVC 5 template ka default) users/roles/claims, password hashing, lockout deta hai. <code>[Authorize(Roles="Approver")]</code> se access, <code>[AllowAnonymous]</code> se exception.</p>
<h3>Session</h3>
<p>Session = server pe user ka temporary data, ek cookie (session id) se juda. Modes: <b>InProc</b> (fast, lekin app pool recycle pe gayab aur web farm mein toota), <b>StateServer</b>, <b>SQLServer</b> (shared, survive karta hai, objects serializable hone chahiye). Session timeout aur auth cookie timeout <b>alag</b> hain.</p>
<h3>Cookies</h3>
<p><b>HttpOnly</b> = JavaScript nahi padh sakta (XSS se cookie churi kam). <b>Secure</b> = sirf HTTPS pe. <b>SameSite</b> = doosri site se request mein cookie jaaye ya nahi (CSRF mein madad).</p>
<p><b>Core note:</b> Core mein filters milte-julte hain, lekin auth middleware + policies, aur session/cookie options code mein configure hote hain.</p>`,
qa:[
{t:"What filter types exist in MVC 5 and in what order do they run?",s:0,
a:"MVC 5 has authentication filters, which are new in MVC 5, then authorization filters, action filters, result filters and exception filters. The invoker runs authentication first, then authorization; if both pass, model binding happens, then action filters wrap the action with OnActionExecuting and OnActionExecuted, then result filters wrap the view rendering. Exception filters run if an unhandled exception is thrown in those stages. Within the same type, order depends on scope, global then controller then action, and the Order property.",
h:"Order yaad rakho: Authentication → Authorization → Action → Result, aur Exception jab bhi gadbad ho. Same type ke filters mein Global pehle, phir Controller, phir Action.",
c:`public class FilterConfig
{
    public static void RegisterGlobalFilters(GlobalFilterCollection filters)
    {
        filters.Add(new HandleErrorAttribute());      // exception
        filters.Add(new AuthorizeAttribute());        // everything needs login
        filters.Add(new RequireHttpsAttribute());     // authorization filter
        filters.Add(new ExecutionTimeFilter());       // custom action filter
    }
}`,
f:["Does the controller itself act as a filter? (Yes, Controller implements the filter interfaces, and its OnActionExecuting runs first.)","Why do authorization filters run before model binding? (Don't process input for unauthorized users.)"],
tip:"Authentication filter MVC 5 mein aaya — version detail bolna accha hai."},
{t:"What's the difference between authentication and authorization filters?",s:0,
a:"An authentication filter, IAuthenticationFilter, establishes who the user is for that request, for example by validating a token or setting a custom principal, and can add a challenge when the result is 401. An authorization filter, like AuthorizeAttribute, decides whether that already-identified user is allowed to run the action, based on roles, users or custom rules, and short-circuits with a 401 or a custom result if not. Most apps rely on OWIN or forms auth to authenticate and only use authorization filters.",
h:"Authentication = \"tum kaun ho?\" (ID card). Authorization = \"tumhe yahan aane ki ijazat hai?\" (floor pass). Pehle pehchaan, phir permission.",
f:["Which status means not authenticated vs not allowed? (401 vs 403.)","What does AuthorizeAttribute return for an authenticated user lacking the role? (401 by default, which the auth middleware turns into a login redirect.)"],
tip:"AuthorizeAttribute role fail pe bhi 401 deta hai, isliye logged-in user login page pe loop karta hai — yeh famous gotcha hai."},
{t:"Logged-in users without the right role keep getting redirected to the login page. Why, and how do you fix it?",s:1,
a:"The built-in AuthorizeAttribute returns HttpUnauthorizedResult, a 401, for both cases: not logged in and logged in but lacking the role. The forms or OWIN cookie middleware turns any 401 into a redirect to the login page, so an authenticated officer just sees the login screen again. The fix is a custom AuthorizeAttribute that overrides HandleUnauthorizedRequest: if the user is authenticated, return a 403 or redirect to an AccessDenied page; otherwise call the base to send them to login.",
h:"Default Authorize dono case mein 401 deta hai, aur 401 = login page. Logged-in user ko 403 ya Access Denied page dikhana chahiye.",
c:`public class PortalAuthorizeAttribute : AuthorizeAttribute
{
    protected override void HandleUnauthorizedRequest(AuthorizationContext ctx)
    {
        if (ctx.HttpContext.User.Identity.IsAuthenticated)
            ctx.Result = new ViewResult { ViewName = "AccessDenied" };   // or 403
        else
            base.HandleUnauthorizedRequest(ctx);                          // login redirect
    }
}`,
f:["Why return a view instead of HttpStatusCodeResult(403)? (403 may be replaced by IIS custom errors; either is fine if configured.)","How does ASP.NET Core handle this? (Separate challenge and forbid; AccessDeniedPath on cookie options.)"],
tip:"Root cause (dono case 401) bolo, phir fix. Yeh question real experience check karta hai."},
{t:"How do you register filters globally, per controller and per action, and how do you exempt one action?",s:0,
a:"Global filters go into GlobalFilters.Filters through FilterConfig.RegisterGlobalFilters in Application_Start, and apply to every action. Controller-level filters are attributes on the class and apply to all its actions; action-level attributes apply to one method. To exempt an action from a global or controller-level [Authorize], you use [AllowAnonymous], which AuthorizeAttribute checks for. For custom filters there's no built-in skip, so I usually check for a marker attribute in the filter itself, or use OverrideActionFilters in MVC 5 to clear inherited filters of a type.",
h:"Global = sab pe, controller attribute = us controller ke sab actions pe, action attribute = sirf ek pe. Login page ko [AllowAnonymous] se chhoot do.",
c:`[Authorize(Roles = "Officer")]
public class ApprovalController : Controller
{
    public ActionResult Index() { ... }              // Officer only

    [AllowAnonymous]
    public ActionResult VerifyCertificate(string refNo) { ... }  // public lookup
}`,
f:["What happens if you put [AllowAnonymous] on Login but forget it on the Account/ExternalLogin callback? (Redirect loop.)","What do OverrideAuthorization / OverrideActionFilters do? (MVC 5 attributes that ignore filters of that type from higher scopes.)"],
tip:"Global Authorize + AllowAnonymous \"secure by default\" approach hai — yeh bolna achha lagta hai."},
{t:"How do HandleErrorAttribute and custom exception filters work, and what are their limits?",s:0,
a:"HandleErrorAttribute catches exceptions thrown in actions, action filters and views, and renders the Error view with a HandleErrorInfo model, but only when customErrors is On or RemoteOnly for remote users. It doesn't log anything, and it doesn't catch errors outside MVC, like 404s from routing, errors in Application_Start, or errors in child actions in some cases. So I add a custom exception filter or Application_Error to log with a correlation id, return JSON for AJAX requests, and show a friendly page with that id, without leaking stack traces.",
h:"HandleError sirf MVC ke andar ki exception pakadta hai aur logging nahi karta. Custom exception filter likho jo log kare, AJAX ko JSON de, aur user ko reference id dikhaye.",
c:`public class LogExceptionFilter : IExceptionFilter
{
    public void OnException(ExceptionContext ctx)
    {
        if (ctx.ExceptionHandled) return;
        var errorId = Guid.NewGuid().ToString("N").Substring(0, 8);
        Log.Error(ctx.Exception, "ErrorId {0} at {1}", errorId, ctx.HttpContext.Request.RawUrl);

        ctx.Result = ctx.HttpContext.Request.IsAjaxRequest()
            ? (ActionResult)new JsonResult { Data = new { error = "Something went wrong", errorId }, JsonRequestBehavior = JsonRequestBehavior.AllowGet }
            : new ViewResult { ViewName = "Error", ViewData = new ViewDataDictionary(errorId) };
        ctx.ExceptionHandled = true;
        ctx.HttpContext.Response.StatusCode = 500;
        ctx.HttpContext.Response.TrySkipIisCustomErrors = true;
    }
}`,
f:["Why set TrySkipIisCustomErrors? (Otherwise IIS may replace your 500 response with its own page.)","Where do you catch errors that never reach MVC? (Application_Error in Global.asax.)"],
tip:"\"customErrors On hona chahiye\" aur \"logging nahi karta\" — dono limitations bolo."},
{t:"Forms Authentication vs ASP.NET Identity with OWIN cookie authentication: what's the difference?",s:0,
a:"Forms Authentication is the older System.Web module: it issues an encrypted ticket in a cookie and you write your own user store, password hashing and role provider, often with the Membership provider. ASP.NET Identity, used by MVC 5 templates, runs on OWIN middleware and gives you a user and role store, salted password hashing, claims, lockout, two-factor and external logins, and it's extensible to custom stores like DB2 through its interfaces. Both end up with an authentication cookie; Identity is claims-based and is the model that continues in ASP.NET Core Identity.",
h:"Forms auth = sirf cookie ka system, baaki sab khud likho. Identity = poora package: users, roles, password hashing, lockout, claims. Core mein bhi Identity hi chalti hai.",
f:["Can Identity use DB2 instead of SQL Server? (Yes, by implementing IUserStore and related interfaces, or a provider that supports it.)","What's a claim? (A key-value fact about the user, like district=Jaipur or role=Approver.)"],
tip:"Legacy portals mein aksar Forms auth + custom DB2 user table hota hai. Sach bolo ki aapne kya use kiya; dono ka difference clear rakho."},
{t:"Session timeout and authentication timeout are set differently and users get errors mid-form. Explain.",s:1,
a:"They're independent. Session has its own timeout in sessionState, and the auth cookie has its own expiry in forms timeout or the OWIN cookie ExpireTimeSpan, possibly with sliding expiration. If session expires first, the user is still logged in, but the code reads Session[\"AppDraft\"] and gets null, causing NullReferenceExceptions or lost data. If auth expires first, the POST redirects to login and the form data is lost. I'd align the timeouts, never assume a session value exists, keep important data like drafts in the database, and warn users before expiry.",
h:"Session aur login cookie ki alag ghadi hai. Session khatam, login zinda = null data. Login khatam = form ka data gaya. Dono ko align karo aur zaroori data DB mein rakho.",
c:`<system.web>
  <sessionState mode="InProc" timeout="20" />
  <authentication mode="Forms">
    <forms loginUrl="~/Account/Login" timeout="20" slidingExpiration="true"
           requireSSL="true" />
  </authentication>
</system.web>`,
f:["Does an app pool recycle end InProc sessions? (Yes, all of them.)","How does sliding expiration work for forms auth? (Renewed when more than half the timeout has elapsed.)"],
tip:"\"Never assume a session value exists\" — defensive coding point zaroor bolo."},
{t:"Compare the session state modes and what breaks in a web farm.",s:0,
a:"InProc keeps session in the worker process memory: fastest, stores any object, but lost on app pool recycle and not shared across servers, so a load balancer without sticky sessions breaks it. StateServer runs the ASP.NET State Service on one machine: shared and survives app restarts, but it's a single point of failure and objects must be serializable. SQLServer mode stores session in a database: shared and durable, slower, also needs serializable objects. Custom providers like Redis are common too. For a farm, machineKey must also be the same on all servers.",
h:"InProc = server ki apni memory, tez par fragile. StateServer/SQLServer = shared store, slow par farm mein chalega. Objects serializable hone chahiye aur machineKey sab servers pe same.",
c:`<!-- Shared session for a web farm -->
<sessionState mode="SQLServer"
              sqlConnectionString="data source=SESSIONDB;Integrated Security=SSPI"
              timeout="20" />
<machineKey validationKey="[same on all servers]" decryptionKey="[same on all servers]"
            validation="HMACSHA256" decryption="AES" />`,
f:["Why does machineKey matter? (Auth tickets, anti-forgery tokens and ViewState are encrypted/validated with it.)","Why are concurrent requests from one user serialized with session? (Session lock per request when session is read/write.)"],
tip:"machineKey ka mention web farm answer ko complete karta hai; log aksar bhool jaate hain."},
{t:"AJAX calls from the same page run one after another instead of in parallel. What could cause it?",s:1,
a:"ASP.NET takes an exclusive lock on session for any request that uses read-write session, so concurrent requests from the same user and session are queued. A dashboard firing five AJAX calls ends up serialized. If those actions don't write to session, I mark the controller with SessionState(SessionStateBehavior.ReadOnly), or Disabled if they don't use it at all, which allows them to run concurrently. Longer term, I'd reduce reliance on session.",
h:"Session ka lock ek user ki ek waqt pe ek hi request chalne deta hai. Jo actions session mein likhte nahi, unpe ReadOnly ya Disabled laga do.",
c:`[SessionState(System.Web.SessionState.SessionStateBehavior.ReadOnly)]
public class DashboardApiController : Controller
{
    public JsonResult PendingCount() { ... }
    public JsonResult TodaysCollection() { ... }
}`,
f:["Does TempData need session? (By default yes; disabling session breaks session-based TempData.)","How would you prove it's the session lock? (Timings in the network tab show requests starting only after the previous ends.)"],
tip:"Yeh hidden performance issue hai; jaanna senior level dikhata hai."},
{t:"What is session fixation and how do you prevent it in ASP.NET?",s:1,
a:"Session fixation is when an attacker gets a victim to use a session id the attacker knows, for example by planting it before login, and after the victim logs in, the attacker's id is now authenticated. ASP.NET doesn't automatically issue a new session id on login. Mitigations are to abandon the old session and clear its cookie at login so a new id is issued, rely on a separate authentication cookie that's created fresh at login, never accept session ids from URLs (cookieless=false), and use HttpOnly and Secure cookies.",
h:"Attacker pehle se ek session id fix kar deta hai, user login karta hai, ab woh id authenticated ho gayi. Login pe purana session abandon karo aur naya id lo.",
c:`// On successful login
Session.Clear();
Session.Abandon();
Response.Cookies.Add(new HttpCookie("ASP.NET_SessionId", "")
    { Expires = DateTime.Now.AddYears(-1), HttpOnly = true, Secure = true });
// then issue the auth cookie; new session id is created on the next request`,
f:["Why are cookieless sessions dangerous? (Session id in the URL leaks via logs, referrers, shared links.)","Is the auth cookie enough without session? (Yes for identity; treat session as cache, not security.)"],
tip:"\"ASP.NET login pe session id khud regenerate nahi karta\" — yeh detail interviewer ko impress karti hai."},
{t:"Explain HttpOnly, Secure and SameSite cookie attributes and how to set them in MVC 5.",s:0,
a:"HttpOnly stops JavaScript from reading the cookie, which limits damage from XSS. Secure means the browser only sends it over HTTPS. SameSite controls whether the cookie is sent on cross-site requests: Strict never, Lax only on top-level GET navigations, None always but requires Secure; it's a strong CSRF mitigation. In Web.config, httpCookies sets HttpOnly and requireSSL for all cookies, forms has requireSSL, and .NET Framework 4.7.2 and later support a sameSite setting on httpCookies, sessionState and forms. Note that SameSite behaviour changed across 4.7.2 patches, so test it.",
h:"HttpOnly = JS haath nahi laga sakta. Secure = sirf HTTPS. SameSite = doosri site se aane wali request mein cookie jaaye ya nahi. Teeno lagao.",
c:`<system.web>
  <httpCookies httpOnlyCookies="true" requireSSL="true" sameSite="Lax" />
  <sessionState cookieSameSite="Lax" />
  <authentication mode="Forms">
    <forms requireSSL="true" cookieSameSite="Lax" />
  </authentication>
</system.web>`,
f:["Why might SameSite=Strict break a payment gateway return? (The POST/redirect back from the gateway is cross-site, so the cookie isn't sent.)","Does HttpOnly stop XSS? (No, it only protects the cookie from being read.)"],
tip:"Payment gateway callback pe SameSite issue — government portals mein yeh real problem hai. Version detail mein unsure ho to \"test it\" bolo."},
{t:"How would you implement \"an officer can only see applications from their own district\"?",s:1,
a:"Roles alone aren't enough, because all officers share the Approver role. I'd store the officer's district as a claim or look it up once per request, then enforce it at two levels. A custom authorize or action filter checks the district for actions that receive an application id, and every query is also filtered by district in the service layer, so list pages and exports can't leak other districts. Returning 404 rather than 403 for other districts avoids confirming that a record exists. I'd also audit-log access to sensitive records.",
h:"Role batata hai kya kar sakte ho, district batata hai kiska data. Filter se single record check karo, aur har query mein bhi district ka WHERE lagao taaki list aur export se leak na ho.",
f:["Why both a filter and query filtering? (Filter protects id-based actions; query filters protect lists, searches and exports.)","Where do you store the district? (Claim in the auth cookie or a cached user profile.)"],
tip:"Yeh data-level authorization (IDOR prevention) hai — Day 21 se link karo."},
{t:"How do you write a custom action filter, and what can you do in OnActionExecuting vs OnActionExecuted?",s:0,
a:"I derive from ActionFilterAttribute, or implement IActionFilter, and override the methods. OnActionExecuting runs after model binding and before the action, so I can read or validate ActionParameters, check ModelState, or short-circuit by setting filterContext.Result. OnActionExecuted runs after the action, where I can see the result or the exception and change the result. OnResultExecuting and OnResultExecuted wrap view rendering. Filter attributes are cached and shared across requests, so they must not keep per-request state in fields.",
h:"Executing = action se pehle (check, short-circuit). Executed = action ke baad (result dekho, badlo). Attribute instance share hota hai, isliye field mein request ka data mat rakho.",
c:`public class ValidateModelAttribute : ActionFilterAttribute
{
    public override void OnActionExecuting(ActionExecutingContext ctx)
    {
        if (!ctx.Controller.ViewData.ModelState.IsValid && ctx.HttpContext.Request.IsAjaxRequest())
            ctx.Result = new HttpStatusCodeResult(400, "Validation failed");
    }
}`,
f:["Why is storing a Stopwatch in a field of a filter attribute a bug? (Shared instance across concurrent requests.)","How do you inject services into a filter in MVC 5? (Property injection via the container's filter provider, or resolve from DependencyResolver.)"],
tip:"\"Filter instances are shared\" — thread-safety ka point senior level ka hai."},
{t:"Users on a load-balanced portal are randomly logged out or get anti-forgery token errors. What do you check?",s:1,
a:"Those symptoms point to servers not agreeing on cryptographic keys or state. Forms auth tickets, anti-forgery tokens and ViewState are protected with the machineKey; if each server auto-generates its own, a cookie issued by server A fails on server B. I'd set an explicit identical machineKey on all servers, check that session isn't InProc without sticky sessions, check that app pools aren't recycling often, and confirm all servers have the same time and the same app version deployed.",
h:"Server A ne cookie banayi, server B usko decrypt nahi kar paaya kyunki keys alag. Sab servers pe same machineKey lagao aur session shared rakho.",
f:["What error do you see for anti-forgery in this case? (The anti-forgery token could not be decrypted.)","Why might it also happen on a single server? (App pool identity can't persist auto-generated keys, so keys change on restart.)"],
tip:"Random logout + farm = machineKey. Yeh diagnosis turant bolna chahiye."},
{t:"What should you store in session, and what shouldn't you?",s:1,
a:"Session is best for small, per-user, non-critical data like a selected language, a search filter or a wizard step marker. I avoid storing large objects such as DataTables or file bytes, because they consume server memory or slow every request in out-of-proc modes, and I don't store anything that must survive, like application drafts or payment state, because sessions expire and recycle. I also don't treat session as a security boundary; permissions come from the authenticated identity and the database.",
h:"Session mein chhoti, temporary cheezein. Bada data, file, ya payment status jaisi zaroori cheezein DB mein rakho. Session kabhi bhi khatam ho sakta hai.",
f:["Why is a DataTable in session bad with SQLServer mode? (Serialized and deserialized on every request.)","Where would you keep payment status? (Database, updated from the gateway callback, idempotently.)"],
tip:"Payment state session mein rakhna bada design flaw hai — yeh example do."}
],
coding:[
{t:"C37 · Action filter that logs execution time",p:"Write an action filter that logs controller, action, user, HTTP status and total time (action + view rendering) for every request, and logs a <b>warning</b> when it exceeds a threshold (e.g. 2 seconds). It must be thread-safe and registered globally.",hint:"Stopwatch ko attribute ke field mein mat rakho; HttpContext.Items mein rakho. OnActionExecuting pe start, OnResultExecuted pe stop.",
sol:{code:`using System.Diagnostics;
using System.Web.Mvc;

public class ExecutionTimeFilter : ActionFilterAttribute
{
    private const string Key = "__ExecTimer";
    private readonly long _warnMs;

    public ExecutionTimeFilter(long warnMs = 2000) { _warnMs = warnMs; }

    public override void OnActionExecuting(ActionExecutingContext ctx)
    {
        // per-request storage: filter instances are shared across requests
        ctx.HttpContext.Items[Key] = Stopwatch.StartNew();
    }

    public override void OnResultExecuted(ResultExecutedContext ctx)
    {
        var sw = ctx.HttpContext.Items[Key] as Stopwatch;
        if (sw == null) return;
        sw.Stop();

        var rd = ctx.RouteData.Values;
        string user = ctx.HttpContext.User?.Identity?.IsAuthenticated == true
            ? ctx.HttpContext.User.Identity.Name : "anonymous";
        int status = ctx.HttpContext.Response.StatusCode;
        long ms = sw.ElapsedMilliseconds;

        string msg = $"{rd["controller"]}/{rd["action"]} user={user} status={status} ms={ms}"
                   + (ctx.Exception != null ? " exception=" + ctx.Exception.GetType().Name : "");

        if (ms > _warnMs) Log.Warn("SLOW " + msg);   // Log = NLog/log4net/Serilog wrapper
        else Log.Info(msg);
    }
}

// FilterConfig.RegisterGlobalFilters
// filters.Add(new ExecutionTimeFilter(warnMs: 2000));`,expl:"<p><b>Complexity:</b> O(1) per request; Stopwatch overhead is negligible.</p><p><b>Common mistakes:</b> keeping the Stopwatch in a field (attribute instances are cached and shared, so concurrent requests overwrite each other), stopping in OnActionExecuted (misses view rendering, which is often where lazy loading hurts), logging sensitive data such as form values or Aadhaar numbers, and not handling the case where the action short-circuits.</p><p><b>How to present:</b> \"I store the timer in HttpContext.Items so it's per request, measure until the result has executed, and flag slow requests with a warning. It's registered globally so every action is covered without touching controllers.\" Mention that IIS logs (time-taken) and an APM tool give the wider picture.</p><p class=\"note\">Hinglish: Timer request ke Items mein rakho, filter ke field mein nahi. View render hone tak time naapo, aur slow ho to warning.</p>"}},
{t:"C38 · Custom authorize attribute for district access",p:"Officers have a <code>District</code> claim (or a list of allowed districts). Write <code>[DistrictAccess(\"id\")]</code> that, for actions receiving an application id, allows access only if the application's district is in the officer's districts. Unauthenticated → login; wrong district → 404 (don't reveal existence). Show how to unit-test the core check.",hint:"AuthorizeAttribute se inherit karo, AuthorizeCore mein pehle base check, phir route/query se id nikaalo, service se district lao. HandleUnauthorizedRequest mein authenticated user ko HttpNotFound.",
sol:{code:`using System.Linq;
using System.Security.Claims;
using System.Web;
using System.Web.Mvc;

public class DistrictAccessAttribute : AuthorizeAttribute
{
    private readonly string _idParam;
    public DistrictAccessAttribute(string idParam = "id") { _idParam = idParam; }

    protected override bool AuthorizeCore(HttpContextBase http)
    {
        if (!base.AuthorizeCore(http)) return false;            // logged in + Roles/Users

        var raw = http.Request.RequestContext.RouteData.Values[_idParam]
                  ?? http.Request.QueryString[_idParam]
                  ?? http.Request.Form[_idParam];
        int appId;
        if (raw == null || !int.TryParse(raw.ToString(), out appId)) return false;

        var principal = http.User as ClaimsPrincipal;
        var allowed = principal?.FindAll("district").Select(c => c.Value).ToList();
        if (allowed == null || allowed.Count == 0) return false;

        // resolve per request: attribute instances are shared, don't cache services in fields
        var lookup = DependencyResolver.Current.GetService<IApplicationLookup>();
        string district = lookup.GetDistrictCode(appId);         // null if not found
        return district != null && allowed.Contains(district);
    }

    protected override void HandleUnauthorizedRequest(AuthorizationContext ctx)
    {
        if (ctx.HttpContext.User.Identity.IsAuthenticated)
            ctx.Result = new HttpNotFoundResult();                // hide existence
        else
            base.HandleUnauthorizedRequest(ctx);                  // 401 -> login
    }
}

// Usage
[DistrictAccess("id", Roles = "Officer")]
public ActionResult Review(int id) { ... }

// Testable core: keep the rule in a plain class
public static class DistrictRule
{
    public static bool CanAccess(IEnumerable<string> allowed, string appDistrict)
        => appDistrict != null && allowed.Contains(appDistrict);
}
// [Test] CanAccess(new[]{"JPR"}, "AJM") == false ; CanAccess(new[]{"JPR"}, "JPR") == true`,expl:"<p><b>Complexity:</b> one indexed lookup (APP_ID primary key) per protected request; cache the user's districts in claims so they aren't queried every time.</p><p><b>Common mistakes:</b> checking only roles (any officer can open any district's file by changing the id), returning 403 (confirms the record exists), protecting the detail action but not lists, exports and downloads (filter those queries by district too), and storing a service or per-request data in attribute fields.</p><p><b>How to present:</b> \"Authentication and role come from the base class; the attribute then checks data-level access for the specific record. Lists are protected separately by filtering queries on the officer's districts. Unit tests target the pure rule.\"</p><p class=\"note\">Hinglish: Role se pata chalta hai officer hai, district claim se pata chalta hai kis data pe haq hai. Doosre district ki file maange to 404, taaki pata hi na chale file hai.</p>"}}],
sql:{schema:`-- DB2
CREATE TABLE PORTAL_USER (
  USER_ID     INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  LOGIN_NAME  VARCHAR(50) NOT NULL UNIQUE,
  ROLE_CODE   VARCHAR(20) NOT NULL,
  DISTRICT    CHAR(3),
  IS_LOCKED   CHAR(1) NOT NULL DEFAULT 'N'
);
CREATE TABLE LOGIN_AUDIT (
  AUDIT_ID    BIGINT NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  LOGIN_NAME  VARCHAR(50) NOT NULL,          -- what was typed (user may not exist)
  EVENT_TYPE  VARCHAR(20) NOT NULL,          -- LOGIN_OK, LOGIN_FAIL, LOGOUT, TIMEOUT
  SESSION_ID  VARCHAR(64),
  CLIENT_IP   VARCHAR(45),
  EVENT_AT    TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP
);
CREATE INDEX IX_AUDIT_TIME ON LOGIN_AUDIT (EVENT_AT, EVENT_TYPE);
CREATE INDEX IX_AUDIT_USER ON LOGIN_AUDIT (LOGIN_NAME, EVENT_AT);`,
items:[
{t:"S37 · Users with more than 3 failed logins in the last hour",p:"List login names with more than 3 <code>LOGIN_FAIL</code> events in the last 60 minutes, with the count, first and last failure time and number of distinct IPs. Indicate whether the login name belongs to a real user.",
sol:{code:`-- DB2
SELECT F.LOGIN_NAME,
       COUNT(*)                     AS FAIL_COUNT,
       MIN(F.EVENT_AT)              AS FIRST_FAIL,
       MAX(F.EVENT_AT)              AS LAST_FAIL,
       COUNT(DISTINCT F.CLIENT_IP)  AS DISTINCT_IPS,
       CASE WHEN U.USER_ID IS NULL THEN 'N' ELSE 'Y' END AS KNOWN_USER
FROM LOGIN_AUDIT F
LEFT JOIN PORTAL_USER U ON U.LOGIN_NAME = F.LOGIN_NAME
WHERE F.EVENT_TYPE = 'LOGIN_FAIL'
  AND F.EVENT_AT >= CURRENT TIMESTAMP - 1 HOUR
GROUP BY F.LOGIN_NAME, U.USER_ID
HAVING COUNT(*) > 3
ORDER BY FAIL_COUNT DESC, LAST_FAIL DESC;`,expl:"<p><b>Approach:</b> filter failures in a rolling one-hour window using DB2 labeled durations (<code>CURRENT TIMESTAMP - 1 HOUR</code>), group per login name, keep groups with more than 3. The LEFT JOIN flags attempts on non-existent names, which suggests guessing or credential stuffing.</p><p><b>Index use:</b> the predicate on EVENT_AT is sargable, so IX_AUDIT_TIME (EVENT_AT, EVENT_TYPE) supports it. Never write <code>TIMESTAMPDIFF(...) &lt; 60</code> on the column for this filter.</p><p><b>Follow-ups:</b> \"count only failures since the last successful login\" (use a correlated MAX of LOGIN_OK), and \"lock the account\" (an UPDATE PORTAL_USER SET IS_LOCKED = 'Y' driven by this query, ideally in the login code itself). Many IPs on one user suggests a distributed attack.</p><p class=\"note\">Hinglish: Pichhle ek ghante ke LOGIN_FAIL gino, user ke hisaab se group karo, 3 se zyada wale dikhao. Time filter column pe function ke bina likho taaki index chale.</p>"}},
{t:"S38 · Active sessions report",p:"From LOGIN_AUDIT, report sessions that are currently active: a <code>LOGIN_OK</code> with no later <code>LOGOUT</code> or <code>TIMEOUT</code> for the same session, and whose login happened within the last 20 minutes (assume a 20-minute timeout and that LOGIN_OK is the only activity recorded). Show login name, IP, login time and minutes since login, plus a count of active sessions per user.",
sol:{code:`-- DB2
WITH LOGINS AS (
  SELECT L.LOGIN_NAME, L.SESSION_ID, L.CLIENT_IP, L.EVENT_AT AS LOGIN_AT
  FROM LOGIN_AUDIT L
  WHERE L.EVENT_TYPE = 'LOGIN_OK'
    AND L.SESSION_ID IS NOT NULL
    AND L.EVENT_AT >= CURRENT TIMESTAMP - 20 MINUTES
    AND NOT EXISTS (
          SELECT 1
          FROM LOGIN_AUDIT E
          WHERE E.SESSION_ID = L.SESSION_ID
            AND E.EVENT_TYPE IN ('LOGOUT', 'TIMEOUT')
            AND E.EVENT_AT >= L.EVENT_AT)
)
SELECT LOGIN_NAME, CLIENT_IP, LOGIN_AT,
       TIMESTAMPDIFF(4, CHAR(CURRENT TIMESTAMP - LOGIN_AT)) AS MINUTES_SINCE_LOGIN,
       COUNT(*) OVER (PARTITION BY LOGIN_NAME)             AS ACTIVE_SESSIONS_FOR_USER
FROM LOGINS
ORDER BY ACTIVE_SESSIONS_FOR_USER DESC, LOGIN_NAME, LOGIN_AT;`,expl:"<p><b>Approach:</b> start from successful logins in the timeout window, remove any that have a later LOGOUT/TIMEOUT for the same session with NOT EXISTS (NULL-safe, unlike NOT IN), then add a per-user count with a window function so multiple concurrent sessions stand out.</p><p><b>DB2 detail:</b> <code>TIMESTAMPDIFF(4, CHAR(ts2 - ts1))</code> returns minutes (4 = minutes); it takes the character form of the timestamp duration.</p><p><b>Limitations:</b> without activity events, \"active\" is an approximation; a real system would record a LAST_SEEN timestamp per session. Index LOGIN_AUDIT on (SESSION_ID, EVENT_TYPE, EVENT_AT) for the NOT EXISTS probe.</p><p class=\"note\">Hinglish: Login hua, logout/timeout nahi hua, aur 20 minute ke andar hai = active. NOT EXISTS use karo, NOT IN NULL ke saath dhokha deta hai.</p>"}}]},
yourTurn:["In what order do authorization filters and action filters run relative to model binding?","Why can't you store per-request data in a field of a filter attribute?","What does [AllowAnonymous] do when [Authorize] is registered globally?","Which three things must match across servers in a web farm for MVC auth and forms to work?","Scenario: after enabling SameSite=Strict on all cookies, users returning from the payment gateway appear logged out. Why and what do you change?"],
yourTurnAns:["Authentication and authorization filters run first, then model binding, then action filters (OnActionExecuting, action, OnActionExecuted), then result filters.","Filter attribute instances are cached and shared across concurrent requests, so a field would be overwritten by other requests. Use HttpContext.Items or local variables.","It exempts that action (or controller) from the global AuthorizeAttribute, which checks for AllowAnonymous before enforcing authentication.","The same machineKey (validation and decryption keys), a shared session store (or sticky sessions) if session is used, and the same deployed application version and configuration.","The gateway's redirect or POST back to the portal is a cross-site request, and Strict cookies aren't sent on cross-site requests. Use SameSite=Lax for the auth cookie (top-level GET returns work), or design the return endpoint to look up the payment by a server-side reference rather than relying on session."],
revision:["MVC 5 filter order: authentication, authorization, (model binding), action, result; exception filters on errors.","Register filters globally, per controller or per action; [AllowAnonymous] exempts from Authorize.","Filter instances are shared: keep per-request state in HttpContext.Items.","Default Authorize returns 401 even for wrong roles; override HandleUnauthorizedRequest for a 403/AccessDenied.","HandleErrorAttribute needs customErrors On and doesn't log; add a logging exception filter and Application_Error.","Forms auth = ticket in a cookie; Identity + OWIN = users, roles, claims, hashing, lockout.","Session and auth timeouts are independent; never assume a session value exists.","InProc session breaks in web farms; use a shared store and an identical machineKey.","Read-write session serializes a user's concurrent requests; use ReadOnly where possible.","Cookies: HttpOnly, Secure, SameSite; abandon the session at login to prevent fixation."]};
