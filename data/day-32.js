/* Day 32 */
DAYS[32]={title:"Identity, JWT, policies, CORS",week:"Week 5 · ASP.NET Core",
chips:["ASP.NET Core Identity","Cookie vs JWT bearer","Claims & policies","Requirements & handlers","Refresh tokens & OIDC","CORS credentials & antiforgery"],
concepts:`
<h2>Day 31 recap (2 minute)</h2>
<ul><li>Structured logging: message templates with named placeholders, never string interpolation.</li><li>Scopes attach CorrelationId to every log line; Serilog adds sinks and enrichers behind ILogger.</li><li>Filter order: authorization → resource → model binding → action → exception → result.</li><li>Minimal APIs (.NET 6) with route groups, TypedResults and endpoint filters (.NET 7).</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Authentication vs authorization</h3>
<p><b>Authentication</b> = "tum kaun ho?" (cookie ya token padh ke <code>HttpContext.User</code> banana). <b>Authorization</b> = "tumhe yeh karne ki ijazat hai?" (roles, policies). MVC 5 mein Forms Authentication / OWIN cookie middleware tha; Core mein <code>AddAuthentication</code> + <b>schemes</b> (Cookies, JwtBearer, OpenIdConnect).</p>
<h3>Claims</h3>
<p>User ki pehchaan <b>claims</b> ka set hai: name, role, district, employee id. <b>Analogy:</b> Sarkari ID card. Card pe naam, designation, district likha hai (claims). Gate pe guard card dekhta hai (authentication), aur record room ka babu decide karta hai ki "is district ka officer is file ko dekh sakta hai ya nahi" (authorization policy).</p>
<h3>Cookie vs JWT</h3>
<ul><li><b>Cookie:</b> server-rendered MVC/Razor apps, browser automatically bhejta hai, antiforgery chahiye.</li><li><b>JWT bearer:</b> APIs, mobile apps, service-to-service; header mein <code>Authorization: Bearer ...</code>; stateless, isliye revoke karna mushkil, expiry chhoti rakho aur refresh token use karo.</li></ul>
<h3>Role vs policy</h3>
<p><code>[Authorize(Roles = "Admin")]</code> simple hai, lekin real rules ("same district ka officer", "senior se upar", "18+ applicant") ke liye <b>policy</b> banao: requirement + handler. Jab rule data pe depend kare (yeh application kis district ki hai), to <b>resource-based authorization</b> with <code>IAuthorizationService</code>.</p>
<h3>CORS aur antiforgery</h3>
<p>CORS browser ko batata hai ki doosre origin (jaise Angular app) se aayi request allow hai. Cookies ke saath CORS chahiye to specific origin + <code>AllowCredentials()</code>; <code>AllowAnyOrigin</code> ke saath credentials allowed nahi. Antiforgery (CSRF protection) cookie-based apps ke liye zaroori hai, kyunki browser cookie apne aap bhej deta hai.</p>`,
qa:[
{t:"What does ASP.NET Core Identity give you, and how does it compare with Membership or ASP.NET Identity in MVC 5?",s:0,
a:"ASP.NET Core Identity is a membership system for apps that store their own users: user and role stores, usually on EF Core, password hashing with PBKDF2, lockout, two-factor authentication, email confirmation, password reset tokens and claims management. By default it signs users in with a cookie. In MVC 5 you had the old Membership provider or ASP.NET Identity 2 on OWIN; Core Identity is the successor with a similar model but built on DI and the Core auth stack. .NET 8 added MapIdentityApi for token-style endpoints for SPAs and mobile clients.",
h:"Identity = ready-made user management: register, login, password hash, lockout, 2FA. Khud ka password hashing kabhi mat likho. Agar organisation ka central login (SSO) hai to Identity ki jagah OpenID Connect use hota hai.",
f:["Does Identity work with DB2? (The stores are pluggable; you need an EF Core provider or a custom IUserStore.)","When would you not use Identity? (When users log in through an external IdP such as a state SSO.)"],
tip:"\"Never roll your own password hashing\" line zaroor bolo. .NET 8 ka MapIdentityApi bonus hai."},
{t:"How does AddAuthentication work with schemes, and what are Challenge and Forbid?",s:0,
a:"AddAuthentication registers authentication services and a default scheme; each handler, like Cookies, JwtBearer or OpenIdConnect, is a named scheme. UseAuthentication runs the default scheme's authenticate step to build HttpContext.User. When authorization fails for an anonymous user, the scheme issues a Challenge: a cookie scheme redirects to the login page, a JWT scheme returns 401 with a WWW-Authenticate header. When an authenticated user lacks permission, it issues Forbid: 403, or a redirect to an access-denied page for cookies.",
h:"Scheme = login ka tareeka. Challenge = \"pehle login karo\" (401 ya login page). Forbid = \"login to ho, lekin ijazat nahi\" (403). 401 aur 403 ka fark yahin se aata hai.",
c:`builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(o => { o.LoginPath = "/Account/Login"; o.AccessDeniedPath = "/Account/Denied"; })
    .AddJwtBearer("Api", o => { /* token validation */ });`,
f:["Why might an API return a 302 to the login page instead of 401? (The cookie scheme is the default for API calls.)","What is a policy scheme? (A virtual scheme that forwards to another based on the request.)"],
tip:"401 vs 403 ka fark Challenge vs Forbid se jod ke bolo — clear understanding dikhti hai."},
{t:"Cookie authentication vs JWT bearer: when do you use which?",s:0,
a:"Cookies fit server-rendered apps and same-site SPAs: the browser stores and sends them automatically, they can be HttpOnly so JavaScript can't read them, and sessions can be revoked server-side, but they need antiforgery protection and don't suit non-browser clients. JWT bearer tokens fit APIs consumed by mobile apps, other services or third parties: they're self-contained and stateless, so they scale easily, but they're hard to revoke before expiry. So I use cookies for MVC portals and JWT for public or cross-service APIs.",
h:"Browser wala portal = cookie (HttpOnly, CSRF protection ke saath). Mobile app ya doosri service = JWT. JWT stateless hai isliye scale karta hai, lekin beech mein cancel karna mushkil.",
f:["Is a JWT encrypted? (Usually not; it's signed. Anyone can decode the payload.)","Can cookies hold a JWT? (Yes; that's common in the backend-for-frontend pattern.)"],
tip:"Trade-offs dono taraf bolo; \"JWT is always better\" wala answer weak lagta hai."},
{t:"Your Angular SPA stores the JWT in localStorage. A security review flags it. What would you propose?",s:1,
a:"Anything in localStorage is readable by any JavaScript on the page, so a single XSS bug lets an attacker steal the token and use it from anywhere until it expires. Options are: keep access tokens short-lived and in memory only, with a refresh token in an HttpOnly, Secure, SameSite cookie; or better, adopt a backend-for-frontend, where the ASP.NET Core server handles the OIDC login, keeps tokens server-side and gives the browser only an HttpOnly session cookie, with antiforgery protection. Either way, a strong Content Security Policy reduces XSS risk.",
h:"localStorage mein token = XSS hua to token chori. Behtar: token memory mein aur refresh token HttpOnly cookie mein, ya BFF pattern jisme token server pe rehta hai aur browser ko sirf cookie milti hai.",
f:["What does HttpOnly prevent? (JavaScript access to the cookie.)","Does BFF reintroduce CSRF? (Yes, so antiforgery and SameSite cookies are needed.)"],
tip:"XSS se token theft ka risk clearly bolo, phir 2 options. Security reviewer jaisa socho."},
{t:"What are claims, and how do you add extra claims like district from your DB2 database after login?",s:0,
a:"A claim is a statement about the user, like name, role or district, issued by a trusted party. HttpContext.User is a ClaimsPrincipal containing one or more ClaimsIdentity objects. To add app-specific claims, I can add them when issuing the cookie or token at login, or implement IClaimsTransformation, which runs on each authenticated request and can enrich the principal, for example by loading the officer's district from DB2. Because it runs per request, I cache the lookup and make it idempotent so claims aren't duplicated.",
h:"Claims = ID card pe likhi baatein. Login ke waqt daal do, ya IClaimsTransformation se har request pe DB se laake jod do. Har request pe DB hit mehenga hai, isliye cache karo.",
c:`public class DistrictClaimsTransformation(IOfficerRepository repo) : IClaimsTransformation
{
    public async Task<ClaimsPrincipal> TransformAsync(ClaimsPrincipal principal)
    {
        if (principal.HasClaim(c => c.Type == "district")) return principal;   // idempotent
        var id = principal.FindFirstValue(ClaimTypes.NameIdentifier);
        var district = id is null ? null : await repo.GetDistrictAsync(id);    // cache inside repo
        if (district is not null)
            ((ClaimsIdentity)principal.Identity!).AddClaim(new Claim("district", district));
        return principal;
    }
}`,
f:["Why keep tokens small? (They travel with every request; large tokens hit header limits.)","Where would you put rapidly changing permissions? (Look them up server-side, not in a long-lived token.)"],
tip:"Idempotent + cache — yeh do practical points batate hain ki aapne yeh production mein socha hai."},
{t:"Role-based vs policy-based authorization: what's the difference?",s:0,
a:"Role-based authorization checks whether the user is in a role, using Authorize with Roles; it's simple but rules get scattered and roles multiply, like DistrictAdmin, SeniorDistrictAdmin and so on. Policy-based authorization names a rule, such as CanApproveAllotment, and defines it centrally from requirements: roles, claims, or custom logic in handlers. Controllers just reference the policy name, so changing the rule doesn't touch every controller. Roles still work inside policies; policies are the more flexible abstraction.",
h:"Roles = \"Admin hai ya nahi\". Policy = \"approve karne ka niyam\", jisme role, claim ya custom logic kuch bhi ho sakta hai. Rule badla to sirf ek jagah change.",
c:`builder.Services.AddAuthorization(o =>
{
    o.AddPolicy("CanApproveAllotment", p => p
        .RequireRole("Officer", "Admin")
        .RequireClaim("designation", "Tehsildar", "SDM"));
});

[Authorize(Policy = "CanApproveAllotment")]
public IActionResult Approve(int id) => Ok();`,
f:["How do you set a default policy for all endpoints? (FallbackPolicy or RequireAuthorization on a group.)","Are multiple [Authorize] attributes AND or OR? (AND: all must pass.)"],
tip:"\"Central rule, controllers just name it\" — maintainability ka angle bolo."},
{t:"How do custom requirements and handlers work, and what happens with multiple handlers?",s:0,
a:"A requirement is a simple class implementing IAuthorizationRequirement that holds the rule's data, such as a minimum age. A handler derives from AuthorizationHandler of that requirement and calls context.Succeed when the rule is met. A policy can include several requirements, and all must succeed. A single requirement can have several handlers; it succeeds if any handler succeeds, unless a handler calls context.Fail, which fails it regardless. Handlers are registered in DI, so they can use repositories or services.",
h:"Requirement = niyam ka data. Handler = niyam check karne wala. Kai requirements = sab pass hone chahiye (AND). Ek requirement ke kai handlers = koi ek pass kare to chalega (OR), jab tak kisi ne Fail na kiya ho.",
c:`public record MinimumServiceYearsRequirement(int Years) : IAuthorizationRequirement;

public class ServiceYearsHandler : AuthorizationHandler<MinimumServiceYearsRequirement>
{
    protected override Task HandleRequirementAsync(AuthorizationHandlerContext ctx, MinimumServiceYearsRequirement req)
    {
        if (int.TryParse(ctx.User.FindFirst("service_years")?.Value, out var y) && y >= req.Years)
            ctx.Succeed(req);
        return Task.CompletedTask;
    }
}
builder.Services.AddSingleton<IAuthorizationHandler, ServiceYearsHandler>();`,
f:["Should a handler throw when the rule fails? (No, just don't call Succeed; throwing is for real errors.)","What lifetime should handlers have? (Depends on dependencies; scoped if they use DbContext.)"],
tip:"AND vs OR semantics — yahi is sawaal ka tricky part hai."},
{t:"An officer from Jaipur can open applications from Kota by changing the ID in the URL. How do you fix it?",s:1,
a:"That's an insecure direct object reference: the action checks that the user is an officer but not that the specific record belongs to their district. A static policy can't know the record, so I use resource-based authorization: load the application, then call IAuthorizationService.AuthorizeAsync with the user, the application and a SameDistrict policy, and return Forbid or NotFound if it fails. For lists, I also filter the query by the user's district so other records never load. Then I'd add tests and check other endpoints for the same pattern.",
h:"URL mein ID badal ke doosre district ki file dekh lena = IDOR. [Authorize] sirf role dekhta hai, record nahi. Record load karo, phir IAuthorizationService se \"same district?\" check karo. List queries mein bhi district filter lagao.",
c:`var app = await _repo.GetAsync(id);
if (app is null) return NotFound();

var result = await _authz.AuthorizeAsync(User, app, "SameDistrict");
if (!result.Succeeded) return Forbid();     // or NotFound() to avoid revealing existence

return View(app);`,
f:["Why might you return 404 instead of 403? (To avoid confirming that the record exists.)","Can GUIDs instead of integer IDs fix this? (They make guessing harder but are not authorization.)"],
tip:"IDOR naam lo aur \"GUID is not security\" bolo. Government data mein yeh sabse common audit finding hai."},
{t:"The API returns 401 even though the client sends a token that looks valid. How do you troubleshoot?",s:1,
a:"I'd enable JwtBearer events or debug logging for Microsoft.AspNetCore.Authentication to see the actual failure reason. Common causes: the issuer or audience in the token doesn't match ValidIssuer or ValidAudience; the signing key differs between issuer and API, often a different environment's key; the token expired, possibly due to server clock differences; the header is missing the Bearer prefix; the JWT scheme isn't the default and the endpoint doesn't specify it; or UseAuthentication is missing or in the wrong order. Decoding the token in a safe local tool helps compare claims.",
h:"401 = token reject hua. Kaaran mostly: issuer/audience mismatch, galat signing key, expiry, \"Bearer \" prefix missing, ya middleware order. OnAuthenticationFailed event mein exception log karo, asli wajah wahi milegi.",
c:`.AddJwtBearer(o =>
{
    o.Events = new JwtBearerEvents
    {
        OnAuthenticationFailed = ctx =>
        {
            ctx.HttpContext.RequestServices.GetRequiredService<ILogger<Program>>()
               .LogWarning(ctx.Exception, "JWT rejected");
            return Task.CompletedTask;
        }
    };
});`,
f:["Where should you decode production tokens? (Locally or with trusted tooling, never paste them into random websites.)","What does ClockSkew default to? (Five minutes.)"],
tip:"Pehle logs/events, phir checklist. Random guess mat karo."},
{t:"Authentication succeeds but [Authorize(Roles = \"Admin\")] returns 403 although the token contains role Admin. Why?",s:1,
a:"Usually it's claim-type mapping. By default the JWT handler maps short claim names like role to long ClaimTypes URIs, and the role check uses the identity's RoleClaimType. If the token uses a different claim name, like roles from some identity providers, or if MapInboundClaims is turned off but RoleClaimType still expects the long URI, IsInRole returns false and you get 403. The fix is to align them: set TokenValidationParameters.RoleClaimType to the claim the token actually uses, and NameClaimType similarly.",
h:"Token mein \"role\" likha hai, lekin ASP.NET kisi aur naam ke claim mein role dhoondh raha hai. RoleClaimType ko token ke actual claim naam se match karo. Roles ka case (Admin vs admin) bhi check karo.",
c:`o.MapInboundClaims = false;                   // keep claim names as in the token
o.TokenValidationParameters = new TokenValidationParameters
{
    // ...
    RoleClaimType = "role",                  // or "roles" for some identity providers
    NameClaimType = "name"
};`,
f:["Is the role comparison case-sensitive? (Yes, IsInRole compares exactly by default.)","How do you print the claims the server sees? (A temporary endpoint returning User.Claims in Development.)"],
tip:"401 vs 403 ka fark pehle bolo (authenticated hai, authorized nahi), phir claim mapping."},
{t:"How do refresh tokens work, and how would you store and rotate them safely?",s:0,
a:"Access tokens stay short-lived, say 10 to 15 minutes. At login the server also issues a refresh token: a long random value, not a JWT necessarily, stored server-side as a hash with user, expiry and device info. When the access token expires, the client sends the refresh token to a refresh endpoint, which validates it, issues a new access token and a new refresh token, and invalidates the old one. That's rotation. If an already-used refresh token appears again, I treat it as theft and revoke the whole token family. Logout and password change revoke them too.",
h:"Access token = chhoti expiry wala pass. Refresh token = naya pass lene ki parchi, server pe hash karke rakhi. Har baar parchi badlo (rotation); purani parchi dobara aaye to chori samjho aur sab cancel.",
f:["Why hash refresh tokens in the DB? (A DB leak shouldn't give usable tokens.)","Where should a browser client keep the refresh token? (HttpOnly, Secure, SameSite cookie scoped to the refresh path.)"],
tip:"Rotation + reuse detection bolna senior level answer hai; sirf \"refresh token se naya token\" basic hai."},
{t:"A user was deactivated, but their JWT still works for the next hour. What can you do?",s:1,
a:"JWTs are validated locally by signature and expiry, so the API doesn't know about deactivation until the token expires. Options: keep access tokens short-lived and revoke the refresh token immediately, so access ends within minutes; maintain a deny-list of token IDs, the jti claim, or a per-user security stamp checked on each request, cached in memory or Redis; or for high-risk actions, check the user's active status in the database. It's a trade-off between statelessness and immediacy, and for a government portal I'd keep tokens short and check status on sensitive operations.",
h:"JWT ek baar jaari hua to expiry tak valid hai, server ko pata hi nahi user band hua. Chhoti expiry + refresh revoke + zaroorat ho to deny-list ya security stamp check.",
c:`o.Events = new JwtBearerEvents
{
    OnTokenValidated = async ctx =>
    {
        var users = ctx.HttpContext.RequestServices.GetRequiredService<IUserStatusCache>();
        var userId = ctx.Principal!.FindFirstValue("sub");
        if (userId is null || !await users.IsActiveAsync(userId))
            ctx.Fail("User is deactivated");
    }
};`,
f:["What is the jti claim? (A unique token ID, useful for deny-lists.)","Does a deny-list make JWT stateful? (Partly; it's a deliberate trade-off.)"],
tip:"Trade-off clearly bolo: stateless vs instant revocation. Ek hi \"sahi\" answer nahi hai."},
{t:"Give an overview of OpenID Connect and external login providers in ASP.NET Core.",s:0,
a:"OpenID Connect is an identity layer on top of OAuth 2.0. The app redirects the user to an identity provider, such as Entra ID, a state SSO or Google, which authenticates them and returns an authorization code; the app exchanges it, using PKCE, for an ID token that says who the user is and optionally an access token for calling APIs. In ASP.NET Core, AddOpenIdConnect handles this flow and usually signs the user into a local cookie. For APIs, AddJwtBearer with Authority set validates access tokens using the provider's published signing keys.",
h:"OIDC = login kisi bharosemand provider (SSO) se karwao, app ko password dekhna hi nahi padta. ID token = user kaun hai; access token = API call karne ki chaabi.",
c:`builder.Services.AddAuthentication(o =>
{
    o.DefaultScheme = CookieAuthenticationDefaults.AuthenticationScheme;
    o.DefaultChallengeScheme = OpenIdConnectDefaults.AuthenticationScheme;
})
.AddCookie()
.AddOpenIdConnect(o =>
{
    o.Authority = builder.Configuration["Oidc:Authority"];
    o.ClientId = builder.Configuration["Oidc:ClientId"];
    o.ClientSecret = builder.Configuration["Oidc:ClientSecret"];   // from secrets
    o.ResponseType = "code";                                       // authorization code + PKCE
    o.SaveTokens = true;
});`,
f:["ID token vs access token? (ID token is for the client app; access token is for the API.)","Why use the authorization code flow with PKCE? (Tokens are not exposed in the browser URL; PKCE stops code interception.)"],
tip:"OAuth = authorization, OIDC = authentication on top. Yeh ek line confusion door karti hai."},
{t:"How do you configure CORS policies correctly, especially with credentials?",s:0,
a:"I define named policies listing exact origins, methods and headers, and apply them globally with UseCors or per endpoint with RequireCors or the EnableCors attribute. If the browser must send cookies or other credentials, the policy needs AllowCredentials and specific origins; AllowAnyOrigin with AllowCredentials is rejected because it would let any site make authenticated calls. Origins should come from configuration per environment, and preflight results can be cached with SetPreflightMaxAge. Remember CORS isn't server security; it only controls what browsers allow.",
h:"CORS = browser ko permission slip. Cookies bhejni hain to exact origin + AllowCredentials; \"*\" ke saath credentials kabhi nahi. Origins config se lo, har environment ka alag.",
c:`var origins = builder.Configuration.GetSection("Cors:Origins").Get<string[]>() ?? [];
builder.Services.AddCors(o => o.AddPolicy("Portal", p => p
    .WithOrigins(origins)                  // e.g. https://citizen.portal.gov.in
    .WithMethods("GET", "POST", "PUT")
    .WithHeaders("Content-Type", "Authorization", "X-Correlation-ID")
    .AllowCredentials()
    .SetPreflightMaxAge(TimeSpan.FromMinutes(10))));
app.UseCors("Portal");`,
f:["Does CORS stop Postman or curl? (No, only browsers enforce it.)","Which response header carries the allowed origin? (Access-Control-Allow-Origin.)"],
tip:"\"AllowAnyOrigin + AllowCredentials not allowed\" aur \"CORS is not security\" — dono bolo."},
{t:"The SPA on a different domain calls the API with cookies, but the cookie is never sent and requests are anonymous. What do you check?",s:1,
a:"Three layers. Client: the request must opt in, with withCredentials true in Angular HttpClient or credentials include in fetch. Server CORS: the policy needs the exact origin and AllowCredentials, and the response must not use a wildcard origin. Cookie: for cross-site requests, the cookie must be SameSite=None and Secure, so HTTPS is required; many browsers also restrict third-party cookies, so the long-term fix is often to host the SPA and API under the same site, for example via a reverse proxy path, or use the BFF pattern.",
h:"Teen jagah check: client ne withCredentials lagaya? server CORS mein exact origin + AllowCredentials hai? cookie SameSite=None; Secure hai? Browsers third-party cookies block karne lage hain, isliye same-site hosting sabse safe raasta hai.",
c:`builder.Services.ConfigureApplicationCookie(o =>
{
    o.Cookie.SameSite = SameSiteMode.None;            // cross-site requests
    o.Cookie.SecurePolicy = CookieSecurePolicy.Always; // required with SameSite=None
    o.Cookie.HttpOnly = true;
});`,
f:["What's the difference between same-site and same-origin? (Same-site ignores subdomain and port differences within the registrable domain.)","Does SameSite=Lax send cookies on cross-site POST? (No.)"],
tip:"Client, CORS, cookie — teen layers mein answer structure karo."},
{t:"How does antiforgery work in ASP.NET Core, and when do you need it?",s:0,
a:"Antiforgery protects against CSRF, where another site makes the user's browser send an authenticated request using its cookies. The server issues a token in a cookie and expects a matching token in the form or a header; an attacker's site can't read it. In Core, Razor form tag helpers inject the hidden token automatically, and you validate with ValidateAntiForgeryToken or apply AutoValidateAntiforgeryToken globally, which skips safe methods like GET. APIs that use bearer tokens in headers don't need it, because browsers don't attach those automatically. Cookie-authenticated APIs do.",
h:"CSRF = doosri site aapke browser se, aapki cookie ke saath, request bhej deti hai. Antiforgery token wo site padh nahi sakti, isliye request fail. MVC 5 mein @Html.AntiForgeryToken() tha; Core mein form tag helper khud daal deta hai.",
c:`builder.Services.AddControllersWithViews(o =>
    o.Filters.Add(new AutoValidateAntiforgeryTokenAttribute()));   // all unsafe methods

// SPA using cookie auth: send the token in a header
builder.Services.AddAntiforgery(o => o.HeaderName = "X-XSRF-TOKEN");`,
f:["Does SameSite cookie protection replace antiforgery? (It helps a lot, but defence in depth is still recommended.)","Why does GET not need validation? (GET must be safe and not change state.)"],
tip:"\"Bearer token APIs don't need it, cookie APIs do\" — yeh distinction interviewer ko chahiye."}
],
coding:[
{t:"C63 · Policy-based authorization: \"SameDistrict\"",p:"Officers have a <code>district</code> claim. An <code>Application</code> has a <code>District</code> property. Implement a <b>resource-based</b> policy <code>SameDistrict</code>: an officer may view or update an application only if the districts match; users with role <code>StateAdmin</code> may access all districts. Show the requirement, handler(s), registration and usage in a controller action. Compare districts case-insensitively.",hint:"AuthorizationHandler&lt;SameDistrictRequirement, Application&gt;. Controller mein IAuthorizationService.AuthorizeAsync(User, app, \"SameDistrict\"). StateAdmin ke liye alag handler (OR semantics).",
sol:{code:`public sealed class SameDistrictRequirement : IAuthorizationRequirement { }

// Handler 1: officer of the same district
public sealed class SameDistrictHandler
    : AuthorizationHandler<SameDistrictRequirement, Application>
{
    protected override Task HandleRequirementAsync(
        AuthorizationHandlerContext context, SameDistrictRequirement requirement, Application resource)
    {
        var userDistrict = context.User.FindFirst("district")?.Value;
        if (!string.IsNullOrWhiteSpace(userDistrict) &&
            string.Equals(userDistrict, resource.District, StringComparison.OrdinalIgnoreCase))
        {
            context.Succeed(requirement);
        }
        return Task.CompletedTask;           // not calling Succeed = not authorized by this handler
    }
}

// Handler 2: state-level admins can see every district (any handler succeeding is enough)
public sealed class StateAdminHandler
    : AuthorizationHandler<SameDistrictRequirement, Application>
{
    protected override Task HandleRequirementAsync(
        AuthorizationHandlerContext context, SameDistrictRequirement requirement, Application resource)
    {
        if (context.User.IsInRole("StateAdmin")) context.Succeed(requirement);
        return Task.CompletedTask;
    }
}

// Program.cs
builder.Services.AddAuthorization(o =>
    o.AddPolicy("SameDistrict", p => p.RequireAuthenticatedUser()
                                      .AddRequirements(new SameDistrictRequirement())));
builder.Services.AddSingleton<IAuthorizationHandler, SameDistrictHandler>();
builder.Services.AddSingleton<IAuthorizationHandler, StateAdminHandler>();

// Controller
[Authorize(Roles = "Officer,StateAdmin")]
public class ApplicationsController(IApplicationRepository repo, IAuthorizationService authz) : Controller
{
    public async Task<IActionResult> Details(int id)
    {
        var app = await repo.GetAsync(id);
        if (app is null) return NotFound();

        var result = await authz.AuthorizeAsync(User, app, "SameDistrict");
        if (!result.Succeeded) return NotFound();   // don't reveal other districts' records

        return View(app);
    }
}`,expl:"<p><b>Complexity:</b> O(1) per check; the cost is loading the resource, which you need anyway.</p><p><b>Common mistakes:</b> trying to do this with <code>[Authorize(Policy = \"SameDistrict\")]</code> on the action (the attribute has no resource, so a resource-typed handler never runs and the policy fails), checking the district in the view or JavaScript only, comparing with case-sensitive equality, trusting a district sent in the request body instead of the claim, and forgetting list endpoints (filter queries by district too). Handlers that need a DbContext must be registered as scoped.</p><p><b>How to present:</b> \"Static rules go in attributes; data-dependent rules use resource-based authorization. Two handlers for one requirement give OR semantics: same district OR state admin. I return 404 so IDs can't be probed.\"</p><p class=\"note\">Hinglish: Pehle record lao, phir poochho \"kya yeh officer is district ka hai?\". StateAdmin ke liye doosra handler — koi bhi ek handler pass kare to access mil jaata hai.</p>"}},
{t:"C64 · JWT bearer configuration with issuer/audience validation and role claims",p:"Configure an ASP.NET Core (.NET 8) API to validate JWTs issued by your own auth endpoint: validate issuer, audience, lifetime (small clock skew) and signing key; map the <code>role</code> claim so <code>[Authorize(Roles = \"Officer\")]</code> works; read settings from configuration with the key from secrets. Also write the token-issuing method that adds <code>sub</code>, <code>name</code>, <code>district</code> and role claims with a 15-minute expiry.",hint:"TokenValidationParameters mein ValidIssuer/ValidAudience/IssuerSigningKey, MapInboundClaims = false aur RoleClaimType = \"role\". Key kam se kam 256-bit, config/secrets se.",
sol:{code:`public sealed class JwtOptions
{
    [Required] public string Issuer { get; set; } = "";
    [Required] public string Audience { get; set; } = "";
    [Required, MinLength(32)] public string SigningKey { get; set; } = "";   // from secrets/vault
    public int AccessTokenMinutes { get; set; } = 15;
}

// Program.cs
builder.Services.AddOptions<JwtOptions>().BindConfiguration("Jwt").ValidateDataAnnotations().ValidateOnStart();
var jwt = builder.Configuration.GetSection("Jwt").Get<JwtOptions>()!;

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(o =>
    {
        o.MapInboundClaims = false;                    // keep "role", "sub" as-is
        o.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,           ValidIssuer = jwt.Issuer,
            ValidateAudience = true,         ValidAudience = jwt.Audience,
            ValidateLifetime = true,         ClockSkew = TimeSpan.FromMinutes(1),
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.SigningKey)),
            ValidAlgorithms = new[] { SecurityAlgorithms.HmacSha256 },
            RoleClaimType = "role",
            NameClaimType = "name"
        };
    });
builder.Services.AddAuthorization();
builder.Services.AddSingleton<TokenService>();

// Token issuing (called by the login endpoint after verifying credentials)
public sealed class TokenService(IOptions<JwtOptions> options, TimeProvider clock)
{
    public string CreateAccessToken(string userId, string name, string district, IEnumerable<string> roles)
    {
        var o = options.Value;
        var claims = new List<Claim>
        {
            new("sub", userId),
            new("name", name),
            new("district", district),
            new("jti", Guid.NewGuid().ToString("N"))
        };
        claims.AddRange(roles.Select(r => new Claim("role", r)));

        var descriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(claims),
            Issuer = o.Issuer,
            Audience = o.Audience,
            Expires = clock.GetUtcNow().UtcDateTime.AddMinutes(o.AccessTokenMinutes),
            SigningCredentials = new SigningCredentials(
                new SymmetricSecurityKey(Encoding.UTF8.GetBytes(o.SigningKey)), SecurityAlgorithms.HmacSha256)
        };
        return new JsonWebTokenHandler().CreateToken(descriptor);
    }
}

// appsettings.json: "Jwt": { "Issuer": "https://auth.portal.gov.in", "Audience": "portal-api" }
// Secret: Jwt__SigningKey via environment variable or vault`,expl:"<p><b>Complexity:</b> signature validation is a fast HMAC per request; no database call is needed for a valid token (that's also why revocation needs extra design).</p><p><b>Common mistakes:</b> <code>ValidateIssuer/ValidateAudience = false</code> \"to make it work\" (any token signed with the key for another app is then accepted), a short or hard-coded signing key committed to Git, sharing one key across environments, a long expiry with no refresh strategy, large tokens stuffed with permissions, and role-claim mismatch causing 403. Pinning <code>ValidAlgorithms</code> prevents algorithm-confusion tricks.</p><p><b>Production note:</b> if an identity provider issues tokens, don't use a shared symmetric key; set <code>o.Authority</code> and <code>o.Audience</code> and let the handler download the provider's public signing keys (asymmetric RS256/ES256) from its metadata.</p><p><b>How to present:</b> \"Validate all four: issuer, audience, lifetime, signature. Keep the key in a vault, tokens short, and align RoleClaimType with the token.\"</p><p class=\"note\">Hinglish: Chaaron cheezein validate karo — kisne diya, kiske liye diya, kab tak valid, aur signature asli hai ya nahi. Key Git mein kabhi nahi.</p>"}}],
sql:{schema:`-- DB2 LUW
CREATE TABLE APP_USER (
  USER_ID    INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  LOGIN_NAME VARCHAR(60) NOT NULL UNIQUE,
  FULL_NAME  VARCHAR(100) NOT NULL,
  DISTRICT   VARCHAR(50),
  IS_ACTIVE  SMALLINT NOT NULL DEFAULT 1
);
CREATE TABLE APP_ROLE (
  ROLE_ID   INTEGER NOT NULL PRIMARY KEY,
  ROLE_NAME VARCHAR(50) NOT NULL UNIQUE          -- Officer, DistrictAdmin, StateAdmin
);
CREATE TABLE PERMISSION (
  PERMISSION_ID   INTEGER NOT NULL PRIMARY KEY,
  PERMISSION_CODE VARCHAR(60) NOT NULL UNIQUE    -- APPLICATION.VIEW, APPLICATION.APPROVE
);
CREATE TABLE USER_ROLE (
  USER_ID     INTEGER NOT NULL REFERENCES APP_USER(USER_ID),
  ROLE_ID     INTEGER NOT NULL REFERENCES APP_ROLE(ROLE_ID),
  ASSIGNED_AT TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP,
  VALID_TO    DATE,                              -- NULL = no end date
  PRIMARY KEY (USER_ID, ROLE_ID)
);
CREATE TABLE ROLE_PERMISSION (
  ROLE_ID       INTEGER NOT NULL REFERENCES APP_ROLE(ROLE_ID),
  PERMISSION_ID INTEGER NOT NULL REFERENCES PERMISSION(PERMISSION_ID),
  PRIMARY KEY (ROLE_ID, PERMISSION_ID)
);
CREATE TABLE USER_ROLE_AUDIT (
  AUDIT_ID   BIGINT NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  USER_ID    INTEGER NOT NULL,
  ROLE_ID    INTEGER NOT NULL,
  ACTION     CHAR(6) NOT NULL CHECK (ACTION IN ('GRANT','REVOKE')),
  CHANGED_BY VARCHAR(60) NOT NULL,
  CHANGED_AT TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP
);
CREATE INDEX IX_URA_TIME ON USER_ROLE_AUDIT (CHANGED_AT, USER_ID);`,
items:[
{t:"S63 · Effective permissions for a user",p:"Using the schema above (users, roles, permissions and the two mapping tables), return the <b>distinct</b> permission codes a given user currently has through all their roles. Ignore inactive users and expired role assignments (<code>VALID_TO</code> before today). Also show, per permission, which roles grant it.",
sol:{code:`-- DB2 LUW · distinct effective permissions
SELECT DISTINCT P.PERMISSION_CODE
FROM APP_USER U
JOIN USER_ROLE UR       ON UR.USER_ID = U.USER_ID
JOIN ROLE_PERMISSION RP ON RP.ROLE_ID = UR.ROLE_ID
JOIN PERMISSION P       ON P.PERMISSION_ID = RP.PERMISSION_ID
WHERE U.LOGIN_NAME = ?
  AND U.IS_ACTIVE = 1
  AND (UR.VALID_TO IS NULL OR UR.VALID_TO >= CURRENT DATE)
ORDER BY P.PERMISSION_CODE;

-- DB2 LUW · with the roles that grant each permission
SELECT P.PERMISSION_CODE,
       LISTAGG(R.ROLE_NAME, ', ') WITHIN GROUP (ORDER BY R.ROLE_NAME) AS GRANTED_BY
FROM APP_USER U
JOIN USER_ROLE UR       ON UR.USER_ID = U.USER_ID
JOIN APP_ROLE R         ON R.ROLE_ID = UR.ROLE_ID
JOIN ROLE_PERMISSION RP ON RP.ROLE_ID = UR.ROLE_ID
JOIN PERMISSION P       ON P.PERMISSION_ID = RP.PERMISSION_ID
WHERE U.LOGIN_NAME = ?
  AND U.IS_ACTIVE = 1
  AND (UR.VALID_TO IS NULL OR UR.VALID_TO >= CURRENT DATE)
GROUP BY P.PERMISSION_CODE
ORDER BY P.PERMISSION_CODE;`,expl:"<p><b>Approach:</b> walk user → user_role → role_permission → permission. A user with two roles granting the same permission would produce duplicates, so use <code>DISTINCT</code> or <code>GROUP BY</code>. <code>LISTAGG … WITHIN GROUP</code> (DB2 LUW 9.7+) shows the granting roles for audits.</p><p><b>NULLs:</b> <code>VALID_TO IS NULL</code> means open-ended, so it must be OR'ed in; writing only <code>VALID_TO &gt;= CURRENT DATE</code> would silently drop permanent roles. <b>Index use:</b> the PKs (USER_ID, ROLE_ID) and (ROLE_ID, PERMISSION_ID) support the joins; LOGIN_NAME is unique-indexed.</p><p><b>How to present:</b> mention that the app would load this once at login (or cache it) and turn it into policy checks, rather than hitting DB2 on every request; for immediate revocation, add a short cache expiry.</p><p class=\"note\">Hinglish: User se roles, roles se permissions — teen joins. Do roles same permission dein to duplicate aayega, isliye DISTINCT. VALID_TO NULL ka matlab \"hamesha valid\", use OR se include karo.</p>"}},
{t:"S64 · Users whose role changed in the last 30 days",p:"Security wants a report of every user whose roles were granted or revoked in the last 30 days: user, district, roles granted, roles revoked, number of changes and the latest change time. Explain why <code>USER_ROLE.ASSIGNED_AT</code> alone is not enough.",
sol:{code:`-- DB2 LUW
SELECT U.LOGIN_NAME,
       U.FULL_NAME,
       U.DISTRICT,
       LISTAGG(CASE WHEN A.ACTION = 'GRANT'  THEN R.ROLE_NAME END, ', ')
               WITHIN GROUP (ORDER BY A.CHANGED_AT)       AS ROLES_GRANTED,
       LISTAGG(CASE WHEN A.ACTION = 'REVOKE' THEN R.ROLE_NAME END, ', ')
               WITHIN GROUP (ORDER BY A.CHANGED_AT)       AS ROLES_REVOKED,
       COUNT(*)                                          AS CHANGE_COUNT,
       MAX(A.CHANGED_AT)                                 AS LAST_CHANGED_AT
FROM USER_ROLE_AUDIT A
JOIN APP_USER U ON U.USER_ID = A.USER_ID
JOIN APP_ROLE R ON R.ROLE_ID = A.ROLE_ID
WHERE A.CHANGED_AT >= CURRENT TIMESTAMP - 30 DAYS
GROUP BY U.LOGIN_NAME, U.FULL_NAME, U.DISTRICT
ORDER BY LAST_CHANGED_AT DESC;`,expl:"<p><b>Approach:</b> query the audit trail, filter the 30-day window (index on <code>CHANGED_AT</code>), group per user, and split grants and revokes with <code>LISTAGG(CASE …)</code>; LISTAGG ignores the NULLs produced by the CASE.</p><p><b>Why not ASSIGNED_AT:</b> it only shows when a <b>current</b> role was assigned. Revoked roles are deleted from USER_ROLE, so removals (often the most important for security) would be invisible, and a role re-granted twice shows only the last time. An append-only audit table, filled by the application or a trigger, keeps the full history.</p><p><b>Gotchas:</b> if a role was granted and revoked in the window, it appears in both lists, which is correct for an audit. Very long lists can exceed LISTAGG's VARCHAR limit; add <code>DISTINCT</code> inside LISTAGG on DB2 11.1+ or cap the output.</p><p class=\"note\">Hinglish: Current table sirf aaj ki halat batati hai, history nahi. Kisne kab kya role hataya — yeh audit table se hi milega. LISTAGG(CASE) se grant aur revoke alag columns mein.</p>"}}]},
yourTurn:["What is the difference between a 401 and a 403 in terms of Challenge and Forbid?","Why can't you use [Authorize(Policy = \"SameDistrict\")] for a rule that depends on the application record?","Name four things you must validate on an incoming JWT.","When does an API need antiforgery protection, and when not?","Scenario: the mobile team asks for 30-day access tokens so users don't have to log in again. What do you propose instead?"],
yourTurnAns:["401 comes from a Challenge: the user isn't authenticated (no or invalid credentials). 403 comes from Forbid: the user is authenticated but not allowed.","The attribute is evaluated before the action runs and has no resource object, so a resource-based handler can't run. Load the record and call IAuthorizationService.AuthorizeAsync(User, record, \"SameDistrict\").","Issuer, audience, lifetime (expiry, with small clock skew) and the signature with the expected key and algorithm.","When it authenticates with cookies, because browsers send cookies automatically (CSRF risk). APIs authenticated only by bearer tokens in the Authorization header don't need it.","Keep access tokens short (10–15 minutes) and issue a refresh token stored securely on the device, with rotation, reuse detection and server-side revocation; users stay logged in, but a stolen or revoked token stops working quickly."],
revision:["Authentication builds HttpContext.User; authorization decides access. Challenge = 401, Forbid = 403.","ASP.NET Core Identity handles users, hashing, lockout and 2FA; use OIDC when an external IdP owns login.","Cookies for server-rendered browser apps; JWT bearer for APIs, mobile and service-to-service.","Don't keep tokens in localStorage; prefer in-memory tokens or the BFF pattern.","Policies centralize rules; requirements are AND, handlers for one requirement are OR (unless Fail).","Data-dependent rules use resource-based authorization via IAuthorizationService; this prevents IDOR.","Validate issuer, audience, lifetime and signing key; align RoleClaimType with the token's role claim.","Short access tokens + rotated, hashed refresh tokens with reuse detection.","CORS: specific origins + AllowCredentials; never AnyOrigin with credentials. CORS is not server security.","Cookie-authenticated endpoints need antiforgery; AutoValidateAntiforgeryToken covers unsafe methods."]};
