/* Day 31 */
DAYS[31]={title:"Logging, filters, validation, Minimal APIs",week:"Week 5 · ASP.NET Core",
chips:["ILogger & log levels","Structured logging & scopes","Serilog sinks","Filter types & order","[ApiController] 400 & FluentValidation","Minimal APIs, groups, TypedResults"],
concepts:`
<h2>Day 30 recap (2 minute)</h2>
<ul><li>Singleton = one per app, Scoped = one per request, Transient = new each time.</li><li>Captive dependency: singleton holding a scoped service; fix with <code>IServiceScopeFactory</code> or <code>IDbContextFactory</code>.</li><li>Config precedence: appsettings → appsettings.{Env} → user secrets → env vars → command line (later wins).</li><li>Options: <code>IOptions</code> (once), <code>IOptionsSnapshot</code> (per request), <code>IOptionsMonitor</code> (live); validate with <code>ValidateOnStart</code>.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Logging: ILogger aur structured logs</h3>
<p>MVC 5 mein log4net ya NLog alag se lagana padta tha. Core mein <code>ILogger&lt;T&gt;</code> built-in hai aur DI se milta hai. Levels: Trace, Debug, Information, Warning, Error, Critical. <b>Structured logging</b> ka matlab: message template mein naam wale placeholders, jaise <code>{ApplicationId}</code>, taaki log sirf text nahi, <b>searchable fields</b> ban jaaye.</p>
<p><b>Analogy:</b> Plain text log = haath se likhi diary; dhoondhne mein ghanton lagte hain. Structured log = Excel sheet jisme har column alag hai; "ApplicationId = 1042 ke saare logs" ek filter mein mil jaate hain.</p>
<h3>Filters in Core</h3>
<p>Filters MVC action ke aas-paas chalte hain. Order: <b>Authorization → Resource → (model binding) → Action → Exception → Result</b>. Resource filter Core mein naya hai (caching/short-circuit ke liye). Filters ab DI se services le sakte hain (<code>ServiceFilter</code>/<code>TypeFilter</code>).</p>
<h3>Validation</h3>
<p><code>[ApiController]</code> laga ho to invalid model pe action chalne se pehle hi automatic <b>400 ValidationProblemDetails</b> chala jaata hai, <code>if (!ModelState.IsValid)</code> likhne ki zarurat nahi. Complex rules ke liye <b>FluentValidation</b>: rules alag class mein, testable.</p>
<h3>Minimal APIs (.NET 6+)</h3>
<p>Bina controller ke seedha <code>app.MapGet("/api/plots/{id}", ...)</code>. .NET 7 mein <b>route groups</b> (<code>MapGroup</code>), <b>TypedResults</b> aur <b>endpoint filters</b> aaye. Chhoti, focused services ke liye halka aur fast; bade apps jahan conventions, filters aur team familiarity zaroori hai wahan controllers abhi bhi achha choice hain.</p>`,
qa:[
{t:"In production you see Microsoft warnings but none of your Information logs from PaymentService. How do you diagnose it, and what are the log levels?",s:1,
a:"The levels, from lowest to highest, are Trace, Debug, Information, Warning, Error and Critical, plus None to switch a category off. Each category, usually the class's full name from ILogger of T, has a minimum level. I'd check appsettings.Production.json: often Default is set to Warning, which hides Information for my namespace. I'd add a category override, like Portal.Payments set to Information, check provider-specific sections such as Serilog's MinimumLevel if Serilog is used, and confirm environment variables aren't overriding Logging settings.",
h:"Har category ka ek minimum level hota hai. Production file mein Default: Warning hai to aapke Information logs gayab. Apne namespace ke liye alag override do. Serilog use ho raha hai to uski apni settings dekho.",
c:`"Logging": {
  "LogLevel": {
    "Default": "Warning",
    "Microsoft.AspNetCore": "Warning",
    "Portal.Payments": "Information"
  }
}`,
f:["What is the category name for ILogger<PaymentService>? (The full type name, e.g. Portal.Payments.PaymentService.)","Can you change log levels without redeploying? (Yes, appsettings.json reloads on change by default.)"],
tip:"Levels ki list ke saath \"category-wise override\" bolo; yahi real-world fix hai."},
{t:"What is structured logging, and why is string interpolation in log calls a bad idea?",s:0,
a:"Structured logging records the message template and each named placeholder as a separate property, so a sink like Seq, Elasticsearch or a database can filter by ApplicationId or Status instead of parsing text. If I write an interpolated string, the logger only sees the final text: the properties are lost, every message is unique so grouping breaks, and the string is built even when the level is disabled. So I always pass a constant template with arguments, and keep placeholder names consistent across the codebase.",
h:"Template + arguments = har value alag column ki tarah save hoti hai. $\"...\" string se sab ek lambi line ban jaati hai, filter nahi kar sakte, aur level off ho tab bhi string banti hai.",
c:`// Bad: properties lost, string built even if Information is disabled
_logger.LogInformation($"Application {appId} moved to {status}");
// Good: structured
_logger.LogInformation("Application {ApplicationId} moved to {Status}", appId, status);`,
f:["Do placeholder names have to match variable names? (No, arguments are matched by position.)","What does {@Applicant} mean in Serilog? (Destructure the object into properties.)"],
tip:"\"Properties are lost and grouping breaks\" — yeh do reasons interviewer sunna chahta hai."},
{t:"Logging in a hot path is showing up in CPU profiles. How do you make logging cheaper?",s:1,
a:"First, make sure messages use templates, not interpolation, so no string is built when the level is off. For high-frequency calls, I'd use the LoggerMessage source generator, available since .NET 6, which creates strongly typed, cached log methods that avoid boxing and parsing the template each time. For expensive arguments, I'd check logger.IsEnabled before computing them. I'd also lower verbosity, avoid logging inside tight loops, use asynchronous or batched sinks, and sample very chatty logs.",
h:"Har log call ka bhi kharcha hai. LoggerMessage source generator se template ek baar parse hota hai aur boxing bachti hai. Mehenga data banane se pehle IsEnabled check karo.",
c:`public static partial class Log
{
    [LoggerMessage(EventId = 1001, Level = LogLevel.Information,
                   Message = "Payment {PaymentId} for application {ApplicationId} captured")]
    public static partial void PaymentCaptured(ILogger logger, long paymentId, int applicationId);
}
// usage
Log.PaymentCaptured(_logger, payment.Id, payment.ApplicationId);`,
f:["Why does boxing happen in normal log calls? (Arguments are passed as params object[].)","What's the risk of synchronous file sinks? (Request threads wait on disk I/O.)"],
tip:"[LoggerMessage] attribute ka naam aur .NET 6 version bolna senior signal hai."},
{t:"What are logging scopes, and how would you use them?",s:0,
a:"A scope attaches properties to every log entry written inside a block, without repeating them in each message. I call BeginScope with a dictionary of values, such as CorrelationId, ApplicationId or UserId, typically in middleware or at the start of a business operation, and dispose it at the end. Providers that support scopes, like the console with IncludeScopes or Serilog with its log context, add those properties automatically. It's how one request's log lines are tied together across classes.",
h:"Scope = ek thappa jo block ke andar ke har log pe lag jaata hai. Middleware mein CorrelationId ka scope khola, to controller, service, repository sab ke logs mein woh id apne aap aa jayegi.",
c:`using (_logger.BeginScope(new Dictionary<string, object>
{
    ["ApplicationId"] = appId,
    ["District"] = district
}))
{
    _logger.LogInformation("Fee calculation started");
    await _feeService.CalculateAsync(appId);   // its logs carry the same properties
}`,
f:["Are scopes async-safe? (Yes, they flow with AsyncLocal.)","What happens if you forget to dispose the scope? (Properties leak into later logs on that flow.)"],
tip:"Day 29 ka correlation id middleware yahan link karo."},
{t:"Why would you use Serilog with ASP.NET Core, and what are sinks?",s:0,
a:"The built-in logging abstraction is great, but its providers are basic. Serilog plugs in behind ILogger, so application code doesn't change, and adds rich structured output, enrichers like machine name or correlation id, flexible configuration from appsettings, and many sinks, which are destinations such as console, rolling files, Seq, Elasticsearch or a database table. It also offers UseSerilogRequestLogging, which writes one summary line per request instead of several framework lines. In MVC 5 the equivalent choice was log4net or NLog.",
h:"Code ILogger hi use karta hai, peeche Serilog engine laga do. Sink = log kahan jaayega (file, console, Seq, DB). Ek request ka ek saaf summary log bhi mil jaata hai.",
c:`builder.Host.UseSerilog((ctx, services, cfg) => cfg
    .ReadFrom.Configuration(ctx.Configuration)
    .Enrich.FromLogContext()
    .WriteTo.Console()
    .WriteTo.File("logs/portal-.log", rollingInterval: RollingInterval.Day));

var app = builder.Build();
app.UseSerilogRequestLogging();`,
f:["Why not log directly to the production DB2 database synchronously? (Adds load and latency; use batching or a separate store.)","What is an enricher? (Adds properties like MachineName or CorrelationId to every event.)"],
tip:"\"Code depends on ILogger, not on Serilog\" — abstraction ka point zaroor bolo."},
{t:"An audit finds Aadhaar numbers and JWTs in the application logs. What do you change?",s:1,
a:"First, contain it: restrict access to the existing logs, follow the incident and data-retention process, and purge or redact affected files where policy allows. Then fix the sources: stop logging whole request bodies and headers, log identifiers instead of full objects, and mask sensitive fields with a destructuring policy or a custom redaction step. HTTP logging and Serilog request logging should exclude the Authorization header and cookies. Finally add a code-review checklist and automated scanning for patterns like 12-digit numbers or tokens in logs.",
h:"Logs bhi data hain; usme Aadhaar ya token aaya to woh leak hai. Pehle access band aur cleanup, phir source pe fix: poora object log mat karo, sensitive fields mask karo, Authorization header kabhi log mat karo.",
c:`// Log the id, not the whole object
_logger.LogInformation("Applicant {ApplicantId} updated", applicant.Id);

// Mask if a value must appear
static string Mask(string aadhaar) => aadhaar.Length >= 4 ? "XXXX-XXXX-" + aadhaar[^4..] : "****";`,
f:["Does .NET 8 offer anything built in? (The Microsoft.Extensions.Compliance.Redaction library.)","Why are logs a common leak? (Wide access, long retention, copied to many tools.)"],
tip:"Government portal ke context mein privacy ka maturity dikhana bahut zaroori hai. Pehle containment, phir fix, phir prevention."},
{t:"What filter types exist in ASP.NET Core MVC, and in what order do they run?",s:0,
a:"Authorization filters run first and can short-circuit with 401 or 403. Resource filters come next and wrap model binding and the rest of the pipeline, which makes them suitable for caching or rejecting oversized requests. After model binding, action filters run before and after the action. Exception filters handle unhandled exceptions from model binding, action filters and the action. Result filters run around the execution of the action result, but only when the action or an action filter produced a result. Resource filters are new compared with MVC 5.",
h:"Authorization → Resource → model binding → Action → (Exception) → Result. Resource filter model binding se pehle chalta hai, isliye cache ya early rejection ke liye best hai.",
c:`public class TimingResourceFilter : IAsyncResourceFilter
{
    public async Task OnResourceExecutionAsync(ResourceExecutingContext ctx, ResourceExecutionDelegate next)
    {
        var sw = Stopwatch.StartNew();
        await next();                       // model binding + action + result
        ctx.HttpContext.Response.Headers["X-Mvc-Ms"] = sw.ElapsedMilliseconds.ToString();
    }
}`,
f:["Can an action filter change the action's arguments? (Yes, through ActionArguments.)","Which filter is best for response caching per action? (Resource filter, or output caching.)"],
tip:"Order bolte waqt model binding kahan hota hai yeh batana mat bhoolo — wahi resource vs action filter ka fark hai."},
{t:"How do you control filter scope and order, and how do filters get dependencies from DI?",s:0,
a:"Filters can be global, added in AddControllers options, or applied as attributes on a controller or action. By default, for the same filter type, global runs outside controller, which runs outside action, and you can change that with the Order property, where lower numbers run first on the way in. For DI, an attribute can't take constructor services, so I use ServiceFilter, which resolves a registered filter from the container, or TypeFilter, which creates the filter with DI and allows extra arguments. A global filter added with Filters.Add of T is also created with DI.",
h:"Global → controller → action, andar ki taraf. Order property se badal sakte ho. Attribute ke constructor mein DI nahi milti, isliye ServiceFilter (register karna padta hai) ya TypeFilter use karo.",
c:`builder.Services.AddScoped<AuditFilter>();
builder.Services.AddControllers(o => o.Filters.Add<ValidateAndLogFilter>());  // global, DI-created

[ServiceFilter(typeof(AuditFilter))]            // resolved from DI (must be registered)
public class PaymentController : ControllerBase { }`,
f:["ServiceFilter vs TypeFilter? (ServiceFilter needs registration and respects its lifetime; TypeFilter creates it via ActivatorUtilities.)","What is IFilterFactory? (An attribute that builds the real filter, used by both.)"],
tip:"ServiceFilter vs TypeFilter ka fark clear bolo; MVC 5 mein yeh problem property injection se solve hoti thi."},
{t:"An exception filter isn't catching an exception thrown in a view or in middleware. Why?",s:1,
a:"Exception filters only handle exceptions from controller creation, model binding, action filters and the action method. Exceptions thrown while executing the result, such as rendering a Razor view or serializing JSON, and anything thrown in middleware outside MVC are not seen by them. That's why I use exception-handling middleware as the global safety net and keep exception filters for MVC-specific translation, like mapping a domain exception to a specific result for one controller.",
h:"Exception filter ka ilaaka sirf action ke aas-paas hai. View render ya middleware mein aaya exception uske haath nahi lagta. Global safety net = middleware (Day 29).",
f:["How would you handle errors during view rendering? (UseExceptionHandler re-executing an error page.)","Do exception filters run for Minimal APIs? (No.)"],
tip:"\"Exception filter is not a global handler\" — yeh misconception todna hi question ka maqsad hai."},
{t:"What does [ApiController] do for validation, and how do you customise the automatic 400 response?",s:0,
a:"With ApiController, if model binding or validation fails, a built-in filter returns 400 with a ValidationProblemDetails body before the action runs, so you don't write ModelState checks in every action. It also requires attribute routing and infers binding sources, for example complex types from the body. To customise the response, I set InvalidModelStateResponseFactory in ApiBehaviorOptions, for example to add a trace id or a custom error code, and SuppressModelStateInvalidFilter turns the behaviour off if I want to handle it myself.",
h:"[ApiController] = automatic chowkidar: model galat hai to action tak pahunchne hi nahi deta, seedha 400 deta hai. Format badalna ho to InvalidModelStateResponseFactory.",
c:`builder.Services.AddControllers()
    .ConfigureApiBehaviorOptions(o =>
    {
        o.InvalidModelStateResponseFactory = ctx =>
        {
            var problem = new ValidationProblemDetails(ctx.ModelState)
            {
                Status = 400, Title = "Invalid application data"
            };
            problem.Extensions["traceId"] = ctx.HttpContext.TraceIdentifier;
            return new BadRequestObjectResult(problem);
        };
    });`,
f:["Does your own action filter see invalid ModelState when [ApiController] is on? (Usually no; the built-in filter runs first and short-circuits.)","What does the 400 body look like? (RFC 7807 problem details with an errors dictionary.)"],
tip:"Custom action filter wala follow-up tricky hai; order (-2000) ki wajah se built-in pehle chalta hai."},
{t:"DataAnnotations vs FluentValidation: which would you choose and why?",s:0,
a:"DataAnnotations are attributes on the model, fine for simple rules like Required, StringLength and Range, and they integrate automatically with model binding. FluentValidation keeps rules in a separate validator class with a fluent API, which handles conditional and cross-field rules, custom messages and reuse better, and it's easy to unit test. The FluentValidation team now recommends invoking validators explicitly, or through a filter, rather than the old automatic MVC integration, especially for async rules. I use attributes for simple DTOs and FluentValidation when rules grow.",
h:"Simple rules = attributes. \"Agar plot corner hai to extra document zaroori\" jaise conditional rules = FluentValidation, alag class mein, test karna aasaan.",
c:`public class CreateApplicationValidator : AbstractValidator<CreateApplicationRequest>
{
    public CreateApplicationValidator()
    {
        RuleFor(x => x.ApplicantName).NotEmpty().MaximumLength(100);
        RuleFor(x => x.PinCode).Matches("^[0-9]{6}$");
        RuleFor(x => x.CornerDocumentId).NotNull().When(x => x.IsCornerPlot);
    }
}`,
f:["How do you register all validators? (AddValidatorsFromAssemblyContaining<T>() from the DI extensions package.)","Can DataAnnotations do cross-field rules? (Via IValidatableObject, but it gets messy.)"],
tip:"\"Explicit validation recommended\" wala current guidance bolna dikhata hai ki aap updated ho."},
{t:"You must ensure an application number is unique. Where does that validation go?",s:1,
a:"Not in a model attribute, because it needs the database and is a business rule. I'd check it in the service or in an async validator so the user gets a friendly message. But a pre-check alone has a race condition: two requests can both pass the check and insert. So the real guarantee is a unique constraint or unique index in DB2. I catch the duplicate-key error, SQLCODE -803, and translate it into a 409 Conflict with a clear message.",
h:"Pehle check karna UX ke liye achha hai, lekin do requests ek saath aayi to dono pass ho sakti hain. Asli guarantee DB2 ka unique index hai; -803 aaye to 409 Conflict return karo.",
c:`try
{
    await _repo.InsertAsync(app);
}
catch (DB2Exception ex) when (ex.Errors.Cast<DB2Error>().Any(e => e.SQLState == "23505"))  // SQLCODE -803
{
    return Conflict(new ProblemDetails { Title = "Application number already exists" });
}`,
f:["Which SQLSTATE corresponds to -803? (23505, unique violation.)","Why 409 and not 400? (The request is valid in shape but conflicts with the current state.)"],
tip:"Race condition + DB constraint ka point miss mat karna; sirf \"validator mein DB check\" adhoora answer hai."},
{t:"What are Minimal APIs, and when would you choose them over controllers?",s:0,
a:"Minimal APIs, introduced in .NET 6, map HTTP endpoints directly to lambdas or methods with MapGet, MapPost and so on, with parameters bound from route, query, body and DI. They have less ceremony and slightly lower overhead, and they work well for small services, microservices and simple CRUD. Controllers still suit large APIs that benefit from conventions, MVC filters, model-binding extensibility, and a team used to the MVC structure. Since .NET 7, route groups, endpoint filters and TypedResults close much of the gap, so it's often a team-convention choice.",
h:"Minimal API = seedha route → function, controller class ki zarurat nahi. Chhoti service ke liye perfect. Bada API, purani MVC team, bahut saare filters = controllers zyada comfortable.",
c:`app.MapGet("/api/plots/{id:int}", async (int id, IPlotRepository repo) =>
    await repo.GetAsync(id) is { } plot ? Results.Ok(plot) : Results.NotFound());`,
f:["Can you mix Minimal APIs and controllers in one app? (Yes.)","How do you bind several query values into one object? ([AsParameters], .NET 7+.)"],
tip:"Version (.NET 6, groups/filters .NET 7) ke saath balanced answer do; \"Minimal APIs are always better\" mat bolo."},
{t:"Explain route groups and TypedResults in Minimal APIs.",s:0,
a:"MapGroup, added in .NET 7, creates a prefix like /api/applications and lets you apply shared conventions once: authorization, tags for OpenAPI, endpoint filters or rate limiting. TypedResults, also .NET 7, return strongly typed result objects like Ok of T or NotFound, which makes handlers easy to unit test and lets OpenAPI infer response types automatically. When a handler returns more than one type, you declare a Results union such as Results of Ok of T and NotFound as the return type.",
h:"MapGroup = ek folder jiske saare endpoints ko ek saath settings mil jaati hain. TypedResults = return type pakka, isliye Swagger khud samajh leta hai kya return hoga aur unit test mein type check kar sakte ho.",
c:`var apps = app.MapGroup("/api/applications")
               .RequireAuthorization()
               .WithTags("Applications");

apps.MapGet("/{id:int}", async Task<Results<Ok<ApplicationDto>, NotFound>> (int id, IApplicationRepository repo) =>
    await repo.GetAsync(id) is { } dto ? TypedResults.Ok(dto) : TypedResults.NotFound());`,
f:["Results vs TypedResults? (Results returns IResult; TypedResults returns concrete types.)","Can groups be nested? (Yes, e.g. a /v1 group containing /applications.)"],
tip:"Testability + OpenAPI metadata — TypedResults ke yeh do fayde zaroor bolo."},
{t:"What are endpoint filters, and how do they differ from MVC filters and middleware?",s:0,
a:"Endpoint filters, added in .NET 7, run around a Minimal API handler, or a group of handlers, and receive the handler's bound arguments through EndpointFilterInvocationContext. They can validate arguments, short-circuit with a result, or post-process the returned value. Unlike middleware, they run after routing and binding and only for the endpoints they're attached to, and they see typed arguments rather than raw HttpContext. Unlike MVC filters, there's a single kind instead of five stages, so they're simpler but less granular.",
h:"Endpoint filter = Minimal API ka action filter. Bound arguments dikhte hain, isliye validation ke liye perfect. Middleware sabke liye hai, endpoint filter sirf jis endpoint/group pe lagao.",
c:`apps.MapPost("/", CreateAsync)
    .AddEndpointFilter(async (ctx, next) =>
    {
        var req = ctx.GetArgument<CreateApplicationRequest>(0);
        if (string.IsNullOrWhiteSpace(req.ApplicantName))
            return TypedResults.ValidationProblem(new Dictionary<string, string[]>
                { ["ApplicantName"] = new[] { "Required" } });
        return await next(ctx);
    });`,
f:["In what order do multiple endpoint filters run? (In the order added, wrapping like middleware.)","Do MVC action filters apply to Minimal APIs? (No.)"],
tip:"Teeno ka comparison ek table ki tarah bolo: kahan chalta hai, kya dikhta hai."},
{t:"A front-end form posts URL-encoded data to a Minimal API endpoint and gets 415 or a binding error. What's going on?",s:1,
a:"By default, Minimal APIs bind complex types from a JSON body. A form post sends application/x-www-form-urlencoded or multipart data, so JSON binding fails. Since .NET 8, you can mark the parameter with FromForm to bind a complex type from form fields, and form binding requires antiforgery validation, so you add AddAntiforgery and UseAntiforgery and send the token, or explicitly disable antiforgery for a genuine token-authenticated API. Alternatively the client sends JSON, which is usually simpler for APIs.",
h:"Minimal API JSON body expect karta hai; form data bheja to bind nahi hoga. .NET 8 mein [FromForm] se form binding hoti hai, lekin antiforgery token chahiye. API hai to client se JSON bhejna aasaan hai.",
c:`builder.Services.AddAntiforgery();
var app = builder.Build();
app.UseAntiforgery();

app.MapPost("/api/feedback", ([FromForm] FeedbackForm form) => TypedResults.Ok());`,
f:["What status code means wrong content type? (415 Unsupported Media Type.)","Why does form binding require antiforgery? (Browsers send forms cross-site with cookies, so CSRF is possible.)"],
tip:".NET 8 version detail aur antiforgery ka reason — dono bolne se answer complete lagta hai."}
],
coding:[
{t:"C61 · Minimal API CRUD with validation via endpoint filter",p:"Build Minimal API endpoints under <code>/api/applications</code> (list with paging, get by id, create, update, delete) using <code>MapGroup</code> and <code>TypedResults</code>. Write a reusable generic endpoint filter <code>ValidationFilter&lt;T&gt;</code> that validates DataAnnotations on the request DTO and returns <code>400 ValidationProblem</code>. Assume an <code>IApplicationRepository</code> exists.",hint:"ctx.Arguments.OfType&lt;T&gt;() se DTO nikalo, Validator.TryValidateObject chalao. Multiple return types ke liye Results&lt;...&gt; return type.",
sol:{code:`using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http.HttpResults;

public sealed class ApplicationRequest
{
    [Required, StringLength(100)]          public string ApplicantName { get; init; } = "";
    [Required, RegularExpression("^[0-9]{6}$", ErrorMessage = "PIN code must be 6 digits")]
                                           public string PinCode { get; init; } = "";
    [Range(1, 100000)]                     public decimal PlotAreaSqm { get; init; }
}

public sealed class ValidationFilter<T> : IEndpointFilter where T : class
{
    public async ValueTask<object?> InvokeAsync(EndpointFilterInvocationContext ctx, EndpointFilterDelegate next)
    {
        var model = ctx.Arguments.OfType<T>().FirstOrDefault();
        if (model is null)
            return TypedResults.Problem("Request body is required.", statusCode: 400);

        var results = new List<ValidationResult>();
        if (!Validator.TryValidateObject(model, new ValidationContext(model), results, validateAllProperties: true))
        {
            var errors = results
                .SelectMany(r => r.MemberNames.DefaultIfEmpty(""), (r, member) => (member, msg: r.ErrorMessage ?? "Invalid"))
                .GroupBy(x => x.member)
                .ToDictionary(g => g.Key, g => g.Select(x => x.msg).ToArray());
            return TypedResults.ValidationProblem(errors);
        }
        return await next(ctx);
    }
}

public static class ApplicationEndpoints
{
    public static RouteGroupBuilder MapApplicationEndpoints(this IEndpointRouteBuilder routes)
    {
        var g = routes.MapGroup("/api/applications").WithTags("Applications").RequireAuthorization();

        g.MapGet("/", async (IApplicationRepository repo, int page = 1, int pageSize = 20) =>
            TypedResults.Ok(await repo.ListAsync(Math.Max(page, 1), Math.Clamp(pageSize, 1, 100))));

        g.MapGet("/{id:int}", async Task<Results<Ok<ApplicationDto>, NotFound>> (int id, IApplicationRepository repo) =>
            await repo.GetAsync(id) is { } dto ? TypedResults.Ok(dto) : TypedResults.NotFound());

        g.MapPost("/", async (ApplicationRequest req, IApplicationRepository repo) =>
        {
            var created = await repo.CreateAsync(req);
            return TypedResults.Created($"/api/applications/{created.Id}", created);
        }).AddEndpointFilter<ValidationFilter<ApplicationRequest>>();

        g.MapPut("/{id:int}", async Task<Results<NoContent, NotFound>> (int id, ApplicationRequest req, IApplicationRepository repo) =>
            await repo.UpdateAsync(id, req) ? TypedResults.NoContent() : TypedResults.NotFound())
         .AddEndpointFilter<ValidationFilter<ApplicationRequest>>();

        g.MapDelete("/{id:int}", async Task<Results<NoContent, NotFound>> (int id, IApplicationRepository repo) =>
            await repo.DeleteAsync(id) ? TypedResults.NoContent() : TypedResults.NotFound())
         .RequireAuthorization("AdminOnly");

        return g;
    }
}

// Program.cs
// app.MapApplicationEndpoints();`,expl:"<p><b>Complexity:</b> validation is O(number of properties) per request; paging is clamped so a client can't request 1 million rows.</p><p><b>Common mistakes:</b> forgetting explicit <code>Results&lt;…&gt;</code> return types when a lambda returns two different TypedResults (compile error), returning entities instead of DTOs, no paging limit, returning 200 instead of 201 + Location on create, and putting validation inside every handler instead of one filter. DataAnnotations on <code>init</code> properties are validated fine; for records with positional parameters use <code>[property: Required]</code>.</p><p><b>How to present:</b> \"One group for shared conventions (auth, tags), TypedResults for testability and OpenAPI, and one generic endpoint filter for validation, attached per endpoint.\" Mention alternatives: FluentValidation inside the filter, and built-in Minimal API validation added in .NET 10.</p><p class=\"note\">Hinglish: Group se common settings ek baar, TypedResults se pakka return type, aur ek generic filter se saare DTOs ki validation. Handler sirf business kaam kare.</p>"}},
{t:"C62 · Action filter that validates and logs",p:"Write an async <b>action filter</b> for MVC controllers that: (1) if <code>ModelState</code> is invalid, logs a warning with the action name and error fields and returns 400 ValidationProblemDetails; (2) rejects null action arguments for body parameters; (3) logs the action's duration and outcome (success or exception). Register it globally with DI. Explain how it interacts with <code>[ApiController]</code>.",hint:"IAsyncActionFilter: next() se pehle validation (context.Result set karke return = short-circuit), next() ke baad executed.Exception check.",
sol:{code:`public sealed class ValidateAndLogFilter(ILogger<ValidateAndLogFilter> logger) : IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        string action = context.ActionDescriptor.DisplayName ?? "unknown";

        // (2) null body arguments, e.g. empty or malformed JSON
        var nullBody = context.ActionDescriptor.Parameters
            .Where(p => p.BindingInfo?.BindingSource == BindingSource.Body)
            .FirstOrDefault(p => !context.ActionArguments.TryGetValue(p.Name, out var v) || v is null);
        if (nullBody is not null)
            context.ModelState.AddModelError(nullBody.Name, "Request body is required.");

        // (1) invalid model -> 400 and short-circuit
        if (!context.ModelState.IsValid)
        {
            var fields = context.ModelState.Where(kv => kv.Value!.Errors.Count > 0).Select(kv => kv.Key);
            logger.LogWarning("Validation failed for {Action}. Fields: {Fields}", action, string.Join(",", fields));
            context.Result = new BadRequestObjectResult(new ValidationProblemDetails(context.ModelState)
            {
                Status = StatusCodes.Status400BadRequest,
                Extensions = { ["traceId"] = context.HttpContext.TraceIdentifier }
            });
            return;                                         // action never runs
        }

        // (3) timing + outcome
        long start = Stopwatch.GetTimestamp();
        ActionExecutedContext executed = await next();
        double ms = Stopwatch.GetElapsedTime(start).TotalMilliseconds;

        if (executed.Exception is not null && !executed.ExceptionHandled)
            logger.LogError(executed.Exception, "{Action} failed after {ElapsedMs:0} ms", action, ms);
        else
            logger.LogInformation("{Action} completed in {ElapsedMs:0} ms with {ResultType}",
                action, ms, executed.Result?.GetType().Name);
    }
}

// Program.cs
builder.Services.AddControllers(o => o.Filters.Add<ValidateAndLogFilter>())   // created via DI
    .ConfigureApiBehaviorOptions(o => o.SuppressModelStateInvalidFilter = true); // let our filter own the 400`,expl:"<p><b>Complexity:</b> O(parameters + ModelState entries) per request, negligible.</p><p><b>Interaction with [ApiController]:</b> its built-in <code>ModelStateInvalidFilter</code> runs before user action filters and returns 400 first, so your invalid-state branch would never execute. Either suppress it (as above) so this filter owns validation responses and logging, or keep it and let this filter only log timing. Don't have both silently competing.</p><p><b>Common mistakes:</b> logging the full model (PII), forgetting <code>return</code> after setting <code>context.Result</code> (then calling <code>next()</code> throws or runs the action anyway), implementing both sync and async interfaces (only the async one is called), and making the filter an attribute that needs constructor DI (use a global filter, <code>ServiceFilter</code> or <code>TypeFilter</code>).</p><p><b>How to present:</b> \"Before next = guard, set Result to short-circuit; after next = observe outcome. Registered globally so DI provides the logger.\"</p><p class=\"note\">Hinglish: next() se pehle darwaze pe check, galat ho to wahi se 400 lauta do. next() ke baad dekho kitna time laga aur exception aaya ya nahi. [ApiController] ka apna filter pehle chalta hai, yeh yaad rakho.</p>"}}],
sql:{schema:`-- DB2 LUW · structured log table written by a log sink
CREATE TABLE APP_LOG (
  LOG_ID           BIGINT NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  LOGGED_AT        TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP,
  LOG_LEVEL        VARCHAR(12) NOT NULL,     -- Debug, Information, Warning, Error, Critical
  CATEGORY         VARCHAR(200) NOT NULL,    -- e.g. Portal.Payments.PaymentService
  MESSAGE_TEMPLATE VARCHAR(500) NOT NULL,
  MESSAGE          VARCHAR(2000) NOT NULL,
  CORRELATION_ID   VARCHAR(64),
  APPLICATION_ID   INTEGER,                  -- promoted property for fast filtering
  EXCEPTION_TEXT   CLOB(1M)
);
CREATE INDEX IX_APPLOG_CORR  ON APP_LOG (CORRELATION_ID, LOGGED_AT, LOG_ID);
CREATE INDEX IX_APPLOG_TIME  ON APP_LOG (LOGGED_AT, LOG_LEVEL);`,
items:[
{t:"S61 · All logs for one correlation id, in order",p:"Support gives you a correlation id from a user's error screen. Return every log line for it in chronological order, with the milliseconds elapsed since the previous line, so you can see where time was spent.",
sol:{code:`-- DB2 LUW
SELECT LOG_ID,
       LOGGED_AT,
       LOG_LEVEL,
       CATEGORY,
       MESSAGE,
       TIMESTAMPDIFF(1, CHAR(LOGGED_AT - LAG(LOGGED_AT) OVER (ORDER BY LOGGED_AT, LOG_ID))) / 1000
           AS MS_SINCE_PREVIOUS,              -- 1 = microseconds; NULL for the first row
       CASE WHEN EXCEPTION_TEXT IS NOT NULL THEN 'Y' ELSE 'N' END AS HAS_EXCEPTION
FROM APP_LOG
WHERE CORRELATION_ID = ?                       -- parameter marker
ORDER BY LOGGED_AT, LOG_ID;`,expl:"<p><b>Approach:</b> an equality filter on <code>CORRELATION_ID</code> served by the composite index <code>(CORRELATION_ID, LOGGED_AT, LOG_ID)</code>, which also satisfies the ORDER BY without a sort. <code>LAG</code> gives the previous timestamp; <code>TIMESTAMPDIFF(1, CHAR(ts2 - ts1))</code> returns microseconds (TIMESTAMPDIFF is an estimate for month/year units, but for sub-second gaps within one request it's fine).</p><p><b>Gotchas:</b> <code>LOG_ID</code> is the tie-breaker when several lines share a timestamp; without it the order can flip between runs. The first row's gap is NULL. Don't fetch the CLOB unless needed: here we only flag it. If logs come from several servers, clock skew can make gaps slightly negative.</p><p><b>How to present:</b> \"Index on correlation id + time, tie-breaker for stable order, LAG to spot the slow step.\"</p><p class=\"note\">Hinglish: Ek correlation id = ek request ki poori kahani. Time ke order mein lagao, LAG se pichhli line se gap nikalo — jahan bada gap, wahi slow step.</p>"}},
{t:"S62 · Pivot log counts by level per day",p:"For the last 14 days, show one row per day with columns for Information, Warning, Error and Critical counts and a total, newest day first. Days without logs may be skipped.",
sol:{code:`-- DB2 LUW
SELECT DATE(LOGGED_AT) AS LOG_DATE,
       SUM(CASE WHEN LOG_LEVEL = 'Information' THEN 1 ELSE 0 END) AS INFO_CNT,
       SUM(CASE WHEN LOG_LEVEL = 'Warning'     THEN 1 ELSE 0 END) AS WARN_CNT,
       SUM(CASE WHEN LOG_LEVEL = 'Error'       THEN 1 ELSE 0 END) AS ERROR_CNT,
       SUM(CASE WHEN LOG_LEVEL = 'Critical'    THEN 1 ELSE 0 END) AS CRITICAL_CNT,
       COUNT(*)                                                   AS TOTAL_CNT
FROM APP_LOG
WHERE LOGGED_AT >= TIMESTAMP(CURRENT DATE - 13 DAYS)   -- today + previous 13 days
GROUP BY DATE(LOGGED_AT)
ORDER BY LOG_DATE DESC;`,expl:"<p><b>Approach:</b> conditional aggregation is DB2's portable pivot (there's no PIVOT keyword like SQL Server's). The range predicate is on the raw column, so the <code>LOGGED_AT</code> index can be used; writing <code>WHERE DATE(LOGGED_AT) &gt;= …</code> would wrap the column in a function and usually prevent index use.</p><p><b>Gotchas:</b> level names must match exactly what the sink writes (case-sensitive comparison); if unsure, compare on <code>UPPER(LOG_LEVEL)</code>. Days with zero logs don't appear; to show them, LEFT JOIN from a generated calendar (a recursive CTE of dates). <code>TOTAL_CNT</code> also counts Debug/Trace rows, so it can exceed the sum of the four columns.</p><p><b>How to present:</b> \"SUM(CASE) per level, sargable date filter, and mention the calendar-table trick for missing days.\"</p><p class=\"note\">Hinglish: Har level ke liye ek SUM(CASE) column — yahi DB2 ka pivot hai. Date filter column pe seedha lagao taaki index kaam kare.</p>"}}]},
yourTurn:["Why is _logger.LogInformation($\"User {id} logged in\") considered a mistake?","List the MVC filter types in execution order and say where model binding happens.","When would you choose a resource filter over an action filter?","What does TypedResults give you that Results does not?","Scenario: your custom action filter's invalid-ModelState branch never runs, but clients still get a 400 with a different JSON shape. Explain and fix."],
yourTurnAns:["Interpolation produces a fixed string: structured properties are lost, messages can't be grouped by template, and the string is built even when Information is disabled. Use a template with arguments instead.","Authorization, resource, then model binding, then action filters around the action, exception filters for unhandled exceptions, and result filters around result execution.","When you need to run before model binding or wrap the whole rest of the pipeline, such as caching a response or rejecting large or unsupported requests early.","Concrete return types (like Ok<T>, NotFound), so handlers are unit-testable without executing the result, and OpenAPI metadata is inferred automatically.","[ApiController] adds a ModelStateInvalidFilter that runs before user action filters and returns its own 400. Either set SuppressModelStateInvalidFilter = true so your filter handles it, or customise InvalidModelStateResponseFactory and drop your branch."],
revision:["ILogger<T> category = full type name; set minimum levels per category in Logging:LogLevel.","Use message templates, never interpolation, for structured logs.","LoggerMessage source generator (.NET 6+) makes hot-path logging cheap.","BeginScope adds properties like CorrelationId to every log in a block.","Serilog sits behind ILogger and adds sinks, enrichers and request logging.","Never log tokens, passwords or full ID numbers; log identifiers and mask.","Filter order: authorization → resource → model binding → action → exception → result.","[ApiController] returns automatic 400 ValidationProblemDetails before your filters run.","Uniqueness belongs in a DB2 unique constraint; map SQLCODE -803 to 409.","Minimal APIs (.NET 6): MapGroup, TypedResults and endpoint filters arrived in .NET 7."]};
