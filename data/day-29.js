/* Day 29 */
DAYS[29]={title:"Middleware and the request pipeline",week:"Week 5 · ASP.NET Core",
chips:["Use / Run / Map / MapWhen","Order matters","Short-circuiting","Custom middleware class","Middleware vs filters","Exception handling & ProblemDetails"],
concepts:`
<h2>Day 28 recap (2 minute)</h2>
<ul><li>.NET Framework 4.8 = Windows-only, maintenance mode; .NET 5+ = unified, cross-platform; even versions are LTS.</li><li>Kestrel is the in-app server; IIS/Nginx sit in front as reverse proxy. IIS in-process is the default.</li><li>Program.cs: services before <code>Build()</code>, pipeline after it.</li><li>No System.Web: HttpContext.Current, HttpModules and Global.asax are replaced by DI, middleware and Program.cs.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Middleware kya hai?</h3>
<p>Har request ek <b>pipeline</b> se guzarti hai jo chhote-chhote components se bani hai: yahi <b>middleware</b> hain. Har middleware request dekh sakta hai, kuch kaam kar sakta hai, phir <code>next()</code> call karke aage bhej sakta hai, aur wapas aate waqt response pe bhi kaam kar sakta hai.</p>
<p><b>Analogy:</b> Sarkari daftar ki file. Pehle reception (exception safety net), phir security check (authentication), phir permission (authorization), phir sambandhit babu (endpoint). File wapas bhi usi raste se laut-ti hai. Agar security guard ne rok diya to file babu tak pahunchti hi nahi: yeh <b>short-circuit</b> hai.</p>
<h3>Use, Run, Map</h3>
<ul><li><code>Use</code>: kaam karo aur <code>next</code> ko call karo (ya mat karo).</li><li><code>Run</code>: terminal, aage koi nahi.</li><li><code>Map("/path")</code>: path ke hisaab se alag branch.</li><li><code>MapWhen</code>: kisi bhi condition pe branch; <code>UseWhen</code> branch karke wapas main pipeline mein aata hai.</li></ul>
<h3>Order matters</h3>
<p>Middleware usi order mein chalte hain jisme register hue. Recommended order: <b>exception handler → HSTS → HTTPS redirection → static files → routing → CORS → authentication → authorization → endpoints</b>. Authentication authorization se pehle, warna "kaun ho" pata hi nahi aur "kya allowed hai" check ho jayega.</p>
<h3>MVC 5 se comparison</h3>
<p>MVC 5 mein yeh kaam <b>HttpModules</b> aur Global.asax events (BeginRequest, AuthenticateRequest) karte the, aur order IIS ke events se fix tha. Core mein order aap khud likhte ho, Program.cs mein, aur woh hi sach hai.</p>
<h3>Middleware vs filters</h3>
<p>Middleware har request pe chalta hai (static files bhi). Filters sirf MVC/controller actions ke andar chalte hain aur unhe action, model state aur route data dikhta hai. Cross-cutting HTTP kaam (correlation id, timing, global errors) = middleware; action-specific kaam = filter.</p>`,
qa:[
{t:"What is middleware in ASP.NET Core, and how does it compare with HttpModules in MVC 5?",s:0,
a:"Middleware is a component in the request pipeline that receives the HttpContext, can act on the request, optionally calls the next component, and can act on the response on the way back. The pipeline is a chain of these delegates. In MVC 5, HttpModules hooked into fixed IIS and System.Web events like BeginRequest or AuthenticateRequest. In Core, you compose the pipeline explicitly in Program.cs, so the order you write is the order that runs, and it works the same on IIS, Kestrel or Linux.",
h:"Middleware = pipeline ki ek kadi. Request andar jaate waqt aur response bahar aate waqt dono baar mauka milta hai. HttpModules IIS ke fixed events pe chalte the; yahan order aap khud tay karte ho.",
c:`app.Use(async (context, next) =>
{
    // before: request going in
    await next(context);
    // after: response coming out
});`,
f:["What is RequestDelegate? (A delegate taking HttpContext and returning Task.)","Can middleware run only on the way out? (Yes, put the code after await next.)"],
tip:"\"Before next aur after next\" — yeh dono phases bolna zaroori hai. Russian doll ya daftar wali analogy de sakte ho."},
{t:"Explain Use, Run, Map, MapWhen and UseWhen.",s:0,
a:"Use adds middleware that can call next to continue. Run adds terminal middleware: it never calls next, so anything registered after it on that branch won't run. Map branches the pipeline based on a path prefix, and MapWhen branches on any predicate, such as a header or query value; both branches don't rejoin the main pipeline. UseWhen also branches on a predicate but rejoins the main pipeline afterwards, which is handy for adding middleware only to, say, the API paths.",
h:"Use = kaam karo, aage bhejo. Run = yahin khatam. Map/MapWhen = alag rasta, wapas nahi aata. UseWhen = thoda sa detour, phir main road pe wapas.",
c:`app.Map("/ping", b => b.Run(ctx => ctx.Response.WriteAsync("pong")));
app.MapWhen(ctx => ctx.Request.Query.ContainsKey("legacy"),
            b => b.Run(ctx => ctx.Response.WriteAsync("legacy branch")));
app.UseWhen(ctx => ctx.Request.Path.StartsWithSegments("/api"),
            b => b.UseMiddleware<ApiKeyMiddleware>());   // rejoins main pipeline`,
f:["What happens to middleware registered after app.Run? (It never executes.)","Is app.MapGet the same as app.Map? (No, MapGet maps an endpoint via routing; Map branches the pipeline.)"],
tip:"Map vs MapGet confuse karna common galti hai. UseWhen ka \"rejoin\" point bonus hai."},
{t:"What is the recommended middleware order, and why does order matter?",s:0,
a:"Middleware runs in registration order on the way in and reverse order on the way out. The recommended order is: exception handler first so it can catch everything, then HSTS, HTTPS redirection, static files, routing, CORS, authentication, authorization, then custom middleware that needs the user, and finally the endpoints. Authentication must come before authorization, both after routing so they can read endpoint metadata like Authorize attributes, and the exception handler must wrap everything it should catch.",
h:"Pehle safety net (exception handler), phir security (HTTPS), phir static files (jaldi wapas bhejo), phir routing, CORS, \"kaun ho\" (authN), \"kya allowed hai\" (authZ), aur aakhir mein controller.",
c:`app.UseExceptionHandler("/error");
app.UseHsts();
app.UseHttpsRedirection();
app.UseStaticFiles();
app.UseRouting();
app.UseCors("Portal");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();`,
f:["Do you need to call UseRouting in .NET 6+? (WebApplication adds it automatically, but call it explicitly when middleware must run between routing and endpoints.)","Where does response compression go? (Early, before middleware that writes responses.)"],
tip:"Order ratna nahi, har step ka \"kyon\" ek line mein batao. AuthN before AuthZ sabse important hai."},
{t:"What is short-circuiting in the pipeline? Give examples.",s:0,
a:"Short-circuiting means a middleware writes the response and doesn't call next, so later middleware and the endpoint never run. Static files does this when it finds a matching file, authorization does it by returning 401 or 403, CORS returns early for preflight requests, and health checks or custom middleware like an API key check or maintenance mode can do it too. It saves work but means the response skips anything registered later, such as logging placed after it.",
h:"Short-circuit = beech mein hi jawab de diya, aage file gayi hi nahi. Static file mil gayi to controller tak jaane ki zarurat nahi. Isliye logging jaisi cheez jo sab requests pe chahiye, pehle register karo.",
c:`app.Use(async (ctx, next) =>
{
    if (maintenanceMode)
    {
        ctx.Response.StatusCode = StatusCodes.Status503ServiceUnavailable;
        await ctx.Response.WriteAsync("Portal under maintenance");
        return;                 // short-circuit: next not called
    }
    await next(ctx);
});`,
f:["Why might request logging miss static file requests? (Logging registered after UseStaticFiles never sees them.)","What does .NET 8's ShortCircuit() on an endpoint do? (Runs the endpoint immediately after routing, skipping later middleware.)"],
tip:"Example ke saath bolo aur side effect bhi batao (baad wala middleware skip). Yeh debugging angle impress karta hai."},
{t:"Convention-based middleware class vs IMiddleware vs inline lambda: when do you use each?",s:0,
a:"An inline lambda with app.Use is fine for tiny, one-off logic. For anything reusable or testable, I write a class. Convention-based middleware takes RequestDelegate in the constructor and has an InvokeAsync method; it is created once for the app's lifetime, so scoped services must be injected as InvokeAsync parameters, not in the constructor. IMiddleware is resolved from DI per request, so it must be registered, and it can take scoped dependencies in its constructor. I add an extension method like UseCorrelationId for readability.",
h:"Chhota kaam = lambda. Reusable = class. Convention-based class ek hi baar banti hai (singleton jaisi), isliye DbContext jaisi scoped cheez InvokeAsync ke parameter mein lo. IMiddleware har request pe DI se aata hai.",
c:`public class AuditMiddleware
{
    private readonly RequestDelegate _next;
    public AuditMiddleware(RequestDelegate next) => _next = next;   // singleton-like

    public async Task InvokeAsync(HttpContext ctx, IAuditRepository audit) // scoped: inject here
    {
        await _next(ctx);
        await audit.WriteAsync(ctx.Request.Path, ctx.Response.StatusCode);
    }
}
app.UseMiddleware<AuditMiddleware>();`,
f:["How do you register IMiddleware? (builder.Services.AddTransient<MyMiddleware>() plus app.UseMiddleware<MyMiddleware>().)","How do you unit test a middleware class? (Create DefaultHttpContext and pass a fake next delegate.)"],
tip:"Constructor vs InvokeAsync injection ka fark — yeh 4–5 saal wale se specifically poocha jaata hai."},
{t:"Middleware vs filters: how do you decide where cross-cutting logic goes?",s:0,
a:"Middleware runs for every request in the pipeline, including static files and Minimal API endpoints, and works with raw HttpContext. Filters run only inside the MVC action invocation and have access to MVC context: the selected action, model binding results, ModelState and the IActionResult. So correlation ids, request timing, global exception handling, security headers and rate limiting belong in middleware, while model validation, action-level auditing and result shaping belong in filters. In MVC 5 terms, filters are the same idea as before; middleware replaces HttpModules.",
h:"Middleware = poore daftar ka gate, har aane-jaane wale ko dekhta hai. Filter = sirf ek department (MVC action) ke andar ka check, jise file ka content (model, action) dikhta hai.",
f:["Can a filter see the request body after model binding? (It sees the bound arguments, which is easier.)","Do MVC filters run for Minimal APIs? (No; Minimal APIs use endpoint filters, .NET 7+.)"],
tip:"Ek rule do: HTTP-level = middleware, action-level = filter. Saath mein 2–2 examples."},
{t:"Why must UseAuthorization come after UseRouting?",s:0,
a:"Since ASP.NET Core 3.0, endpoint routing separates choosing the endpoint from executing it. UseRouting selects the endpoint and attaches its metadata, such as Authorize attributes, policies and CORS settings, to the HttpContext. Authorization and CORS middleware read that metadata to decide what to do, so they must run after routing and before the endpoint executes. If authorization runs before routing, it can't see the attribute and the policy isn't applied correctly.",
h:"Routing pehle batata hai \"kaunsa action chalega aur us par kaunsa [Authorize] laga hai\". Authorization usi jaankari pe kaam karta hai. Pehle chala diya to use pata hi nahi kya check karna hai.",
f:["How do you read the selected endpoint in custom middleware? (context.GetEndpoint() after routing.)","What is endpoint metadata? (Attributes and conventions attached to an endpoint, like AuthorizeAttribute.)"],
tip:"\"Endpoint metadata\" term use karo, yahi asli reason hai."},
{t:"You added [Authorize] but unauthenticated users still reach the action, or valid users always get 401. What's wrong?",s:1,
a:"I'd check the pipeline first. If UseAuthorization is missing, Authorize attributes aren't enforced. If UseAuthentication is missing or placed after UseAuthorization, the user is never authenticated, so every request is anonymous and gets 401. Also check that UseAuthentication and UseAuthorization sit between UseRouting and the endpoint mapping, that the default authentication scheme is set when multiple schemes exist, and that AllowAnonymous isn't applied at a higher level. The fix is usually reordering the middleware.",
h:"Authentication nahi chala to sab anonymous dikhte hain → hamesha 401. Authorization nahi lagaya to [Authorize] bas sajawat hai. Order check karo: routing → authN → authZ → endpoints.",
c:`// Bug
app.UseAuthorization();
app.UseAuthentication();   // too late: user still anonymous when checked
// Fix
app.UseAuthentication();
app.UseAuthorization();`,
f:["How do you confirm who the user is? (Log HttpContext.User.Identity.IsAuthenticated and claims in a temporary middleware.)","Does AllowAnonymous override Authorize? (Yes, for that endpoint.)"],
tip:"Debugging question mein pehle \"pipeline order check karunga\" bolo — 80% cases mein wahi galti hoti hai."},
{t:"The Angular front end gets CORS errors only on POST requests with a JSON body. What do you check in the pipeline?",s:1,
a:"A POST with application/json triggers a preflight OPTIONS request. If CORS middleware runs after authentication or authorization, the preflight, which carries no credentials, gets 401 and the browser reports a CORS error. So UseCors must come after UseRouting and before UseAuthentication and UseAuthorization. I'd also check that the policy allows the Content-Type header and POST method, and that the exception handler doesn't swallow the CORS headers on error responses.",
h:"JSON POST se pehle browser ek OPTIONS (preflight) bhejta hai jisme token nahi hota. Agar CORS auth ke baad hai to preflight 401 kha jaata hai. UseCors ko auth se pehle rakho.",
f:["Which requests skip preflight? (Simple requests: GET/POST with simple headers and form-type content.)","Does CORS protect the server? (No, it relaxes the browser's same-origin policy; servers must still authenticate.)"],
tip:"Preflight word aur uska reason bolna zaroori hai. Day 32 mein CORS policies detail mein aayengi."},
{t:"Your middleware injects AppDbContext in its constructor and the app fails at startup with \"Cannot resolve scoped service from root provider\". Why, and how do you fix it?",s:1,
a:"Convention-based middleware is constructed once when the pipeline is built, from the root service provider, so it effectively lives as a singleton. A scoped service like DbContext can't be resolved there, and even if it could, one context would be shared across all requests, which is not thread-safe. The fix is to add the DbContext as a parameter of InvokeAsync, which is resolved per request from the request scope, or to implement IMiddleware and register it as scoped or transient.",
h:"Middleware ka constructor ek hi baar chalta hai, isliye usme per-request cheez (DbContext) daalna galat hai. InvokeAsync ke parameter mein maango, woh har request pe naya milega.",
c:`public class TenantMiddleware(RequestDelegate next)
{
    public async Task InvokeAsync(HttpContext ctx, AppDbContext db)   // per-request
    {
        ctx.Items["District"] = await db.Districts
            .Where(d => d.Code == ctx.Request.Headers["X-District"].ToString())
            .Select(d => d.Name).FirstOrDefaultAsync();
        await next(ctx);
    }
}`,
f:["What is this class of bug called? (Captive dependency; more on Day 30.)","Does scope validation run in Production? (By default only in Development; you can enable it with ValidateScopes.)"],
tip:"\"Middleware is effectively singleton\" — yeh ek line poora answer unlock karti hai."},
{t:"How do you handle exceptions globally in ASP.NET Core? Compare it with Application_Error in MVC 5.",s:0,
a:"In MVC 5, Application_Error in Global.asax and HandleError filters caught exceptions, and customErrors in web.config chose the page. In Core, UseExceptionHandler is registered first in the pipeline; it catches unhandled exceptions, logs them and re-executes a path or a lambda to produce a safe response. In Development you'd typically see the developer exception page instead. For APIs, AddProblemDetails returns RFC 7807 problem details JSON, and .NET 8 adds IExceptionHandler, so you can map exception types to status codes in a clean, DI-friendly class.",
h:"Global.asax ka Application_Error ab UseExceptionHandler hai, pipeline mein sabse pehle. APIs ke liye ProblemDetails JSON standard format hai. .NET 8 mein IExceptionHandler class bana ke mapping saaf rakh sakte ho.",
c:`builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<NotFoundExceptionHandler>();   // .NET 8

var app = builder.Build();
app.UseExceptionHandler();   // uses registered IExceptionHandler(s) + ProblemDetails
app.UseStatusCodePages();`,
f:["Why not try/catch in every action? (Duplication; global handler is consistent.)","Should stack traces go to clients? (Never in production; log them with the trace id.)"],
tip:"MVC 5 vs Core mapping + .NET 8 IExceptionHandler mention = complete answer."},
{t:"What does UseStatusCodePages do, and when would you use WithReExecute?",s:0,
a:"Some responses have an error status but no body, such as a 404 when no route matches or a 401 from authorization. UseStatusCodePages adds a body for those status codes between 400 and 599. With AddProblemDetails registered, it produces problem details JSON. For an MVC site, UseStatusCodePagesWithReExecute runs an error path, like /error/404, inside the same request and keeps the original status code, while WithRedirects sends a 302 to the error page, which changes the status and is worse for SEO and APIs.",
h:"Bina body wala 404/401 user ke liye blank page hai. StatusCodePages usme body daal deta hai. ReExecute = same request mein error page dikhao, status code wahi rahe. Redirect = 302, status kho jaata hai.",
c:`app.UseStatusCodePagesWithReExecute("/error/{0}");   // {0} = status code

[Route("error/{code:int}")]
public IActionResult Error(int code) => View("Error", code);`,
f:["Does it affect responses that already have a body? (No.)","What was the MVC 5 equivalent? (customErrors / httpErrors in web.config.)"],
tip:"ReExecute vs Redirect ka fark (status code preserve hota hai) clear bolo."},
{t:"Your logging middleware reads the request body, and now controllers receive an empty body. Why, and how do you fix it?",s:1,
a:"The request body is a forward-only stream by default. Once the middleware reads it to the end, model binding finds nothing left. The fix is to call Request.EnableBuffering before reading, read with leaveOpen set to true, and reset Body.Position to zero before calling next. Buffering keeps small bodies in memory and spills large ones to disk, so I'd only do it for specific content types and sizes, and I'd mask sensitive fields like passwords or Aadhaar numbers before logging.",
h:"Body ek nal ki tarah hai: ek baar paani nikal gaya to khatam. EnableBuffering se woh tanki ban jaati hai, padh ke Position = 0 karo taaki controller dobara padh sake. Sensitive data log mat karo.",
c:`app.Use(async (ctx, next) =>
{
    if (ctx.Request.ContentType?.StartsWith("application/json") == true)
    {
        ctx.Request.EnableBuffering();
        using var reader = new StreamReader(ctx.Request.Body, leaveOpen: true);
        var body = await reader.ReadToEndAsync();
        ctx.Request.Body.Position = 0;          // rewind for model binding
        logger.LogDebug("Body: {Body}", Mask(body));
    }
    await next(ctx);
});`,
f:["What built-in alternative exists? (HTTP logging middleware, AddHttpLogging/UseHttpLogging, .NET 6+.)","Why is logging bodies risky? (PII, passwords, large payloads, performance.)"],
tip:"EnableBuffering + Position = 0 + leaveOpen — teeno bolo. Saath mein PII masking se maturity dikhti hai."},
{t:"You get \"Headers are read-only, response has already started\" when adding a header in middleware. What's happening?",s:1,
a:"Once the response body starts being written, headers are flushed to the client and can't be changed. The middleware probably sets the header after await next, when the endpoint has already written the body. The fix is to set the header before calling next, or to register a callback with Response.OnStarting, which runs just before headers are sent. In error handlers, check Response.HasStarted and, if it's true, just log and rethrow because you can't change the status code anymore.",
h:"Chitthi ka lifafa (headers) post ho gaya to us par kuch nahi likh sakte. next() ke baad body likhi ja chuki hoti hai. Header pehle lagao ya OnStarting callback use karo.",
c:`app.Use(async (ctx, next) =>
{
    var sw = Stopwatch.StartNew();
    ctx.Response.OnStarting(() =>
    {
        ctx.Response.Headers["X-Elapsed-Ms"] = sw.ElapsedMilliseconds.ToString();
        return Task.CompletedTask;
    });
    await next(ctx);
});`,
f:["What does Response.HasStarted tell you? (Whether headers were already sent.)","Why can't an exception handler fix a half-written response? (Status and headers are already on the wire.)"],
tip:"OnStarting aur HasStarted dono naam lo. Yeh real production bug hai, scenario feel do."},
{t:"Behind a load balancer that terminates TLS, the app keeps redirecting in a loop to HTTPS and generated links use http. How do you fix it?",s:1,
a:"The load balancer talks to the app over plain HTTP, so the app thinks every request is insecure and HTTPS redirection keeps redirecting. The fix is the Forwarded Headers middleware: configure it to trust X-Forwarded-For and X-Forwarded-Proto from the known proxy, and place UseForwardedHeaders before HSTS, HTTPS redirection and authentication. Then Request.Scheme becomes https, redirects stop, generated URLs are correct and the real client IP is logged. When hosted in IIS, the ASP.NET Core Module already handles this.",
h:"Load balancer ne HTTPS khol ke app ko HTTP diya, to app sochta hai \"yeh insecure hai, redirect karo\" — loop. Forwarded headers middleware se app ko asli scheme aur client IP batao, sabse pehle.",
c:`builder.Services.Configure<ForwardedHeadersOptions>(o =>
{
    o.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    o.KnownProxies.Add(IPAddress.Parse("10.0.0.10"));   // trust only your proxy
});
var app = builder.Build();
app.UseForwardedHeaders();     // first
app.UseHsts();
app.UseHttpsRedirection();`,
f:["Why restrict KnownProxies? (Otherwise anyone can spoof X-Forwarded-For.)","Where else does the wrong scheme hurt? (OpenID Connect redirect URIs and cookie Secure flags.)"],
tip:"\"Trust only known proxies\" bolna security sense dikhata hai."},
{t:"What does HSTS do, and why is it usually disabled in development?",s:0,
a:"HSTS, HTTP Strict Transport Security, sends the Strict-Transport-Security header so the browser remembers to use only HTTPS for that host for a configured duration, preventing downgrade and cookie-stripping attacks. Browsers cache it, so if you enable it on localhost it can break other local apps that use plain HTTP on the same host. That's why templates call UseHsts only outside Development. In production I'd start with a short max-age, then increase it once HTTPS is stable everywhere, and include subdomains only if all of them support HTTPS.",
h:"HSTS browser ko bolta hai \"is site pe hamesha HTTPS se aana\". Browser yeh yaad rakhta hai, isliye localhost pe on kiya to baaki local apps pareshan ho sakte hain.",
f:["HSTS vs HTTPS redirection? (Redirection fixes one request; HSTS makes the browser never try HTTP.)","What is HSTS preload? (Browsers ship a built-in list; hard to undo.)"],
tip:"\"Browser caches it\" — yahi dev mein off rakhne ka asli reason hai."},
{t:"Should UseStaticFiles go before or after authentication? How do you protect some files?",s:1,
a:"Static files is usually registered early, before routing and authentication, so CSS, JS and images are served fast and short-circuit the rest of the pipeline. The side effect is that everything under wwwroot is public. For protected documents, such as uploaded applicant certificates, I don't put them in wwwroot at all: I store them outside the web root or in a database or blob store and serve them through an authorized controller action that checks ownership and returns File. Placing static files after authorization is possible, but a controller gives finer control.",
h:"wwwroot mein jo bhi hai woh sabke liye khula hai. Sensitive files (certificates, Aadhaar copies) wahan mat rakho; controller se authorization check karke File() return karo.",
f:["How do you set cache headers for static files? (StaticFileOptions.OnPrepareResponse, or MapStaticAssets in .NET 9.)","What replaced Server.MapPath? (IWebHostEnvironment.WebRootPath/ContentRootPath.)"],
tip:"Government portal context mein sensitive documents ka example do — practical lagta hai."}
],
coding:[
{t:"C57 · Request timing + correlation id middleware",p:"Write a reusable middleware class that: (1) reads <code>X-Correlation-ID</code> from the request or creates a new one, (2) returns it in the response header, (3) puts it in a logging scope so every log line in that request carries it, and (4) logs method, path, status code and elapsed milliseconds. Add a <code>UseCorrelationAndTiming()</code> extension method.",hint:"Stopwatch try/finally mein, header OnStarting mein, logger.BeginScope se correlation id. Incoming header ko validate karo (length/characters).",
sol:{code:`public sealed class CorrelationTimingMiddleware
{
    public const string HeaderName = "X-Correlation-ID";
    private readonly RequestDelegate _next;
    private readonly ILogger<CorrelationTimingMiddleware> _logger;

    public CorrelationTimingMiddleware(RequestDelegate next, ILogger<CorrelationTimingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        string incoming = context.Request.Headers[HeaderName].ToString();
        string correlationId = IsValid(incoming) ? incoming : Guid.NewGuid().ToString("N");

        context.TraceIdentifier = correlationId;
        context.Response.OnStarting(() =>
        {
            context.Response.Headers[HeaderName] = correlationId;
            return Task.CompletedTask;
        });

        long start = Stopwatch.GetTimestamp();
        using (_logger.BeginScope(new Dictionary<string, object> { ["CorrelationId"] = correlationId }))
        {
            try
            {
                await _next(context);
            }
            finally
            {
                double ms = Stopwatch.GetElapsedTime(start).TotalMilliseconds;   // .NET 7+
                _logger.LogInformation("HTTP {Method} {Path} responded {StatusCode} in {ElapsedMs:0.0} ms",
                    context.Request.Method, context.Request.Path,
                    context.Response.StatusCode, ms);
            }
        }
    }

    private static bool IsValid(string id) =>
        !string.IsNullOrEmpty(id) && id.Length <= 64 &&
        id.All(c => char.IsLetterOrDigit(c) || c == '-');
}

public static class CorrelationTimingExtensions
{
    public static IApplicationBuilder UseCorrelationAndTiming(this IApplicationBuilder app)
        => app.UseMiddleware<CorrelationTimingMiddleware>();
}

// Program.cs: register early so it wraps (almost) everything
// app.UseCorrelationAndTiming();
// app.UseExceptionHandler();`,expl:"<p><b>Complexity:</b> O(1) per request; <code>Stopwatch.GetTimestamp</code> avoids allocating a Stopwatch object (on .NET 6 use <code>Stopwatch.StartNew()</code> instead of <code>GetElapsedTime</code>).</p><p><b>Common mistakes:</b> setting the header after <code>next</code> (throws once the response has started), not using <code>finally</code> (exceptions skip the log), trusting the incoming header blindly (log injection, huge values), logging <code>Request.Path</code> with IDs as a high-cardinality metric, and string-interpolating the log message instead of using a message template.</p><p><b>How to present:</b> \"Correlation id in, out and in every log line via a scope; timing in a finally block; registered first so the exception handler's logs also carry the id.\" When calling other services, forward the same header via an HttpClient DelegatingHandler.</p><p class=\"note\">Hinglish: Correlation id ek tracking number hai — request ke har log mein wahi number, response header mein bhi wahi. Support team user se bas yeh id maange aur poori kahani mil jaaye.</p>"}},
{t:"C58 · Exception-handling middleware returning ProblemDetails",p:"Write middleware that catches unhandled exceptions and returns <code>application/problem+json</code>: map <code>NotFoundException</code> → 404, <code>ValidationException</code> → 400 (with errors), <code>UnauthorizedAccessException</code> → 403, anything else → 500. Include the trace id, never leak stack traces outside Development, and log the error once.",hint:"try { await next } catch. Response.HasStarted check karo. Switch expression se exception → status. Environment.IsDevelopment() pe hi detail.",
sol:{code:`public class NotFoundException(string message) : Exception(message);
public class ValidationException(IDictionary<string, string[]> errors)
    : Exception("Validation failed") { public IDictionary<string, string[]> Errors { get; } = errors; }

public sealed class ProblemDetailsExceptionMiddleware(
    RequestDelegate next,
    ILogger<ProblemDetailsExceptionMiddleware> logger,
    IHostEnvironment env)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex) when (!context.RequestAborted.IsCancellationRequested)
        {
            if (context.Response.HasStarted) { logger.LogError(ex, "Error after response started"); throw; }

            var (status, title) = ex switch
            {
                NotFoundException           => (StatusCodes.Status404NotFound, "Resource not found"),
                ValidationException         => (StatusCodes.Status400BadRequest, "Validation failed"),
                UnauthorizedAccessException => (StatusCodes.Status403Forbidden, "Forbidden"),
                _                           => (StatusCodes.Status500InternalServerError, "An unexpected error occurred")
            };

            if (status >= 500) logger.LogError(ex, "Unhandled exception");
            else logger.LogWarning("Handled {ExceptionType}: {Message}", ex.GetType().Name, ex.Message);

            ProblemDetails problem = ex is ValidationException ve
                ? new ValidationProblemDetails(ve.Errors) { Status = status, Title = title }
                : new ProblemDetails { Status = status, Title = title };
            problem.Instance = context.Request.Path;
            problem.Extensions["traceId"] = context.TraceIdentifier;
            if (status < 500 || env.IsDevelopment()) problem.Detail = ex.Message;
            if (env.IsDevelopment()) problem.Extensions["exception"] = ex.ToString();

            context.Response.Clear();
            context.Response.StatusCode = status;
            await context.Response.WriteAsJsonAsync(problem, (JsonSerializerOptions?)null,
                "application/problem+json");
        }
    }
}

// Program.cs: first in the pipeline
// app.UseMiddleware<ProblemDetailsExceptionMiddleware>();`,expl:"<p><b>Complexity:</b> zero cost on the happy path apart from the try block; the cost is only paid when an exception is thrown.</p><p><b>Common mistakes:</b> registering it after other middleware (it can't catch what runs before it), writing to a response that has already started, returning <code>ex.ToString()</code> in production, logging the same exception in several layers, using exceptions for normal flow (validation is better returned as 400 directly), and treating client disconnects (<code>OperationCanceledException</code> on an aborted request) as 500s.</p><p><b>How to present:</b> mention the built-in path too: in .NET 8, <code>AddProblemDetails()</code> + <code>AddExceptionHandler&lt;T&gt;()</code> with <code>IExceptionHandler</code> + <code>app.UseExceptionHandler()</code> gives the same result; writing it by hand shows you understand the pipeline. Typed <code>ProblemDetails</code> keeps the JSON shape consistent with <code>[ApiController]</code> 400 responses.</p><p class=\"note\">Hinglish: Ek hi jagah saare errors pakdo, sahi status code do, traceId do taaki log mil sake, aur production mein stack trace kabhi bahar mat bhejo.</p>"}}],
sql:{schema:`-- DB2 LUW
CREATE TABLE REQUEST_LOG (
  LOG_ID         BIGINT NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  CORRELATION_ID VARCHAR(64) NOT NULL,
  HTTP_METHOD    VARCHAR(10) NOT NULL,
  ENDPOINT       VARCHAR(200) NOT NULL,   -- route template, e.g. /api/applications/{id}
  STATUS_CODE    SMALLINT NOT NULL,
  DURATION_MS    INTEGER NOT NULL,
  LOGGED_AT      TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP
);
CREATE INDEX IX_REQLOG_TIME ON REQUEST_LOG (LOGGED_AT, ENDPOINT);

CREATE TABLE ERROR_LOG (
  ERROR_ID       BIGINT NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  CORRELATION_ID VARCHAR(64),
  EXCEPTION_TYPE VARCHAR(200) NOT NULL,
  MESSAGE        VARCHAR(1000) NOT NULL,
  CREATED_AT     TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP
);
CREATE INDEX IX_ERRLOG_TIME ON ERROR_LOG (CREATED_AT);`,
items:[
{t:"S57 · Request count and average duration per endpoint per hour",p:"From <code>REQUEST_LOG</code>, for the last 24 hours, show per endpoint and per hour: number of requests, average duration (with decimals), maximum duration and number of 5xx responses. Slowest averages first.",
sol:{code:`-- DB2 LUW
SELECT ENDPOINT,
       DATE(LOGGED_AT)                              AS LOG_DATE,
       HOUR(LOGGED_AT)                              AS LOG_HOUR,
       COUNT(*)                                     AS REQUESTS,
       DECIMAL(AVG(DECIMAL(DURATION_MS, 12, 2)), 12, 2) AS AVG_MS,
       MAX(DURATION_MS)                             AS MAX_MS,
       SUM(CASE WHEN STATUS_CODE >= 500 THEN 1 ELSE 0 END) AS SERVER_ERRORS
FROM REQUEST_LOG
WHERE LOGGED_AT >= CURRENT TIMESTAMP - 24 HOURS
GROUP BY ENDPOINT, DATE(LOGGED_AT), HOUR(LOGGED_AT)
ORDER BY AVG_MS DESC, REQUESTS DESC;

-- Alternative bucket: one column per hour start
-- SELECT ENDPOINT, TRUNC_TIMESTAMP(LOGGED_AT, 'HH') AS HOUR_START, COUNT(*) ...
-- GROUP BY ENDPOINT, TRUNC_TIMESTAMP(LOGGED_AT, 'HH')`,expl:"<p><b>Approach:</b> filter the time window first (sargable predicate on <code>LOGGED_AT</code> uses the index), then group by endpoint and hour. <code>AVG</code> of an INTEGER column returns an INTEGER in DB2 (truncated), so cast to DECIMAL before averaging. Conditional aggregation with <code>SUM(CASE…)</code> counts errors in the same pass.</p><p><b>Gotchas:</b> log the <b>route template</b>, not the raw path; otherwise <code>/api/applications/1</code>, <code>/2</code>… become thousands of groups. Averages hide outliers, so show MAX (or percentiles if your DB2 version supports them). Timestamps should be stored consistently (server time or UTC).</p><p><b>How to present:</b> \"Window filter, group by endpoint and hour bucket, decimal average, conditional count for errors.\"</p><p class=\"note\">Hinglish: Pehle 24 ghante ka data chhaanto, phir endpoint + ghante ke hisaab se group. INTEGER ka AVG DB2 mein decimal kaat deta hai, isliye pehle DECIMAL mein cast karo.</p>"}},
{t:"S58 · Top 5 error messages in the last 7 days",p:"From <code>ERROR_LOG</code>, find the 5 most frequent (exception type, message) pairs in the last 7 days, with count, first seen and last seen. Messages that tie on count at position 5 should all appear.",
sol:{code:`-- DB2 LUW · simple version (exactly 5 rows)
SELECT EXCEPTION_TYPE, MESSAGE, COUNT(*) AS OCCURRENCES,
       MIN(CREATED_AT) AS FIRST_SEEN, MAX(CREATED_AT) AS LAST_SEEN
FROM ERROR_LOG
WHERE CREATED_AT >= CURRENT TIMESTAMP - 7 DAYS
GROUP BY EXCEPTION_TYPE, MESSAGE
ORDER BY OCCURRENCES DESC, LAST_SEEN DESC
FETCH FIRST 5 ROWS ONLY;

-- DB2 LUW · tie-safe version with RANK
WITH AGG AS (
  SELECT EXCEPTION_TYPE, MESSAGE, COUNT(*) AS OCCURRENCES,
         MIN(CREATED_AT) AS FIRST_SEEN, MAX(CREATED_AT) AS LAST_SEEN
  FROM ERROR_LOG
  WHERE CREATED_AT >= CURRENT TIMESTAMP - 7 DAYS
  GROUP BY EXCEPTION_TYPE, MESSAGE
), RANKED AS (
  SELECT A.*, RANK() OVER (ORDER BY OCCURRENCES DESC) AS RNK FROM AGG A
)
SELECT EXCEPTION_TYPE, MESSAGE, OCCURRENCES, FIRST_SEEN, LAST_SEEN
FROM RANKED
WHERE RNK <= 5
ORDER BY RNK, LAST_SEEN DESC;`,expl:"<p><b>Approach:</b> aggregate per (type, message), then take the top 5. <code>FETCH FIRST 5 ROWS ONLY</code> cuts ties arbitrarily; <code>RANK()</code> keeps every row tied at rank 5 (so you may get more than 5 rows). DB2 has no <code>TOP</code>.</p><p><b>Gotchas:</b> messages that embed IDs (\"Application 1234 not found\") split into many groups; either log a message template separately, or group by <code>EXCEPTION_TYPE</code> plus a normalized/shortened message (<code>SUBSTR(MESSAGE, 1, 100)</code>). CLOB columns can't be grouped, which is why MESSAGE is VARCHAR here. The index on <code>CREATED_AT</code> serves the 7-day filter.</p><p><b>How to present:</b> give the FETCH FIRST version, then say \"if ties matter, RANK\" — interviewers like the tie discussion.</p><p class=\"note\">Hinglish: Pehle message ke hisaab se ginti, phir top 5. Barabar count wale bhi chahiye to RANK use karo; FETCH FIRST ties ko randomly kaat deta hai.</p>"}}]},
yourTurn:["What is the difference between app.Map and app.MapWhen, and which one rejoins the main pipeline: MapWhen or UseWhen?","Why is the exception handler registered first in the pipeline?","Where would you implement a check that returns 503 for all requests when the portal is in maintenance mode: middleware or a filter? Why?","How do you inject a scoped service into a convention-based middleware class?","Scenario: your request logs show no entries for CSS/JS files, and some 401 responses are missing too. What would you look at?"],
yourTurnAns:["Map branches on a path prefix, MapWhen on any predicate; neither rejoins. UseWhen branches on a predicate and rejoins the main pipeline afterwards.","Middleware can only catch exceptions thrown by components registered after it. Putting it first wraps the whole pipeline, including other middleware and endpoints.","Middleware, registered early, because it must cover every request (static files, Minimal APIs, controllers) and can short-circuit before routing or auth do any work. Filters only run for MVC actions.","Add it as a parameter of InvokeAsync (resolved per request), or implement IMiddleware and register the class in DI. Never inject it in the constructor, which runs once.","The logging middleware is registered after UseStaticFiles and after UseAuthentication/UseAuthorization, so those short-circuited requests never reach it. Move the logging middleware earlier, right after the exception handler or before it."],
revision:["Middleware = chain of RequestDelegates; code before next runs on the way in, after next on the way out.","Use continues, Run terminates, Map/MapWhen branch without rejoining, UseWhen rejoins.","Order: exception handler, HSTS, HTTPS redirection, static files, routing, CORS, authentication, authorization, endpoints.","Short-circuiting skips everything registered later, including logging placed after it.","Convention-based middleware is effectively a singleton: inject scoped services into InvokeAsync.","Middleware = HTTP-wide concerns; filters = MVC action concerns with model and action context.","Global errors: UseExceptionHandler + ProblemDetails; .NET 8 adds IExceptionHandler.","UseStatusCodePagesWithReExecute keeps the original status; WithRedirects turns it into 302.","Read the body twice only with EnableBuffering and Position = 0; mask PII.","Set headers before next or in Response.OnStarting; use ForwardedHeaders behind proxies."]};
