/* Day 26 */
DAYS[26]={title:"JWT, validation, errors, pagination, Swagger",week:"Week 4 · Data access & Web API",
chips:["Token vs cookie auth","JWT & refresh tokens","Validation & [ApiController]","ProblemDetails & global errors","Pagination metadata","Swagger, Postman, rate limits"],
concepts:`
<h2>Day 25 recap (2 minute)</h2>
<ul><li>REST = resources + standard methods + stateless; URIs mein nouns.</li><li>Safe (GET) vs idempotent (PUT, DELETE); POST ke liye Idempotency-Key.</li><li>201 + Location, 204, 404, 409, 412, 415, 429 — har code ka sahi jagah use.</li><li>Web API 2 (<code>ApiController</code>, XML+JSON) vs Core (<code>ControllerBase</code> + <code>[ApiController]</code>, JSON only).</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Cookie vs token</h3>
<p>MVC app mein login ke baad server ek <b>auth cookie</b> deta hai, browser har request ke saath khud bhejta hai. API (mobile app, SPA, doosra server) ke liye aksar <b>bearer token</b> (JWT) use hota hai: client header mein <code>Authorization: Bearer &lt;token&gt;</code> bhejta hai.</p>
<h3>JWT</h3>
<p>JWT = <code>header.payload.signature</code>, teeno Base64Url. Payload mein <b>claims</b> (user id, role, expiry). Signature se server check karta hai ki kisi ne token badla nahi. Dhyan do: JWT by default <b>encrypted nahi</b> hai, sirf signed hai — koi bhi payload padh sakta hai, isliye password ya Aadhaar jaisa data kabhi mat daalo.</p>
<p><b>Analogy:</b> JWT ek sarkari pass jaisa hai jisme naam, designation aur expiry likhi hai, aur upar official stamp (signature) laga hai. Guard pass padh sakta hai aur stamp check karta hai — har baar office (database) phone karne ki zarurat nahi. Lekin pass kho gaya to expiry tak koi bhi use kar sakta hai, isliye access token chhote time ka aur refresh token alag.</p>
<h3>Validation aur errors</h3>
<p><code>[ApiController]</code> (ASP.NET Core 2.1+) invalid model pe khud 400 + <code>ValidationProblemDetails</code> lautata hai. Unhandled exceptions ke liye ek global handler jo <b>ProblemDetails</b> (RFC 7807 / 9457) format mein jawaab de, stack trace nahi. Har error ke saath ek <b>correlation/trace id</b> taaki logs mein dhoond sako.</p>
<h3>Docs aur testing</h3>
<p>Swagger/OpenAPI = API ka live manual. .NET 8 tak templates Swashbuckle use karte the; .NET 9 se templates mein <code>Microsoft.AspNetCore.OpenApi</code> (<code>AddOpenApi</code>) hai, Swashbuckle alag se add karna padta hai. Postman collections + environments se dev/UAT/prod ke liye same requests chalate ho.</p>
<h3>Rate limiting</h3>
<p>.NET 7+ mein built-in rate limiting middleware: fixed window, sliding window, token bucket, concurrency. Default rejection status 503 hai — 429 chahiye to khud set karo.</p>`,
qa:[
{t:"Cookie-based authentication vs token-based authentication: when do you use each?",s:0,
a:"With cookie authentication the server issues an encrypted auth cookie after login and the browser sends it automatically, which suits server-rendered MVC apps on the same domain. It needs anti-forgery protection because the browser attaches cookies to cross-site requests. With token authentication the client sends a bearer token, typically a JWT, in the Authorization header. That suits mobile apps, SPAs on other domains and service-to-service calls, and it isn't vulnerable to CSRF in the same way, but the client must store the token safely. Many systems use cookies for the web UI and JWTs for the API.",
h:"Cookie = browser khud bhejta hai, MVC ke liye perfect, lekin CSRF se bachaav chahiye. Token = client khud header mein lagata hai, mobile/SPA/APIs ke liye. Dono ek hi system mein saath chal sakte hain.",
f:["Why are bearer tokens not automatically sent cross-site? (Browsers only auto-attach cookies, not headers.)","What is the BFF pattern? (Backend-for-frontend keeps tokens server-side and uses cookies with the SPA.)"],
tip:"\"Cookie = CSRF risk, token = storage/XSS risk\" — trade-off clearly bolo."},
{t:"Explain the structure of a JWT and how its signature is verified.",s:0,
a:"A JWT has three Base64Url-encoded parts separated by dots. The header says the algorithm, such as HS256 or RS256, and the token type. The payload contains claims: registered ones like sub, iss, aud, exp, nbf and iat, plus custom ones like roles. The signature is computed over the header and payload. With HS256 the same secret key signs and verifies. With RS256 a private key signs and anyone with the public key can verify. The server recomputes or verifies the signature and then checks issuer, audience, lifetime and algorithm. A signed JWT isn't encrypted, so the payload is readable.",
h:"Teen hisse: header (kaunsa algorithm), payload (claims), signature (stamp). HS256 = ek hi secret dono taraf. RS256 = private key se sign, public key se verify — multiple services ke liye better.",
c:`eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9      // header  {"alg":"HS256","typ":"JWT"}
.eyJzdWIiOiI0MiIsInJvbGUiOiJPZmZpY2VyIiwiZXhwIjoxNzk...  // payload {"sub":"42","role":"Officer","exp":...}
.Xk3...                                   // signature = HMACSHA256(header + "." + payload, secret)`,
f:["What's the alg none attack? (Accepting unsigned tokens; always restrict valid algorithms.)","JWS vs JWE? (Signed vs encrypted.)"],
tip:"\"Signed, not encrypted\" zaroor bolo. Yahi sabse common misconception hai."},
{t:"How do access token expiry and refresh tokens work, and why not just issue a long-lived JWT?",s:0,
a:"A JWT can't easily be revoked before it expires, because the API validates it without a database lookup. So access tokens should be short-lived, for example 5 to 15 minutes. A refresh token is a long-lived, random, opaque value stored server-side, hashed, that the client exchanges for a new access token. On each refresh I rotate it: issue a new refresh token and revoke the old one. If a revoked token is reused, that signals theft, so I revoke the whole token family. Logout and password change revoke refresh tokens.",
h:"Access token = chhota pass, jaldi expire. Refresh token = naya pass banwane ki parchi, DB mein hash karke rakha, aur har baar nayi parchi. Purani parchi dobara aaye to samjho chori hui — sab revoke.",
f:["Where is the refresh token validated? (Against the database table; see S51.)","What does ClockSkew do in JwtBearer? (Allows small time differences; default is 5 minutes.)"],
tip:"Rotation + reuse detection bolna aapko average answer se upar le jaata hai."},
{t:"Where should a browser-based client store tokens: localStorage, sessionStorage or cookies?",s:1,
a:"localStorage and sessionStorage are readable by any JavaScript on the page, so an XSS bug can steal the token. An HttpOnly, Secure, SameSite cookie can't be read by JavaScript, which protects against theft, but then you need CSRF protection, which SameSite helps with. For an SPA the safer pattern is keeping the access token in memory and the refresh token in an HttpOnly cookie, or a backend-for-frontend that holds tokens server-side. Whatever the choice, preventing XSS with a strict Content Security Policy and output encoding matters most.",
h:"localStorage = koi bhi script padh sakti hai (XSS ka khatra). HttpOnly cookie = JS nahi padh sakti, lekin CSRF ka dhyan. Access token memory mein, refresh token HttpOnly cookie mein — balanced approach.",
f:["What does SameSite=Strict do? (Cookie isn't sent on cross-site requests at all.)","Does HttpOnly stop XSS? (No, it only stops the script from reading the cookie.)"],
tip:"Koi bhi option \"perfectly safe\" nahi — trade-off aur XSS prevention bolna mature answer hai."},
{t:"How do you configure JWT bearer authentication and role-based authorization in ASP.NET Core?",s:0,
a:"I add the JwtBearer authentication handler with TokenValidationParameters: validate issuer, audience, lifetime and signing key, and set the expected issuer, audience and key from configuration or a key vault. Then UseAuthentication before UseAuthorization in the pipeline. Controllers use Authorize, with Roles or, better, named policies that check claims. The role claim type must match what the token contains. In Web API 2 on .NET Framework, the equivalent was OWIN middleware with UseJwtBearerAuthentication and the Authorize attribute from System.Web.Http.",
h:"AddAuthentication + AddJwtBearer = token ki checking. Phir [Authorize(Roles = \"Officer\")] ya policies. Pipeline mein pehle authentication, phir authorization — order galat to 401 milta rahega.",
c:`builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(o => o.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true, ValidIssuer = cfg["Jwt:Issuer"],
        ValidateAudience = true, ValidAudience = cfg["Jwt:Audience"],
        ValidateLifetime = true, ClockSkew = TimeSpan.FromMinutes(1),
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(cfg["Jwt:Key"]!))
    });
builder.Services.AddAuthorization(o =>
    o.AddPolicy("CanApprove", p => p.RequireRole("Officer", "Admin")));

app.UseAuthentication();
app.UseAuthorization();

[Authorize(Policy = "CanApprove")]
[HttpPost("{id:int}/approval")]
public IActionResult Approve(int id) => NoContent();`,
f:["Roles vs policies? (Policies are named, reusable and can check any claim or requirement.)","Why might User.IsInRole fail with a valid token? (Role claim type mismatch, e.g. \"role\" vs ClaimTypes.Role.)"],
tip:"Middleware order aur role claim type mismatch — dono common production bugs hain, mention karo."},
{t:"Your API suddenly returns 401 for every request after deployment, though tokens look fine. How do you debug it?",s:1,
a:"I'd first read the WWW-Authenticate response header and the JwtBearer logs, because they say why validation failed, such as invalid signature, invalid audience or expired token. Then I'd decode the token and compare iss, aud and exp with the server's configuration for that environment. Common causes are a different signing key in production config, a wrong audience or issuer value, server clock drift, UseAuthorization placed before UseAuthentication, or a load balancer stripping the Authorization header. Enabling the JwtBearer events, like OnAuthenticationFailed, in a lower environment helps.",
h:"401 ka reason WWW-Authenticate header aur logs mein hota hai. Token decode karo, iss/aud/exp ko config se milao. Production ka key alag, aud galat, ya middleware order — yahi usual culprit hain.",
c:`.AddJwtBearer(o =>
{
    o.Events = new JwtBearerEvents
    {
        OnAuthenticationFailed = ctx =>
        {
            ctx.HttpContext.RequestServices.GetRequiredService<ILogger<Program>>()
               .LogWarning(ctx.Exception, "JWT validation failed");
            return Task.CompletedTask;
        }
    };
});`,
f:["Should you log the token itself? (No, it's a credential.)","What does IDX10223 mean? (Lifetime validation failed: token expired.)"],
tip:"Step-by-step: header → logs → decode → config compare. Token ko logs mein print karna security galti hai."},
{t:"How does validation work with DataAnnotations and FluentValidation, and what does [ApiController] change?",s:0,
a:"DataAnnotations put attributes like Required, StringLength and Range on DTO properties, and model binding fills ModelState. FluentValidation defines rules in separate validator classes, which is cleaner for complex or conditional rules and easier to unit test. In ASP.NET Core with the ApiController attribute, if ModelState is invalid the framework returns 400 with ValidationProblemDetails automatically before the action runs. In Web API 2 and MVC 5 you check ModelState.IsValid yourself or with a custom action filter. Note that FluentValidation's automatic MVC pipeline integration is no longer recommended by its authors; calling validators explicitly or through a filter is preferred.",
h:"DataAnnotations = attributes, simple rules ke liye. FluentValidation = alag class mein rules, complex logic ke liye. [ApiController] khud 400 bhej deta hai, action tak request pahunchti hi nahi.",
c:`public class CreateApplicationValidator : AbstractValidator<CreateApplicationDto>
{
    public CreateApplicationValidator()
    {
        RuleFor(x => x.ApplicantId).GreaterThan(0);
        RuleFor(x => x.DistrictId).InclusiveBetween(1, 99);
        RuleFor(x => x.Mobile).Matches(@"^[6-9]\\d{9}$").When(x => x.Mobile != null);
    }
}

// Turn off the automatic 400 if you need custom handling
builder.Services.Configure<ApiBehaviorOptions>(o => o.SuppressModelStateInvalidFilter = true);`,
f:["How do you customise the automatic 400 body? (ApiBehaviorOptions.InvalidModelStateResponseFactory.)","Where do business rules belong? (In the service layer, not only in DTO attributes.)"],
tip:"Web API 2 mein manual ModelState check vs Core mein automatic — yeh fark bolo."},
{t:"What is ProblemDetails, and how do you return it consistently in ASP.NET Core?",s:0,
a:"ProblemDetails is a standard JSON error format from RFC 7807, now RFC 9457, with type, title, status, detail and instance, plus extensions like traceId or errors. With the ApiController attribute, client errors like 404 from NotFound are already turned into ProblemDetails, and validation failures become ValidationProblemDetails. From .NET 7, AddProblemDetails registers a service that also formats exceptions handled by UseExceptionHandler and empty status code responses. That gives clients one error shape for everything.",
h:"ProblemDetails = error ka standard form: type, title, status, detail, traceId. Har error isi shape mein aaye to client ka kaam aasaan, aur traceId se logs mein seedha pahunch jao.",
c:`{
  "type": "https://tools.ietf.org/html/rfc9110#section-15.5.10",
  "title": "Conflict",
  "status": 409,
  "detail": "Approved applications cannot be edited.",
  "instance": "/api/applications/42",
  "traceId": "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01"
}`,
f:["What's the Content-Type? (application/problem+json.)","How do you add custom fields? (Extensions dictionary, or CustomizeProblemDetails in AddProblemDetails.)"],
tip:"RFC number + .NET 7 AddProblemDetails — precise facts se answer strong hota hai."},
{t:"How do you implement global exception handling in Web API 2 vs ASP.NET Core?",s:0,
a:"In ASP.NET Core I use UseExceptionHandler at the start of the pipeline. Since .NET 8 you can register IExceptionHandler implementations that map exception types to responses and log them, combined with AddProblemDetails. Before that, a custom middleware with try-catch was common. Exception filters exist but only cover MVC actions, not middleware. In Web API 2, you replace the IExceptionHandler service and add IExceptionLogger implementations from System.Web.Http.ExceptionHandling, or use ExceptionFilterAttribute. In all cases: log the full exception with a correlation id and return a safe message without stack traces.",
h:"Ek hi jagah saare unhandled errors pakdo, log karo, aur client ko safe ProblemDetails do. Core 8+ mein IExceptionHandler; Web API 2 ka bhi IExceptionHandler hai lekin alag namespace — naam same, cheez alag.",
f:["Does an exception filter catch errors in middleware? (No.)","Should you return exception.Message to clients? (No, it can leak internals.)"],
tip:"Do alag IExceptionHandler interfaces (Web API 2 vs .NET 8) ka naam-clash batana precise knowledge dikhata hai. Code C52 mein hai."},
{t:"How do you implement correlation ids so a support ticket can be traced through logs?",s:1,
a:"Every request gets an id, either taken from an incoming header like X-Correlation-ID, if it comes from a trusted gateway, or generated. ASP.NET Core already has Activity and HttpContext.TraceIdentifier with W3C trace context. I add the id to a logging scope so every log line in that request carries it, return it in a response header and in ProblemDetails as traceId, and forward it on outgoing HttpClient calls. When a citizen reports an error, they quote the id from the error page and we search for it in the log store.",
h:"Har request ka ek tracking number. Har log line mein woh number, error response mein bhi. User number batayega, hum logs mein seedha woh request dhoondh lenge.",
c:`app.Use(async (ctx, next) =>
{
    var cid = ctx.Request.Headers["X-Correlation-ID"].FirstOrDefault()
              ?? Activity.Current?.TraceId.ToString() ?? ctx.TraceIdentifier;
    ctx.Response.Headers["X-Correlation-ID"] = cid;
    var logger = ctx.RequestServices.GetRequiredService<ILogger<Program>>();
    using (logger.BeginScope(new Dictionary<string, object> { ["CorrelationId"] = cid }))
        await next();
});`,
f:["Why validate an incoming correlation id? (Length and characters, to avoid log injection.)","Which loggers show scopes? (Serilog, NLog, console with IncludeScopes.)"],
tip:"Support ticket wala practical example dena real production experience jaisa lagta hai."},
{t:"Should pagination metadata go in the response body or in headers?",s:0,
a:"Both work. A body envelope, like items plus page, pageSize, totalCount and links to next and previous pages, is easy for every client to read and shows up in Swagger. Headers, such as X-Total-Count or the standard Link header with rel next and prev, keep the body a plain array, which some clients prefer, but they're easier to miss and need CORS exposure for browsers. For portal APIs I use a body envelope. For very large tables, I return a cursor for the next page instead of a total count, because COUNT can be expensive.",
h:"Body envelope = sabko dikhta hai, Swagger mein bhi. Header = body saaf rehti hai, lekin browser ke liye CORS mein expose karna padta hai. Bahut badi table pe total count mehnga — cursor do.",
c:`{
  "items": [ { "appId": 42, "status": "PENDING" } ],
  "page": 2, "pageSize": 20, "totalCount": 4315,
  "links": { "next": "/api/applications?page=3&pageSize=20", "prev": "/api/applications?page=1&pageSize=20" }
}

// Header style
Link: </api/applications?page=3&pageSize=20>; rel="next"
X-Total-Count: 4315          // browsers need Access-Control-Expose-Headers`,
f:["Why cap pageSize? (Prevents a client requesting a million rows.)","Offset vs cursor pagination? (Cursor/keyset is stable and fast for deep pages; see S48.)"],
tip:"Access-Control-Expose-Headers ka mention — yeh woh detail hai jo actually bug banti hai."},
{t:"How do you set up Swagger/OpenAPI documentation, and what changed in .NET 9?",s:0,
a:"With Swashbuckle you call AddEndpointsApiExplorer and AddSwaggerGen, then UseSwagger and UseSwaggerUI, usually only in development or behind authentication. I enable XML comments, annotate responses with ProducesResponseType, and add a JWT security definition so testers can authorise in the UI. In .NET 9 the Web API template no longer includes Swashbuckle; it uses Microsoft.AspNetCore.OpenApi with AddOpenApi and MapOpenApi to generate the document, and you add a UI such as Swashbuckle's or another separately. On .NET Framework Web API 2, the older Swashbuckle 5 package was common.",
h:"Swagger = API ka live manual aur test page. .NET 9 se template mein Microsoft ka apna OpenApi package hai, UI alag se add karna padta hai. Production mein public mat chhodo.",
c:`builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "Portal API", Version = "v1" });
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Type = SecuritySchemeType.Http, Scheme = "bearer", BearerFormat = "JWT"
    });
    c.IncludeXmlComments(Path.Combine(AppContext.BaseDirectory, "Portal.Api.xml"));
});
if (app.Environment.IsDevelopment()) { app.UseSwagger(); app.UseSwaggerUI(); }`,
f:["Why expose Swagger only in dev or behind auth? (It maps your attack surface.)","How do you generate a client from OpenAPI? (NSwag, Kiota, or OpenAPI Generator.)"],
tip:"\".NET 9 se template change hua\" — recent version knowledge dikhata hai. Production exposure ka risk bolna security sense."},
{t:"How do you use Postman collections and environments in a team?",s:1,
a:"A collection groups the API's requests, organised into folders by module, with saved examples and tests written in the Tests tab, such as checking the status code and response fields. Environments hold variables like baseUrl, credentials references and tokens for dev, UAT and production, so the same requests run anywhere by switching the environment. A pre-request script or the collection's auth settings can fetch a token and store it in a variable. Collections are exported into the repo or shared workspace, and Newman runs them in the CI pipeline as smoke tests. Secrets stay in local or vault values, not in the shared export.",
h:"Collection = saari requests ek jagah. Environment = dev/UAT/prod ke variables. Ek click se environment badlo, same tests chalao. Newman se CI mein bhi chal jaate hain. Passwords export mein mat daalo.",
c:`// Postman test script (Tests tab)
pm.test("status is 201", function () { pm.response.to.have.status(201); });
pm.test("has location", function () { pm.expect(pm.response.headers.has("Location")).to.be.true; });
var body = pm.response.json();
pm.environment.set("appId", body.appId);   // reuse in the next request: {{appId}}`,
f:["What's Newman? (Postman's CLI runner.)","Initial vs current value? (Current values stay local and aren't synced.)"],
tip:"CI mein Newman aur secrets ko shared export se bahar rakhna — dono practical points hain."},
{t:"How would you add rate limiting to an ASP.NET Core API, and what status should it return?",s:1,
a:"From .NET 7 there's built-in middleware: AddRateLimiter with policies such as fixed window, sliding window, token bucket and concurrency limiters, then UseRateLimiter and RequireRateLimiting or the EnableRateLimiting attribute on endpoints. I'd partition by user id or client IP, use stricter limits on login and OTP endpoints, and set RejectionStatusCode to 429, because the default is 503, adding a Retry-After header. Behind multiple servers the built-in limiter is per instance, so a gateway or a distributed store is needed for global limits. On .NET Framework you'd use a library or the gateway.",
h:".NET 7+ mein built-in rate limiter. Default 503 deta hai — 429 khud set karo. Login/OTP pe sabse strict limit. Multiple servers pe har server ki alag ginti hoti hai, isliye gateway level pe bhi socho.",
c:`builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    o.AddPolicy("otp", ctx => RateLimitPartition.GetFixedWindowLimiter(
        ctx.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 5, Window = TimeSpan.FromMinutes(1) }));
});
app.UseRateLimiter();

[EnableRateLimiting("otp")]
[HttpPost("otp")]
public IActionResult SendOtp(OtpRequest r) => Accepted();`,
f:["Token bucket vs fixed window? (Token bucket allows short bursts smoothly; fixed window can spike at window edges.)","Why is IP-based limiting tricky behind a proxy? (All users share the proxy IP; use forwarded headers carefully.)"],
tip:"Default 503 vs 429 wali detail aur OTP endpoint ka example — dono interview mein impress karte hain."},
{t:"Your error responses leak stack traces and SQL text in production. How did this happen, and how do you fix it?",s:1,
a:"Usually the developer exception page is enabled outside development, the environment variable isn't set to Production on the server, or a catch block returns ex.ToString() or the database message to the client. In Web API 2, IncludeErrorDetailPolicy set to Always does the same. The fix is environment-specific configuration, a global handler that returns a generic ProblemDetails with a trace id, logging the full details only server-side, and a test that asserts error responses contain no stack trace. Leaked SQL or schema names help attackers, so it's treated as a security bug.",
h:"Production mein developer error page ya ex.ToString() client ko ja raha hai. Client ko sirf generic message + traceId, poori detail sirf logs mein. Yeh security bug hai, cosmetic nahi.",
c:`// ASP.NET Core
if (app.Environment.IsDevelopment()) app.UseDeveloperExceptionPage();  // dev only (default in .NET 6+ templates)
else app.UseExceptionHandler();                                       // with AddProblemDetails

// Web API 2
config.IncludeErrorDetailPolicy = IncludeErrorDetailPolicy.LocalOnly; // never Always in production`,
f:["How is the environment chosen in ASP.NET Core? (ASPNETCORE_ENVIRONMENT; defaults to Production if unset.)","Which OWASP category is this? (Security misconfiguration.)"],
tip:"\"Security misconfiguration\" naam lena aur env variable ka angle — dono bolna achha hai."},
{t:"How do you secure a JWT signing key and rotate it without logging everyone out?",s:1,
a:"The key never lives in source control. It comes from a secret store like Azure Key Vault, or a protected configuration source, and it must be long and random for HS256. With RS256 or ES256 only the auth server holds the private key, and APIs fetch public keys, often through a JWKS endpoint. For rotation, each token's header carries a kid, key id. The API trusts both the old and new keys during an overlap window longer than the access token lifetime, the issuer starts signing with the new key, and the old one is removed after the window.",
h:"Key code mein nahi, vault mein. Rotation ke waqt kuch time dono keys valid rakho (kid se pehchaan), naye tokens naye key se sign karo, purani tokens expire hone ke baad purani key hatao.",
c:`o.TokenValidationParameters = new TokenValidationParameters
{
    // ...
    IssuerSigningKeys = new[]
    {
        new SymmetricSecurityKey(newKeyBytes) { KeyId = "2026-12" },
        new SymmetricSecurityKey(oldKeyBytes) { KeyId = "2026-06" }   // remove after overlap
    }
};`,
f:["Why prefer asymmetric keys with many APIs? (Only the issuer can sign; APIs only need the public key.)","What's a JWKS endpoint? (A URL publishing the issuer's public keys.)"],
tip:"kid + overlap window — yeh rotation ka core idea hai. Key ko appsettings.json mein commit karna red flag hai."}
],
coding:[
{t:"C51 · Generate and validate a JWT (ASP.NET Core)",p:"Write a <code>TokenService</code> that issues an access token (15 minutes) with <code>sub</code>, name, role and district claims, signed with HS256 using a key from configuration, plus a method that validates a token string and returns the <code>ClaimsPrincipal</code> or null. Show the login endpoint that uses it.",hint:"JwtSecurityTokenHandler (System.IdentityModel.Tokens.Jwt). SigningCredentials with SymmetricSecurityKey. Validate with the same TokenValidationParameters as the API.",
sol:{code:`public sealed class JwtOptions
{
    public string Issuer { get; set; } = "";
    public string Audience { get; set; } = "";
    public string Key { get; set; } = "";          // 256-bit+ random secret from a vault
    public int AccessMinutes { get; set; } = 15;
}

public sealed class TokenService
{
    private readonly JwtOptions _o;
    private readonly SymmetricSecurityKey _key;
    public TokenService(IOptions<JwtOptions> o)
    {
        _o = o.Value;
        _key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_o.Key));
    }

    public string CreateAccessToken(int userId, string name, IEnumerable<string> roles, int districtId)
    {
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, userId.ToString()),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            new(ClaimTypes.Name, name),
            new("district", districtId.ToString())
        };
        claims.AddRange(roles.Select(r => new Claim(ClaimTypes.Role, r)));

        var token = new JwtSecurityToken(
            issuer: _o.Issuer,
            audience: _o.Audience,
            claims: claims,
            notBefore: DateTime.UtcNow,
            expires: DateTime.UtcNow.AddMinutes(_o.AccessMinutes),
            signingCredentials: new SigningCredentials(_key, SecurityAlgorithms.HmacSha256));

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    public ClaimsPrincipal? Validate(string token)
    {
        var p = new TokenValidationParameters
        {
            ValidateIssuer = true, ValidIssuer = _o.Issuer,
            ValidateAudience = true, ValidAudience = _o.Audience,
            ValidateLifetime = true, ClockSkew = TimeSpan.FromSeconds(30),
            ValidateIssuerSigningKey = true, IssuerSigningKey = _key,
            ValidAlgorithms = new[] { SecurityAlgorithms.HmacSha256 }   // block alg confusion
        };
        try
        {
            return new JwtSecurityTokenHandler().ValidateToken(token, p, out _);
        }
        catch (SecurityTokenException)
        {
            return null;           // expired, bad signature, wrong issuer/audience...
        }
    }
}

// Login endpoint
[AllowAnonymous]
[HttpPost("api/auth/login")]
public async Task<IActionResult> Login(LoginDto dto)
{
    var user = await _users.VerifyAsync(dto.UserName, dto.Password);   // hashed password check
    if (user is null) return Unauthorized();                            // don't say which part was wrong
    var access = _tokens.CreateAccessToken(user.Id, user.Name, user.Roles, user.DistrictId);
    var refresh = await _refreshTokens.IssueAsync(user.Id);             // see S51
    return Ok(new { accessToken = access, expiresIn = 15 * 60, refreshToken = refresh });
}`,expl:"<p><b>Complexity:</b> signing and validation are O(token size); no database call for access tokens.</p><p><b>Common mistakes:</b> a short or hard-coded key (HS256 needs at least 256 bits), putting personal data in claims (the payload is only Base64Url-encoded), very long expiry, not validating audience/issuer, not restricting algorithms, mixing local time with UTC, and returning different errors for wrong user vs wrong password (user enumeration).</p><p><b>How to present:</b> \"Short-lived signed access token with minimal claims, key from a vault, the same validation parameters on both sides, and a separate refresh token stored server-side.\" Notes: <code>JwtSecurityTokenHandler</code> is in System.IdentityModel.Tokens.Jwt; newer code may use <code>JsonWebTokenHandler</code> (Microsoft.IdentityModel.JsonWebTokens), which the JwtBearer handler uses by default from .NET 8. In real APIs, validation is done by <code>AddJwtBearer</code>; the manual <code>Validate</code> is for tools, SignalR or tests. Target-typed <code>new(...)</code> needs C# 9+.</p><p class=\"note\">Hinglish: Token mein kam se kam claims, 15 minute expiry, vault wali key. Validate karte waqt issuer, audience, lifetime, key aur algorithm — paanchon check karo.</p>"}},
{t:"C52 · Global exception handler returning ProblemDetails",p:"Implement global error handling for an ASP.NET Core 8 API: map <code>NotFoundException</code> → 404, <code>BusinessRuleException</code> → 409, DB2 deadlock/timeout (SQLCODE -911/-913) → 503 with <code>Retry-After</code>, everything else → 500. Log the full exception with the trace id, never return stack traces, and show the equivalent for Web API 2.",hint:".NET 8: IExceptionHandler + AddProblemDetails + UseExceptionHandler. Har exception type ka status map karo, IProblemDetailsService se likho.",
sol:{code:`public sealed class NotFoundException(string message) : Exception(message);       // C# 12 primary ctor
public sealed class BusinessRuleException(string message) : Exception(message);

public sealed class GlobalExceptionHandler : IExceptionHandler            // .NET 8+
{
    private readonly ILogger<GlobalExceptionHandler> _log;
    private readonly IProblemDetailsService _pds;
    public GlobalExceptionHandler(ILogger<GlobalExceptionHandler> log, IProblemDetailsService pds)
    { _log = log; _pds = pds; }

    public async ValueTask<bool> TryHandleAsync(HttpContext ctx, Exception ex, CancellationToken ct)
    {
        var traceId = Activity.Current?.Id ?? ctx.TraceIdentifier;
        (int status, string title, string? detail) = ex switch
        {
            NotFoundException nf     => (404, "Not found", nf.Message),
            BusinessRuleException br => (409, "Business rule violated", br.Message),
            DB2Exception db when IsLockProblem(db)
                                     => (503, "Database busy, please retry", null),
            _                        => (500, "An unexpected error occurred", null)
        };

        if (status >= 500) _log.LogError(ex, "Unhandled error {TraceId}", traceId);
        else _log.LogWarning(ex, "Handled error {Status} {TraceId}", status, traceId);

        ctx.Response.StatusCode = status;
        if (status == 503) ctx.Response.Headers["Retry-After"] = "5";

        return await _pds.TryWriteAsync(new ProblemDetailsContext
        {
            HttpContext = ctx,
            Exception = ex,
            ProblemDetails = new ProblemDetails
            {
                Status = status, Title = title, Detail = detail,      // no ex.Message for 500s
                Instance = ctx.Request.Path,
                Extensions = { ["traceId"] = traceId }
            }
        });
    }

    private static bool IsLockProblem(DB2Exception ex)
        => ex.Errors.Cast<DB2Error>().Any(e => e.NativeError is -911 or -913);
}

// Program.cs
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
var app = builder.Build();
app.UseExceptionHandler();            // first in the pipeline
app.UseStatusCodePages();             // ProblemDetails for bare 404/405 etc.

// ---- Web API 2 (.NET Framework) equivalent ----
// public class ApiExceptionHandler : System.Web.Http.ExceptionHandling.ExceptionHandler
// {
//     public override void Handle(ExceptionHandlerContext context)
//     {
//         var status = context.Exception is NotFoundException ? HttpStatusCode.NotFound : HttpStatusCode.InternalServerError;
//         context.Result = new ResponseMessageResult(context.Request.CreateResponse(status,
//             new { title = status == HttpStatusCode.NotFound ? "Not found" : "Unexpected error",
//                   traceId = context.Request.GetCorrelationId() }));
//     }
// }
// config.Services.Replace(typeof(IExceptionHandler), new ApiExceptionHandler());
// config.Services.Add(typeof(IExceptionLogger), new Log4NetExceptionLogger());`,expl:"<p><b>Complexity:</b> constant work per failed request.</p><p><b>Common mistakes:</b> returning <code>ex.Message</code> or <code>ex.ToString()</code> for 500s (leaks SQL, paths, schema), registering the handler after other middleware so early exceptions escape it, using exceptions for normal validation flow, logging the same exception at several layers, and mapping every DB error to 500 instead of making transient ones retryable.</p><p><b>How to present:</b> \"One place maps exception types to status codes and writes ProblemDetails with a trace id; full details only go to logs. Expected business errors are 4xx, transient DB2 lock errors are 503 with Retry-After, the rest are 500.\" Versions: <code>IExceptionHandler</code> in ASP.NET Core is .NET 8+; <code>AddProblemDetails</code>/<code>IProblemDetailsService</code> .NET 7+; primary constructors for classes C# 12; before .NET 8 write a custom middleware with try/catch. Web API 2 has its own <code>IExceptionHandler</code>/<code>IExceptionLogger</code> in System.Web.Http.ExceptionHandling — same name, different framework. Check how your DB2 provider version exposes SQLCODE before relying on <code>NativeError</code>.</p><p class=\"note\">Hinglish: Saare errors ek jagah pakdo. Client ko sirf safe message + traceId, poori kahani sirf logs mein. Business error = 4xx, server error = 5xx.</p>"}}],
sql:{schema:`-- DB2 LUW
CREATE TABLE APP.APP_USER (
  USER_ID       INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  USER_NAME     VARCHAR(50) NOT NULL UNIQUE,
  PASSWORD_HASH VARCHAR(200) NOT NULL,
  IS_ACTIVE     CHAR(1) NOT NULL DEFAULT 'Y'
);
CREATE TABLE APP.API_REQUEST_LOG (
  LOG_ID        BIGINT NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  LOGGED_AT     TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP,
  CORRELATION_ID VARCHAR(64) NOT NULL,
  HTTP_METHOD   VARCHAR(10) NOT NULL,
  ROUTE_TEMPLATE VARCHAR(200) NOT NULL,   -- e.g. api/applications/{id}, not the raw URL
  STATUS_CODE   SMALLINT NOT NULL,
  DURATION_MS   INTEGER NOT NULL,
  USER_ID       INTEGER,                  -- NULL for anonymous
  CLIENT_IP     VARCHAR(45)
);`,
items:[
{t:"S51 · Refresh token table design with revocation and cleanup query",p:"Design <code>APP.REFRESH_TOKEN</code> for rotation with reuse detection: store only a hash, link tokens of one login into a family, record created/expires/revoked times, the replacing token and the reason. Then write: (1) the lookup for a presented token, (2) rotation, (3) revoking a whole family on reuse, (4) revoking all tokens on password change, (5) a cleanup query.",
sol:{code:`-- DB2 LUW
CREATE TABLE APP.REFRESH_TOKEN (
  TOKEN_ID        BIGINT NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  USER_ID         INTEGER NOT NULL REFERENCES APP.APP_USER(USER_ID),
  TOKEN_HASH      CHAR(64) NOT NULL,                 -- SHA-256 hex of the random token
  FAMILY_ID       CHAR(36) NOT NULL,                 -- one per login session
  CREATED_AT      TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP,
  EXPIRES_AT      TIMESTAMP NOT NULL,
  REVOKED_AT      TIMESTAMP,
  REVOKED_REASON  VARCHAR(30),                       -- ROTATED, REUSE_DETECTED, LOGOUT, PWD_CHANGE
  REPLACED_BY_ID  BIGINT,
  CREATED_IP      VARCHAR(45),
  CONSTRAINT UQ_REFRESH_HASH UNIQUE (TOKEN_HASH)
);
CREATE INDEX APP.IX_RT_USER   ON APP.REFRESH_TOKEN (USER_ID, REVOKED_AT);
CREATE INDEX APP.IX_RT_FAMILY ON APP.REFRESH_TOKEN (FAMILY_ID);
CREATE INDEX APP.IX_RT_EXPIRY ON APP.REFRESH_TOKEN (EXPIRES_AT);

-- (1) Lookup the presented token (app hashes it first)
SELECT T.TOKEN_ID, T.USER_ID, T.FAMILY_ID, T.EXPIRES_AT, T.REVOKED_AT, U.IS_ACTIVE
FROM APP.REFRESH_TOKEN T
JOIN APP.APP_USER U ON U.USER_ID = T.USER_ID
WHERE T.TOKEN_HASH = ?;
-- valid only if REVOKED_AT IS NULL AND EXPIRES_AT > CURRENT TIMESTAMP AND IS_ACTIVE = 'Y'

-- (2) Rotation, in one transaction: insert the new token, then revoke the old one
SELECT TOKEN_ID FROM FINAL TABLE (
  INSERT INTO APP.REFRESH_TOKEN (USER_ID, TOKEN_HASH, FAMILY_ID, EXPIRES_AT, CREATED_IP)
  VALUES (?, ?, ?, CURRENT TIMESTAMP + 7 DAYS, ?));
UPDATE APP.REFRESH_TOKEN
SET REVOKED_AT = CURRENT TIMESTAMP, REVOKED_REASON = 'ROTATED', REPLACED_BY_ID = ?
WHERE TOKEN_ID = ? AND REVOKED_AT IS NULL;          -- 0 rows = raced/reused -> treat as reuse

-- (3) Reuse detected: a revoked token was presented -> kill the whole family
UPDATE APP.REFRESH_TOKEN
SET REVOKED_AT = CURRENT TIMESTAMP, REVOKED_REASON = 'REUSE_DETECTED'
WHERE FAMILY_ID = ? AND REVOKED_AT IS NULL;

-- (4) Password change / "log out everywhere"
UPDATE APP.REFRESH_TOKEN
SET REVOKED_AT = CURRENT TIMESTAMP, REVOKED_REASON = 'PWD_CHANGE'
WHERE USER_ID = ? AND REVOKED_AT IS NULL;

-- (5) Cleanup job: expired or revoked long ago (keep 30 days for investigation), in chunks
DELETE FROM (
  SELECT * FROM APP.REFRESH_TOKEN
  WHERE EXPIRES_AT < CURRENT TIMESTAMP - 30 DAYS
     OR REVOKED_AT < CURRENT TIMESTAMP - 30 DAYS
  FETCH FIRST 10000 ROWS ONLY
);`,expl:"<p><b>Approach:</b> the client holds a random opaque token; the DB stores only its SHA-256 hash, so a database leak doesn't expose usable tokens. Rotation chains tokens with <code>REPLACED_BY_ID</code>; <code>FAMILY_ID</code> groups a login so reuse of any old token revokes the whole chain.</p><p><b>Race safety:</b> the <code>AND REVOKED_AT IS NULL</code> condition makes the revoke conditional; if two requests refresh with the same token, only one update affects a row, and the other is treated as reuse.</p><p><b>NULLs:</b> <code>REVOKED_AT IS NULL</code> means active. <code>OR</code> in cleanup handles both expiry and revocation; NULL comparisons are simply false, so active unexpired rows are kept.</p><p><b>Index use:</b> unique index on the hash for lookups, family and user indexes for mass revocation, expiry index for cleanup. Chunked deletes with commits avoid long locks and log-full errors.</p><p class=\"note\">Hinglish: Token ka hash rakho, token nahi. Har refresh pe naya token, purana revoke. Purana token dobara aaya = chori, poori family band.</p>"}},
{t:"S52 · API request log table and a query for slowest endpoints (p95 approximation)",p:"Using <code>APP.API_REQUEST_LOG</code>, find the 10 slowest endpoints in the last 24 hours by p95 latency (endpoint = method + route template), with request count, average, max and error rate. Show an approach that works without percentile functions, and the shorter form if <code>PERCENTILE_CONT</code> is available.",
sol:{code:`-- DB2: p95 by ranking (works without percentile functions)
WITH RECENT AS (
  SELECT HTTP_METHOD || ' ' || ROUTE_TEMPLATE AS ENDPOINT, DURATION_MS, STATUS_CODE
  FROM APP.API_REQUEST_LOG
  WHERE LOGGED_AT >= CURRENT TIMESTAMP - 24 HOURS
),
RANKED AS (
  SELECT ENDPOINT, DURATION_MS, STATUS_CODE,
         ROW_NUMBER() OVER (PARTITION BY ENDPOINT ORDER BY DURATION_MS) AS RN,
         COUNT(*)     OVER (PARTITION BY ENDPOINT)                      AS CNT
  FROM RECENT
),
P95 AS (
  SELECT ENDPOINT, MIN(DURATION_MS) AS P95_MS          -- first row at/after the 95% position
  FROM RANKED
  WHERE RN >= CEILING(0.95 * CNT)
  GROUP BY ENDPOINT
)
SELECT R.ENDPOINT,
       COUNT(*)                                   AS REQUESTS,
       P.P95_MS,
       DECIMAL(AVG(DOUBLE(R.DURATION_MS)), 10, 1) AS AVG_MS,
       MAX(R.DURATION_MS)                         AS MAX_MS,
       DECIMAL(100.0 * SUM(CASE WHEN R.STATUS_CODE >= 500 THEN 1 ELSE 0 END) / COUNT(*), 5, 2) AS ERROR_PCT
FROM RECENT R
JOIN P95 P ON P.ENDPOINT = R.ENDPOINT
GROUP BY R.ENDPOINT, P.P95_MS
HAVING COUNT(*) >= 50                              -- ignore endpoints with too few samples
ORDER BY P.P95_MS DESC
FETCH FIRST 10 ROWS ONLY;

-- Shorter, if your DB2 version supports PERCENTILE_CONT (verify for your release)
SELECT HTTP_METHOD || ' ' || ROUTE_TEMPLATE AS ENDPOINT,
       COUNT(*) AS REQUESTS,
       PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY DURATION_MS) AS P95_MS
FROM APP.API_REQUEST_LOG
WHERE LOGGED_AT >= CURRENT TIMESTAMP - 24 HOURS
GROUP BY HTTP_METHOD, ROUTE_TEMPLATE
HAVING COUNT(*) >= 50
ORDER BY P95_MS DESC
FETCH FIRST 10 ROWS ONLY;

-- Supporting index for the time filter
CREATE INDEX APP.IX_REQLOG_TIME ON APP.API_REQUEST_LOG (LOGGED_AT, ROUTE_TEMPLATE, DURATION_MS);`,expl:"<p><b>Approach:</b> rank durations per endpoint and take the value at the 95% position (nearest-rank method). It's an approximation of interpolated percentiles but accurate enough for spotting slow endpoints. Averages hide tail latency, which is what users feel, hence p95.</p><p><b>Why route template:</b> grouping by raw URL (<code>/api/applications/42</code>, <code>/43</code>…) would create thousands of tiny groups; log the template instead.</p><p><b>Ties and NULLs:</b> ties in duration don't matter for the value. Durations are NOT NULL; if they could be NULL, filter them out. <code>AVG</code> over integers truncates in DB2, so cast to DOUBLE. The minimum-sample filter avoids ranking an endpoint that was called twice.</p><p><b>Scale:</b> log tables grow fast: partition by date (range partitioning) or move old rows to an archive, and keep the time-range index. For real-time monitoring an APM tool is better; this query suits periodic reports.</p><p class=\"note\">Hinglish: Average dhoka deta hai, p95 batata hai ki 100 mein se 5 sabse dheemi requests kitni dheemi hain. Route template pe group karo, raw URL pe nahi.</p>"}}]},
yourTurn:["Is a JWT encrypted? What should never be put in its payload?","Why keep access tokens short-lived, and how does the client get a new one?","What does [ApiController] do when the model is invalid, and how did you handle the same thing in Web API 2?","What is the default rejection status code of ASP.NET Core's rate limiter, and what should you set it to?","Scenario: a citizen reports \"Something went wrong\" while paying a fee. Your API uses ProblemDetails and correlation ids. Walk through how you find the root cause."],
yourTurnAns:["A standard signed JWT (JWS) is not encrypted; the payload is just Base64Url-encoded and anyone can read it. Never put passwords, secrets or sensitive personal data like ID numbers in it.","Because a JWT can't easily be revoked before expiry, a short lifetime limits damage if it leaks. The client sends its refresh token to a refresh endpoint, which validates it against the database, rotates it and issues a new access token.","It returns 400 with ValidationProblemDetails automatically before the action runs. In Web API 2 you checked ModelState.IsValid in the action or in a custom ActionFilterAttribute that returned BadRequest(ModelState).","503 Service Unavailable. Set RejectionStatusCode to 429 Too Many Requests, ideally with a Retry-After header.","Ask for the trace id shown on the error page (or find the request by user and time), search the logs for that id to get the full exception and the request path, follow it through outgoing calls (payment gateway, DB2) using the same id, reproduce with that data in UAT, then fix, add a test and monitor the endpoint's error rate."],
revision:["Cookies suit server-rendered MVC (need CSRF protection); bearer tokens suit APIs, SPAs and mobile.","JWT = header.payload.signature, Base64Url, signed not encrypted; validate issuer, audience, lifetime, key and algorithm.","HS256 = shared secret; RS256/ES256 = private key signs, public key verifies.","Short access tokens + rotating, hashed refresh tokens with reuse detection.","Token storage: avoid localStorage for long-lived tokens; HttpOnly Secure SameSite cookies or BFF; prevent XSS.","[ApiController] (Core 2.1+) → automatic 400 ValidationProblemDetails; Web API 2 → check ModelState yourself.","ProblemDetails (RFC 7807/9457) everywhere; AddProblemDetails .NET 7+, IExceptionHandler .NET 8+.","Log full errors with a correlation id; clients get a safe message + traceId.","Pagination: body envelope or Link/X-Total-Count headers (expose via CORS); cap pageSize.","Swagger: Swashbuckle (pre-.NET 9 templates) vs Microsoft.AspNetCore.OpenApi (.NET 9); rate limiting .NET 7+, set 429."]};
