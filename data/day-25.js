/* Day 25 */
DAYS[25]={title:"REST, HTTP methods, status codes",week:"Week 4 · Data access & Web API",
chips:["REST constraints","Resources & URIs","Safe vs idempotent","Status codes","Content negotiation","Versioning & ETags"],
concepts:`
<h2>Day 24 recap (2 minute)</h2>
<ul><li>N+1 = loop mein navigation touch; fix with Include ya (better) Select projection.</li><li>Read-only = AsNoTracking; multiple collections = AsSplitQuery (EF Core 5+).</li><li>Optimistic concurrency: token WHERE mein, conflict pe DbUpdateConcurrencyException.</li><li>DbContext already Unit of Work hai; IQueryable bahar leak mat karo.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>REST kya hai</h3>
<p>REST ek architectural style hai (Roy Fielding), koi protocol nahi. Main constraints: <b>client-server</b>, <b>stateless</b> (har request apne saath poori jaankari laaye), <b>cacheable</b>, <b>uniform interface</b> (resources, URIs, standard HTTP methods), <b>layered system</b>, aur optional <b>code on demand</b>.</p>
<p><b>Analogy:</b> Resource = sarkari office ki file. URI = file ka number (<code>/applications/42</code>). HTTP method = tum file ke saath kya karna chahte ho: dekhna (GET), nayi file banana (POST), poori file badalna (PUT), kuch pages badalna (PATCH), file band karna (DELETE). Status code = counter ka jawaab: "mil gayi" (200), "ban gayi" (201), "aisi file nahi" (404).</p>
<h3>URI design</h3>
<ul><li>Noun use karo, verb nahi: <code>/applications</code>, na ki <code>/getApplications</code>.</li><li>Plural collection + id: <code>/applications/42/payments</code>.</li><li>Filter, sort, page query string mein: <code>?status=PENDING&amp;page=2</code>.</li></ul>
<h3>Safe vs idempotent</h3>
<p><b>Safe</b> = server state nahi badalta (GET, HEAD, OPTIONS). <b>Idempotent</b> = ek baar karo ya das baar, result same (GET, PUT, DELETE + safe methods). POST aur PATCH by definition idempotent nahi hain — isliye payment jaise POST ke liye Idempotency-Key pattern chahiye.</p>
<h3>Web API 2 vs ASP.NET Core Web API</h3>
<ul><li><b>Web API 2</b> (.NET Framework): <code>System.Web.Http.ApiController</code>, <code>IHttpActionResult</code>, MVC 5 se alag pipeline, default XML + JSON formatters, <code>CreatedAtRoute</code>.</li><li><b>ASP.NET Core:</b> <code>ControllerBase</code> + <code>[ApiController]</code>, <code>ActionResult&lt;T&gt;</code>, MVC aur API ek hi framework, default sirf JSON (System.Text.Json), <code>CreatedAtAction</code>, automatic 400.</li></ul>`,
qa:[
{t:"What makes an API RESTful? Name the REST constraints.",s:0,
a:"REST is an architectural style defined by constraints. Client-server separation, statelessness, so each request carries everything needed and the server keeps no session, cacheability, a uniform interface built on resources identified by URIs and manipulated through representations with standard methods, a layered system, so clients don't know about proxies or gateways, and optional code on demand. In practice most JSON-over-HTTP APIs are partly RESTful. Full REST also includes hypermedia, which few APIs implement.",
h:"REST ek style hai, protocol nahi. Sabse important: stateless (server tumhe yaad nahi rakhta, har request mein token/data bhejo) aur uniform interface (resources + standard HTTP methods).",
f:["Is an API that uses only POST RESTful? (No, it ignores the uniform interface.)","What is the Richardson Maturity Model? (Levels 0–3: single endpoint, resources, HTTP verbs, hypermedia.)"],
tip:"Constraints ke naam ke saath \"stateless\" ka practical matlab (no server session) batao."},
{t:"Explain GET, POST, PUT, PATCH and DELETE semantics with examples from an applications API.",s:0,
a:"GET /applications/42 reads a representation without changing anything. POST /applications creates a new application, and the server assigns the id and returns 201 with a Location header. PUT /applications/42 replaces the whole resource with the representation sent. PATCH /applications/42 applies a partial update, for example only the status. DELETE /applications/42 removes it, or soft-deletes it. POST is also used for actions that don't fit CRUD, like POST /applications/42/approval.",
h:"GET = dekhna, POST = naya banana, PUT = poora badalna, PATCH = thoda badalna, DELETE = hatana. Approve jaise action ko bhi ek resource ki tarah model karo: POST /applications/42/approval.",
c:`GET    /api/applications?status=PENDING&page=1   200
GET    /api/applications/42                      200 / 404
POST   /api/applications                         201 + Location
PUT    /api/applications/42                      204 (or 200 with body)
PATCH  /api/applications/42                      204 / 200
DELETE /api/applications/42                      204 / 404
POST   /api/applications/42/approval             200 / 409`,
f:["Can PUT create a resource? (Yes, if the client chooses the id; return 201.)","Should GET have a body? (No, semantics are undefined; use query parameters.)"],
tip:"Har method ke saath expected status code bolna answer ko complete banata hai."},
{t:"What is the difference between safe and idempotent methods? Why does it matter?",s:0,
a:"A safe method doesn't change server state: GET, HEAD, OPTIONS. An idempotent method has the same effect whether you call it once or many times: all safe methods plus PUT and DELETE. POST isn't idempotent, and PATCH isn't guaranteed to be. It matters because clients, proxies and retry policies can automatically retry idempotent requests after a timeout without risk, but retrying a POST could create a duplicate application or charge a payment twice.",
h:"Safe = kuch nahi badalta. Idempotent = baar-baar karo, result ek hi. DELETE dobara karo to bhi resource gaya hi rahega. POST dobara = doosra record, isliye retry khatarnak.",
f:["Is DELETE idempotent if the second call returns 404? (Yes; idempotency is about server state, not the response code.)","Can you make PATCH idempotent? (Yes, if it sets values rather than increments.)"],
tip:"\"Idempotency is about state, not response\" — yeh line bolna strong answer hai."},
{t:"PUT vs PATCH: when do you use which, and how do you implement PATCH in ASP.NET Core?",s:0,
a:"PUT replaces the full resource, so missing fields are expected to be reset or rejected. It suits forms that always send everything. PATCH changes only what's specified, which is better for small updates like a status change and avoids overwriting fields the client didn't load. In ASP.NET Core you can accept a JSON Patch document with JsonPatchDocument, which historically required the Newtonsoft.Json input formatter, or define a small DTO with nullable properties for a merge-style patch. Either way you validate the result after applying.",
h:"PUT = poora form dobara bhejo. PATCH = sirf badla hua field bhejo. PUT mein koi field chhoot gaya to woh khaali ho sakta hai — dhyan rakho.",
c:`// JSON Patch body: [{ "op": "replace", "path": "/status", "value": "APPROVED" }]
[HttpPatch("{id:int}")]
public async Task<IActionResult> Patch(int id, [FromBody] JsonPatchDocument<ApplicationUpdateDto> patch)
{
    var app = await _db.Applications.FindAsync(id);
    if (app is null) return NotFound();
    var dto = _mapper.ToUpdateDto(app);
    patch.ApplyTo(dto, ModelState);
    if (!TryValidateModel(dto)) return ValidationProblem(ModelState);
    _mapper.Apply(dto, app);
    await _db.SaveChangesAsync();
    return NoContent();
}`,
f:["What Content-Type does JSON Patch use? (application/json-patch+json.)","What's JSON Merge Patch? (application/merge-patch+json: send a partial object.)"],
tip:"Lost-update risk (PUT mein field chhootna) bolna practical sense dikhata hai."},
{t:"Walk through the important HTTP status codes and when you'd return each.",s:0,
a:"200 OK for successful reads or updates with a body, 201 Created with a Location header after creating, 202 Accepted when work is queued, and 204 No Content for success with no body. 301 for a permanent move and 304 Not Modified when the client's cached ETag still matches. 400 for malformed input, 401 when not authenticated, 403 when authenticated but not allowed, 404 not found, 409 conflict with current state, 412 when a precondition like If-Match fails, 415 for an unsupported content type, 422 for well-formed but semantically invalid input, and 429 for rate limiting. 500 for unhandled server errors, and 503 when the service is temporarily unavailable.",
h:"2xx = sab theek, 3xx = kahin aur dekho / cache use karo, 4xx = client ki galti, 5xx = server ki galti. 401 = \"kaun ho tum?\", 403 = \"pehchaan liya, lekin ijazat nahi\".",
c:`201 Created        Location: /api/applications/42
202 Accepted       Location: /api/jobs/9f1c   (poll for status)
304 Not Modified   (If-None-Match matched the ETag)
409 Conflict       { "title": "Application already approved" }
412 Precondition Failed  (If-Match ETag is stale)
429 Too Many Requests    Retry-After: 30`,
f:["When 400 vs 422? (400 for malformed syntax; 422 for valid JSON that breaks business rules. Many APIs use 400 for both; be consistent.)","Should you return 404 or 403 for another user's record? (Often 404, to avoid revealing existence.)"],
tip:"401 vs 403 aur 400 vs 422 — yeh do pairs zaroor poochhe jaate hain. Consistency par zor do."},
{t:"Design the URIs for an applications API with payments and documents. Where do filtering, sorting and paging go?",s:1,
a:"Collections are plural nouns and items are addressed by id: /api/applications and /api/applications/42. Sub-resources that belong to a parent nest one level: /api/applications/42/payments and /api/applications/42/documents. I avoid deep nesting beyond that. Filtering, sorting and paging go in the query string, like /api/applications?status=PENDING&district=12&sort=-submittedOn&page=2&pageSize=20. Actions that aren't CRUD become sub-resources, like POST /api/applications/42/approval. I keep casing consistent and never put verbs like getApplications in the path.",
h:"URI mein naam (noun), method mein kaam (verb). Filter/sort/page query string mein. Approval jaise action ko bhi ek chhoti resource bana do.",
f:["Why not /api/applications/getByStatus/PENDING? (Verb in path; filtering belongs in the query.)","When should a payment be top-level? (When it's accessed independently, e.g. /api/payments/{ref}.)"],
tip:"Consistent naming aur shallow nesting — design questions mein yahi dekha jaata hai."},
{t:"What is content negotiation, and how does it differ between Web API 2 and ASP.NET Core?",s:0,
a:"The client sends an Accept header saying which formats it wants, and the server picks a formatter and sets Content-Type in the response. For request bodies, Content-Type tells the server how to read it, and an unsupported type gets 415. Web API 2 ships with JSON and XML formatters by default, using Json.NET for JSON. ASP.NET Core only has JSON by default, using System.Text.Json since 3.0; you add AddXmlSerializerFormatters for XML, and setting ReturnHttpNotAcceptable makes it return 406 instead of falling back to JSON.",
h:"Accept = \"mujhe JSON chahiye\", Content-Type = \"main yeh JSON bhej raha hoon\". Web API 2 XML bhi default deta tha, Core sirf JSON deta hai jab tak tum XML add na karo.",
c:`// ASP.NET Core
builder.Services.AddControllers(o => o.ReturnHttpNotAcceptable = true)  // 406 for unknown Accept
                .AddXmlSerializerFormatters();

// Web API 2: remove XML so browsers get JSON
config.Formatters.Remove(config.Formatters.XmlFormatter);`,
f:["Why does a browser get XML from Web API 2? (Browsers send Accept: application/xml among others.)","How do you switch Core to Newtonsoft? (AddNewtonsoftJson from Microsoft.AspNetCore.Mvc.NewtonsoftJson.)"],
tip:"Web API 2 vs Core ka default formatter fark — exactly yahi precise detail interviewer sunna chahta hai."},
{t:"What is HATEOAS? Would you implement it?",s:0,
a:"HATEOAS, hypermedia as the engine of application state, means responses include links to related resources and allowed next actions, so clients navigate the API from responses rather than hard-coding URLs. For example, a pending application includes an approve link, while an approved one doesn't. It's the highest level of the Richardson model. In practice most internal and portal APIs skip full HATEOAS because clients are built alongside the API, but adding self and next-page links, and links for allowed actions, is useful and cheap.",
h:"Response ke andar hi links: \"ab tum yeh kar sakte ho\". Jaise ATM screen sirf wahi options dikhata hai jo abhi allowed hain. Full HATEOAS kam log karte hain, lekin self/next links useful hain.",
c:`{
  "appId": 42,
  "status": "PENDING",
  "links": [
    { "rel": "self",    "href": "/api/applications/42",          "method": "GET" },
    { "rel": "approve", "href": "/api/applications/42/approval", "method": "POST" },
    { "rel": "payments","href": "/api/applications/42/payments", "method": "GET" }
  ]
}`,
f:["Name a standard hypermedia format. (HAL, JSON:API, Siren.)","How does it help clients? (Business rules about allowed actions stay on the server.)"],
tip:"Honest raho: \"partial HATEOAS in practice\" — over-claim mat karo."},
{t:"What API versioning approaches exist, and which would you choose?",s:1,
a:"Common options are a URL segment like /api/v1/applications, a query string like ?api-version=1.0, a custom header like X-Api-Version, and media-type versioning in the Accept header. URL versioning is the most visible and easiest to route, cache and test, so it's my default for public or portal APIs. Header and media type versions keep URLs clean but are harder to test in a browser. In ASP.NET Core the Asp.Versioning packages support all of these. Whatever the choice, version only on breaking changes and keep old versions alive for a published deprecation period.",
h:"v1, v2 URL mein = sabse simple aur dikhne wala. Header versioning saaf URL deta hai lekin browser se test mushkil. Breaking change pe hi naya version, aur purane ko notice deke band karo.",
c:`// ASP.NET Core with Asp.Versioning.Mvc
builder.Services.AddApiVersioning(o =>
{
    o.DefaultApiVersion = new ApiVersion(1, 0);
    o.AssumeDefaultVersionWhenUnspecified = true;
    o.ReportApiVersions = true;          // api-supported-versions header
});

[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/applications")]
public class ApplicationsController : ControllerBase { }`,
f:["What counts as a breaking change? (Removing/renaming fields, changing types or required inputs, changing status codes.)","Is adding a field breaking? (Usually not, if clients ignore unknown fields.)"],
tip:"\"Breaking change pe hi version\" — yeh principle bolna design maturity dikhata hai."},
{t:"What is an ETag, and how do you use it for caching and concurrency?",s:1,
a:"An ETag is a validator for a specific version of a resource, often a hash or the row version, returned in the ETag header. For caching, the client sends If-None-Match with it on the next GET, and if nothing changed the server returns 304 Not Modified with no body. For concurrency, the client sends If-Match on PUT or PATCH; if the resource changed meanwhile, the server returns 412 Precondition Failed instead of overwriting. That's optimistic concurrency over HTTP, using the same version column as EF concurrency tokens.",
h:"ETag = resource ka fingerprint. GET pe: \"badla nahi? to 304, data mat bhejo\". PUT pe: \"mera version abhi bhi latest hai? nahi to 412\". Kal wala concurrency token hi yahan ETag ban jaata hai.",
c:`[HttpPut("{id:int}")]
public async Task<IActionResult> Put(int id, ApplicationUpdateDto dto,
    [FromHeader(Name = "If-Match")] string? ifMatch)
{
    var app = await _db.Applications.FindAsync(id);
    if (app is null) return NotFound();
    var current = "\\"" + app.VersionNo + "\\"";
    if (ifMatch is null) return StatusCode(428);            // Precondition Required
    if (ifMatch != current) return StatusCode(412);
    // apply dto, increment VersionNo, save
    return NoContent();
}`,
f:["Strong vs weak ETag? (W/ prefix means semantically equivalent, not byte-identical.)","What's 428? (Precondition Required: the server demands If-Match.)"],
tip:"ETag ko Day 24 ke concurrency token se jodna aur 304/412 dono uses batana best answer hai."},
{t:"A long-running operation, like generating a district report, takes two minutes. How should the API respond?",s:1,
a:"I wouldn't keep the HTTP request open for two minutes, because gateways, load balancers and clients will time out. Instead, POST /api/reports accepts the request, queues the work and returns 202 Accepted with a Location header pointing to a status resource like /api/reports/jobs/123. The client polls that resource, which returns the state and, when done, a link to the result, or the server notifies via a webhook or SignalR. The background work runs in a hosted service or queue worker, not in the request thread.",
h:"Lambi report ke liye request khula mat rakho. 202 bolo (\"le liya, kaam chal raha hai\"), ek status URL do, client wahan se check karta rahe. Jaise courier ka tracking number.",
c:`[HttpPost]
public async Task<IActionResult> Create(ReportRequest req)
{
    var jobId = await _queue.EnqueueAsync(req);
    return AcceptedAtAction(nameof(GetStatus), new { jobId }, new { jobId, status = "QUEUED" });
}

[HttpGet("jobs/{jobId}")]
public async Task<IActionResult> GetStatus(Guid jobId)
{
    var job = await _jobs.FindAsync(jobId);
    return job is null ? NotFound() : Ok(job);   // QUEUED / RUNNING / DONE + resultUrl
}`,
f:["What should the status endpoint return when done? (200 with a result link, or 303 See Other to the result.)","Where does the work run in ASP.NET Core? (BackgroundService with a queue, or an external worker.)"],
tip:"202 + Location + polling — yeh teen cheezein ek saath bolo. Request thread mein lamba kaam = galat design."},
{t:"A client calls your API and gets 415 Unsupported Media Type on a POST that works in Postman. What's wrong?",s:1,
a:"415 means the server can't read the body in the format given by Content-Type. The client probably isn't sending Content-Type application/json, for example a jQuery or fetch call sending form-encoded data or text/plain, or the header is missing. In ASP.NET Core with ApiController, complex parameters are bound from the body by default, so a form post gets 415. The fix is to send the correct Content-Type and a JSON string body, or, if forms are intended, use FromForm on the parameter.",
h:"Postman JSON header khud laga deta hai, tumhara JS code shayad nahi. Content-Type: application/json bhejo aur body ko JSON.stringify karo. 415 = \"yeh format main nahi padh sakta\".",
c:`// JavaScript fix
fetch("/api/applications", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ applicantId: 7, districtId: 12 })
});

// jQuery
$.ajax({ url: "/api/applications", type: "POST",
         contentType: "application/json", data: JSON.stringify(model) });`,
f:["What's jQuery's default contentType? (application/x-www-form-urlencoded.)","When would you see 406 instead? (The Accept header asks for a format the server can't produce and ReturnHttpNotAcceptable is on.)"],
tip:"jQuery ka default form-encoded hona — MVC background walon ke liye yeh classic bug hai."},
{t:"Should an API return 200 with an error flag in the body, like { success: false }, or proper status codes?",s:1,
a:"Proper status codes. HTTP clients, proxies, monitoring, retry policies and logging all rely on the status code. A 200 with success false hides failures from dashboards and makes clients parse every body. I return the right 4xx or 5xx code with a consistent error body, ideally ProblemDetails with type, title, status, detail and a trace id. Business outcomes that aren't errors, like an application being found ineligible, can be a normal 200 with that result in the body.",
h:"200 ke andar error chhupana = monitoring andhi ho jaati hai. Sahi status code + standard error body (ProblemDetails). Haan, business result (eligible nahi hai) error nahi hai, woh 200 mein aa sakta hai.",
f:["What standard defines ProblemDetails? (RFC 7807, updated by RFC 9457.)","How does ASP.NET Core return it for validation errors? (ValidationProblemDetails with [ApiController].)"],
tip:"Legacy MVC JSON endpoints mein {success:false} pattern common tha. Kaho ki aap use REST style mein migrate karoge — practical lagta hai."},
{t:"How is ASP.NET Web API 2 different from ASP.NET Core Web API at the code level?",s:0,
a:"Web API 2 runs on .NET Framework with System.Web.Http. Controllers derive from ApiController, actions return IHttpActionResult or HttpResponseMessage, routing is configured in WebApiConfig with MapHttpRoute or attribute routes, and it has a separate pipeline and filters from MVC 5. ASP.NET Core unifies MVC and API: API controllers derive from ControllerBase with the ApiController attribute, return IActionResult or ActionResult of T, get automatic 400 responses and binding-source inference, use built-in DI, and run through middleware. Helper names differ too, for example CreatedAtRoute in Web API 2 versus CreatedAtAction in Core.",
h:"Web API 2 = MVC 5 ka alag bhai, alag namespace (System.Web.Http), alag filters. Core mein dono ek hi framework hain. [ApiController] automatic validation aur binding rules deta hai.",
c:`// Web API 2 (.NET Framework)
public class ApplicationsController : ApiController
{
    public IHttpActionResult Get(int id)
    {
        var app = _repo.Find(id);
        if (app == null) return NotFound();
        return Ok(app);
    }
}

// ASP.NET Core
[ApiController, Route("api/[controller]")]
public class ApplicationsController : ControllerBase
{
    [HttpGet("{id:int}")]
    public async Task<ActionResult<ApplicationDto>> Get(int id)
    {
        var app = await _repo.FindAsync(id);
        if (app is null) return NotFound();
        return app;                              // 200
    }
}`,
f:["Can an MVC 5 filter be applied to a Web API 2 controller? (No, they're different types in different namespaces.)","What does [ApiController] infer? (FromBody for complex types, FromRoute/FromQuery for simple ones.)"],
tip:"Namespace (System.Web.Mvc vs System.Web.Http) wala confusion MVC 5 developers mein common hai — clearly batao."},
{t:"How do you make sure a REST API is cache-friendly?",s:0,
a:"I make GET responses cacheable where the data allows it: set Cache-Control with a max-age or no-store for sensitive data, add ETag or Last-Modified validators so clients can revalidate cheaply with 304, and keep URLs stable so the same resource has one URL. Personal or authorised data gets private or no-store so shared proxies don't cache it. In ASP.NET Core, ResponseCache sets headers, and response caching or output caching middleware, the latter in .NET 7+, can cache on the server.",
h:"GET ko cache karne do, lekin personal data ko public cache mein nahi. ETag se client sirf pooch le \"badla kya?\" — 304 mile to data dobara nahi aata.",
c:`[HttpGet("districts")]
[ResponseCache(Duration = 3600, Location = ResponseCacheLocation.Any)]
public IActionResult Districts() => Ok(_lookup.Districts());   // static reference data

[HttpGet("{id:int}")]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public IActionResult Get(int id) => Ok(_repo.Find(id));          // personal data`,
f:["Difference between response caching and output caching? (Response caching follows HTTP headers; output caching (.NET 7+) is server-controlled.)","What does Vary do? (Caches separate copies per header, e.g. Accept-Language.)"],
tip:"Personal data ko no-store/private bolna — government portal context mein security awareness dikhata hai."}
],
coding:[
{t:"C49 · Design and implement a RESTful ApplicationsController (CRUD with correct status codes and CreatedAtAction)",p:"In ASP.NET Core, implement <code>ApplicationsController</code> with: GET list (filters + paging), GET by id, POST (201 + Location), PUT (204, 404, 409 if the application is already approved), DELETE (204/404). Use DTOs, not entities, and <code>ActionResult&lt;T&gt;</code>. Mention what changes in Web API 2.",hint:"[ApiController] + [Route(\"api/[controller]\")], CreatedAtAction(nameof(GetById), new { id }, dto). Validation 400 apne aap aayega.",
sol:{code:`[ApiController]
[Route("api/[controller]")]
[Produces("application/json")]
public class ApplicationsController : ControllerBase
{
    private readonly PortalContext _db;
    public ApplicationsController(PortalContext db) => _db = db;

    // GET api/applications?status=PENDING&page=1&pageSize=20
    [HttpGet]
    public async Task<ActionResult<PagedResult<ApplicationDto>>> GetList(
        [FromQuery] string? status, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        if (page < 1 || pageSize is < 1 or > 100)
            return BadRequest("page must be >= 1 and pageSize between 1 and 100.");
        var q = _db.Applications.AsNoTracking().Where(a => !a.IsDeleted);
        if (!string.IsNullOrEmpty(status)) q = q.Where(a => a.Status == status);
        int total = await q.CountAsync();
        var items = await q.OrderByDescending(a => a.SubmittedOn).ThenByDescending(a => a.AppId)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(a => new ApplicationDto(a.AppId, a.ApplicantId, a.DistrictId, a.Status, a.SubmittedOn))
            .ToListAsync();
        return Ok(new PagedResult<ApplicationDto>(items, page, pageSize, total));
    }

    [HttpGet("{id:int}")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApplicationDto>> GetById(int id)
    {
        var dto = await _db.Applications.AsNoTracking()
            .Where(a => a.AppId == id && !a.IsDeleted)
            .Select(a => new ApplicationDto(a.AppId, a.ApplicantId, a.DistrictId, a.Status, a.SubmittedOn))
            .FirstOrDefaultAsync();
        if (dto is null) return NotFound();
        return dto;                              // implicit ActionResult<T> -> 200
    }

    [HttpPost]
    [ProducesResponseType(StatusCodes.Status201Created)]
    public async Task<ActionResult<ApplicationDto>> Create(CreateApplicationDto input)
    {   // invalid input never reaches here: [ApiController] returns 400 automatically
        var entity = new Application
        {
            ApplicantId = input.ApplicantId, DistrictId = input.DistrictId,
            Status = "SUBMITTED", SubmittedOn = DateTime.UtcNow
        };
        _db.Applications.Add(entity);
        await _db.SaveChangesAsync();
        var dto = new ApplicationDto(entity.AppId, entity.ApplicantId, entity.DistrictId, entity.Status, entity.SubmittedOn);
        return CreatedAtAction(nameof(GetById), new { id = entity.AppId }, dto);  // 201 + Location
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, UpdateApplicationDto input)
    {
        var entity = await _db.Applications.FirstOrDefaultAsync(a => a.AppId == id && !a.IsDeleted);
        if (entity is null) return NotFound();
        if (entity.Status == "APPROVED")
            return Conflict(new ProblemDetails { Title = "Approved applications cannot be edited." });
        entity.DistrictId = input.DistrictId;
        entity.Remarks = input.Remarks;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var entity = await _db.Applications.FirstOrDefaultAsync(a => a.AppId == id && !a.IsDeleted);
        if (entity is null) return NotFound();
        entity.IsDeleted = true;                 // soft delete (see S50)
        await _db.SaveChangesAsync();
        return NoContent();
    }
}

public record ApplicationDto(int AppId, int ApplicantId, int DistrictId, string Status, DateTime SubmittedOn);
public record CreateApplicationDto([Range(1, int.MaxValue)] int ApplicantId, [Range(1, 99)] int DistrictId);
public record UpdateApplicationDto([Range(1, 99)] int DistrictId, [StringLength(500)] string? Remarks);
public record PagedResult<T>(IReadOnlyList<T> Items, int Page, int PageSize, int TotalCount);`,expl:"<p><b>Complexity:</b> each action is one or two queries; list uses COUNT + one page query.</p><p><b>Common mistakes:</b> returning entities (over-posting, leaking internal fields, serialization cycles), returning 200 instead of 201 for creation, building the Location header by hand, returning 200 with an empty body instead of 204, using 400 for \"not found\", forgetting a stable <code>ORDER BY</code> before paging, and not capping <code>pageSize</code>.</p><p><b>How to present:</b> \"DTOs in and out, ActionResult&lt;T&gt; for typed responses, CreatedAtAction for 201 + Location, 404 for missing, 409 for a state conflict, 204 for updates and deletes. Validation is automatic with [ApiController].\"</p><p><b>Web API 2 differences:</b> derive from <code>ApiController</code>, return <code>IHttpActionResult</code>, use <code>CreatedAtRoute(\"DefaultApi\", new { id }, dto)</code> (there's no CreatedAtAction), check <code>ModelState.IsValid</code> yourself or via a filter, and <code>Conflict()</code> takes no body (use <code>Content(HttpStatusCode.Conflict, …)</code>). Records need C# 9+; <code>is &lt; 1 or &gt; 100</code> patterns need C# 9+.</p><p class=\"note\">Hinglish: Har action ka sahi status code: create = 201 + Location, update/delete = 204, nahi mila = 404, galat state = 409. Entity nahi, DTO bhejo.</p>"}},
{t:"C50 · Idempotent POST using an Idempotency-Key header",p:"Clients retry <code>POST /api/payments</code> after timeouts, creating duplicate payments. Implement idempotency: the client sends an <code>Idempotency-Key</code> header (a GUID). The first request is processed and its response stored; retries with the same key return the stored response; the same key with a different body returns 422; a concurrent duplicate in progress returns 409.",hint:"Key ko DB table mein UNIQUE constraint ke saath pehle insert karo (claim). Duplicate key error = koi aur pehle se kar raha/kar chuka. Request body ka hash bhi store karo.",
sol:{code:`// DB2 table (unique key is the real guard against races)
// CREATE TABLE APP.IDEMPOTENCY_KEY (
//   IDEM_KEY VARCHAR(64) NOT NULL PRIMARY KEY, REQUEST_HASH CHAR(64) NOT NULL,
//   STATUS VARCHAR(12) NOT NULL, RESPONSE_CODE SMALLINT, RESPONSE_BODY CLOB(64K),
//   CREATED_AT TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP);

[HttpPost]
public async Task<IActionResult> CreatePayment(
    [FromHeader(Name = "Idempotency-Key")] string? key, CreatePaymentDto input)
{
    if (string.IsNullOrWhiteSpace(key) || key.Length > 64)
        return BadRequest("Idempotency-Key header is required.");

    string hash = Convert.ToHexString(SHA256.HashData(
        JsonSerializer.SerializeToUtf8Bytes(input)));            // .NET 5+

    var record = new IdempotencyRecord { Key = key, RequestHash = hash, Status = "IN_PROGRESS" };
    _db.IdempotencyKeys.Add(record);
    try
    {
        await _db.SaveChangesAsync();                            // claim the key
    }
    catch (DbUpdateException)                                    // duplicate key (DB2 -803)
    {
        _db.Entry(record).State = EntityState.Detached;
        var existing = await _db.IdempotencyKeys.AsNoTracking().SingleAsync(k => k.Key == key);
        if (existing.RequestHash != hash)
            return UnprocessableEntity("Idempotency-Key was reused with a different request.");
        if (existing.Status == "IN_PROGRESS")
            return Conflict("A request with this Idempotency-Key is still being processed.");
        return new ContentResult                                 // replay the stored response
        {
            StatusCode = existing.ResponseCode,
            Content = existing.ResponseBody,
            ContentType = "application/json"
        };
    }

    try
    {
        var payment = await _paymentService.CreateAsync(input);  // the real work
        var dto = new PaymentDto(payment.PaymentId, payment.AppId, payment.Amount, payment.Status);

        record.Status = "COMPLETED";
        record.ResponseCode = StatusCodes.Status201Created;
        record.ResponseBody = JsonSerializer.Serialize(dto);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetPayment), new { id = dto.PaymentId }, dto);
    }
    catch
    {
        _db.IdempotencyKeys.Remove(record);                      // allow a clean retry
        await _db.SaveChangesAsync();
        throw;
    }
}`,expl:"<p><b>Complexity:</b> one extra insert and one update per request; retries cost one lookup.</p><p><b>Common mistakes:</b> check-then-insert without a unique constraint (two concurrent requests both see \"not found\" and both charge), storing keys in server memory (lost on restart, not shared across servers), not comparing the request hash (a buggy client reuses a key for a different payment), caching failures forever, and never expiring keys (add a cleanup job, e.g. delete after 24–72 hours).</p><p><b>How to present:</b> \"The unique key in the database is the lock. First request claims it and stores the response; retries replay it; a different body with the same key is rejected. This makes POST safe to retry, like the approach many payment gateways use.\" Ideally the payment insert and the key update share one transaction. Ensure the 409/422 bodies follow your ProblemDetails format. <code>Convert.ToHexString</code> and <code>SHA256.HashData</code> need .NET 5+.</p><p class=\"note\">Hinglish: Client har payment ke saath ek unique key bhejta hai. DB mein UNIQUE key pehle claim karo. Dobara same key aaye to purana jawaab lauta do, naya payment mat banao.</p>"}}],
sql:{schema:`-- DB2 LUW
CREATE TABLE APP.APPLICATION (
  APP_ID        INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APPLICANT_ID  INTEGER NOT NULL,
  DISTRICT_ID   INTEGER NOT NULL,
  STATUS        VARCHAR(20) NOT NULL,
  SUBMITTED_ON  TIMESTAMP NOT NULL,
  REMARKS       VARCHAR(500),
  IS_DELETED    CHAR(1) NOT NULL DEFAULT 'N' CHECK (IS_DELETED IN ('Y','N')),
  DELETED_ON    TIMESTAMP,
  DELETED_BY    VARCHAR(50)
);
CREATE TABLE APP.APPLICANT (
  APPLICANT_ID  INTEGER NOT NULL PRIMARY KEY,
  FULL_NAME     VARCHAR(100) NOT NULL
);
CREATE INDEX APP.IX_APP_STATUS_SUB ON APP.APPLICATION (IS_DELETED, STATUS, SUBMITTED_ON DESC, APP_ID DESC);`,
items:[
{t:"S49 · Query behind GET /applications?status=&page=&sort= with safe sorting (whitelist)",p:"Write the DB2 query for the list endpoint: optional status filter, page/pageSize, and a <code>sort</code> parameter that may be <code>submittedOn</code>, <code>-submittedOn</code>, <code>name</code> or <code>-name</code>. Column names can't be parameters, so show how the API maps <code>sort</code> safely. Return the total count too.",
sol:{code:`-- DB2 LUW 11.1+ (OFFSET); one statement returns rows + total via a window function
SELECT APP_ID, APPLICANT_NAME, STATUS, SUBMITTED_ON, TOTAL_COUNT
FROM (
  SELECT A.APP_ID, P.FULL_NAME AS APPLICANT_NAME, A.STATUS, A.SUBMITTED_ON,
         COUNT(*) OVER () AS TOTAL_COUNT
  FROM APP.APPLICATION A
  JOIN APP.APPLICANT P ON P.APPLICANT_ID = A.APPLICANT_ID
  WHERE A.IS_DELETED = 'N'
    AND (CAST(? AS VARCHAR(20)) IS NULL OR A.STATUS = ?)      -- status (bound twice)
) T
ORDER BY SUBMITTED_ON DESC, APP_ID DESC                        -- injected from whitelist only
OFFSET ? ROWS FETCH FIRST ? ROWS ONLY;                         -- (page-1)*pageSize, pageSize

-- Older DB2 without OFFSET: ROW_NUMBER
SELECT * FROM (
  SELECT A.APP_ID, A.STATUS, A.SUBMITTED_ON,
         ROW_NUMBER() OVER (ORDER BY A.SUBMITTED_ON DESC, A.APP_ID DESC) AS RN
  FROM APP.APPLICATION A WHERE A.IS_DELETED = 'N'
) T WHERE RN BETWEEN ? AND ?;

/* C#: map the sort parameter through a whitelist, never concatenate raw input
var sortMap = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase) {
  ["submittedOn"]  = "SUBMITTED_ON ASC, APP_ID ASC",
  ["-submittedOn"] = "SUBMITTED_ON DESC, APP_ID DESC",
  ["name"]         = "APPLICANT_NAME ASC, APP_ID ASC",
  ["-name"]        = "APPLICANT_NAME DESC, APP_ID DESC" };
if (!sortMap.TryGetValue(sort ?? "-submittedOn", out var orderBy)) return BadRequest("Invalid sort.");
string sql = baseSql + " ORDER BY " + orderBy + " OFFSET ? ROWS FETCH FIRST ? ROWS ONLY";
*/`,expl:"<p><b>Approach:</b> values (status, offset, page size) are parameters; identifiers (sort column and direction) can't be, so they come only from a fixed dictionary. Unknown sort values return 400. With EF Core you'd map the same whitelist to <code>OrderBy</code> expressions instead of strings.</p><p><b>Ties:</b> every sort includes <code>APP_ID</code> as a unique tie-breaker, so pages don't repeat or skip rows.</p><p><b>NULLs:</b> the optional filter uses <code>? IS NULL OR STATUS = ?</code>; the CAST gives the untyped marker a type. For big tables, building the WHERE dynamically (only when a status is given) gives a better plan.</p><p><b>Count:</b> <code>COUNT(*) OVER ()</code> avoids a second query but computes over all matching rows; a separate COUNT is fine too. Note it returns no rows (so no total) when the page is past the end. <code>OFFSET</code> needs DB2 LUW 11.1+ / z/OS 12+; deep pages are slow, see keyset pagination (S48).</p><p class=\"note\">Hinglish: Value = parameter, column naam = whitelist se. User ka sort string kabhi seedha SQL mein mat jodo. APP_ID tie-breaker zaroor lagao.</p>"}},
{t:"S50 · Soft delete with IS_DELETED and filtered queries",p:"Implement soft delete for applications: the DELETE endpoint marks the row deleted with who/when, normal queries exclude deleted rows, admins can list and restore them, and an old-data purge removes rows deleted more than 3 years ago. Discuss the impact on unique constraints and indexes.",
sol:{code:`-- DB2: soft delete (what DELETE /api/applications/42 runs)
UPDATE APP.APPLICATION
SET IS_DELETED = 'Y', DELETED_ON = CURRENT TIMESTAMP, DELETED_BY = ?
WHERE APP_ID = ? AND IS_DELETED = 'N';          -- 0 rows -> 404 (or already deleted)

-- Normal reads always filter
SELECT APP_ID, STATUS, SUBMITTED_ON
FROM APP.APPLICATION
WHERE IS_DELETED = 'N' AND STATUS = ?
ORDER BY SUBMITTED_ON DESC, APP_ID DESC
FETCH FIRST 20 ROWS ONLY;

-- Option: a view so report writers can't forget the filter
CREATE OR REPLACE VIEW APP.V_APPLICATION_ACTIVE AS
  SELECT * FROM APP.APPLICATION WHERE IS_DELETED = 'N';

-- Admin: deleted in the last 30 days, and restore
SELECT APP_ID, DELETED_ON, DELETED_BY
FROM APP.APPLICATION
WHERE IS_DELETED = 'Y' AND DELETED_ON >= CURRENT TIMESTAMP - 30 DAYS;

UPDATE APP.APPLICATION
SET IS_DELETED = 'N', DELETED_ON = NULL, DELETED_BY = NULL
WHERE APP_ID = ? AND IS_DELETED = 'Y';

-- Purge (run in chunks to limit locks and log usage; check FK children first)
DELETE FROM (
  SELECT * FROM APP.APPLICATION
  WHERE IS_DELETED = 'Y' AND DELETED_ON < CURRENT TIMESTAMP - 3 YEARS
  FETCH FIRST 5000 ROWS ONLY
);`,expl:"<p><b>Approach:</b> soft delete keeps an audit trail and allows undo, which government portals usually need. Every read must filter <code>IS_DELETED = 'N'</code>: centralise it with a view, or in EF Core with a global query filter (<code>HasQueryFilter(a =&gt; !a.IsDeleted)</code>) and <code>IgnoreQueryFilters()</code> for admin screens.</p><p><b>Unique constraints:</b> a soft-deleted row still occupies a unique value (e.g. a reference number). If re-use must be allowed, DB2 LUW 10.5+ supports <code>CREATE UNIQUE INDEX … EXCLUDE NULL KEYS</code>: use a column that is NULL when deleted as part of the key; otherwise keep values unique forever.</p><p><b>Index use:</b> leading with <code>IS_DELETED</code> helps when deleted rows are many; when they're few, the filter is cheap anyway. FKs: children of soft-deleted parents are still valid rows, so decide whether to cascade the soft delete.</p><p><b>Purge:</b> deleting from a fullselect with <code>FETCH FIRST</code> is a DB2 LUW way to delete in chunks; loop and commit between chunks.</p><p class=\"note\">Hinglish: Soft delete = file ko \"band\" mark karo, phaado mat. Har query mein IS_DELETED = 'N' lagana zaroori — view ya EF global filter se bhoolne ka chance khatam.</p>"}}]},
yourTurn:["Which HTTP methods are idempotent, and is PATCH one of them?","What's the difference between 401 and 403? Give an example of each.","What should a successful POST that creates a resource return, and which ASP.NET Core helper produces it?","How do ETags enable optimistic concurrency over HTTP? Name the headers and the status code on conflict.","Scenario: a mobile app retries POST /api/payments on network timeouts and the portal now has duplicate payments. How do you fix it end to end?"],
yourTurnAns:["GET, HEAD, OPTIONS, TRACE, PUT and DELETE are idempotent. PATCH isn't guaranteed to be; it can be designed to be idempotent if it only sets values.","401 Unauthorized means not authenticated (no or invalid token, e.g. expired JWT). 403 Forbidden means authenticated but not allowed (e.g. a clerk calling an officer-only approval endpoint).","201 Created with a Location header pointing to the new resource, usually with the created representation in the body. CreatedAtAction (or CreatedAtRoute / Created) in ASP.NET Core; CreatedAtRoute in Web API 2.","The server returns an ETag on GET; the client sends it back in If-Match on PUT/PATCH; if the resource changed, the server responds 412 Precondition Failed. (If-None-Match with 304 is the caching counterpart.)","Require an Idempotency-Key header generated once per payment attempt on the client, store keys with a unique constraint and the stored response, replay the response on retries, reject reuse with a different body, and add a unique constraint on the gateway reference as a final guard. Then reconcile and reverse the existing duplicates."],
revision:["REST = constraints: client-server, stateless, cacheable, uniform interface, layered (code on demand optional).","URIs are plural nouns; filter, sort and page in the query string; actions become sub-resources.","Safe: GET, HEAD, OPTIONS. Idempotent: safe + PUT + DELETE. POST isn't; use an Idempotency-Key.","PUT replaces, PATCH partially updates (JSON Patch or merge patch).","201 + Location for create, 204 for no body, 404 missing, 409 state conflict, 412 stale If-Match, 415 wrong Content-Type, 429 rate limited.","401 = who are you? 403 = I know you, but no.","Web API 2: ApiController, IHttpActionResult, XML+JSON, CreatedAtRoute. Core: ControllerBase + [ApiController], ActionResult<T>, JSON only, CreatedAtAction.","Long work → 202 Accepted + status URL.","ETag: If-None-Match → 304 (cache); If-Match → 412 (concurrency).","Sort columns via a whitelist; soft delete needs a filter everywhere (view or global query filter)."]};
