/* Day 36 */
DAYS[36]={title:"DOM, jQuery, AJAX, validation, responsive CSS",week:"Week 6 · Frontend, engineering & interviews",
chips:["DOM & events","Event delegation","jQuery & $.ajax","fetch & CORS","Client vs server validation","Box model, flex, grid"],
concepts:`
<h2>Day 35 recap (2 minute)</h2>
<ul><li>const pehle, phir let; var function-scoped hai aur undefined ke saath hoist hota hai.</li><li>Closure = function + yaad rakhe hue bahar ke variables (debounce, private counter).</li><li>Event loop: sync code → saare microtasks (Promise) → ek macrotask (setTimeout).</li><li>then ke andar return karo, end mein catch; ya async/await + try/catch.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>DOM aur events</h3>
<p>DOM = HTML page ka tree, jise JS padh aur badal sakta hai. Click hone par event pehle upar se neeche aata hai (<b>capturing</b>), target pe pahunchta hai, phir neeche se upar jaata hai (<b>bubbling</b>). Normal handlers bubbling phase mein chalte hain.</p>
<h3>Event delegation</h3>
<p>Har row pe alag handler lagane ki jagah parent (jaise <code>table</code>) pe ek handler lagao, aur check karo click kis row/button se aaya. <b>Analogy:</b> society ka gate-guard. Har flat pe guard nahi, ek gate pe guard jo har visitor se poochta hai "kis flat mein jaana hai?". Naye flat (AJAX se aayi rows) bhi automatically cover.</p>
<h3>jQuery aur AJAX</h3>
<p>Purane MVC projects mein jQuery har jagah hai: <code>$(selector)</code>, <code>.on()</code>, <code>$.ajax</code>. Modern browser mein <code>fetch</code> built-in hai, par dhyan do: fetch 404/500 pe reject nahi karta, <code>response.ok</code> khud check karna padta hai.</p>
<h3>CORS</h3>
<p>Browser ka rule: page ek origin (scheme + host + port) se hai aur API dusre origin pe, to API ko response headers se permission deni padti hai. CORS error browser mein dikhta hai, par fix <b>server</b> pe hota hai.</p>
<h3>Validation</h3>
<p>Client-side validation = user ki suvidha (turant feedback). Server-side validation = asli suraksha, kyunki browser ka JS koi bhi band kar sakta hai ya Postman se seedha request bhej sakta hai. Dono same rules follow karein.</p>
<h3>Responsive CSS</h3>
<ul><li><b>Box model:</b> content + padding + border + margin. <code>box-sizing: border-box</code> se width mein padding/border shaamil.</li><li><b>Flexbox</b> = ek direction (row ya column) mein items align karna. <b>Grid</b> = rows aur columns dono ka layout.</li><li><b>Mobile-first:</b> pehle chhoti screen ki CSS, phir <code>@media (min-width: …)</code> se badi screen ke liye add karo.</li></ul>
<p>Government portals mobile pe bhi khulte hain, isliye forms aur tables ka responsive hona interview mein practical point hai.</p>`,
qa:[
{t:"getElementById vs querySelector vs querySelectorAll: what's the difference?",s:0,
a:"getElementById returns one element by ID and is very fast. querySelector takes any CSS selector and returns the first match, and querySelectorAll returns all matches as a static NodeList, a snapshot that doesn't update when the DOM changes. Older methods like getElementsByClassName return a live HTMLCollection that does update. In practice I use querySelector and querySelectorAll for flexibility, and remember that a NodeList isn't a real array, so I use forEach or Array.from when I need array methods.",
h:"getElementById = ek ID se seedha element. querySelector = koi bhi CSS selector, pehla match. querySelectorAll = saare match, par ek photo jaisa snapshot, baad mein DOM badle to update nahi hota.",
c:`const form = document.getElementById("applicationForm");
const firstError = document.querySelector(".field-error");
const rows = document.querySelectorAll("#appTable tbody tr");
rows.forEach(function (r) { r.classList.remove("selected"); });
const arr = Array.from(rows).filter(function (r) { return r.dataset.status === "Pending"; });`,
f:["What is a live collection? (Updates automatically as the DOM changes.)","How do you read a data-app-id attribute? (el.dataset.appId.)"],
tip:"Static vs live ka fark bolna 4–5 saal wale answer ko fresher answer se alag karta hai."},
{t:"An applicant's name containing <script> runs as code on the admin page. What went wrong and how do you fix it?",s:1,
a:"The value was inserted with innerHTML or jQuery's html(), so the browser parsed it as HTML and executed it. That's stored XSS. On the client, I'd use textContent or jQuery's text() for user data, so it's treated as plain text. On the server, Razor already HTML-encodes by default, so I'd check for Html.Raw or manual string building. I'd also validate input and consider a Content Security Policy as an extra layer.",
h:"innerHTML user ke text ko HTML samajh ke chala deta hai. textContent ya .text() use karo, woh sirf text dikhata hai. Razor by default encode karta hai, Html.Raw se bacho.",
c:`// Vulnerable
cell.innerHTML = applicant.name;
$("#name").html(applicant.name);

// Safe
cell.textContent = applicant.name;
$("#name").text(applicant.name);`,
f:["Does Razor encode @Model.Name? (Yes, unless Html.Raw is used.)","What is a Content Security Policy?"],
tip:"Fix client aur server dono pe batao. Sirf \"input validate karo\" XSS ka poora jawaab nahi hai — output encoding asli fix hai."},
{t:"Explain event bubbling and capturing.",s:0,
a:"When you click an element, the event travels in three phases. Capturing goes from the window down through the ancestors to the target. Then the target phase. Then bubbling goes back up from the target to the window. addEventListener handlers run in the bubbling phase by default; passing capture true runs them during capturing. Most events bubble, but a few like focus and blur don't, which is why focusin and focusout exist.",
h:"Event pehle upar se neeche aata hai (capturing), phir target se upar jaata hai (bubbling). Pathar paani mein girao — lehrein bahar ki taraf failti hain, waise hi event parent tak pahunchta hai.",
c:`document.getElementById("outer").addEventListener("click", function () {
  console.log("outer (bubbling)");
});
document.getElementById("outer").addEventListener("click", function () {
  console.log("outer (capturing)");
}, true);
// Click on inner button: "outer (capturing)", inner handler, "outer (bubbling)"`,
f:["Which events don't bubble? (focus, blur, mouseenter, mouseleave.)","What is event.target vs event.currentTarget?"],
tip:"target = jahan click hua, currentTarget = jis element pe handler laga hai. Yeh follow-up pakka aata hai."},
{t:"What is event delegation and why use it?",s:0,
a:"Event delegation means attaching one handler to a stable parent element and using event.target to find which child triggered it, relying on bubbling. Benefits: one handler instead of hundreds, so less memory, and it automatically works for elements added later, for example rows loaded by AJAX or a paging grid. The catch is checking the target carefully with closest, because the click might land on an icon inside the button.",
h:"Parent pe ek handler, aur andar dekho kis child pe click hua. Society gate-guard wali analogy. Baad mein AJAX se aayi rows bhi apne aap handle.",
c:`document.querySelector("#appTable tbody").addEventListener("click", function (e) {
  const btn = e.target.closest("button.approve");
  if (!btn || !this.contains(btn)) return;
  approve(btn.dataset.appId);
});`,
f:["Why use closest instead of checking e.target directly? (Click may land on a child like an icon.)","Can you delegate events that don't bubble? (Use focusin/focusout, or capture.)"],
tip:"closest() ka use dikhana practical hai. Bina uske icon pe click karne par handler fail hota hai — real bug."},
{t:"preventDefault vs stopPropagation vs return false in jQuery?",s:0,
a:"preventDefault stops the browser's default action, like submitting a form or following a link, but the event still bubbles. stopPropagation stops the event from reaching parent handlers, but the default action still happens. In a jQuery handler, return false does both. In a plain addEventListener handler, return false does nothing. I avoid stopPropagation unless necessary, because it can silently break delegated handlers higher up.",
h:"preventDefault = browser ka apna kaam rok do (form submit, link open). stopPropagation = event ko upar parents tak jaane se rok do. jQuery mein return false dono karta hai.",
c:`$("#applicationForm").on("submit", function (e) {
  e.preventDefault();          // stay on page, submit via AJAX
  saveViaAjax($(this));
});

$("#appTable").on("click", "a.view", function (e) {
  e.preventDefault();          // don't navigate
  // e.stopPropagation() here would also stop any row-level handler
});`,
f:["What is stopImmediatePropagation? (Also stops other handlers on the same element.)"],
tip:"\"stopPropagation se delegated handlers toot sakte hain\" — yeh line experience dikhati hai."},
{t:"Click handlers work on rows rendered with the page but not on rows added by AJAX. Why?",s:1,
a:"A direct binding like $(\".approve\").click(...) attaches handlers only to elements that exist at that moment. Rows added later via AJAX never got a handler. The fix is delegation: bind once on a stable parent, $(\"#appTable\").on(\"click\", \".approve\", handler), so jQuery checks the selector when the event bubbles up. The parent must exist when the code runs and must not itself be replaced by the AJAX call.",
h:"Handler sirf un elements pe lagta hai jo us waqt page pe the. Nayi rows ko kisi ne handler diya hi nahi. Parent pe .on() se delegate karo.",
c:`// Only existing rows
$(".approve").click(approveHandler);

// Works for future rows too
$("#appTable").on("click", ".approve", approveHandler);`,
f:["What if the AJAX call replaces the whole table including #appTable? (Delegate from a higher container or document.)","Why not always delegate from document? (Every click in the page runs the check; harder to reason about.)"],
tip:"Parent bhi replace ho raha ho to delegation bhi fail hoga — yeh edge case bolna bonus hai."},
{t:"$(document).ready vs window.onload vs DOMContentLoaded vs script defer?",s:0,
a:"DOMContentLoaded fires when the HTML is parsed and the DOM is ready, without waiting for images. jQuery's document.ready is essentially the same, with a fallback if it's already fired. window.onload waits for everything, including images and stylesheets, so it's later. A script with the defer attribute runs after parsing, in order, just before DOMContentLoaded, so it doesn't need a ready wrapper. In MVC layouts we often put scripts at the bottom or use defer for the same reason.",
h:"ready / DOMContentLoaded = HTML ka dhancha tayyar. onload = sab kuch load, images bhi. defer = script baad mein chalegi, isliye ready ki zarurat nahi.",
c:`$(function () {          // short for $(document).ready
  initDatePickers();
});

document.addEventListener("DOMContentLoaded", function () { initDatePickers(); });

// <script src="~/js/application.js" defer></script>`,
f:["defer vs async? (async runs as soon as downloaded, order not guaranteed.)"],
tip:"Image size ya width chahiye to onload, baaki ke liye ready — yeh practical distinction batao."},
{t:"After a partial view reloads, the Save button sends the AJAX request twice. How do you debug and fix it?",s:1,
a:"Most likely the script that binds the handler runs again each time the partial loads, so a second handler is attached to the same element or document. I'd confirm it in DevTools by checking the network tab for two requests and the event listeners panel. Fixes: bind once with delegation from the layout instead of inside the partial, or unbind first with .off on a namespaced event. I'd also disable the button while the request is in flight to stop double clicks.",
h:"Partial har baar load hone par script phir chalti hai aur ek aur handler jud jaata hai. Ek baar delegate karo, ya .off() se pehle hatao. Button disable karna bhi achha safety net hai.",
c:`// Inside partial: runs on every load (bug)
$(document).on("click", "#btnSave", save);

// Fix: namespaced off + on
$(document).off("click.appSave").on("click.appSave", "#btnSave", save);

function save() {
  const $btn = $("#btnSave").prop("disabled", true);
  $.post("/Application/Save", $("#appForm").serialize())
    .always(function () { $btn.prop("disabled", false); });
}`,
f:["How do you see attached listeners? (DevTools Elements, Event Listeners tab, or getEventListeners in the console.)","Should the server also guard against double submit? (Yes, idempotency or a unique check.)"],
tip:"Debug steps (network tab mein do requests) pehle bolo, fix baad mein. Server-side duplicate check bhi mention karo."},
{t:"How do $.ajax, $.get and $.post work, and how do they relate to promises?",s:0,
a:"$.ajax is the full API where you set url, type, data, contentType, dataType and handlers. $.get and $.post are shortcuts. All of them return a jqXHR object, which is a jQuery Deferred, so you can chain done, fail and always, or use then. Since jQuery 3 these are compatible with standard promises, so you can await them. For JSON bodies, I set contentType to application/json and JSON.stringify the data; for normal MVC model binding, serialize the form.",
h:"$.ajax = poora control. $.get/$.post = shortcut. Sab ek promise-jaisa object dete hain, done/fail/always laga sakte ho, ya await bhi.",
c:`$.ajax({
  url: "/Application/Approve",
  type: "POST",
  contentType: "application/json",
  data: JSON.stringify({ appId: 101, remarks: "OK" }),
  dataType: "json"
})
  .done(function (res) { showMsg(res.message); })
  .fail(function (xhr) { showMsg("Error " + xhr.status); })
  .always(hideLoader);`,
f:["What does dataType do vs contentType? (Expected response vs sent body format.)","What was the success/error callback style? (Older option-based callbacks.)"],
tip:"contentType aur dataType ka confusion bahut common hai — dono ka fark clear bolo."},
{t:"How is fetch different from $.ajax?",s:0,
a:"fetch is built into modern browsers and returns a standard promise. The key difference is that fetch only rejects on network failure; an HTTP 404 or 500 still resolves, so I must check response.ok. You also read the body explicitly with response.json() or text(), set headers and body yourself, and cookies are sent for same-origin requests by default but cross-origin needs credentials include. Cancellation uses AbortController. jQuery handles more for you but adds a dependency.",
h:"fetch 500 error pe bhi khush rehta hai (resolve), isliye response.ok khud check karo. Body ko .json() se nikaalna padta hai. jQuery yeh sab apne aap karta tha.",
c:`async function approve(appId) {
  const res = await fetch("/Application/Approve", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ appId: appId })
  });
  if (!res.ok) throw new Error("HTTP " + res.status);
  return res.json();
}`,
f:["How do you cancel a fetch? (AbortController.)","Does fetch support IE11? (No, needs a polyfill.)"],
tip:"\"fetch doesn't reject on 404/500\" — yeh ek line hi interviewer sunna chahta hai."},
{t:"An AJAX POST to an MVC action fails with 500 (or 400), but the same form posted normally works. How do you troubleshoot?",s:1,
a:"First I open the network tab and read the actual response body and status, not just the console message. Common causes: the action has ValidateAntiForgeryToken but the AJAX call doesn't send the token; the content type doesn't match how the model is bound, for example JSON sent but the action expects form fields; parameter names don't match; or the action throws and the server log has the real exception. I'd fix the specific cause, for example including the token from the hidden field or a header.",
h:"Network tab mein response padho — asli error wahin hota hai. Normal form token apne aap bhejta hai, AJAX ko khud bhejna padta hai. Content type aur parameter naam bhi match karo.",
c:`// Send the antiforgery token with a serialized form
$.post("/Application/Save", $("#appForm").serialize());  // includes hidden token field

// Or with JSON: send token as header (server must read it from header)
const token = $("input[name='__RequestVerificationToken']").val();
$.ajax({ url: "/Application/Save", type: "POST",
  headers: { "RequestVerificationToken": token },
  contentType: "application/json", data: JSON.stringify(model) });`,
f:["Does MVC 5 validate a token sent in a header automatically? (No, you need a custom filter; ASP.NET Core can be configured with a header name.)","400 vs 500 here? (400 often antiforgery in Core; 500 is an unhandled exception.)"],
tip:"MVC 5 aur Core ka antiforgery behaviour alag hai — version ka dhyan rakh ke bolo, guess mat karo."},
{t:"The browser console shows a CORS error when the page calls an API. What does it mean and how do you fix it?",s:1,
a:"CORS is a browser rule: a page from one origin can't read a response from another origin unless the server allows it with headers like Access-Control-Allow-Origin. Often the request did reach the server; the browser just blocked the response. For non-simple requests, like JSON with custom headers, there's also an OPTIONS preflight that must succeed. The fix is on the API: configure the allowed origins, methods and headers, and make sure IIS or a handler isn't rejecting OPTIONS. Disabling it in the browser isn't a fix.",
h:"CORS browser ki suraksha hai, server ki nahi. API server ko headers se bolna padta hai \"is origin ko allow karo\". Postman mein kaam karta hai kyunki Postman browser nahi hai.",
c:`// ASP.NET Core API
builder.Services.AddCors(o => o.AddPolicy("Portal", p =>
    p.WithOrigins("https://portal.example.gov.in")
     .WithMethods("GET", "POST")
     .AllowAnyHeader()));
app.UseCors("Portal");`,
f:["Why does it work in Postman? (CORS is enforced only by browsers.)","Can you use AllowAnyOrigin with credentials? (No.)"],
tip:"\"Fix server pe hota hai\" aur \"Postman mein CORS nahi hota\" — dono points bolo. Wildcard origin production mein avoid."},
{t:"Client-side vs server-side validation: do you need both?",s:0,
a:"Yes. Client-side validation gives instant feedback and saves round trips, but it's only a convenience: anyone can disable JavaScript or send a request directly with Postman. Server-side validation is the real protection and must always run, with data annotations or explicit checks, and the database should have constraints as a last line. In MVC, data annotations plus jQuery unobtrusive validation give both from one set of rules, which keeps them consistent.",
h:"Client validation = gate pe receptionist jo form check karta hai. Server validation = andar officer jo asli verification karta hai. Receptionist ko bypass kiya ja sakta hai, officer ko nahi.",
c:`public class ApplicantVm {
    [Required, RegularExpression("^[6-9][0-9]{9}$", ErrorMessage = "Invalid mobile")]
    public string Mobile { get; set; }
}
// Controller
if (!ModelState.IsValid) return View(model);   // always check on the server`,
f:["How does unobtrusive validation work? (Annotations emit data-val attributes that jQuery Validate reads.)","Which rules can't be checked on the client? (Uniqueness, DB lookups; use Remote validation or server check.)"],
tip:"\"Client validation is for UX, server validation is for security\" — yeh ek line yaad rakho."},
{t:"A user says the Submit button does nothing. Walk me through debugging it in DevTools.",s:1,
a:"I'd reproduce it with DevTools open. Console first, for JavaScript errors, because one error earlier in the script can stop every handler. Then the network tab: did a request go out, what status, what response body. If no request, I'd check the Elements panel's event listeners on the button and set a breakpoint in the handler, or an event listener breakpoint on click, and step through. I'd also check for a hidden validation error or a disabled button. Then I'd compare with the user's browser, cache and role.",
h:"Order: Console (JS error?), Network (request gayi ya nahi, status kya?), phir breakpoint laga ke step-by-step. Ek JS error poori file ke handlers rok sakta hai.",
c:`// Quick checks in the console
$("#btnSubmit").length                 // 0 means selector is wrong
$._data($("#btnSubmit")[0], "events")  // jQuery handlers attached (debug only)
// Sources tab: Event Listener Breakpoints > Mouse > click`,
f:["What does 'Preserve log' do in the network tab? (Keeps requests across page navigation.)","How do you test with cache disabled? (Disable cache checkbox, or hard reload.)"],
tip:"Structured order mein bolo. Random \"console dekhunga\" se zyada impressive hai step-wise approach."},
{t:"Explain the CSS box model and box-sizing.",s:0,
a:"Every element is a box: content, then padding, then border, then margin outside. With the default content-box, width sets only the content, so padding and border are added on top, and a 100 percent wide input with padding overflows its container. With border-box, width includes padding and border, which is much easier to reason about, so most projects set it globally. Vertical margins between blocks can also collapse into one.",
h:"Box model = andar content, phir padding (gaddi), phir border (deewar), phir margin (bahar ki khaali jagah). border-box mein width ke andar hi padding aur border aa jaate hain, isliye layout nahi tootta.",
c:`*, *::before, *::after { box-sizing: border-box; }

.form-control {
  width: 100%;
  padding: 8px 12px;   /* no overflow thanks to border-box */
  border: 1px solid #ccc;
}`,
f:["What is margin collapsing? (Adjacent vertical margins combine into the larger one.)"],
tip:"Input 100% width pe overflow ho raha hai — yeh real example dene se answer yaadgaar banta hai."},
{t:"Flexbox vs CSS Grid: when do you use which?",s:0,
a:"Flexbox is one-dimensional: it lays items out in a row or a column and is great for aligning things like a toolbar, buttons in a form footer or centring content. Grid is two-dimensional: you define rows and columns, which suits page layouts, dashboards and multi-column forms where fields must line up. They work well together, for example a grid for the form layout and flex inside each card. Both are supported in all modern browsers; old IE had only partial grid support.",
h:"Flex = ek line mein cheezein sajana (row ya column). Grid = poori chessboard jaisi rows aur columns. Dashboard ke cards grid se, card ke andar buttons flex se.",
c:`.toolbar { display: flex; justify-content: space-between; align-items: center; }

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}`,
f:["How do you centre a div both ways? (display:flex; justify-content:center; align-items:center.)"],
tip:"\"1D vs 2D\" kehna zaroori hai, aur dono saath use karne ka example do."},
{t:"Your application form looks fine on desktop but the table and fields break on mobile. How do you make it responsive?",s:1,
a:"First I check the viewport meta tag is present, because without it phones render a zoomed-out desktop page. Then I go mobile-first: base styles stack fields in one column, and min-width media queries add more columns on larger screens. For wide tables I wrap them in a horizontally scrollable container or turn rows into cards on small screens. I'd use relative units, avoid fixed widths, test in DevTools device mode and on a real phone, and use Bootstrap's grid if the project already has it.",
h:"Pehle viewport meta tag check karo. Mobile-first: chhoti screen pe ek column, badi screen pe media query se zyada columns. Badi table ko scroll wrapper mein daalo.",
c:`<meta name="viewport" content="width=device-width, initial-scale=1">

.form-grid { display: grid; grid-template-columns: 1fr; gap: 12px; }
@media (min-width: 768px) {
  .form-grid { grid-template-columns: 1fr 1fr; }
}
.table-wrap { overflow-x: auto; }`,
f:["Mobile-first vs desktop-first media queries? (min-width vs max-width.)","What breakpoints does Bootstrap use? (sm, md, lg, xl, and xxl in Bootstrap 5.)"],
tip:"Viewport meta tag bhool jaana sabse common galti hai — usse shuru karo."}
],
coding:[
{t:"C71 · Event delegation for dynamically added table rows",p:"A table <code>#appTable</code> gets new rows via AJAX. Each row has <code>data-app-id</code> and a <b>Delete</b> button with an icon inside. Write one delegated handler in <b>jQuery</b> and one in <b>vanilla JS</b> that confirms, calls <code>POST /Application/Delete</code>, and removes the row on success. Also show code that adds a row.",hint:"Handler tbody pe lagao, closest() se row aur button dhoondo. Naya row add karne mein text() / textContent use karo, innerHTML nahi.",
sol:{code:`// jQuery version
$("#appTable tbody").on("click", "button.btn-delete", function () {
  const $row = $(this).closest("tr");
  const id = $row.data("appId");                   // reads data-app-id
  if (!confirm("Delete application " + id + "?")) return;
  $.post("/Application/Delete", { id: id })
    .done(function () { $row.remove(); })
    .fail(function (xhr) { alert("Delete failed (" + xhr.status + ")"); });
});

// Vanilla version
document.querySelector("#appTable tbody").addEventListener("click", function (e) {
  const btn = e.target.closest("button.btn-delete");  // icon click still works
  if (!btn || !this.contains(btn)) return;
  const row = btn.closest("tr");
  const id = row.dataset.appId;
  if (!confirm("Delete application " + id + "?")) return;
  fetch("/Application/Delete", { method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: "id=" + encodeURIComponent(id) })
    .then(function (r) { if (!r.ok) throw new Error(r.status); row.remove(); })
    .catch(function (err) { alert("Delete failed: " + err.message); });
});

// Adding a row safely
function addRow(app) {
  const tr = document.createElement("tr");
  tr.dataset.appId = app.id;
  const name = document.createElement("td");
  name.textContent = app.name;                      // no XSS
  const action = document.createElement("td");
  action.innerHTML = "<button class='btn-delete'><i class='icon-trash'></i> Delete</button>";
  tr.append(name, action);
  document.querySelector("#appTable tbody").appendChild(tr);
}`,expl:"<p><b>Complexity:</b> one handler regardless of row count; O(depth) for <code>closest</code>.</p><p><b>Common mistakes:</b> binding <code>$(\".btn-delete\").click()</code> (misses new rows), using <code>e.target</code> directly (fails when the icon is clicked), inserting user data with innerHTML, and removing the row before the server confirms. In a real MVC app also send the antiforgery token.</p><p><b>How to present:</b> \"I delegate from tbody because it exists at page load and isn't replaced. closest() finds the button even if the click hit the icon, and I remove the row only after the server says OK.\"</p><p class=\"note\">Hinglish: Ek guard tbody pe baitha hai. Click aaya to woh dekhta hai kis row ka Delete button tha, server se pakka karta hai, phir row hatata hai.</p>"}},
{t:"C72 · Client-side validation for mobile and email, mirrored on the server",p:"Validate an Indian mobile number (10 digits, starting 6–9) and an email. Show the <b>JS</b> check on submit with inline error messages, and the <b>C#</b> server-side mirror (data annotations + a reusable validator). Explain why the regexes should be identical.",hint:"Regex ek jagah define karo. Pehle trim karo. Server pe ModelState check karna kabhi mat chhodo.",
sol:{code:`// ---------- JS ----------
const MOBILE_RE = /^[6-9]\\d{9}$/;
const EMAIL_RE = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

document.getElementById("appForm").addEventListener("submit", function (e) {
  const mobile = this.mobile.value.trim();
  const email = this.email.value.trim();
  let ok = true;
  ok = showError("mobile", MOBILE_RE.test(mobile) ? "" : "Enter a valid 10-digit mobile number") && ok;
  ok = showError("email", email === "" || EMAIL_RE.test(email) ? "" : "Enter a valid email") && ok;
  if (!ok) e.preventDefault();            // stop submit, server still validates
});

function showError(field, msg) {
  document.getElementById(field + "Error").textContent = msg;
  return msg === "";
}

// ---------- C# ----------
public static class ContactRules {
    public const string Mobile = @"^[6-9]\\d{9}$";
    public const string Email  = @"^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$";
}

public class ApplicantVm {
    [Required(ErrorMessage = "Mobile is required")]
    [RegularExpression(ContactRules.Mobile, ErrorMessage = "Enter a valid 10-digit mobile number")]
    public string Mobile { get; set; }

    [RegularExpression(ContactRules.Email, ErrorMessage = "Enter a valid email")]
    public string Email { get; set; }      // optional field
}

[HttpPost, ValidateAntiForgeryToken]
public ActionResult Save(ApplicantVm model) {
    if (!ModelState.IsValid) return View(model);   // never trust the client
    _service.Save(model);
    return RedirectToAction("Index");
}`,expl:"<p><b>Complexity:</b> O(length of input) per regex test.</p><p><b>Common mistakes:</b> validating only in JS, forgetting to trim, missing <code>^</code> and <code>$</code> anchors (so <code>abc9876543210xyz</code> passes), different rules on client and server so a value passes one and fails the other, and over-strict email regexes that reject valid addresses. Email format alone doesn't prove ownership; OTP or a verification link does.</p><p><b>How to present:</b> \"Rules live in one C# constants class; data annotations use them on the server and unobtrusive validation emits the same pattern to the client, so the browser and server agree. The JS shown is for a page without unobtrusive validation.\"</p><p class=\"note\">Hinglish: Browser ka check sirf suvidha hai, asli chowkidar server hai. Dono ka regex ek hi jagah se aaye, warna ek pass aur dusra fail karega.</p>"}}],
sql:{schema:`-- DB2
CREATE TABLE STATE (
  STATE_ID   INTEGER NOT NULL PRIMARY KEY,
  STATE_NAME VARCHAR(60) NOT NULL
);
CREATE TABLE DISTRICT (
  DISTRICT_ID   INTEGER NOT NULL PRIMARY KEY,
  STATE_ID      INTEGER NOT NULL REFERENCES STATE(STATE_ID),
  DISTRICT_NAME VARCHAR(60) NOT NULL,
  IS_ACTIVE     CHAR(1) NOT NULL DEFAULT 'Y'
);
CREATE TABLE TEHSIL (
  TEHSIL_ID   INTEGER NOT NULL PRIMARY KEY,
  DISTRICT_ID INTEGER NOT NULL REFERENCES DISTRICT(DISTRICT_ID),
  TEHSIL_NAME VARCHAR(60) NOT NULL,
  IS_ACTIVE   CHAR(1) NOT NULL DEFAULT 'Y'
);
CREATE TABLE APPLICATION (
  APP_ID       INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APPLICANT_ID INTEGER NOT NULL,
  DISTRICT_ID  INTEGER,
  STATUS       VARCHAR(20) NOT NULL,      -- SUBMITTED / APPROVED / REJECTED
  SUBMITTED_ON TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP
);
CREATE INDEX IX_DISTRICT_STATE ON DISTRICT (STATE_ID, DISTRICT_NAME);
CREATE INDEX IX_TEHSIL_DISTRICT ON TEHSIL (DISTRICT_ID, TEHSIL_NAME);
CREATE INDEX IX_APP_SUBMITTED ON APPLICATION (SUBMITTED_ON);`,
items:[
{t:"S71 · Cascading dropdown data: districts by state, tehsils by district",p:"When the user picks a state, the page calls an action that returns active districts for that state; picking a district loads its tehsils. Write the two queries (parameterised, sorted by name, only active rows, returning <code>value</code>/<code>text</code> columns ready for a dropdown) and a DB2 procedure for the district list.",
sol:{code:`-- DB2 · districts for a state
SELECT DISTRICT_ID AS VALUE, DISTRICT_NAME AS TEXT
FROM DISTRICT
WHERE STATE_ID = ? AND IS_ACTIVE = 'Y'
ORDER BY DISTRICT_NAME;

-- DB2 · tehsils for a district
SELECT TEHSIL_ID AS VALUE, TEHSIL_NAME AS TEXT
FROM TEHSIL
WHERE DISTRICT_ID = ? AND IS_ACTIVE = 'Y'
ORDER BY TEHSIL_NAME;

-- DB2 · as a procedure
CREATE OR REPLACE PROCEDURE SP_GET_DISTRICTS (IN P_STATE_ID INTEGER)
LANGUAGE SQL
DYNAMIC RESULT SETS 1
BEGIN
  DECLARE C1 CURSOR WITH RETURN FOR
    SELECT DISTRICT_ID AS VALUE, DISTRICT_NAME AS TEXT
    FROM DISTRICT
    WHERE STATE_ID = P_STATE_ID AND IS_ACTIVE = 'Y'
    ORDER BY DISTRICT_NAME;
  OPEN C1;
END`,expl:"<p><b>Approach:</b> one simple filtered query per level. Aliasing columns as VALUE/TEXT lets the controller return the rows almost directly as JSON for <code>$.each</code> to build options.</p><p><b>Index use:</b> the composite index (STATE_ID, DISTRICT_NAME) serves both the filter and the ORDER BY, so no sort is needed.</p><p><b>Edge cases:</b> when the state changes, the page must also clear the tehsil dropdown. Master data like this rarely changes, so cache it on the server (or in the browser) instead of hitting DB2 on every change. On the server, re-check that the submitted tehsil really belongs to the submitted district; dropdowns can be tampered with.</p><p class=\"note\">Hinglish: State chuno → uske districts, district chuno → uski tehsils. Data kam badalta hai, isliye cache karo, aur server pe check karo ki tehsil sach mein usi district ki hai.</p>"}},
{t:"S72 · JSON-ready rows for a dashboard chart: counts per month for 12 months",p:"A dashboard chart needs the number of applications submitted in each of the <b>last 12 months including the current month</b>. Months with no applications must appear with <code>0</code>. Return a label like <code>2026-03</code> and the count, oldest first.",
sol:{code:`-- DB2
WITH MONTHS (MONTH_START, N) AS (
  SELECT CURRENT DATE - (DAY(CURRENT DATE) - 1) DAYS - 11 MONTHS, 1
  FROM SYSIBM.SYSDUMMY1
  UNION ALL
  SELECT MONTH_START + 1 MONTH, N + 1
  FROM MONTHS
  WHERE N < 12
)
SELECT VARCHAR_FORMAT(TIMESTAMP(M.MONTH_START, '00:00:00'), 'YYYY-MM') AS LABEL,
       COUNT(A.APP_ID) AS TOTAL
FROM MONTHS M
LEFT JOIN APPLICATION A
  ON  A.SUBMITTED_ON >= TIMESTAMP(M.MONTH_START, '00:00:00')
  AND A.SUBMITTED_ON <  TIMESTAMP(M.MONTH_START + 1 MONTH, '00:00:00')
GROUP BY M.MONTH_START
ORDER BY M.MONTH_START;`,expl:"<p><b>Approach:</b> a recursive CTE generates the 12 month start dates (first of the current month minus 11 months, then +1 month each step). LEFT JOIN to APPLICATION keeps months with no rows, and <code>COUNT(A.APP_ID)</code> counts only matched rows, so empty months give 0. <code>COUNT(*)</code> would wrongly give 1.</p><p><b>Index use:</b> the half-open range (<code>&gt;=</code> start and <code>&lt;</code> next start) on SUBMITTED_ON can use IX_APP_SUBMITTED. Wrapping the column in <code>MONTH(SUBMITTED_ON)</code> or <code>DATE()</code> would block it.</p><p><b>Notes:</b> DB2 may raise warning SQL0347W for a recursive CTE; the <code>N &lt; 12</code> stop condition makes it safe. The controller maps rows to two arrays (labels, data) for the chart library.</p><p class=\"note\">Hinglish: Pehle 12 mahinon ki list khud banao, phir LEFT JOIN se data jodo. Jis mahine data nahi, wahan 0 aayega. COUNT(*) nahi, COUNT(column) likhna.</p>"}}]},
yourTurn:["What is the difference between event.target and event.currentTarget in a delegated handler?","Why might $(\"#btn\").on(\"click\", ...) inside $(document).ready not work for a button that is in a partial loaded later?","fetch returned status 500 but your then() still ran and tried to render data. Why, and how do you fix it?","Should you trust a hidden input field named Fee in a payment form? Why?","Scenario: on mobile, users can't see the Submit button because the form is wider than the screen. List your checks."],
yourTurnAns:["target is the element actually clicked (maybe an icon), currentTarget is the element the handler is attached to (the tbody in delegation). Use target.closest(selector) to find the row or button.","The button didn't exist when ready ran, so nothing was bound. Delegate from a parent that exists at load: $(document).on(\"click\", \"#btn\", ...) or a closer stable container.","fetch only rejects on network errors; HTTP errors still resolve. Check if (!res.ok) throw new Error(res.status) before reading the body, and handle it in catch.","No. Anyone can change it in DevTools or send a crafted request. Recalculate the fee on the server from trusted data and treat posted values only as input to validate.","Check the viewport meta tag, fixed widths or min-widths in CSS, wide tables or long unbroken text, padding with content-box sizing, and test in DevTools device mode; fix with a one-column mobile-first layout, max-width: 100%, and a scroll wrapper for tables."],
revision:["querySelectorAll returns a static NodeList; getElementsBy* return live collections.","Use textContent / .text() for user data, never innerHTML / .html().","Events capture down, then bubble up; handlers run on bubbling by default.","Delegate from a stable parent with .on(event, selector, fn) for dynamic rows.","preventDefault stops the default action; stopPropagation stops bubbling; jQuery return false does both.","fetch doesn't reject on 404/500: always check response.ok.","CORS is enforced by the browser and fixed on the server.","Client validation is for UX; server validation is mandatory for security.","DevTools order: console errors, network request and response, then breakpoints.","Mobile-first: viewport meta tag, one column by default, min-width media queries, border-box."]};
