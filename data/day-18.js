/* Day 18 */
DAYS[18]={title:"Model binding, validation, data annotations",week:"Week 3 · ASP.NET MVC",
chips:["Default model binder","Binding lists","Over-posting & [Bind]","Data annotations","Custom validation","Client vs server validation"],
concepts:`
<h2>Day 17 recap (2 minute)</h2>
<ul><li>Razor <code>@</code> output by default encode karta hai; <code>Html.Raw</code> sirf trusted HTML pe.</li><li>Layout mein <code>RenderBody</code> ek baar, optional scripts ke liye <code>RenderSection(..., required: false)</code>.</li><li>Partial = existing data se HTML; <code>Html.Action</code> = child action jo apna data laata hai.</li><li>Bundling + minification, aur <code>?v=hash</code> se cache-busting.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Model binding</h3>
<p>Form, query string aur route data mein sab kuch <b>string</b> aata hai. <b>DefaultModelBinder</b> in strings ko action ke parameters ya ViewModel ki properties mein convert karta hai, <b>naam match karke</b>: field <code>ApplicantName</code> → property <code>ApplicantName</code>. Nested ke liye <code>Address.City</code>, list ke liye <code>Items[0].Name</code>. Convert na ho paaye (jaise "abc" ko int) to error <b>ModelState</b> mein jaata hai, exception nahi.</p>
<h3>Over-posting</h3>
<p>Binder har matching field bhar deta hai. Agar model mein <code>IsApproved</code> hai aur hacker form mein extra field bhej de, to woh bhi bind ho jaayega. Bachao: ViewModel mein sirf editable fields, ya <code>[Bind(Include=...)]</code>, ya <code>TryUpdateModel</code> with whitelist.</p>
<p><b>Analogy:</b> Binder ek clerk hai jo form ke har khaane ko register ke matching column mein copy karta hai. Agar register mein \"Approved\" column bhi hai aur kisi ne form pe khud likh diya, clerk woh bhi copy kar dega. Isliye clerk ko sirf woh register do jisme allowed columns hon.</p>
<h3>Validation</h3>
<ul><li><b>Data annotations:</b> <code>[Required]</code>, <code>[StringLength]</code>, <code>[Range]</code>, <code>[RegularExpression]</code>, <code>[EmailAddress]</code>, <code>[Compare]</code>.</li><li><b>Custom:</b> <code>ValidationAttribute</code> inherit karo (ek property), ya <code>IValidatableObject</code> (cross-field rules).</li><li><b>Client-side:</b> jQuery Validate + unobtrusive, <code>data-val-*</code> attributes se. Sirf user experience ke liye.</li><li><b>Server-side:</b> <code>ModelState.IsValid</code> <b>hamesha</b> check karo, kyunki JS band karke ya Postman se koi bhi request bhej sakta hai.</li></ul>
<p><b>Core note:</b> Core mein <code>[ApiController]</code> invalid model pe automatic 400 deta hai, aur <code>[Bind]</code> ki jagah ViewModel/<code>[BindNever]</code> zyada use hote hain.</p>`,
qa:[
{t:"How does the DefaultModelBinder work in MVC 5?",s:0,
a:"For each action parameter, the binder asks value providers for values by name: form fields, route data, query string and posted files, in that order of precedence. For simple types it converts the string using type converters; for complex types it creates the object and binds each property recursively using a prefix, like Address.City. Collections bind from indexed names such as Items[0].Name. Conversion failures don't throw; they're recorded in ModelState with an error and the attempted value, and then validation runs on the bound model.",
h:"Binder naam se value dhoondhta hai: pehle form, phir route, phir query string. Complex object ke liye har property ko andar tak bharta hai. Galat value pe exception nahi, ModelState mein error.",
c:`// POST body: ApplicantName=Ravi&Address.City=Jaipur&Address.Pin=302001
public class AddressVm { public string City { get; set; } public string Pin { get; set; } }
public class ApplyVm
{
    public string ApplicantName { get; set; }
    public AddressVm Address { get; set; }
}
[HttpPost]
public ActionResult Apply(ApplyVm vm) { /* vm.Address.City == "Jaipur" */ }`,
f:["Which wins if id is in both route data and query string? (Form, then route data, then query string in MVC 5 defaults.)","What happens if a non-nullable int parameter is missing? (Exception for a simple parameter; use int? or a default value.)"],
tip:"\"Conversion failure goes to ModelState, not an exception\" — yeh line clarity dikhati hai."},
{t:"What is over-posting (mass assignment), and how do you prevent it?",s:1,
a:"Over-posting is when an attacker adds extra form fields that the binder happily maps onto properties you never put on the form, like IsApproved, Status or FeeWaived. If you bind directly to an entity and save it, they can change those values. The best defence is a view model that contains only the editable fields. Alternatives are [Bind(Include = ...)] on the parameter, or TryUpdateModel with an explicit whitelist of properties when updating a loaded entity. Blacklisting with Exclude is weaker, because new sensitive properties are allowed by default.",
h:"Form mein field nahi dikhaya, iska matlab yeh nahi ki koi bhej nahi sakta. DevTools ya Postman se Status=APPROVED bhej diya to binder bhar dega. ViewModel mein sirf allowed fields rakho.",
c:`// Vulnerable: entity bound directly
public ActionResult Edit(Application app) { db.Entry(app).State = EntityState.Modified; db.SaveChanges(); }

// Whitelist on a loaded entity
public ActionResult Edit(int id)
{
    var app = db.Applications.Find(id);
    if (TryUpdateModel(app, "", new[] { "ApplicantName", "Mobile", "DistrictId" }))
        db.SaveChanges();
    return RedirectToAction("Details", new { id });
}`,
f:["Why is Include better than Exclude? (Whitelist is safe by default when new properties are added.)","Does a hidden field protect a value from tampering? (No, hidden fields are user-editable.)"],
tip:"Real example do (Status/IsApproved/Fee). Whitelist > blacklist bolna zaroori hai."},
{t:"FormCollection vs a strongly typed model parameter: which do you use and why?",s:0,
a:"FormCollection gives you raw strings keyed by field name, so you do all the parsing and validation yourself, typos in key names fail silently, and data annotations don't run. A strongly typed model gets automatic type conversion, validation attributes, ModelState errors, IntelliSense and easier testing. I'd only use FormCollection, or Request.Form, for truly dynamic forms where field names aren't known at compile time, and even then I'd validate each value explicitly.",
h:"FormCollection = khula thaila jisme sab string. Model = sahi type, validation, aur compile-time check. Dynamic form ke alawa model hi use karo.",
c:`// Avoid
public ActionResult Save(FormCollection f)
{
    int district = int.Parse(f["DistrictId"]);   // throws on bad input
}

// Prefer
public ActionResult Save(ApplyVm vm)
{
    if (!ModelState.IsValid) return View(vm);
}`,
f:["How do you bind a dynamic set of questions? (List of key/value view models with indexed names.)","Does FormCollection trigger request validation? (Yes, reading values still goes through request validation in MVC 5.)"],
tip:"FormCollection ko \"old style\" bolo aur reason do; bina reason ke answer kamzor lagta hai."},
{t:"How do data annotations drive both server-side and client-side validation?",s:0,
a:"Attributes like Required, StringLength, Range and RegularExpression are read by the model metadata system. On the server, after binding, the DataAnnotationsModelValidatorProvider runs them and adds failures to ModelState, which you check with ModelState.IsValid. On the client, helpers like TextBoxFor emit data-val attributes from the same metadata, and jquery.validate.unobtrusive turns them into jQuery Validate rules. So one attribute gives you both, but only the server check is a security control.",
h:"Ek attribute, do kaam: server pe ModelState mein error, aur client pe data-val attributes se JS validation. Lekin bharosa sirf server wale pe.",
c:`public class ApplicantVm
{
    [Required(ErrorMessage = "Name is required")]
    [StringLength(100)]
    public string FullName { get; set; }

    [Required, RegularExpression(@"^[6-9]\\d{9}$", ErrorMessage = "Enter a valid 10-digit mobile")]
    public string Mobile { get; set; }

    [Range(typeof(decimal), "0", "100000")]
    public decimal Fee { get; set; }
}
// Renders: <input data-val="true" data-val-required="Name is required" ... />`,
f:["Which settings enable unobtrusive validation? (ClientValidationEnabled and UnobtrusiveJavaScriptEnabled in appSettings, plus the jqueryval bundle.)","Why might Required not fire for an int property? (Non-nullable int always has a value; use int?.)"],
tip:"int vs int? wala Required ka gotcha bahut interviewers poochte hain."},
{t:"Client-side validation passes, but bad data still reaches the database. What went wrong?",s:1,
a:"Client-side validation is only a convenience: users can disable JavaScript, edit the DOM, or send the request directly with Postman or a script. If the action doesn't check ModelState.IsValid, or the rule exists only in JavaScript, invalid data gets through. I'd make sure every POST checks ModelState.IsValid and returns the view on failure, put business rules in server-side validators or the service layer, and keep database constraints like NOT NULL, CHECK and unique keys as the final safety net.",
h:"Browser ka validation sirf suvidha hai, suraksha nahi. Server pe ModelState.IsValid check nahi kiya to koi bhi galat data bhej dega. DB constraints aakhri deewar hain.",
c:`[HttpPost, ValidateAntiForgeryToken]
public ActionResult Apply(ApplyVm vm)
{
    if (!ModelState.IsValid)
        return View(vm);          // never skip this
    _svc.Submit(vm);              // service re-checks business rules
    return RedirectToAction("Done");
}`,
f:["Where should a rule like \"only one active application per service\" live? (Service layer + unique constraint.)","How would you add a global safety net? (An action filter that returns 400 when ModelState is invalid, used carefully.)"],
tip:"\"Defence in depth: client, server, database\" — teen layer bolna strong answer hai."},
{t:"How do you write a custom ValidationAttribute, and how do you make it work on the client too?",s:0,
a:"I inherit from ValidationAttribute and override IsValid with the ValidationContext overload, returning ValidationResult.Success or a ValidationResult with the message and member name. That covers the server. For the client, the attribute also implements IClientValidatable and returns a ModelClientValidationRule with a ValidationType name, which emits data-val attributes; then I register a matching method with jQuery Validate and an unobtrusive adapter. Without the JS part, the rule still works on the server, just after a postback.",
h:"Server ke liye IsValid override karo. Client ke liye IClientValidatable + thoda JS (addMethod + adapter). JS na bhi likho to server pe validation phir bhi hogi.",
c:`public class NotFutureDateAttribute : ValidationAttribute, IClientValidatable
{
    protected override ValidationResult IsValid(object value, ValidationContext ctx)
    {
        if (value is DateTime d && d.Date > DateTime.Today)
            return new ValidationResult(FormatErrorMessage(ctx.DisplayName));
        return ValidationResult.Success;
    }
    public IEnumerable<ModelClientValidationRule> GetClientValidationRules(
        ModelMetadata metadata, ControllerContext context)
    {
        yield return new ModelClientValidationRule
            { ErrorMessage = FormatErrorMessage(metadata.GetDisplayName()), ValidationType = "notfuture" };
    }
}`,
f:["Why return null-safe Success for empty values? (Leave emptiness to [Required]; keeps attributes composable.)","Which interface does Core use for client rules? (IClientModelValidator.)"],
tip:"Empty value pe Success lautana best practice hai — Required ka kaam Required ko karne do."},
{t:"When would you use IValidatableObject instead of an attribute?",s:0,
a:"IValidatableObject is for rules that involve several properties of the same model, like the to-date must be after the from-date, or a bank account number is required only when the payment mode is NEFT. You implement Validate and yield ValidationResults with the member names to attach errors to the right field. It runs on the server only, and only after all property-level attributes pass. For rules that need the database, like checking a duplicate, I prefer the service layer or remote validation rather than putting data access in the model.",
h:"Ek field ka rule = attribute. Do-teen fields milke rule bane = IValidatableObject. Yeh sirf server pe chalta hai, aur tab jab attributes pass ho jaayein.",
c:`public class RefundRequestVm : IValidatableObject
{
    public string PaymentMode { get; set; }
    public string BankAccount { get; set; }
    public DateTime FromDate { get; set; }
    public DateTime ToDate { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext ctx)
    {
        if (ToDate < FromDate)
            yield return new ValidationResult("To date must be after from date", new[] { nameof(ToDate) });
        if (PaymentMode == "NEFT" && string.IsNullOrWhiteSpace(BankAccount))
            yield return new ValidationResult("Bank account is required for NEFT", new[] { nameof(BankAccount) });
    }
}`,
f:["Why might Validate never run? (A property attribute failed first.)","Can you use DI inside IValidatableObject? (Not cleanly; ctx.GetService exists but data access belongs in services.)"],
tip:"\"Runs only after attributes pass\" — yeh debugging gotcha zaroor bolo."},
{t:"What is remote validation and what are its limits?",s:0,
a:"The [Remote] attribute tells unobtrusive validation to call a controller action via AJAX as the user types or leaves the field, for example to check whether a mobile number is already registered. The action returns Json(true) or an error message. It's great for user experience, but it's client-only: the server does not re-run it on POST, so you must repeat the check in the POST action or service. It also adds requests per keystroke, and can leak whether a value exists, so I'd rate-limit or avoid it for sensitive lookups.",
h:"Remote = type karte hi server se poochna \"yeh mobile pehle se hai kya?\". Lekin POST pe yeh apne aap dobara nahi chalta, server pe khud check karo.",
c:`[Remote("IsMobileAvailable", "Account", ErrorMessage = "Mobile already registered")]
public string Mobile { get; set; }

public JsonResult IsMobileAvailable(string mobile)
    => Json(!_users.MobileExists(mobile), JsonRequestBehavior.AllowGet);`,
f:["How do you pass another field to the remote action? (AdditionalFields = \"DistrictId\".)","What's the enumeration risk? (Attackers can discover registered numbers.)"],
tip:"\"Remote validation server pe re-run nahi hota\" — sabse important point."},
{t:"Model binding of a dynamic list of rows loses items after the first deleted row. Why?",s:1,
a:"The default binder reads indexed names like Members[0].Name, Members[1].Name and stops at the first gap. If the user deletes row 1 in JavaScript, the form posts index 0 and 2, so only row 0 binds. Fixes: renumber the indices in JavaScript after add or delete, or use the non-sequential pattern, where each row posts a hidden Members.Index field with an arbitrary key and its fields use that key, like Members[abc].Name. EditorFor templates generate correct names for the initial render.",
h:"Binder 0, 1, 2 ginta hai aur pehle gap pe ruk jaata hai. Row 1 delete hua to 2 bind hi nahi hota. Ya to renumber karo, ya har row ke saath hidden \".Index\" field bhejo.",
c:`<!-- Non-sequential indices: binder uses the Index values -->
<input type="hidden" name="Members.Index" value="a1" />
<input name="Members[a1].Name" value="Sita" />
<input type="hidden" name="Members.Index" value="c3" />
<input name="Members[c3].Name" value="Ravi" />`,
f:["Why not just use name=\"Name\" repeated? (Binds to a string list, not complex objects.)","Does this apply to ASP.NET Core? (Core also supports the .Index convention.)"],
tip:"Yeh real bug hai jo dynamic family-member ya document rows mein aata hai. \"Stops at first gap\" bolo."},
{t:"When would you write a custom model binder? Give an example.",s:1,
a:"When the incoming format doesn't map naturally to the type, and I'd otherwise repeat parsing in many actions. Examples are dates posted as dd-MM-yyyy when the server culture expects another format, comma-separated ids into an int array, or trimming and upper-casing all PAN-like codes. I implement IModelBinder, read the value from the ValueProvider, convert it, and add a ModelState error on failure. Then I register it for the type in Global.asax or with [ModelBinder] on a parameter.",
h:"Jab data ka format type se seedha match na kare (jaise dd-MM-yyyy date), har action mein parse karne ke bajaay ek binder likho aur ek jagah register karo.",
c:`public class IndianDateBinder : IModelBinder
{
    public object BindModel(ControllerContext cc, ModelBindingContext bc)
    {
        var v = bc.ValueProvider.GetValue(bc.ModelName);
        if (v == null || string.IsNullOrWhiteSpace(v.AttemptedValue)) return null;
        bc.ModelState.SetModelValue(bc.ModelName, v);
        DateTime d;
        if (DateTime.TryParseExact(v.AttemptedValue.Trim(), "dd-MM-yyyy",
                CultureInfo.InvariantCulture, DateTimeStyles.None, out d)) return d;
        bc.ModelState.AddModelError(bc.ModelName, "Use dd-MM-yyyy");
        return null;
    }
}
// Global.asax: ModelBinders.Binders.Add(typeof(DateTime?), new IndianDateBinder());`,
f:["Why call SetModelValue? (So the attempted value is redisplayed after an error.)","Alternative for culture issues? (Set globalization culture in Web.config, or use ISO yyyy-MM-dd on the wire.)"],
tip:"Date culture issue real production problem hai — server ka culture alag ho to binding fail hoti hai."},
{t:"Dates bind correctly on your machine but fail on the production server. What's going on?",s:1,
a:"Model binding uses the current culture for form values in MVC 5, and the invariant culture for route and query string values. If the server's or app pool's culture is en-US and users type 25/12/2024, binding fails or swaps day and month. I'd fix the culture explicitly with the globalization element in Web.config, use a date picker that posts ISO yyyy-MM-dd, or add a custom binder for the expected format. I'd also check the DB2 side uses DATE parameters, not formatted strings.",
h:"Server ka culture alag ho sakta hai. 25/12 ko en-US mein month 25 samjha jaata hai, fail. Web.config mein culture fix karo ya ISO format bhejo.",
c:`<!-- Web.config -->
<system.web>
  <globalization culture="en-IN" uiCulture="en-IN" />
</system.web>`,
f:["Which culture does MVC use for query string values? (Invariant.)","Why pass DB2 dates as parameters? (No format ambiguity; avoids SQLCODE -180/-181 style date format errors.)"],
tip:"\"Works on my machine\" sawaal mein environment difference (culture, timezone) pehle socho."},
{t:"After a POST, you change a property in the action and return the view, but the textbox still shows the old value. Why?",s:1,
a:"Input helpers like TextBoxFor read from ModelState first, then from the model, so that after a validation failure the user's attempted value is redisplayed, even if it was invalid. If you modify the model in a POST and return the view, ModelState still holds the posted value. Fix it by calling ModelState.Remove for that key, or ModelState.Clear if you intentionally reset the form, or better, follow PRG and redirect after a successful POST.",
h:"Helper pehle ModelState dekhta hai, model baad mein. Isliye purani posted value dikhti hai. ModelState.Remove(\"Field\") karo ya redirect karo.",
c:`[HttpPost]
public ActionResult Calculate(FeeVm vm)
{
    vm.TotalFee = _fee.Calculate(vm);
    ModelState.Remove(nameof(FeeVm.TotalFee));   // let the new value show
    return View(vm);
}`,
f:["Why is this behaviour by design? (To redisplay what the user typed, even invalid input.)","Does the same happen in Core? (Yes, tag helpers also prefer ModelState.)"],
tip:"Yeh confusing bug hai, \"by design\" bolna aur reason samjhana impress karta hai."},
{t:"What is request validation in MVC 5, and how do you allow HTML in one field safely?",s:0,
a:"ASP.NET request validation rejects inputs that look like HTML or script, throwing HttpRequestValidationException with \"A potentially dangerous Request.Form value was detected\". It's a coarse first line of defence, not a substitute for output encoding. If one field genuinely needs HTML, like a rich-text notice, I put [AllowHtml] on that single view-model property rather than disabling validation for the whole action with ValidateInput(false), and I sanitize the HTML with a whitelist sanitizer before storing or rendering it.",
h:"Request validation <script> jaise input ko rok deta hai. Ek field mein HTML chahiye to sirf usi property pe [AllowHtml] lagao, poore action pe nahi, aur sanitize zaroor karo.",
c:`public class NoticeVm
{
    public string Title { get; set; }

    [AllowHtml]                 // only this property
    public string BodyHtml { get; set; }
}`,
f:["Why isn't request validation enough against XSS? (Blacklist-based; encoding on output is the real fix.)","What does requestValidationMode=\"2.0\" change? (Older behaviour; avoid unless needed.)"],
tip:"ValidateInput(false) poore action pe lagana galat practice hai — granular [AllowHtml] bolo."},
{t:"Your form has a dropdown and a checkbox. After a failed validation the dropdown is empty and an unchecked checkbox was posted as false even though no value was sent. Explain both.",s:1,
a:"Dropdown items aren't posted back, only the selected value, so when you return View(vm) after a validation failure you must repopulate the list in the POST action; otherwise the view gets a null list or the helper throws. For the checkbox, Html.CheckBoxFor renders a hidden input with value false after the checkbox, because unchecked checkboxes send nothing. The binder sees \"true,false\" when checked and \"false\" when unchecked, which is how it reliably binds a bool.",
h:"Dropdown ki list wapas nahi aati, sirf selected value aati hai, isliye POST mein list dobara bharo. CheckBoxFor ek hidden false field bhi banata hai taaki unchecked hone pe bhi false bind ho.",
c:`[HttpPost]
public ActionResult Apply(ApplyVm vm)
{
    if (!ModelState.IsValid)
    {
        vm.Districts = new SelectList(_lookup.Districts(), "Id", "Name", vm.DistrictId);
        return View(vm);
    }
    ...
}`,
f:["What error appears if the list is null? (There is no ViewData item of type IEnumerable<SelectListItem> that has the key ...)","Why does Request.Form[\"Agree\"] show \"true,false\"? (Checkbox plus hidden field.)"],
tip:"Error message yaad ho to bolo — yeh exact error bahut developers ne dekha hota hai."},
{t:"How would you design validation for a multi-step application form (personal details, address, documents, payment)?",s:1,
a:"I'd give each step its own view model with only that step's fields and rules, so step validation is clean and over-posting is limited. Completed steps are saved as a draft in the database against the application id, not kept only in session, so users can resume and it survives a server change. The final submit re-validates the whole application on the server, including cross-step rules like required documents for the selected service, because earlier steps could have been edited or skipped by crafting requests.",
h:"Har step ka alag ViewModel, har step pe draft DB mein save. Final submit pe poori application dobara server pe validate karo, kyunki koi bhi step skip karke request bhej sakta hai.",
f:["Why not keep the wizard data in session? (Timeouts, web farm issues, memory, no resume.)","How do you stop a user jumping to step 4 by URL? (Server checks completed steps before showing or accepting it.)"],
tip:"Final submit pe full re-validation — yeh security aur design dono dikhata hai."}
],
coding:[
{t:"C35 · Custom PAN validation attribute",p:"Write a <code>[Pan]</code> validation attribute for the Indian PAN format: 5 letters, 4 digits, 1 letter (e.g. <code>ABCDE1234F</code>). Trim and upper-case before checking, treat empty as valid (leave it to <code>[Required]</code>), and add client-side support with jQuery Validate unobtrusive. Optionally check that the 4th character is a valid holder-type letter.",hint:"Regex ^[A-Z]{5}[0-9]{4}[A-Z]$. IsValid(object, ValidationContext) override karo, IClientValidatable se data-val-pan bhejo, JS mein addMethod + adapters.addBool.",
sol:{code:`using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;
using System.Web.Mvc;

[AttributeUsage(AttributeTargets.Property | AttributeTargets.Parameter)]
public sealed class PanAttribute : ValidationAttribute, IClientValidatable
{
    private static readonly Regex PanRegex =
        new Regex("^[A-Z]{5}[0-9]{4}[A-Z]$", RegexOptions.Compiled);
    // 4th character: holder type (P individual, C company, H HUF, F firm, A AOP, T trust, ...)
    private const string HolderTypes = "PCHFATBLJG";

    public PanAttribute() : base("{0} must be a valid PAN (e.g. ABCDE1234F).") { }

    protected override ValidationResult IsValid(object value, ValidationContext ctx)
    {
        var s = (value as string)?.Trim().ToUpperInvariant();
        if (string.IsNullOrEmpty(s)) return ValidationResult.Success;   // [Required] decides

        if (!PanRegex.IsMatch(s) || HolderTypes.IndexOf(s[3]) < 0)
            return new ValidationResult(FormatErrorMessage(ctx.DisplayName));   // MVC attaches it to the property
        return ValidationResult.Success;
    }

    public IEnumerable<ModelClientValidationRule> GetClientValidationRules(
        ModelMetadata metadata, ControllerContext context)
    {
        yield return new ModelClientValidationRule
        {
            ErrorMessage = FormatErrorMessage(metadata.GetDisplayName()),
            ValidationType = "pan"                     // -> data-val-pan="..."
        };
    }
}

// View model
public class KycVm
{
    [Required, Display(Name = "PAN"), Pan]
    public string PanNumber { get; set; }
}

/* pan-validation.js (after jquery.validate.unobtrusive)
$.validator.addMethod("pan", function (value, element) {
    if (!value) return true;
    var v = $.trim(value).toUpperCase();
    return /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(v) && "PCHFATBLJG".indexOf(v.charAt(3)) >= 0;
});
$.validator.unobtrusive.adapters.addBool("pan");
*/`,expl:"<p><b>Complexity:</b> O(1); the compiled static regex is reused for every request.</p><p><b>Common mistakes:</b> forgetting to trim/upper-case (users type lowercase), failing on empty values (double error with [Required]), only writing the JS rule (bypassable), and registering the JS method before the unobtrusive script so the adapter never wires up. Note the attribute checks <b>format only</b>; real PAN verification needs an official verification service.</p><p><b>How to present:</b> \"Server-side IsValid is the real check; IClientValidatable adds the same rule in the browser for UX. Empty is valid so it composes with Required.\" Also store the normalised upper-case value.</p><p class=\"note\">Hinglish: Regex se format check karo, pehle trim aur uppercase. Server wala check asli suraksha hai, JS sirf user ki suvidha ke liye.</p>"}},
{t:"C36 · Bind a dynamic list of rows",p:"An application form lets the user add or remove <b>family member</b> rows (Name, Relation, Age) with JavaScript. Write the view model, the POST action, the Razor for existing rows, and the JS for adding/removing rows so that binding never loses rows after a delete. Validate each row on the server.",hint:"List&lt;MemberVm&gt; Members. Har row ke saath hidden Members.Index field ek unique key ke saath; inputs ke naam Members[key].Name. Delete pe poori row (hidden index ke saath) hata do.",
sol:{code:`// View models
public class MemberVm
{
    [Required, StringLength(100)] public string Name { get; set; }
    [Required] public string Relation { get; set; }
    [Range(0, 120)] public int? Age { get; set; }
}
public class FamilyVm
{
    public int AppId { get; set; }
    public List<MemberVm> Members { get; set; } = new List<MemberVm>();
}

// Controller
[HttpPost, ValidateAntiForgeryToken]
public ActionResult Family(FamilyVm vm)
{
    if (vm.Members == null || vm.Members.Count == 0)
        ModelState.AddModelError("", "Add at least one family member.");
    if (vm.Members != null && vm.Members.Count > 20)
        ModelState.AddModelError("", "Too many rows.");                 // abuse guard
    if (!ModelState.IsValid) return View(vm);

    _svc.SaveMembers(vm.AppId, vm.Members);
    return RedirectToAction("Documents", new { id = vm.AppId });
}

/* Family.cshtml
@model FamilyVm
@using (Html.BeginForm()) {
  @Html.AntiForgeryToken()
  @Html.HiddenFor(m => m.AppId)
  <div id="rows">
  @for (int i = 0; i < Model.Members.Count; i++) {
    <div class="member-row">
      <input type="hidden" name="Members.Index" value="@i" />
      @Html.TextBoxFor(m => m.Members[i].Name)
      @Html.ValidationMessageFor(m => m.Members[i].Name)
      @Html.TextBoxFor(m => m.Members[i].Relation)
      @Html.TextBoxFor(m => m.Members[i].Age)
      <button type="button" class="remove-row">Remove</button>
    </div>
  }
  </div>
  <button type="button" id="add-row">Add member</button>
  <button type="submit">Save</button>
}

JS (string concatenation, unique key per new row):
$('#add-row').on('click', function () {
  var key = 'n' + new Date().getTime();
  var html = '<div class="member-row">' +
    '<input type="hidden" name="Members.Index" value="' + key + '" />' +
    '<input name="Members[' + key + '].Name" />' +
    '<input name="Members[' + key + '].Relation" />' +
    '<input name="Members[' + key + '].Age" type="number" />' +
    '<button type="button" class="remove-row">Remove</button></div>';
  $('#rows').append(html);
});
$(document).on('click', '.remove-row', function () {
  $(this).closest('.member-row').remove();     // removes its Index field too
});
*/`,expl:"<p><b>Complexity:</b> O(n) in the number of rows for binding and validation.</p><p><b>Common mistakes:</b> sequential names <code>Members[0]</code>, <code>Members[1]</code> with deletes in between (binder stops at the first gap), forgetting the hidden <code>.Index</code> field on newly added rows, not re-parsing unobtrusive validation for added rows (<code>$.validator.unobtrusive.parse</code> on the form), and no upper limit on rows.</p><p><b>How to present:</b> \"Each row posts a hidden Members.Index key, so the binder uses those keys instead of counting from zero; deleting a row removes its key too. Server-side annotations validate every row, and I cap the count.\"</p><p class=\"note\">Hinglish: Har row ki apni chaabi (Index) hoti hai, isliye beech ki row delete hone pe bhi baaki sab bind hoti hain.</p>"}}],
sql:{schema:`-- DB2
CREATE TABLE APPLICANT (
  APPLICANT_ID  INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  FULL_NAME     VARCHAR(100) NOT NULL,
  MOBILE        CHAR(10),
  EMAIL         VARCHAR(150),
  AADHAAR_MASK  CHAR(12),           -- stored masked, e.g. XXXXXXXX1234
  DOB           DATE,
  CREATED_AT    TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP
);
CREATE TABLE APPLICATION (
  APP_ID        INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APPLICANT_ID  INTEGER NOT NULL REFERENCES APPLICANT(APPLICANT_ID),
  SERVICE_CODE  VARCHAR(20) NOT NULL,
  STATUS        VARCHAR(20) NOT NULL,
  SUBMITTED_ON  DATE NOT NULL
);`,
items:[
{t:"S35 · Duplicate applications by mobile and masked Aadhaar",p:"Find possible duplicate registrations: applicants sharing the same mobile <b>and</b> the same masked Aadhaar value (last 4 digits). Show the mobile, masked id, how many applicant records share it and the list of applicant ids. Then list the individual rows so an officer can review them.",
sol:{code:`-- DB2 · groups of duplicates
SELECT MOBILE, AADHAAR_MASK,
       COUNT(*) AS RECORDS,
       LISTAGG(CAST(APPLICANT_ID AS VARCHAR(12)), ', ')
         WITHIN GROUP (ORDER BY APPLICANT_ID) AS APPLICANT_IDS
FROM APPLICANT
WHERE MOBILE IS NOT NULL
  AND AADHAAR_MASK IS NOT NULL
GROUP BY MOBILE, AADHAAR_MASK
HAVING COUNT(*) > 1
ORDER BY RECORDS DESC;

-- DB2 · each duplicate row, oldest record kept as the "original"
SELECT APPLICANT_ID, FULL_NAME, MOBILE, AADHAAR_MASK, CREATED_AT,
       ROW_NUMBER() OVER (PARTITION BY MOBILE, AADHAAR_MASK
                          ORDER BY CREATED_AT, APPLICANT_ID) AS RN,
       COUNT(*)     OVER (PARTITION BY MOBILE, AADHAAR_MASK) AS GROUP_SIZE
FROM APPLICANT
WHERE MOBILE IS NOT NULL AND AADHAAR_MASK IS NOT NULL
ORDER BY MOBILE, AADHAAR_MASK, RN;
-- wrap it and filter GROUP_SIZE > 1 to see only duplicate groups`,expl:"<p><b>Approach:</b> GROUP BY both columns with HAVING COUNT(*) &gt; 1 finds duplicate groups; LISTAGG (DB2 LUW 9.7+) gives the ids in one cell. The window version shows each row with its position so the oldest can be treated as the original.</p><p><b>NULLs:</b> NULLs group together in GROUP BY, so exclude them explicitly; otherwise every applicant without a mobile looks like a duplicate.</p><p><b>Caveat:</b> a masked value only has 4 real digits, so it's a <i>possible</i> duplicate signal, not proof; that's why the mobile is combined with it and an officer reviews. Normalise data (trim, remove +91) before comparing. An index on (MOBILE, AADHAAR_MASK) helps.</p><p class=\"note\">Hinglish: Mobile + masked Aadhaar pe group karo, count 1 se zyada = sambhavit duplicate. NULL ko pehle hata do warna sab NULL ek group ban jaayenge.</p>"}},
{t:"S36 · Data quality: invalid emails and future dates",p:"Write a data-quality check that lists applicants with a <b>clearly invalid email</b> (missing @, missing dot after @, contains spaces, or @ more than once) or a <b>future date of birth</b>, plus applications with a <b>future submitted date</b>. Show a reason column.",
sol:{code:`-- DB2
SELECT 'APPLICANT' AS SRC, APPLICANT_ID AS ID, EMAIL AS VAL, 'INVALID_EMAIL' AS REASON
FROM APPLICANT
WHERE EMAIL IS NOT NULL
  AND (   LOCATE('@', EMAIL) = 0
       OR LOCATE('@', EMAIL, LOCATE('@', EMAIL) + 1) > 0          -- second @
       OR LOCATE('.', EMAIL, LOCATE('@', EMAIL) + 2) = 0          -- no dot after domain start
       OR LOCATE(' ', TRIM(EMAIL)) > 0
       OR LOCATE('@', EMAIL) = 1)
UNION ALL
SELECT 'APPLICANT', APPLICANT_ID, VARCHAR(DOB), 'FUTURE_DOB'
FROM APPLICANT
WHERE DOB > CURRENT DATE
UNION ALL
SELECT 'APPLICATION', APP_ID, VARCHAR(SUBMITTED_ON), 'FUTURE_SUBMITTED_ON'
FROM APPLICATION
WHERE SUBMITTED_ON > CURRENT DATE
ORDER BY 4, 1, 2;

-- DB2 11.1+: REGEXP_LIKE gives a tighter pattern check
-- WHERE NOT REGEXP_LIKE(EMAIL, '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$')`,expl:"<p><b>Approach:</b> each rule is a separate SELECT with a REASON label, combined with UNION ALL (no need to de-duplicate, and it's cheaper than UNION). <code>LOCATE(search, source, start)</code> lets us find a second @ and a dot after the @. Function-based checks scan the table, which is fine for a nightly data-quality job.</p><p><b>NULLs:</b> NULL emails are skipped deliberately; if email is mandatory, report them as a separate reason.</p><p><b>Version note:</b> REGEXP_LIKE exists in DB2 LUW 11.1+; on older versions use LOCATE rules like above. The real fix is upstream: validate on the server (Day 18) and add constraints where possible. Note that a CHECK constraint can't reference <code>CURRENT DATE</code> (it's non-deterministic), so the future-date rule belongs in the application or a trigger.</p><p class=\"note\">Hinglish: Har galti ke liye alag query, reason ke saath, aur UNION ALL se jodo. Asli ilaaj: form pe server-side validation.</p>"}}]},
yourTurn:["What's the order of value providers the default model binder checks in MVC 5?","Why is [Bind(Exclude = \"IsApproved\")] weaker than a dedicated view model?","Your [Required] attribute on an int property never shows an error. Why?","How do you make a custom ValidationAttribute work on the client side in MVC 5?","Scenario: a tester sends a POST with Postman and creates an application with an empty name, though the form shows a required error. What's missing and how do you fix it?"],
yourTurnAns:["Form values first, then route data, then query string, then posted files (by default).","Exclude is a blacklist: any new sensitive property added later is bindable by default. A view model contains only editable fields, so nothing else can be posted onto the entity.","A non-nullable int always has a value (0) after binding, so Required has nothing to catch. Make it int? with [Required] (and optionally [Range]).","Implement IClientValidatable to emit a ModelClientValidationRule with a ValidationType, then register a matching jQuery Validate method and an unobtrusive adapter in JavaScript.","The POST action isn't checking ModelState.IsValid (or the rule is JS-only). Add the check and return the view or 400 on failure, keep the rule as a data annotation on the view model, and add NOT NULL/length constraints in DB2 as the final safety net."],
revision:["The default binder maps strings to types by name: form, route data, query string.","Conversion errors go to ModelState, not exceptions.","Over-posting: bind to view models with only editable fields; whitelist with Include or TryUpdateModel.","Data annotations drive server validation and client data-val attributes.","Always check ModelState.IsValid on the server; client validation is only UX.","Custom rule on one property → ValidationAttribute; cross-field → IValidatableObject (runs after attributes pass).","[Remote] is client-only; repeat the check on POST.","Lists bind from indexed names and stop at the first gap; use the hidden .Index pattern for dynamic rows.","Helpers read ModelState before the model; use ModelState.Remove or PRG.","Use [AllowHtml] on one property plus a sanitizer, never ValidateInput(false) on the whole action."]};
