/* Day 17 */
DAYS[17]={title:"Razor, layouts, partial views, bundling",week:"Week 3 · ASP.NET MVC",
chips:["Razor syntax & encoding","Layouts & sections","Partial vs child action","Display/Editor templates","HTML helpers","Bundling & minification"],
concepts:`
<h2>Day 16 recap (2 minute)</h2>
<ul><li>Action ek ActionResult lautata hai: View, Json, File, RedirectToAction, HttpNotFound.</li><li>ViewData/ViewBag = ek request; TempData = redirect ke paar, padhte hi delete ke liye mark.</li><li>PRG: POST save, TempData message, RedirectToAction, GET dikhaye.</li><li>View mein entity nahi, ViewModel bhejo.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Razor</h3>
<p>Razor = C# + HTML mix karne ka syntax. <code>@Model.Name</code> se value print hoti hai aur woh <b>by default HTML-encode</b> hoti hai, yaani koi <code>&lt;script&gt;</code> likhe to woh text ban ke dikhega, chalega nahi. <code>@Html.Raw()</code> encoding band kar deta hai, isliye sirf trusted, sanitized HTML ke saath use karo.</p>
<h3>Layout, sections, partials</h3>
<ul><li><b>Layout</b> = master page: header, menu, footer. Har view ka content <code>@RenderBody()</code> pe aata hai.</li><li><b>Section</b> = layout mein ek khaali jagah jo view chahe to bhare, jaise page-specific scripts: <code>@RenderSection("scripts", required: false)</code>.</li><li><b>Partial view</b> = reusable HTML tukda (table, address block). Data parent se milta hai.</li><li><b>Child action</b> (<code>Html.Action</code>) = tukda jo apna data khud controller se laata hai.</li></ul>
<p><b>Analogy:</b> Layout = sarkari letterhead (logo, address fix). Section = letterhead pe \"signature\" ki jagah jo optional hai. Partial = stamp jo kisi bhi letter pe lag jaata hai.</p>
<h3>Templates aur helpers</h3>
<p><b>DisplayTemplates/EditorTemplates</b> type ke hisaab se UI banate hain (jaise har <code>DateTime</code> ke liye date picker). <b>HTML helper</b> = C# extension method on <code>HtmlHelper</code> jo HTML string (<code>MvcHtmlString</code>) deta hai.</p>
<h3>Bundling</h3>
<p><code>BundleConfig</code> mein kai CSS/JS files ek bundle mein jodte hain aur minify karte hain, taaki kam HTTP requests aur chhoti files jaayein. Bundle URL mein <code>?v=hash</code> lagta hai, file badli to hash badla, browser cache apne aap toot gaya (cache-busting). <code>debug="true"</code> mein bundling off rehti hai.</p>
<p><b>Core note:</b> Core mein <code>@helper</code> aur child actions nahi hain; View Components, Tag Helpers aur build-time bundlers use hote hain.</p>`,
qa:[
{t:"How does Razor handle HTML encoding, and when is Html.Raw dangerous?",s:0,
a:"Every @ expression in Razor is HTML-encoded by default, so characters like angle brackets and quotes become entities and user input renders as text instead of markup. That's the main built-in protection against stored XSS. Html.Raw switches encoding off for that value. It's only safe for HTML you generated yourself or sanitized with a whitelist-based sanitizer. Using it on user-entered remarks or names is a direct XSS hole. Also note that encoding is context-specific: HTML encoding isn't enough inside a JavaScript string or a URL.",
h:"Razor har value ko safe text bana deta hai. Html.Raw bolta hai \"jaisa hai waisa chhaap do\" — agar usme user ka script hua to woh chal jaayega. Isliye Raw sirf apne banaye ya sanitized HTML pe.",
c:`<p>@Model.Remarks</p>                <!-- encoded: safe -->
<p>@Html.Raw(Model.Remarks)</p>      <!-- XSS if Remarks is user input -->

<script>
  // JS context: use a JSON encoder, not plain @
  var name = @Html.Raw(Json.Encode(Model.ApplicantName));
</script>`,
f:["What does MvcHtmlString / IHtmlString do in Razor? (Marks content as already encoded so Razor won't encode it again.)","How do you safely allow rich text from officers? (Whitelist sanitizer like HtmlSanitizer, then Raw.)"],
tip:"\"Context-specific encoding\" bolna senior level ka point hai; JS ke andar @ value daalna common galti hai."},
{t:"Explain layouts, RenderBody and RenderSection.",s:0,
a:"A layout is the shared shell, usually Views/Shared/_Layout.cshtml, set for all views through _ViewStart.cshtml. RenderBody is where the content of the view that's not inside any section goes; a layout must call it exactly once. RenderSection defines a named placeholder that a view fills with @section Name { }. If required is true and a view doesn't define it, you get an exception, so optional areas like page scripts use required: false. IsSectionDefined lets the layout render default content when a view skips the section.",
h:"Layout = frame, RenderBody = beech ki photo, section = frame mein optional khaane. required:true rakha aur view ne section nahi diya to error.",
c:`<!-- _Layout.cshtml -->
<body>
  @Html.Partial("_Header")
  <main>@RenderBody()</main>
  @Scripts.Render("~/bundles/jquery")
  @RenderSection("scripts", required: false)
</body>

<!-- Apply.cshtml -->
@section scripts {
  @Scripts.Render("~/bundles/jqueryval")
}`,
f:["Can layouts be nested? (Yes, a layout can itself have a Layout.)","What does _ViewStart do? (Runs before each view; sets the default Layout.)"],
tip:"\"Section not defined\" error aur required:false ka fix — yeh practical debugging point hai."},
{t:"Html.Partial vs Html.RenderPartial vs Html.Action: what's the difference?",s:0,
a:"Html.Partial renders a partial view and returns it as an MvcHtmlString, which Razor then writes. Html.RenderPartial writes directly to the response stream and returns void, so it's called inside a code block and is marginally faster for big output. Both just render a view with data you already have. Html.Action and Html.RenderAction are different: they execute a child action through the controller pipeline, with its own filters and data access, then render its result. I use partials for reusable markup and child actions for self-contained widgets that need their own data.",
h:"Partial = tayyar data se HTML ka tukda. RenderPartial = wahi, seedha response mein likhta hai. Action = poora mini controller call, apna data khud laata hai.",
c:`@Html.Partial("_AddressBlock", Model.Address)         // returns string
@{ Html.RenderPartial("_AddressBlock", Model.Address); } // writes directly

@Html.Action("PendingCount", "Dashboard")            // runs a child action`,
f:["What model does a partial get if you don't pass one? (The parent view's model.)","Why can child actions hurt performance? (Each one runs a full action pipeline and often its own DB call.)"],
tip:"Partial vs child action ka \"data kahan se aata hai\" wala difference sabse important hai."},
{t:"What are display and editor templates, and why use them?",s:0,
a:"They're partial views in DisplayTemplates and EditorTemplates folders that MVC picks automatically by type name or by a UIHint. When you call Html.DisplayFor or Html.EditorFor, MVC looks for a template matching the property's type, so one DateTime editor template can give every date field in the portal the same date-picker markup. They also handle collections: EditorFor on a list renders each item with correct indexed names, which is very useful for model binding lists. That's more consistent than repeating the same markup in every view.",
h:"Ek baar template banao (jaise DateTime ke liye date picker), phir har EditorFor apne aap usko use karega. List ke liye sahi naam (Items[0].Name) bhi khud bana deta hai.",
c:`<!-- Views/Shared/EditorTemplates/DateTime.cshtml -->
@model DateTime?
@Html.TextBox("", Model.HasValue ? Model.Value.ToString("dd-MM-yyyy") : "",
              new { @class = "form-control datepicker", autocomplete = "off" })

<!-- In a view -->
@Html.EditorFor(m => m.DateOfBirth)
@Html.EditorFor(m => m.Documents)   <!-- uses EditorTemplates/DocumentVm.cshtml per item -->`,
f:["How do you force a specific template? ([UIHint(\"Name\")] or EditorFor(m => m.X, \"Name\").)","Where are area templates looked up? (Area folder first, then Shared.)"],
tip:"List binding ke liye EditorFor templates ka use bolo — Day 18 se link hota hai."},
{t:"How do you write a custom HTML helper, and how is @helper different?",s:0,
a:"A custom HTML helper is an extension method on HtmlHelper or HtmlHelper of T that returns MvcHtmlString or IHtmlString. I build the markup with TagBuilder so attributes and text are encoded properly, and add the namespace to Views/web.config so all views see it. @helper is a Razor-only feature in MVC 5 for small inline markup functions, defined inside a view or in App_Code to share them. Extension methods are testable and reusable across projects; @helper doesn't exist in ASP.NET Core, where Tag Helpers and View Components fill that role.",
h:"Custom helper = C# extension method jo HTML lautata hai. @helper = view ke andar chhota function. Core mein @helper hata diya gaya, wahan Tag Helpers hain.",
c:`@helper Rupees(decimal amount) {
    <span class="amount">&#8377; @amount.ToString("N2")</span>
}

<td>@Rupees(Model.FeeAmount)</td>`,
f:["Why use TagBuilder instead of string concatenation? (Encoding of attributes and inner text.)","How do you make a helper visible in all views? (Add its namespace under system.web.webPages.razor in Views/web.config.)"],
tip:"String concatenation se HTML banana XSS ka risk hai — TagBuilder ka mention zaroor karo."},
{t:"How does bundling and minification work in MVC 5?",s:0,
a:"In BundleConfig.RegisterBundles you create ScriptBundle and StyleBundle objects with a virtual path and include files or wildcards. At runtime, System.Web.Optimization combines and minifies them, serves the result at the bundle URL, and appends a version hash in the query string. Fewer, smaller requests speed up page load. It's on when compilation debug is false or BundleTable.EnableOptimizations is true. A gotcha is CSS with relative image paths: the bundle's virtual path should match the folder depth or you use CssRewriteUrlTransform.",
h:"Das JS files ki jagah ek chhoti file. Debug mode mein alag-alag files dikhti hain taaki debugging aasaan ho; release mein bundle + minify.",
c:`public static void RegisterBundles(BundleCollection bundles)
{
    bundles.Add(new ScriptBundle("~/bundles/jqueryval").Include(
        "~/Scripts/jquery.validate.js",
        "~/Scripts/jquery.validate.unobtrusive.js"));

    bundles.Add(new StyleBundle("~/Content/css")
        .Include("~/Content/site.css", new CssRewriteUrlTransform()));
}`,
f:["Why do images in CSS break after bundling? (Relative URL resolved against the bundle path.)","What happens to .min.js files? (In release, the bundler prefers an existing .min.js over minifying again.)"],
tip:"debug=true pe bundling off rehti hai — \"local pe theek, server pe CSS toota\" wale bug ki yahi wajah hoti hai."},
{t:"After a deployment, users still see the old JavaScript. How do you fix caching problems?",s:1,
a:"Browsers and proxies cache static files, so if the URL doesn't change they may keep the old version. Bundles solve this automatically: the URL carries a hash of the content, so a changed file gets a new URL. For files outside bundles, I append a version query string from the assembly version or file hash, or rename files on build. On the server, long cache headers are fine for versioned URLs, while HTML pages should not be cached aggressively. As a quick fix, users can hard-refresh, but that's not a solution.",
h:"URL same rahega to browser purani file hi dega. URL mein version ya hash daalo, file badli to URL badla, browser naya laayega.",
c:`<!-- Bundles: automatic -->
@Scripts.Render("~/bundles/app")   <!-- /bundles/app?v=Xb3k... -->

<!-- Non-bundled file: manual version -->
<script src="@Url.Content("~/Scripts/payment.js")?v=@ViewContext.Controller.GetType().Assembly.GetName().Version"></script>`,
f:["Which header controls browser caching? (Cache-Control, plus Expires/ETag.)","Why shouldn't HTML pages be cached for a year? (They reference the versioned asset URLs; stale HTML points to old assets.)"],
tip:"\"Users ko Ctrl+F5 bolo\" fix nahi hai — cache-busting ka proper answer do."},
{t:"How do you load jQuery from a CDN with a local fallback, and what are the concerns for a government portal?",s:1,
a:"ScriptBundle has a CDN path constructor and a CdnFallbackExpression; with UseCdn enabled, the page references the CDN and adds a small check that loads the local copy if the expected object, like window.jQuery, is missing. Concerns for a government portal are that some networks block external CDNs, privacy and data-residency policies may prohibit third-party requests, and a compromised CDN could inject script. Many such portals simply serve everything locally. If a CDN is allowed, I'd use Subresource Integrity attributes and a Content Security Policy.",
h:"CDN tez hota hai lekin kabhi block ho jaata hai ya policy allow nahi karti. Fallback se local copy load hoti hai. Sarkari portal mein aksar sab local hi serve karte hain.",
c:`bundles.UseCdn = true;
var jq = new ScriptBundle("~/bundles/jquery",
    "https://code.jquery.com/jquery-3.7.1.min.js")
    .Include("~/Scripts/jquery-{version}.js");
jq.CdnFallbackExpression = "window.jQuery";
bundles.Add(jq);`,
f:["What is Subresource Integrity? (integrity hash attribute; browser refuses a modified file.)","How does a CSP help? (Restricts which script sources can run.)"],
tip:"Sirf syntax nahi, security aur policy angle bhi bolo — yeh government context mein important hai."},
{t:"A page throws \"Section not defined: scripts\" or \"The following sections have been defined but have not been rendered\". What's happening?",s:1,
a:"The first error means the layout calls RenderSection(\"scripts\") with required true by default, and the view didn't define that section. Fix it with required: false. The second means the view defines a section that its layout never renders; this often happens with nested layouts, where the child layout must re-render the section for the parent, or when a view switches to a different layout. Fix by rendering the section in the layout, or passing it through with RenderSection in the intermediate layout.",
h:"Pehla error: layout maang raha hai, view ne diya nahi. Doosra: view ne diya, layout ne use hi nahi kiya. Nested layouts mein beech wale layout ko section aage pass karna padta hai.",
c:`<!-- _AdminLayout.cshtml (nested in _Layout) -->
@{ Layout = "~/Views/Shared/_Layout.cshtml"; }
@section scripts { @RenderSection("scripts", required: false) }
@RenderBody()`,
f:["How do you give a section default content? (if IsSectionDefined(\"x\") render it, else render the default.)","Can partial views define sections? (No, sections in partials are ignored/not supported.)"],
tip:"Partial ke andar @section kaam nahi karta — yeh gotcha bahut log nahi jaante."},
{t:"Scripts placed in a partial view don't run, or run before jQuery loads. Why, and what's the right pattern?",s:1,
a:"Sections aren't supported in partials, so a partial can't push its script into the layout's scripts section; inline script in the partial runs where the partial is rendered, often before jQuery, which is loaded at the bottom of the layout. If the partial is loaded later via AJAX, its scripts may run in a different context or event bindings are missing. The right pattern is to keep script in the parent view's section or a separate JS file, and use delegated events like $(document).on('click', '.approve-btn', ...) so dynamically loaded content is handled.",
h:"Partial apni script layout ke neeche nahi bhej sakta. jQuery neeche load hota hai, script upar chal gayi to $ undefined. Script parent view ya alag JS file mein rakho, aur delegated events use karo.",
c:`// app.js, loaded once after jQuery
$(document).on('click', '.approve-btn', function () {
    var id = $(this).data('id');
    // ...
});`,
f:["What is event delegation? (Bind on a stable parent; works for elements added later.)","What does \"$ is not defined\" tell you? (jQuery not loaded yet at that point.)"],
tip:"Delegated events ka answer AJAX-loaded partials ke liye must hai."},
{t:"Should a partial view or the layout query the database directly? How do you get data into shared UI like a menu?",s:1,
a:"No, views should only render. Calling services from a view hides data access, makes the page slow in ways that are hard to find, and breaks testing. For shared UI, I either put the data on a base view model or a base controller that fills it, use a child action with Html.Action so a controller fetches it, ideally cached, or for user-specific menus build them once per session or from cached role data. In ASP.NET Core a View Component is the standard answer.",
h:"View sirf dikhaye, data na laaye. Menu jaise shared data ke liye child action (cache ke saath) ya base view model use karo.",
c:`[ChildActionOnly]
[OutputCache(Duration = 600, VaryByCustom = "role")]
public ActionResult Menu()
{
    var items = _menuService.ForRoles(User);   // menu by role
    return PartialView("_Menu", items);
}`,
f:["How does VaryByCustom work? (Override GetVaryByCustomString in Global.asax.)","What's the risk of caching a user-specific menu without varying? (One user's menu shown to another.)"],
tip:"Cached menu ko user/role ke hisaab se vary karna bhool gaye to data leak — yeh point zaroor bolo."},
{t:"How does Razor know which C# is code and which is markup? Give tricky cases.",s:0,
a:"Razor switches to code at @ and back to markup when it sees an HTML tag or the end of an expression. Tricky cases: an email address like name@domain.gov.in isn't treated as code; @(...) is needed for expressions with spaces or operators, like @(fee * 1.18m); text inside a code block needs a tag, @: for a single line, or the text tag; and @@ outputs a literal @. Inside script blocks Razor still runs, which is useful but a common source of encoding mistakes.",
h:"@ ke baad Razor C# samajhta hai; tag dikha to wapas HTML. Calculation ke liye @( ) lagao. Code block mein sirf text likhna ho to @: ya <text>.",
c:`<p>Total: @(Model.Fee * 1.18m)</p>        <!-- explicit expression -->
@if (Model.IsPaid) {
    @:Payment received on @Model.PaidOn.ToShortDateString()
} else {
    <text>Payment pending</text>
}
<p>Mail us at help@@portal.example</p>`,
f:["What does @* *@ do? (Server-side comment, not sent to the browser.)","Why is <!-- --> worse for secrets? (HTML comments are sent to the client.)"],
tip:"Server comment @* *@ vs HTML comment wala point security se jodta hai."},
{t:"What's the difference between strongly typed helpers like TextBoxFor and plain TextBox?",s:0,
a:"TextBoxFor takes a lambda, so the field name and id come from the property, with compile-time checking and refactoring support. It also reads the model metadata and validation attributes, so it emits data-val attributes for unobtrusive client validation and repopulates from ModelState after a failed post. Plain TextBox takes a string name, which is typo-prone and silently breaks binding if the name doesn't match. I use the For versions everywhere except truly dynamic fields.",
h:"TextBoxFor = naam property se aata hai, typo ka chance nahi, validation attributes bhi aa jaate hain. TextBox(\"name\") mein spelling galat to binding chupchap fail.",
c:`@Html.LabelFor(m => m.Mobile)
@Html.TextBoxFor(m => m.Mobile, new { @class = "form-control", maxlength = 10 })
@Html.ValidationMessageFor(m => m.Mobile)`,
f:["Why does a TextBoxFor show the old posted value even after you change the model in the POST action? (It reads ModelState first; call ModelState.Remove or Clear.)","Why @class with @? (class is a C# keyword.)"],
tip:"ModelState value ko priority deta hai — yeh \"maine model badla par textbox mein purani value\" wale bug ka jawaab hai."},
{t:"How would you build a print-friendly certificate or receipt page in MVC?",s:1,
a:"I'd create a dedicated action that returns a view with a minimal print layout, set Layout to a print layout or null, and add print CSS with @media print to hide navigation and buttons. Data comes from a view model, never from the query string, and the action checks that the user owns that certificate. If a PDF is required, a server-side PDF library can render the same data, returned with File(). For verification, a reference number or QR code that links to a verification page is common.",
h:"Alag print layout banao jisme menu, buttons na hon, aur @media print CSS. PDF chahiye to server pe banao aur File() se bhejo. Ownership check bhoolna mat.",
c:`@{ Layout = "~/Views/Shared/_PrintLayout.cshtml"; }

<style>
@@media print { .no-print { display: none; } }
</style>`,
f:["Why escape @media as @@media in Razor? (Otherwise Razor treats media as code.)","How do you stop someone printing another applicant's receipt? (Ownership check by id.)"],
tip:"@@media wala Razor gotcha bolna practical lagta hai."},
{t:"How does a View Component in ASP.NET Core compare with partial views and child actions in MVC 5?",s:0,
a:"A View Component is Core's replacement for child actions. It's a class deriving from ViewComponent with an Invoke or InvokeAsync method that can take parameters, use DI and query data, then return a view from Views/Shared/Components/Name. Unlike child actions it isn't reachable by URL and doesn't run the full filter and model-binding pipeline, so it's lighter, and it supports async, which child actions in MVC 5 don't. Partial views still exist in Core for markup-only reuse, and Tag Helpers replace many HTML helpers.",
h:"Core mein child action ki jagah View Component. URL se nahi khulta, async chalta hai, aur halka hai. Sirf HTML reuse ke liye partial abhi bhi hai.",
c:`public class PendingCountViewComponent : ViewComponent
{
    private readonly IApplicationService _svc;
    public PendingCountViewComponent(IApplicationService svc) => _svc = svc;

    public async Task<IViewComponentResult> InvokeAsync()
        => View(await _svc.CountPendingAsync(User.Identity.Name));
}
// In a view: @await Component.InvokeAsync("PendingCount")`,
f:["What's a Tag Helper? (Server-side processing of HTML-like tags, e.g. asp-for.)","Can a View Component be called from a controller? (Yes, return ViewComponent(\"Name\").)"],
tip:"MVC 5 vs Core comparison short aur accurate rakho; version claims galat mat bolo."}
],
coding:[
{t:"C33 · Status badge HTML helper",p:"Write an HTML helper <code>@Html.StatusBadge(Model.Status)</code> that renders <code>&lt;span class=\"badge badge-success\"&gt;Approved&lt;/span&gt;</code>-style markup for statuses SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED (unknown → grey). The text must be HTML-encoded. Also add a strongly typed overload <code>StatusBadgeFor(m =&gt; m.Status)</code>.",hint:"HtmlHelper pe static extension method, TagBuilder se span banao, SetInnerText encoding karta hai. Map ke liye Dictionary.",
sol:{code:`using System;
using System.Collections.Generic;
using System.Linq.Expressions;
using System.Web.Mvc;

namespace Portal.Web.Helpers
{
    public static class StatusBadgeExtensions
    {
        private static readonly Dictionary<string, Tuple<string, string>> Map =
            new Dictionary<string, Tuple<string, string>>(StringComparer.OrdinalIgnoreCase)
        {
            { "SUBMITTED",    Tuple.Create("badge-info",    "Submitted") },
            { "UNDER_REVIEW", Tuple.Create("badge-warning", "Under review") },
            { "APPROVED",     Tuple.Create("badge-success", "Approved") },
            { "REJECTED",     Tuple.Create("badge-danger",  "Rejected") }
        };

        public static MvcHtmlString StatusBadge(this HtmlHelper html, string status)
        {
            Tuple<string, string> entry;
            string css  = "badge-secondary";
            string text = string.IsNullOrWhiteSpace(status) ? "Unknown" : status;
            if (status != null && Map.TryGetValue(status, out entry))
            {
                css = entry.Item1;
                text = entry.Item2;
            }

            var tag = new TagBuilder("span");
            tag.AddCssClass("badge");
            tag.AddCssClass(css);
            tag.SetInnerText(text);                 // HTML-encodes the text
            return MvcHtmlString.Create(tag.ToString(TagRenderMode.Normal));
        }

        public static MvcHtmlString StatusBadgeFor<TModel>(
            this HtmlHelper<TModel> html, Expression<Func<TModel, string>> expression)
        {
            var value = ModelMetadata.FromLambdaExpression(expression, html.ViewData).Model as string;
            return html.StatusBadge(value);
        }
    }
}

/* Views/web.config  ->  <add namespace="Portal.Web.Helpers" />
   Usage: @Html.StatusBadge(item.Status)   or   @Html.StatusBadgeFor(m => m.Status) */`,expl:"<p><b>Complexity:</b> O(1) dictionary lookup per call.</p><p><b>Common mistakes:</b> building the span with string concatenation (an unknown status value from the DB is printed unencoded, which is XSS), returning <code>string</code> instead of <code>MvcHtmlString</code> (Razor then encodes your markup and shows tags as text), and forgetting the namespace in <code>Views/web.config</code> (helper not found in views).</p><p><b>How to present:</b> \"It's an extension method on HtmlHelper. TagBuilder handles encoding, and returning MvcHtmlString tells Razor not to encode it again. Unknown values fall back to a neutral badge instead of throwing.\"</p><p class=\"note\">Hinglish: TagBuilder se span banao taaki text encode ho, aur MvcHtmlString lautao taaki Razor dobara encode na kare.</p>"}},
{t:"C34 · Reusable paginated table partial",p:"Build a reusable pager: a generic <code>PagedList&lt;T&gt;</code> view model, a controller action for <code>/Applications?page=n</code> that fills it, the main view that renders rows, and a <b>partial</b> <code>_Pager.cshtml</code> that renders Previous / page numbers / Next links preserving the current filter (e.g. <code>status</code>). The partial must work for any list page.",hint:"Pager ko sirf paging info chahiye (Page, TotalPages, action, route values), rows nahi. Isliye ek chhota non-generic PagerVm partial ko do.",
sol:{code:`// ViewModels
public class PagerVm
{
    public int Page { get; set; }
    public int TotalPages { get; set; }
    public string Action { get; set; }
    public RouteValueDictionary RouteValues { get; set; }   // extra filters to keep
}
public class PagedList<T>
{
    public IReadOnlyList<T> Items { get; set; }
    public PagerVm Pager { get; set; }
}

// Controller
public ActionResult Index(string status, int page = 1)
{
    const int size = 20;
    if (page < 1) page = 1;
    int total = _repo.Count(status);
    var items = _repo.GetPage(status, (page - 1) * size, size);   // DB-side paging

    var vm = new PagedList<ApplicationRow>
    {
        Items = items,
        Pager = new PagerVm
        {
            Page = page,
            TotalPages = (int)Math.Ceiling(total / (double)size),
            Action = "Index",
            RouteValues = new RouteValueDictionary { { "status", status } }
        }
    };
    return View(vm);
}

/* Views/Applications/Index.cshtml
@model PagedList<ApplicationRow>
<table class="table">
  <tr><th>Id</th><th>Applicant</th><th>Status</th></tr>
  @foreach (var r in Model.Items) {
    <tr><td>@r.AppId</td><td>@r.ApplicantName</td><td>@Html.StatusBadge(r.Status)</td></tr>
  }
</table>
@Html.Partial("_Pager", Model.Pager)

Views/Shared/_Pager.cshtml
@model PagerVm
@helper Link(PagerVm p, int page, string text) {
    var rv = new RouteValueDictionary(p.RouteValues);
    rv["page"] = page;
    <li><a href="@Url.Action(p.Action, rv)">@text</a></li>
}
@if (Model.TotalPages > 1) {
  <ul class="pagination">
    @if (Model.Page > 1) { @Link(Model, Model.Page - 1, "Previous") }
    @for (int i = Math.Max(1, Model.Page - 2); i <= Math.Min(Model.TotalPages, Model.Page + 2); i++) {
        if (i == Model.Page) { <li class="active"><span>@i</span></li> }
        else { @Link(Model, i, i.ToString()) }
    }
    @if (Model.Page < Model.TotalPages) { @Link(Model, Model.Page + 1, "Next") }
  </ul>
}
*/`,expl:"<p><b>Complexity:</b> one COUNT and one page query per request; the pager renders at most 5 numbered links, so it stays small even for thousands of pages.</p><p><b>Common mistakes:</b> passing the generic <code>PagedList&lt;T&gt;</code> to the partial (a partial's <code>@model</code> can't be open generic, so it won't be reusable), losing filters because route values aren't copied into the links, building hrefs by string concatenation instead of <code>Url.Action</code>, and rendering every page number.</p><p><b>How to present:</b> \"The pager only needs paging metadata, so I give it a small non-generic model. Filters travel as route values, so page 3 of 'Approved' stays filtered.\" Note that <code>@helper</code> is MVC 5 only; in Core this would be a partial or a View Component.</p><p class=\"note\">Hinglish: Pager ko rows nahi, sirf page info chahiye. Filters route values mein daal ke har link mein saath bhejo.</p>"}}],
sql:{schema:`-- DB2
CREATE TABLE APPLICATION (
  APP_ID       INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APPLICANT_ID INTEGER NOT NULL,
  SERVICE_CODE VARCHAR(20) NOT NULL,
  STATUS       VARCHAR(20) NOT NULL,      -- current status (denormalized)
  SUBMITTED_ON DATE NOT NULL
);
CREATE TABLE APPLICATION_STATUS_HISTORY (
  HIST_ID     BIGINT NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APP_ID      INTEGER NOT NULL REFERENCES APPLICATION(APP_ID),
  STATUS      VARCHAR(20) NOT NULL,
  CHANGED_BY  VARCHAR(30) NOT NULL,
  CHANGED_AT  TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP,
  REMARKS     VARCHAR(500)
);
CREATE INDEX IX_HIST_APP_TIME ON APPLICATION_STATUS_HISTORY (APP_ID, CHANGED_AT DESC, HIST_ID DESC);`,
items:[
{t:"S33 · Status-wise counts with percentages",p:"For the dashboard, show each status with its count and its percentage of all applications (2 decimals), ordered by count descending. Percentages should add up to about 100.",
sol:{code:`-- DB2 · window function over the grouped result
SELECT STATUS,
       COUNT(*) AS CNT,
       DECIMAL(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 5, 2) AS PCT
FROM APPLICATION
GROUP BY STATUS
ORDER BY CNT DESC, STATUS;

-- Alternative without a window function
SELECT A.STATUS, COUNT(*) AS CNT,
       DECIMAL(COUNT(*) * 100.0 / T.TOTAL, 5, 2) AS PCT
FROM APPLICATION A
CROSS JOIN (SELECT COUNT(*) AS TOTAL FROM APPLICATION) T
GROUP BY A.STATUS, T.TOTAL
ORDER BY CNT DESC;`,expl:"<p><b>Approach:</b> <code>SUM(COUNT(*)) OVER ()</code> sums the per-group counts across all groups, giving the total in the same pass.</p><p><b>Integer division trap:</b> in DB2, <code>COUNT(*) * 100 / total</code> with integers truncates (e.g. 33 instead of 33.33). Multiplying by <code>100.0</code> forces decimal arithmetic; <code>DECIMAL(x, 5, 2)</code> fixes the display scale.</p><p><b>Edge cases:</b> rounding means percentages may sum to 99.99 or 100.01, which is normal; on an empty table the query returns no rows rather than dividing by zero. For a date-filtered dashboard, apply the same WHERE in both the count and the total.</p><p class=\"note\">Hinglish: Har status ka count, aur window SUM se total. 100.0 se multiply karo warna integer division decimal kaat dega.</p>"}},
{t:"S34 · Latest status per application from history",p:"Using <code>APPLICATION_STATUS_HISTORY</code>, return each application's latest status, who changed it and when. Handle two history rows with the same timestamp. Then compare with a correlated-subquery approach.",
sol:{code:`-- DB2 · ROW_NUMBER (preferred)
SELECT APP_ID, STATUS, CHANGED_BY, CHANGED_AT
FROM (
  SELECT H.*,
         ROW_NUMBER() OVER (PARTITION BY APP_ID
                            ORDER BY CHANGED_AT DESC, HIST_ID DESC) AS RN
  FROM APPLICATION_STATUS_HISTORY H
) T
WHERE RN = 1;

-- DB2 · correlated subquery (ties on timestamp return 2 rows!)
SELECT H.APP_ID, H.STATUS, H.CHANGED_BY, H.CHANGED_AT
FROM APPLICATION_STATUS_HISTORY H
WHERE H.CHANGED_AT = (SELECT MAX(H2.CHANGED_AT)
                      FROM APPLICATION_STATUS_HISTORY H2
                      WHERE H2.APP_ID = H.APP_ID);`,expl:"<p><b>Approach:</b> partition by application, order newest first, keep row 1. Adding <code>HIST_ID DESC</code> as a tie-breaker makes the result deterministic when two changes share a timestamp; the MAX() version would return both rows.</p><p><b>Index use:</b> the index on (APP_ID, CHANGED_AT DESC, HIST_ID DESC) matches the window's partition and order, so DB2 can avoid a big sort. For a single application, <code>WHERE APP_ID = ? ORDER BY CHANGED_AT DESC, HIST_ID DESC FETCH FIRST 1 ROW ONLY</code> is fastest.</p><p><b>Design note:</b> many portals also keep the current STATUS on APPLICATION for fast lists and use history for audit; then both must be updated in one transaction.</p><p class=\"note\">Hinglish: ROW_NUMBER se har application ki sabse nayi row nikaalo. Same time wali do rows ke liye HIST_ID tie-breaker lagao.</p>"}}]},
yourTurn:["What's the difference between @Model.Name and @Html.Raw(Model.Name)?","Why might a CSS background image show locally but break on the server after bundling?","When would you choose a partial view over a child action, and vice versa?","What does _ViewStart.cshtml do and when does it run?","Scenario: officers can enter formatted remarks, and someone rendered them with Html.Raw. A tester found a script running on the approval page. How do you fix it properly?"],
yourTurnAns:["@Model.Name HTML-encodes the value, so markup shows as text; Html.Raw outputs it as-is, which is an XSS risk for any user-supplied content.","Locally debug=true serves individual files, so relative URLs resolve from the original folder; in release the CSS is served from the bundle path, so relative image paths resolve differently. Fix with CssRewriteUrlTransform or a bundle path matching the folder depth.","Partial view when the parent already has the data and you just reuse markup; child action (or View Component in Core) when the widget needs its own data and logic, like a pending-count box in the layout.","It runs before each full view (not partials rendered with Partial) and typically sets the default Layout, so individual views don't have to.","Stop using Html.Raw on raw input: either encode it, or sanitize it with a whitelist HTML sanitizer before storing or rendering, allowing only safe tags like b, i, p. Add a Content Security Policy as defence in depth, and fix existing stored data."],
revision:["Razor encodes @ output by default; Html.Raw turns that off, so use it only for trusted or sanitized HTML.","Encoding is context-specific: use Json.Encode for values inside script blocks.","Layout calls RenderBody once; RenderSection(\"scripts\", required: false) for optional sections.","Sections don't work in partials; keep scripts in the parent view or a JS file.","Partial = markup with existing data; Html.Action = child action with its own data and pipeline.","Display/Editor templates give consistent UI per type and correct indexed names for lists.","Custom helpers: extension methods using TagBuilder, returning MvcHtmlString.","Bundling combines and minifies; the ?v= hash gives automatic cache-busting; it's off when debug=true.","CDN with fallback is possible, but government portals often serve assets locally (policy, SRI, CSP).","Core: View Components and Tag Helpers replace child actions and @helper."]};
