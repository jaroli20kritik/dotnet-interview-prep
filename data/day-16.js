/* Day 16 */
DAYS[16]={title:"Controllers, ActionResults, ViewBag/ViewData/TempData",week:"Week 3 · ASP.NET MVC",
chips:["ActionResult types","JsonResult & AllowGet","ChildActionOnly / NonAction","Async actions","ViewBag vs ViewData vs TempData","PRG pattern"],
concepts:`
<h2>Day 15 recap (2 minute)</h2>
<ul><li>Lifecycle: IIS → UrlRoutingModule → MvcHandler → controller factory → action invoker → filters → result → view engine.</li><li>Routes upar se neeche match hote hain, pehla match jeetta hai; specific route Default se upar.</li><li>Attribute routing ke liye <code>MapMvcAttributeRoutes()</code> zaroori hai.</li><li>State badalne wale kaam (approve, delete) kabhi GET pe nahi.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Controller aur ActionResult</h3>
<p>Controller ek normal class hai jo <code>Controller</code> se inherit karti hai; uske public methods = actions. Action seedha HTML nahi likhta, ek <b>ActionResult</b> return karta hai, aur MVC baad mein usko execute karta hai. Isse testing aasaan: test mein bas check karo ki ViewResult aaya ya RedirectResult.</p>
<ul><li><code>View</code>/<code>PartialView</code> = HTML, <code>Json</code> = data, <code>Content</code> = plain text, <code>File</code> = download.</li><li><code>RedirectToAction</code> = 302 redirect, <code>HttpNotFound</code> = 404, <code>HttpStatusCodeResult</code> = koi bhi status.</li></ul>
<h3>ViewData, ViewBag, TempData</h3>
<p><b>ViewData</b> = dictionary, <b>ViewBag</b> = usi dictionary ka dynamic wrapper. Dono sirf <b>current request</b> tak (controller se view). <b>TempData</b> session mein store hota hai (default provider) aur <b>agli request</b> tak bachta hai, padhte hi delete ke liye mark ho jaata hai. <code>Keep()</code> se bachao, <code>Peek()</code> se bina mark kiye padho.</p>
<p><b>Analogy:</b> ViewData/ViewBag = counter pe diya gaya kaagaz, wahin use hota hai. TempData = sticky note jo agle visit tak chipka rehta hai aur padhte hi phenk diya jaata hai.</p>
<h3>PRG pattern</h3>
<p>Form POST ke baad seedha View return kiya to user refresh karega aur browser form dobara bhejega (double submission, double payment ka darr). Isliye <b>Post → Redirect → Get</b>: POST save karo, TempData mein message rakho, RedirectToAction karo; GET page message dikhata hai.</p>
<h3>ViewModel</h3>
<p>View ko EF/DB entity mat do. <b>ViewModel</b> banao jisme sirf woh fields hon jo screen ko chahiye. Isse over-posting, lazy-loading surprises aur extra data leak bachte hain.</p>
<p><b>Core note:</b> Core mein <code>IActionResult</code>, <code>Ok()</code>, <code>NotFound()</code>, aur ChildAction ki jagah View Components hain.</p>`,
qa:[
{t:"What is ActionResult, and which types have you used?",s:0,
a:"ActionResult is the abstract base class for whatever an action returns; MVC calls its ExecuteResult after the action and result filters run. Common ones are ViewResult and PartialViewResult for HTML, JsonResult for data, ContentResult for plain text, FileResult variants for downloads, RedirectResult and RedirectToRouteResult for 302s, HttpNotFoundResult, and HttpStatusCodeResult for any status. Returning a result object instead of writing to the response directly keeps actions testable and lets result filters run around rendering.",
h:"Action kaam karke ek \"parcha\" lautata hai ki kya bhejna hai; MVC baad mein woh parcha execute karta hai. Isliye test mein seedha check kar sakte ho ki kaunsa result aaya.",
c:`public ActionResult Status(int id)
{
    var app = _svc.Find(id);
    if (app == null) return HttpNotFound();                     // 404
    if (Request.IsAjaxRequest())
        return Json(new { app.Status }, JsonRequestBehavior.AllowGet);
    return View(app);                                           // HTML
}`,
f:["ActionResult vs a specific return type like ViewResult? (ActionResult lets one action return different results.)","Can an action return a string or void? (Yes; MVC wraps a string in ContentResult, void in EmptyResult.)"],
tip:"Sirf list mat padho; \"ExecuteResult baad mein chalta hai, isliye testable\" yeh why bolo."},
{t:"Why does Json() need JsonRequestBehavior.AllowGet for GET requests?",s:0,
a:"By default MVC 5 refuses to return JSON for a GET and throws, because of an old JSON hijacking attack where a malicious page could load a JSON array via a script tag and read it in older browsers. You opt in with JsonRequestBehavior.AllowGet when the data isn't sensitive or when it's returned as an object rather than a top-level array. For sensitive data I'd keep it on POST, or at least return an object wrapper and require authentication. ASP.NET Core removed this restriction.",
h:"Purane browsers mein script tag se kisi aur site ka JSON array chura sakte the. Isliye MVC GET pe JSON default mein mana karta hai; AllowGet likh ke tum jaan-boojh ke allow karte ho.",
c:`// Throws InvalidOperationException on GET:
// return Json(list);

return Json(new { items = list, total = list.Count }, JsonRequestBehavior.AllowGet);`,
f:["What serializer does JsonResult use in MVC 5? (JavaScriptSerializer.)","What error do you get for a large JSON response? (MaxJsonLength exceeded; set MaxJsonLength on JsonResult.)"],
tip:"Reason (JSON hijacking) batao, sirf \"syntax hai\" mat bolo."},
{t:"Explain ViewData vs ViewBag vs TempData, including their lifetime.",s:0,
a:"ViewData is a ViewDataDictionary with string keys, and ViewBag is a dynamic wrapper over the same dictionary, so setting ViewBag.Title also sets ViewData[\"Title\"]. Both live only for the current request, from controller to view. TempData is a dictionary backed by session by default; it survives until it's read in a later request, which makes it right for passing a message across a redirect. ViewData needs casting, ViewBag has no compile-time checking, so for real data I prefer a strongly typed view model.",
h:"ViewData aur ViewBag ek hi dibba hai, bas dekhne ka tareeka alag. Sirf ek request tak zinda. TempData redirect ke paar jaata hai kyunki session mein baitha hai.",
c:`ViewBag.District = "Jaipur";
var d = ViewData["District"];      // "Jaipur" - same storage

TempData["Msg"] = "Application submitted";
return RedirectToAction("Index");   // Msg survives this redirect`,
f:["What happens to ViewBag after a RedirectToAction? (Lost; new request.)","Where is TempData stored by default and how do you change it? (SessionStateTempDataProvider; CookieTempDataProvider or custom ITempDataProvider.)"],
tip:"\"Same underlying dictionary\" bolo, yeh common trick question hai."},
{t:"How exactly does TempData decide when to delete a value? What do Keep and Peek do?",s:0,
a:"Reading a TempData value marks it for deletion; at the end of the request, marked keys are removed. Values that weren't read survive to the next request. Keep() or Keep(key) unmarks values that were read so they survive one more request, and Peek(key) reads without marking. One subtle point: RedirectToAction results also keep everything, because the redirect means the value hasn't really been consumed yet. So a value is effectively deleted after the first request that reads it and doesn't redirect.",
h:"TempData padha = delete ka thappa lag gaya. Keep() se thappa hatao, Peek() se bina thappe ke jhaank lo. Na padha to agli request tak bacha rehta hai.",
c:`var msg = TempData["Msg"];        // marked for deletion
TempData.Keep("Msg");             // survives one more request

var peek = TempData.Peek("Msg");  // read without marking`,
f:["Why might a TempData message appear twice? (Read with Peek or Keep, or never read on the page it was meant for.)","Does TempData work in a web farm with InProc session? (Not reliably; needs shared session or cookie provider.)"],
tip:"\"Marked for deletion at end of request\" ki exact wording yaad rakho; \"turant delete\" bolna galat hai."},
{t:"After submitting an application form, users refresh and the browser resubmits it, creating duplicates. How do you fix it?",s:1,
a:"That's the classic double-POST problem, and the fix is the Post-Redirect-Get pattern. The POST action validates and saves, puts a success message and the new reference number in TempData, then returns RedirectToAction to a GET action. A refresh now repeats the harmless GET. I'd also add server-side protection, because users can still double-click or go back: an idempotency token or unique constraint on the submission, and disabling the submit button on click.",
h:"POST ke baad seedha view diya to refresh = form dobara. POST → redirect → GET karo; refresh sirf GET dohrayega. Saath mein DB unique key ya token se double-click bhi roko.",
c:`[HttpPost, ValidateAntiForgeryToken]
public ActionResult Submit(ApplicationVm vm)
{
    if (!ModelState.IsValid) return View(vm);   // re-show with errors (no redirect)
    var refNo = _svc.Submit(vm);
    TempData["Success"] = $"Application {refNo} submitted.";
    return RedirectToAction("Confirmation", new { refNo });
}`,
f:["Why not redirect when validation fails? (You'd lose ModelState errors and the user's input.)","How do you stop double-click submits server-side? (Idempotency key or unique constraint; SQLCODE -803 handling in DB2.)"],
tip:"PRG ke saath server-side duplicate check bhi bolo; sirf JS disable button kaafi nahi hai."},
{t:"What does [ChildActionOnly] do, and when would you use a child action?",s:0,
a:"A child action is an action rendered inside another view with Html.Action or Html.RenderAction. It runs its own controller logic and returns a partial view, which is useful for widgets that need their own data, like a pending-approvals count in the layout. [ChildActionOnly] makes sure it can only be invoked that way, not by browsing to its URL. Child actions can also use OutputCache independently. In ASP.NET Core, child actions were removed and View Components replace them.",
h:"Layout mein ek chhota box chahiye jiska apna data ho (jaise pending count). Child action woh box banata hai. ChildActionOnly lagao taaki koi URL se seedha na khol sake.",
c:`[ChildActionOnly]
[OutputCache(Duration = 60, VaryByParam = "none")]
public ActionResult PendingCount()
{
    int count = _svc.CountPendingFor(User.Identity.Name);
    return PartialView("_PendingCount", count);
}

// _Layout.cshtml
// @Html.Action("PendingCount", "Dashboard")`,
f:["Can a child action be async in MVC 5? (No, child actions don't support async there.)","Html.Action vs Html.RenderAction? (Returns a string vs writes directly to the response.)"],
tip:"Core mein View Components ka mention zaroor karo; MVC 5 mein async child action supported nahi, yeh gotcha hai."},
{t:"What is [NonAction] and why would you need it?",s:0,
a:"Every public method on a controller is treated as an action that can be invoked by URL. [NonAction] tells MVC that a public method is not an action. Better practice is to make helper methods private or protected, or move them into a service, but NonAction is useful when a public method must exist, for example to satisfy an interface or a base class. Leaving helper methods public by mistake can expose behaviour you never meant to put on the web.",
h:"Controller ka har public method URL se chal sakta hai. Helper method galti se public rakha to woh bhi khul jaata hai. Private rakho, ya majboori ho to [NonAction] lagao.",
c:`public class PaymentController : Controller
{
    [NonAction]
    public decimal CalculateLateFee(DateTime due) { ... }   // not routable

    private bool IsOwner(int appId) { ... }                 // simplest option
}`,
f:["Can a static method be an action? (No.)","Is a protected method reachable by URL? (No, only public instance methods.)"],
tip:"Security angle bolo: public helper = accidental endpoint."},
{t:"When should controller actions be async, and what are the pitfalls?",s:0,
a:"Async actions help when the action waits on I/O, such as a DB2 query, a web service call or file storage. While it awaits, the request thread goes back to the pool, so the server can handle more concurrent requests; it doesn't make a single request faster. You return Task of ActionResult and use real async APIs all the way down. Pitfalls are calling .Result or .Wait(), which can deadlock under the classic ASP.NET synchronization context, wrapping CPU work in Task.Run, and using async in child actions, which MVC 5 doesn't support.",
h:"Async = waiter order dekar doosri table pe chala jaata hai, khaana aane tak khada nahi rehta. Ek order jaldi nahi aata, lekin zyada customers handle hote hain. .Result likha to deadlock ka khatra.",
c:`public async Task<ActionResult> PaymentStatus(string txnId)
{
    var status = await _gateway.GetStatusAsync(txnId);   // I/O-bound
    return View(status);
}

// Deadlock-prone in classic ASP.NET:
// var status = _gateway.GetStatusAsync(txnId).Result;`,
f:["Does async make a single request faster? (No, it improves scalability.)","Does the IBM DB2 .NET provider have true async methods? (Check your provider version; some async methods may run synchronously, so measure.)"],
tip:"\"Scalability, not speed\" aur \".Result deadlock\" — dono points bolo."},
{t:"Why use a ViewModel instead of passing the EF or DB entity straight to the view?",s:1,
a:"An entity is shaped for storage, not for a screen. Passing it to a view leaks fields the page shouldn't see, invites over-posting when the same entity is bound on POST, triggers lazy-loading queries during rendering, and couples the UI to the database schema. A view model contains exactly what the screen needs, with display formatting and validation attributes for that form, and it can combine data from several tables, like application details plus a dropdown of districts. I map between them in the controller or with a mapper.",
h:"Entity = poori file, ViewModel = sirf woh page jo citizen ko dikhana hai. Entity bind karoge to koi hidden field bhej ke Status = Approved bhi kar sakta hai (over-posting).",
c:`public class ApplicationEditVm
{
    public int AppId { get; set; }
    [Required, StringLength(100)] public string ApplicantName { get; set; }
    [Required] public int? DistrictId { get; set; }
    public IEnumerable<SelectListItem> Districts { get; set; }
    // no Status, no ApprovedBy: user can't post them
}`,
f:["How do you map entity to view model? (Manual mapping or AutoMapper; manual is explicit and easy to debug.)","Is a view model the same as a DTO? (Similar idea; a DTO is for transport between layers or over an API.)"],
tip:"Over-posting ka example (Status ya IsApproved) dena answer ko concrete banata hai."},
{t:"How do you return a proper 400, 403 or 404 from an MVC 5 action?",s:0,
a:"For 404 there's HttpNotFound(). For other codes I use new HttpStatusCodeResult with HttpStatusCode.BadRequest or Forbidden and an optional description. For an unauthenticated user, HttpUnauthorizedResult returns 401, which the forms or cookie middleware usually turns into a redirect to the login page. For AJAX endpoints it's important to return real status codes rather than a 200 with an error flag, so the client's error handler runs and monitoring sees failures.",
h:"Status code sahi do: 404 nahi mila, 400 galat input, 403 permission nahi, 401 login nahi. 200 ke andar \"error\" likhna galat practice hai.",
c:`if (app == null) return HttpNotFound();
if (!_auth.CanView(User, app)) return new HttpStatusCodeResult(HttpStatusCode.Forbidden);
if (page < 1) return new HttpStatusCodeResult(HttpStatusCode.BadRequest, "Invalid page");`,
f:["Why does a 401 from an AJAX call turn into a 200 login page? (Auth middleware redirects; detect AJAX and suppress the redirect.)","401 vs 403? (Not authenticated vs authenticated but not allowed.)"],
tip:"401 vs 403 ka difference zaroor clear karo; bahut log mix karte hain."},
{t:"An action needs to redirect back to the page the user came from after login. What's the risk and how do you handle it?",s:1,
a:"The returnUrl comes from the query string, so an attacker can craft a login link with returnUrl pointing to a fake site, and after a real login the user lands on a phishing page. That's an open redirect. I check Url.IsLocalUrl(returnUrl) and only redirect if it's local, otherwise I send the user to a safe default like the dashboard. Redirect and RedirectToAction are fine for internal targets; Redirect with a user-supplied URL always needs that check.",
h:"returnUrl user ke haath mein hai. Bina check ke Redirect kiya to user fake site pe pahunch sakta hai. Url.IsLocalUrl se check karo.",
c:`public ActionResult AfterLogin(string returnUrl)
{
    if (!string.IsNullOrEmpty(returnUrl) && Url.IsLocalUrl(returnUrl))
        return Redirect(returnUrl);
    return RedirectToAction("Index", "Dashboard");
}`,
f:["What does RedirectToActionPermanent return? (301.)","Is //evil.com considered local? (No, IsLocalUrl rejects protocol-relative URLs.)"],
tip:"\"Open redirect\" term bolo; Day 21 security mein bhi aayega."},
{t:"A TempData success message doesn't show after redirect on the production server, but works locally. What could be wrong?",s:1,
a:"TempData uses session by default, so I'd first check session. If production runs on multiple servers with InProc session and no sticky sessions, the redirect lands on another server where the TempData doesn't exist. Session might also be disabled for that controller with SessionState(Disabled), or the session cookie might be lost because of Secure or path settings. It could also be read earlier, for example by the layout or a filter. Fixes are a shared session store or the cookie TempData provider, and making sure only the target page reads it.",
h:"Local pe ek server, production pe load balancer ke peeche kai servers. InProc session ek hi server ki memory mein hai, redirect doosre server pe gaya to TempData gayab.",
f:["How do you confirm it's a web farm issue? (Log the server name on both requests.)","What's the size concern with cookie-based TempData? (Cookie size limits around 4 KB; keep messages small.)"],
tip:"\"Local pe chalta hai, prod pe nahi\" → pehle environment difference socho: multiple servers, session mode."},
{t:"How do you unit test a controller action in MVC 5?",s:1,
a:"Because actions return result objects, I can call the action directly and assert on the result. I inject a fake or mocked service through the constructor, call the method, and check the result type, the view name, the model, or the redirect route values. For things like Request or User I set a mocked HttpContextBase in ControllerContext. I test behaviour like \"invalid model returns the same view\" and \"success redirects to Confirmation\", not the HTML.",
h:"Controller ek normal class hai. Fake service do, method bulao, aur dekho kaunsa result aaya. Browser ki zarurat nahi.",
c:`[Test]
public void Submit_Valid_RedirectsToConfirmation()
{
    var svc = new Mock<IApplicationService>();
    svc.Setup(s => s.Submit(It.IsAny<ApplicationVm>())).Returns("APP-1001");
    var ctrl = new ApplicationController(svc.Object);

    var result = ctrl.Submit(new ApplicationVm()) as RedirectToRouteResult;

    Assert.AreEqual("Confirmation", result.RouteValues["action"]);
}`,
f:["How do you test the invalid-ModelState path? (Call ctrl.ModelState.AddModelError before invoking.)","Why doesn't model validation run when you call the action directly? (Binding and validation are done by the invoker, not the method.)"],
tip:"ModelState test mein khud add karna padta hai — yeh detail batata hai ki aapne asli test likhe hain."},
{t:"A JsonResult action throws \"A circular reference was detected while serializing an object\". Why and how do you fix it?",s:1,
a:"JavaScriptSerializer walks every property, and EF entities with navigation properties point back to each other, like Application to Payments and Payment back to Application, so it loops. Lazy-loading proxies make it worse by triggering queries during serialization. The fix is to never serialize entities: project to an anonymous object or DTO with only the fields the client needs. That also reduces payload size and avoids leaking columns.",
h:"Application ke andar Payments, Payment ke andar wapas Application — serializer gol-gol ghoomta rehta hai. Entity ki jagah chhota DTO bhejo.",
c:`var data = db.Applications
    .Where(a => a.DistrictId == districtId)
    .Select(a => new { a.AppId, a.ApplicantName, a.Status })
    .ToList();
return Json(data, JsonRequestBehavior.AllowGet);`,
f:["Why do dates appear as /Date(1700000000000)/? (JavaScriptSerializer's format; switch to Json.NET or format on the server.)","Would turning off proxy creation alone fix it? (Not if the graph still has cycles.)"],
tip:"Root cause (navigation properties + serializer) bolo, phir DTO fix. Sirf \"ignore karo\" kehna kamzor answer hai."},
{t:"How do you return a file download from an action, and what headers matter?",s:0,
a:"I use File(), which returns FileContentResult for a byte array, FileStreamResult for a stream, or FilePathResult for a path. Passing a download name sets Content-Disposition to attachment so the browser downloads instead of displaying. The content type matters, for example application/pdf or text/csv. For large files I prefer a stream so the whole file isn't loaded into memory, and I always check that the user is allowed to access that specific file before returning it.",
h:"File() teen tarah ka: bytes, stream, ya path. fileDownloadName diya to browser download karega. Bade files stream se bhejo, aur pehle permission check karo.",
c:`public ActionResult Receipt(int paymentId)
{
    if (!_auth.OwnsPayment(User, paymentId)) return HttpNotFound();
    byte[] pdf = _receipts.Render(paymentId);
    return File(pdf, "application/pdf", $"Receipt-{paymentId}.pdf");
}`,
f:["Inline vs attachment? (Without a download name, PDF may open in the browser.)","How do you prevent path traversal with FilePathResult? (Never build paths from user input; look up by id.)"],
tip:"Permission check ka mention karna IDOR awareness dikhata hai."},
{t:"Your controllers have grown to 2,000 lines. How would you restructure them?",s:1,
a:"Fat controllers usually mix data access, business rules and presentation. I'd move business logic into services, data access into repositories or query classes, and keep the controller to binding, calling a service, choosing a result and mapping to view models. Cross-cutting code like logging, auditing and authorization checks goes into filters. Large controllers can also be split by feature or into areas. I'd do it incrementally with tests around existing behaviour, not as a big-bang rewrite.",
h:"Controller ko receptionist rakho, poora office nahi. Logic service mein, DB code repository mein, logging filter mein. Dheere-dheere tests ke saath refactor karo.",
f:["What's a good sign a controller is too fat? (Direct SQL, many dependencies, long actions with business rules.)","How do filters help here? (Remove repeated logging, auth and audit code from every action.)"],
tip:"\"Incrementally with tests\" bolna maturity dikhata hai; big rewrite mat suggest karo."}
],
coding:[
{t:"C31 · Post-Redirect-Get with TempData message",p:"Implement an application submit flow: <code>GET Create</code> shows the form, <code>POST Create</code> validates and saves, then redirects to <code>GET Details/{id}</code> which shows a one-time success banner using TempData. Invalid input must re-display the form with errors. Include the Razor snippet for the banner.",hint:"Invalid ho to View(vm) return karo (redirect nahi). Valid ho to TempData mein message, phir RedirectToAction. View mein TempData padho, ek baar dikhega.",
sol:{code:`public class ApplicationController : Controller
{
    private readonly IApplicationService _svc;
    public ApplicationController(IApplicationService svc) { _svc = svc; }

    [HttpGet]
    public ActionResult Create()
    {
        return View(new ApplicationCreateVm { Districts = _svc.GetDistrictList() });
    }

    [HttpPost, ValidateAntiForgeryToken]
    public ActionResult Create(ApplicationCreateVm vm)
    {
        if (!ModelState.IsValid)
        {
            vm.Districts = _svc.GetDistrictList();   // dropdowns are not posted back
            return View(vm);                          // no redirect: keep errors + input
        }

        int newId = _svc.Create(vm);                  // save once
        TempData["Success"] = $"Application #{newId} submitted successfully.";
        return RedirectToAction("Details", new { id = newId });   // 302 -> GET
    }

    [HttpGet]
    public ActionResult Details(int id)
    {
        var vm = _svc.GetDetails(id);
        if (vm == null) return HttpNotFound();
        return View(vm);
    }
}

/* Views/Shared/_Flash.cshtml (rendered from _Layout)
@if (TempData["Success"] != null)
{
    <div class="alert alert-success">@TempData["Success"]</div>
}
*/`,expl:"<p><b>Complexity:</b> trivial; the point is HTTP flow. POST → 302 → GET means a browser refresh repeats only the GET.</p><p><b>Common mistakes:</b> redirecting on validation failure (errors and input are lost), forgetting to repopulate dropdowns before re-showing the view, using ViewBag for the message (lost across the redirect), and reading TempData somewhere else first (e.g. a layout filter) so the banner never shows.</p><p><b>How to present:</b> \"Validation failure returns the same view; success saves, stores a flash message in TempData and redirects. Because TempData is read once, the banner disappears on the next refresh.\" Mention the web-farm caveat for session-backed TempData.</p><p class=\"note\">Hinglish: Galti ho to wahi form wapas, sab sahi ho to save + TempData + redirect. Refresh karne pe dobara submit nahi hoga.</p>"}},
{t:"C32 · Stream a CSV download",p:"Write an action <code>GET /reports/payments.csv?from=&amp;to=</code> that downloads successful payments in a date range as CSV. Requirements: don't build the whole file in memory for large ranges, escape commas and quotes correctly, set the right content type and file name, and protect against CSV/formula injection (values starting with <code>=</code>, <code>+</code>, <code>-</code>, <code>@</code>).",hint:"Response.OutputStream pe StreamWriter se row-by-row likho, ya FileStreamResult use karo. Har field ko quote karo aur andar ke \" ko \"\" bana do.",
sol:{code:`public class ReportsController : Controller
{
    private readonly IPaymentReader _reader;   // yields rows from a DB2 data reader
    public ReportsController(IPaymentReader reader) { _reader = reader; }

    [HttpGet, Authorize(Roles = "Accounts")]
    public ActionResult PaymentsCsv(DateTime from, DateTime to)
    {
        if (to < from || (to - from).TotalDays > 366)
            return new HttpStatusCodeResult(400, "Invalid date range");

        Response.BufferOutput = false;                       // stream, don't buffer
        Response.ContentType = "text/csv";
        Response.AddHeader("Content-Disposition",
            $"attachment; filename=payments_{from:yyyyMMdd}_{to:yyyyMMdd}.csv");

        using (var writer = new StreamWriter(Response.OutputStream, new UTF8Encoding(true)))
        {
            writer.WriteLine("PaymentId,AppId,Mode,Amount,PaidAt");
            foreach (var p in _reader.ReadSuccessful(from, to.AddDays(1)))   // lazy IEnumerable
            {
                writer.WriteLine(string.Join(",",
                    p.PaymentId, p.AppId, Csv(p.Mode),
                    p.Amount.ToString(CultureInfo.InvariantCulture),
                    p.PaidAt.ToString("yyyy-MM-dd HH:mm:ss")));
            }
        }
        return new EmptyResult();
    }

    private static string Csv(string value)
    {
        if (value == null) return "";
        if (value.Length > 0 && "=+-@".IndexOf(value[0]) >= 0)
            value = "'" + value;                              // neutralise formulas
        return "\\"" + value.Replace("\\"", "\\"\\"") + "\\"";       // quote + escape quotes
    }
}`,expl:"<p><b>Complexity:</b> O(n) time, O(1) memory per row because rows flow from the DB2 reader straight to the response without building a list or a big string.</p><p><b>Common mistakes:</b> <code>ToList()</code> on 5 lakh rows, joining with commas without quoting (names like \"Sharma, R\" break columns), no BOM so Excel garbles Hindi/Unicode names, culture-specific decimal separators, and no date-range limit (someone downloads 10 years).</p><p><b>How to present:</b> \"I stream rows from a forward-only reader to the response, quote every text field, and neutralise formula characters because officers will open this in Excel.\" For heavy reports, mention generating them in a background job and emailing a link.</p><p class=\"note\">Hinglish: Poori file memory mein mat banao, ek-ek line seedha response mein likho. Comma aur quote ko escape karo, aur = se shuru hone wali value ke aage ' laga do.</p>"}}],
sql:{schema:`-- DB2
CREATE TABLE APPLICANT (
  APPLICANT_ID INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  FULL_NAME    VARCHAR(100) NOT NULL,
  MOBILE       CHAR(10)
);
CREATE TABLE APPLICATION (
  APP_ID       INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APPLICANT_ID INTEGER NOT NULL REFERENCES APPLICANT(APPLICANT_ID),
  SERVICE_CODE VARCHAR(20) NOT NULL,       -- e.g. BIRTH_CERT, TRADE_LICENSE
  STATUS       VARCHAR(20) NOT NULL,       -- SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED
  SUBMITTED_ON DATE NOT NULL
);
CREATE TABLE PAYMENT (
  PAYMENT_ID   INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APP_ID       INTEGER NOT NULL REFERENCES APPLICATION(APP_ID),
  AMOUNT       DECIMAL(12,2) NOT NULL,
  STATUS       VARCHAR(20) NOT NULL,       -- SUCCESS, FAILED, PENDING
  PAID_AT      TIMESTAMP NOT NULL
);`,
items:[
{t:"S31 · Top 5 applicants by total amount paid",p:"List the top 5 applicants by total <b>successful</b> payment amount across all their applications: applicant id, name, number of applications and total paid. Decide how to treat a tie at 5th place.",
sol:{code:`-- DB2 · simple version (ties at 5th place are cut arbitrarily)
SELECT AP.APPLICANT_ID, AP.FULL_NAME,
       COUNT(DISTINCT A.APP_ID) AS APP_COUNT,
       SUM(P.AMOUNT)            AS TOTAL_PAID
FROM APPLICANT AP
JOIN APPLICATION A ON A.APPLICANT_ID = AP.APPLICANT_ID
JOIN PAYMENT P     ON P.APP_ID = A.APP_ID AND P.STATUS = 'SUCCESS'
GROUP BY AP.APPLICANT_ID, AP.FULL_NAME
ORDER BY TOTAL_PAID DESC, AP.APPLICANT_ID
FETCH FIRST 5 ROWS ONLY;

-- DB2 · include everyone tied with the 5th place
SELECT APPLICANT_ID, FULL_NAME, APP_COUNT, TOTAL_PAID
FROM (
  SELECT AP.APPLICANT_ID, AP.FULL_NAME,
         COUNT(DISTINCT A.APP_ID) AS APP_COUNT,
         SUM(P.AMOUNT)            AS TOTAL_PAID,
         RANK() OVER (ORDER BY SUM(P.AMOUNT) DESC) AS RNK
  FROM APPLICANT AP
  JOIN APPLICATION A ON A.APPLICANT_ID = AP.APPLICANT_ID
  JOIN PAYMENT P     ON P.APP_ID = A.APP_ID AND P.STATUS = 'SUCCESS'
  GROUP BY AP.APPLICANT_ID, AP.FULL_NAME
) T
WHERE RNK <= 5
ORDER BY TOTAL_PAID DESC;`,expl:"<p><b>Approach:</b> join applicant → application → successful payments, aggregate per applicant, sort and limit. <code>COUNT(DISTINCT A.APP_ID)</code> is needed because one application can have several payments, which would inflate a plain COUNT.</p><p><b>Ties:</b> FETCH FIRST cuts arbitrarily, so add a tie-breaker for a deterministic result, or use RANK to include all tied applicants (may return more than 5).</p><p><b>Index use:</b> index PAYMENT(APP_ID, STATUS) and APPLICATION(APPLICANT_ID). No TOP in DB2, use FETCH FIRST.</p><p class=\"note\">Hinglish: Payments jodo, applicant ke hisaab se SUM karo, phir top 5. Barabar amount wale chhoot na jaayein to RANK use karo.</p>"}},
{t:"S32 · Applications pending more than 30 days",p:"List applications still in SUBMITTED or UNDER_REVIEW status for more than 30 days, with applicant name, service, submitted date and days pending, oldest first.",
sol:{code:`-- DB2
SELECT A.APP_ID, AP.FULL_NAME, A.SERVICE_CODE, A.STATUS, A.SUBMITTED_ON,
       DAYS(CURRENT DATE) - DAYS(A.SUBMITTED_ON) AS DAYS_PENDING
FROM APPLICATION A
JOIN APPLICANT AP ON AP.APPLICANT_ID = A.APPLICANT_ID
WHERE A.STATUS IN ('SUBMITTED', 'UNDER_REVIEW')
  AND A.SUBMITTED_ON < CURRENT DATE - 30 DAYS
ORDER BY A.SUBMITTED_ON, A.APP_ID;`,expl:"<p><b>Approach:</b> <code>DAYS(d2) - DAYS(d1)</code> gives the exact day difference in DB2. In the WHERE clause the arithmetic is on the constant side (<code>CURRENT DATE - 30 DAYS</code>), so an index on (STATUS, SUBMITTED_ON) can be used; writing <code>DAYS(CURRENT DATE) - DAYS(SUBMITTED_ON) &gt; 30</code> wraps the column in a function and usually prevents index matching.</p><p><b>Edge cases:</b> decide whether \"more than 30\" means &gt; 30 or &gt;= 30 days and say it; <code>TIMESTAMPDIFF(16, ...)</code> returns days but is an estimate based on 30-day months for larger intervals, so DAYS() is safer.</p><p><b>Other DBs:</b> SQL Server uses DATEDIFF(day, ...); Oracle subtracts dates directly.</p><p class=\"note\">Hinglish: Column pe function mat lagao WHERE mein, constant side pe date ghatao taaki index chale. Display ke liye DAYS() se din nikaalo.</p>"}}]},
yourTurn:["What does Html.Action do differently from Html.Partial?","If you set ViewBag.Message and then RedirectToAction, what does the next view see and why?","When is TempData.Peek better than reading TempData directly?","Name three ActionResult types and the HTTP status each typically produces.","Scenario: an AJAX call to a JsonResult action returns a 500 only on GET, with an InvalidOperationException. What's the likely cause?"],
yourTurnAns:["Html.Action runs a full child action (controller logic, filters) and renders its result; Html.Partial only renders a partial view with model data you already have.","Nothing; ViewBag lives only for the current request. The redirect makes the browser send a new request, so use TempData for values that must survive a redirect.","When a value must be displayed but also stay available for a later request, for example a multi-step wizard reading the same TempData on several pages, without calling Keep.","ViewResult → 200, RedirectToRouteResult → 302 (301 for the permanent variant), HttpNotFoundResult → 404 (also HttpStatusCodeResult for any code).","Json() was called without JsonRequestBehavior.AllowGet, so MVC blocks JSON on GET to prevent JSON hijacking. Add AllowGet if the data is safe, or switch the call to POST."],
revision:["Actions return ActionResult objects; MVC executes them afterwards, which makes actions testable.","Json on GET needs JsonRequestBehavior.AllowGet in MVC 5 (JSON hijacking protection).","ViewData and ViewBag share one dictionary and last one request; TempData survives until read (session-backed by default).","Reading TempData marks it for deletion; Keep() retains it, Peek() reads without marking.","PRG: POST saves, TempData holds the message, RedirectToAction to a GET.","On validation failure, return the same view, don't redirect.","[ChildActionOnly] blocks direct URL access; Core uses View Components instead.","Async actions improve scalability, not single-request speed; never block with .Result.","Use view models, never entities, in views and JSON (over-posting, circular references).","Check Url.IsLocalUrl before redirecting to a user-supplied returnUrl."]};
