/* Day 35 */
DAYS[35]={title:"JavaScript: scope, hoisting, closures, promises",week:"Week 6 · Frontend, engineering & interviews",
chips:["var / let / const & TDZ","Hoisting","Closures","this & arrow functions","Event loop","Promises & async/await"],
concepts:`
<h2>Week 5 recap (2 minute)</h2>
<ul><li>ASP.NET Core = cross-platform, middleware pipeline, built-in DI (Singleton / Scoped / Transient) aur configuration layers.</li><li>Auth: Identity ya JWT, policies se authorization; CORS sirf browser ka rule hai, server ka security nahi.</li><li>Caching (IMemoryCache / distributed), background services (BackgroundService), API versioning.</li><li>Deployment: IIS ke peeche ASP.NET Core Module ya Kestrel direct; environments se config badalti hai.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Scope: var, let, const</h3>
<p><code>var</code> function-scoped hai, <code>let</code>/<code>const</code> block-scoped (<code>{ }</code> ke andar hi zinda). <code>const</code> ka matlab hai variable dobara assign nahi hoga, object ke andar ki values phir bhi badal sakti hain. Modern code mein default <code>const</code>, zarurat ho to <code>let</code>, <code>var</code> sirf purane code mein.</p>
<h3>Hoisting aur TDZ</h3>
<p>JS code chalane se pehle declarations ko "upar utha" leta hai. <code>var</code> hoist hota hai value <code>undefined</code> ke saath. <code>let</code>/<code>const</code> bhi hoist hote hain par <b>Temporal Dead Zone</b> mein rehte hain, declaration line se pehle use kiya to <code>ReferenceError</code>. Function declaration poora hoist hota hai, function expression nahi.</p>
<h3>Closure</h3>
<p>Closure = function jo apne bahar ke variables ko yaad rakhta hai, bahar wala function khatam hone ke baad bhi. <b>Analogy:</b> tiffin box. Maa ne ghar pe khana pack kiya (outer function), tum office mein khol ke khaate ho (inner function) — ghar ka khana saath aa gaya. Uses: private data, counters, debounce, event handlers.</p>
<h3>this</h3>
<p>Normal function mein <code>this</code> call karne ke tareeke se decide hota hai (<code>obj.fn()</code> → obj). Arrow function ka apna <code>this</code> nahi hota, woh bahar wale scope ka <code>this</code> le leta hai.</p>
<h3>Event loop</h3>
<p>JS single-threaded hai. Call stack khaali hone par pehle saare <b>microtasks</b> (Promise <code>.then</code>, <code>await</code> ke baad ka code) chalte hain, phir ek <b>macrotask</b> (<code>setTimeout</code>, click event). Isliye <code>Promise.then</code> hamesha <code>setTimeout(0)</code> se pehle chalta hai.</p>
<h3>Callbacks → Promises → async/await</h3>
<p>Callbacks nest hote-hote "callback hell" ban jaate the. Promise ek future value ka object hai (pending → fulfilled/rejected). <code>async/await</code> usi Promise ko seedha-seedha padhne layak bana deta hai — bilkul C# ke <code>Task</code> aur <code>await</code> jaisa. C# developer ke liye yeh sabse aasaan bridge hai.</p>
<h3>ES6 tools</h3>
<p>Destructuring (<code>const { name, mobile } = applicant</code>), spread (<code>...</code>), modules (<code>import/export</code>), optional chaining (<code>a?.b</code>) aur <code>??</code> — C# ke <code>?.</code> aur <code>??</code> jaise hi.</p>`,
qa:[
{t:"What is the difference between var, let and const?",s:0,
a:"var is function-scoped, can be redeclared, and is hoisted with the value undefined. let and const are block-scoped, can't be redeclared in the same scope, and are in the temporal dead zone until their declaration runs. const prevents reassignment of the binding, but if it holds an object or array, the contents can still change. My default is const, let when the value really changes, and var only when I'm maintaining older scripts.",
h:"var poore function mein dikhta hai, let/const sirf apne { } block mein. const ka matlab \"variable ka dabba fix hai\", dabbe ke andar ka object phir bhi badal sakta hai. Naye code mein const pehle, phir let.",
c:`function demo() {
  if (true) {
    var a = 1;
    let b = 2;
    const c = { count: 0 };
    c.count++;        // allowed: object content changes
    // c = {};        // TypeError: assignment to constant variable
  }
  console.log(a);     // 1  (function-scoped)
  // console.log(b);  // ReferenceError: b is not defined
}`,
f:["How do you make an object truly read-only? (Object.freeze, shallow only.)","Does var at the top level create a property on window? (Yes in classic scripts; let/const don't.)"],
tip:"\"const means constant value\" bolna common galti hai. Sahi line: binding constant hai, object mutable ho sakta hai."},
{t:"What is hoisting, and what is the temporal dead zone?",s:0,
a:"Before running a scope, the JavaScript engine registers all declarations in it. That's hoisting. var declarations are initialised to undefined, so reading them early gives undefined. let, const and class are also registered but not initialised, so accessing them before the declaration line throws a ReferenceError. That window from the start of the block to the declaration is the temporal dead zone. Function declarations are hoisted completely, body included, so you can call them before they appear.",
h:"Engine pehle poora code scan karke naam register kar leta hai. var ko undefined mil jaata hai, let/const ko kuch nahi — unko line se pehle chhuoge to ReferenceError. Woh beech ka area hi TDZ hai.",
c:`console.log(x);   // undefined (var hoisted)
var x = 5;

console.log(y);   // ReferenceError (TDZ)
let y = 10;

greet();          // works: declaration hoisted with body
function greet() { console.log("hi"); }`,
f:["Is typeof safe inside the TDZ? (No, typeof y also throws for let in TDZ.)","Are class declarations hoisted? (Yes, but in TDZ like let.)"],
tip:"\"let hoist nahi hota\" bolna galat hai. Hoist hota hai, bas initialise nahi hota. Yeh fine difference interviewer check karta hai."},
{t:"How is a function declaration hoisted differently from a function expression or an arrow function?",s:0,
a:"A function declaration is hoisted with its full body, so it can be called before it appears in the code. A function expression or arrow function assigned to a variable follows that variable's rules. With var, the variable exists but is undefined, so calling it gives a TypeError saying it's not a function. With let or const, you get a ReferenceError because of the temporal dead zone. That's why in older jQuery files you sometimes see helpers that work only if they're defined above the call.",
h:"function save() {} poora upar chala jaata hai. var save = function() {} mein sirf naam upar jaata hai, value undefined — call karoge to \"save is not a function\". const ke saath ReferenceError.",
c:`a();   // "a works"
b();   // TypeError: b is not a function
c();   // ReferenceError: Cannot access 'c' before initialization

function a() { console.log("a works"); }
var b = function () { console.log("b"); };
const c = () => console.log("c");`,
f:["What is an IIFE and why was it popular? (Immediately invoked function to create private scope before modules.)"],
tip:"Teeno errors ka exact type bolo: undefined, TypeError, ReferenceError. Yahi detail se maturity dikhti hai."},
{t:"What is a closure? Give practical uses.",s:0,
a:"A closure is a function together with the variables from the scope where it was created. The inner function keeps access to those variables even after the outer function has returned. Practically I use closures for private state, like a counter or a cache that can't be touched from outside, for function factories, for event handlers that need to remember an ID, and for utilities like debounce and once. Module patterns in older code, the IIFE style, are also built on closures.",
h:"Inner function apne paida hone ki jagah ke variables ko saath le ke chalta hai — tiffin box ki tarah. Isse private variable bana sakte ho jo bahar se koi nahi badal sakta.",
c:`function createCounter() {
  let count = 0;                 // private
  return {
    increment: function () { count++; return count; },
    reset: function () { count = 0; }
  };
}
const c = createCounter();
c.increment();   // 1
c.increment();   // 2
// c.count is undefined: no direct access`,
f:["Can closures cause memory leaks? (Yes, if they hold large objects or DOM nodes longer than needed.)","How is a closure similar to a C# lambda capturing a variable?"],
tip:"Sirf definition nahi, ek real use (debounce, private counter) zaroor do. C# lambda capture se compare karna bonus hai."},
{t:"This loop prints 3, 3, 3 instead of 0, 1, 2. Why, and how do you fix it?",s:1,
a:"With var there's only one variable i for the whole function. The setTimeout callbacks run after the loop finishes, and by then i is 3, so all three closures see 3. The simplest fix is let, because let creates a new binding for each loop iteration, so each callback closes over its own value. In old ES5 code, the fix was an IIFE that passes i as a parameter, which creates a separate scope per iteration.",
h:"var ke saath ek hi i hai, teeno callbacks usi ko dekh rahe hain, aur jab woh chalte hain tab tak loop khatam, i = 3. let har iteration ka naya i banata hai. Same bug C# 4 se pehle foreach mein bhi hota tha.",
c:`for (var i = 0; i < 3; i++) {
  setTimeout(function () { console.log(i); }, 0);   // 3 3 3
}

for (let j = 0; j < 3; j++) {
  setTimeout(function () { console.log(j); }, 0);   // 0 1 2
}

// ES5 fix with IIFE
for (var k = 0; k < 3; k++) {
  (function (n) {
    setTimeout(function () { console.log(n); }, 0);
  })(k);
}`,
f:["Where does this bug appear in real pages? (Attaching click handlers in a loop over table rows.)","Did C# have a similar issue? (Yes, foreach capture before C# 5.)"],
tip:"Reason mein do cheezein bolo: ek shared variable + callback baad mein chalta hai. Sirf \"let use karo\" kaafi nahi."},
{t:"How is the value of this decided in JavaScript?",s:0,
a:"For a normal function, this depends on how the function is called, not where it's written. Called as obj.method(), this is obj. Called as a plain function, it's undefined in strict mode, or the global object otherwise. With new, it's the new object. call, apply and bind set it explicitly. In a DOM event handler written as a normal function, this is the element. Arrow functions don't have their own this; they use the this of the surrounding scope.",
h:"Normal function mein this \"kaun bula raha hai\" se tay hota hai — dot ke left mein jo hai woh. Arrow function bahar wala this utha leta hai. bind se this ko permanently fix kar sakte ho.",
c:`const app = {
  name: "Portal",
  show: function () { console.log(this.name); }
};
app.show();                  // "Portal"
const f = app.show;
f();                         // undefined (or error in strict mode): lost this
const g = app.show.bind(app);
g();                         // "Portal"`,
f:["Difference between call and apply? (Arguments as a list vs an array.)","What does bind return? (A new function with this fixed.)"],
tip:"Method ko variable mein nikaal ke call karne se this kho jaata hai — yeh example dena interviewer ko pasand aata hai."},
{t:"When should you NOT use an arrow function?",s:0,
a:"Arrow functions are great for callbacks because they inherit this lexically. But I avoid them for object methods that need this to be the object, for constructors because they can't be used with new, for prototype methods, and for jQuery or DOM handlers where I rely on this being the clicked element. They also don't have their own arguments object. In those cases a normal function, or using event.currentTarget, is clearer.",
h:"Arrow ka apna this nahi hota. Object ke method mein arrow likha to this object nahi, bahar wala (aksar window) milega. jQuery handler mein $(this) chahiye to normal function likho.",
c:`const plot = {
  area: 200,
  bad: () => this.area,              // undefined: this is outer scope
  good: function () { return this.area; }   // 200
};

$("#tbl").on("click", "tr", function () {
  $(this).toggleClass("selected");   // this = clicked row
});`,
f:["How do you get the element inside an arrow event handler? (event.currentTarget.)"],
tip:"Arrow ko \"short syntax\" se zyada samjho — this ka behaviour hi asli difference hai."},
{t:"What is the difference between == and ===? Give tricky examples.",s:0,
a:"Triple equals compares value and type without conversion. Double equals applies type coercion first, which leads to surprising results: zero equals empty string, null equals undefined, and the string \"1\" equals the number 1. I always use === except for the one common idiom x == null, which checks for both null and undefined. In form code this matters a lot, because values from inputs are always strings, so I convert them explicitly with Number or parseInt.",
h:"== pehle type badal ke compare karta hai, isliye ajeeb results aate hain. === seedha value aur type dono check karta hai. Input box se aayi value hamesha string hoti hai, yeh yaad rakho.",
c:`0 == ""            // true
"1" == 1           // true
null == undefined  // true
null === undefined // false
NaN === NaN        // false: use Number.isNaN(x)

const qty = $("#qty").val();      // "5" (string)
if (Number(qty) === 5) { /* ... */ }`,
f:["How do you check for NaN? (Number.isNaN.)","What does Object.is add? (Treats NaN as equal to NaN, distinguishes +0 and -0.)"],
tip:"Form input string hota hai — yeh practical point bolne se answer real-project wala lagta hai."},
{t:"Predict the output order: console.log, setTimeout 0, Promise.then. Explain the event loop.",s:1,
a:"The output is 1, 4, 3, 2. Synchronous code runs first on the call stack, so 1 and 4. When the stack is empty, the event loop drains the entire microtask queue, which holds promise callbacks, so 3 prints. Only then does it take the next macrotask, the setTimeout callback, so 2 prints last. Even with zero delay, setTimeout always waits for the current script and all microtasks.",
h:"Pehle normal code, phir saare microtasks (Promise), phir ek macrotask (setTimeout). Analogy: bank counter pe VIP token (Promise) ko normal token (timer) se pehle bulaya jaata hai.",
c:`console.log(1);
setTimeout(function () { console.log(2); }, 0);
Promise.resolve().then(function () { console.log(3); });
console.log(4);
// Output: 1, 4, 3, 2`,
f:["Can endless microtasks freeze the page? (Yes, rendering waits until the microtask queue is empty.)","Where does code after await run? (As a microtask.)"],
tip:"Pehle output bolo, phir \"call stack → microtasks → macrotask\" order. Yeh sawaal almost har JS round mein aata hai."},
{t:"Explain callbacks vs promises vs async/await.",s:0,
a:"Callbacks pass a function to run later. They work, but nesting several async steps leads to callback hell and scattered error handling. A Promise represents a future result with three states: pending, fulfilled or rejected, and you chain then and catch, so errors flow to one place. async/await is syntax over promises: an async function always returns a promise, and await pauses that function until the promise settles, so the code reads top to bottom with normal try/catch. It's very close to Task and await in C#.",
h:"Callback = \"kaam ho jaaye to mujhe phone karna\". Promise = receipt/token jo baad mein result dega. async/await = usi token ko aise padhna jaise normal line-by-line code. C# Task jaisa hi hai.",
c:`// Promise chain
getApplicant(id)
  .then(function (a) { return getPayments(a.id); })
  .then(function (p) { render(p); })
  .catch(function (err) { showError(err); });

// async/await
async function load(id) {
  try {
    const a = await getApplicant(id);
    const p = await getPayments(a.id);
    render(p);
  } catch (err) { showError(err); }
}`,
f:["Does await block the browser's main thread? (No, it suspends only that function.)","What does an async function return? (Always a Promise.)"],
tip:"C# Task/await se link karo — interviewer ko pata hai tum .NET developer ho, yeh bridge acha lagta hai."},
{t:"A .then chain shows the data as undefined in the next step and errors are silently ignored. What went wrong?",s:1,
a:"Two classic mistakes. First, inside a then callback with braces, the inner promise wasn't returned, so the next then got undefined and ran too early. Second, there's no catch at the end, so a rejection became an unhandled promise rejection that only shows in the console. The fix is to always return the promise or value from each then, end the chain with catch, or switch to async/await with try/catch. In async functions, forgetting await has the same effect.",
h:"then ke andar return bhool gaye to agla step undefined pe chalega. Aur catch nahi lagaya to error chupchaap console mein reh jaata hai, user ko kuch nahi dikhta.",
c:`// Bug
fetchApplicant(id).then(function (a) {
  fetchPayments(a.id);            // missing return
}).then(function (payments) {
  render(payments);               // undefined
});

// Fix
fetchApplicant(id)
  .then(function (a) { return fetchPayments(a.id); })
  .then(render)
  .catch(function (e) { showError("Could not load payments"); console.error(e); });`,
f:["How do you catch unhandled rejections globally? (window unhandledrejection event.)","Does a throw inside then reject the chain? (Yes.)"],
tip:"\"Missing return\" aur \"missing catch\" dono point bolo. Yeh real debugging experience jaisa lagta hai."},
{t:"Promise.all vs Promise.allSettled vs Promise.race vs Promise.any?",s:0,
a:"Promise.all runs promises in parallel and resolves with all results, but rejects as soon as any one fails. allSettled waits for every promise and gives the status and value or reason of each, so it never rejects. race settles with whichever finishes first, success or failure, which is handy for timeouts. any resolves with the first success and only rejects if all fail. For a dashboard with independent widgets I'd use allSettled so one failing widget doesn't blank the whole page.",
h:"all = sab pass hone chahiye, ek fail to sab fail. allSettled = sabka report card do. race = jo pehle aaye. any = pehla jo pass ho. C# mein Task.WhenAll jaisa hai all.",
c:`const results = await Promise.allSettled([
  fetch("/api/stats/applications"),
  fetch("/api/stats/payments")
]);
results.forEach(function (r) {
  if (r.status === "fulfilled") { /* render */ }
  else { console.warn(r.reason); }
});`,
f:["How would you add a timeout to fetch? (Promise.race with a timer, or AbortController.)"],
tip:"Ek practical use case ke saath batao (dashboard widgets). Sirf definitions ratta lagta hai."},
{t:"A dashboard makes three independent API calls with await one after another and takes 3 seconds. How do you speed it up?",s:1,
a:"Each await waits for the previous call, so the times add up. Since the calls don't depend on each other, I'd start all three first and then await them together with Promise.all, so the total time is roughly the slowest call instead of the sum. If one widget failing shouldn't break the others, I'd use allSettled. I'd also check the network tab to confirm they're really running in parallel and see if one endpoint itself is slow.",
h:"Line-by-line await = ek ke baad ek, time jud jaata hai. Teeno ko saath shuru karo aur Promise.all se ek saath ruko. Bilkul C# Task.WhenAll wali trick.",
c:`// Slow: sequential
const a = await getJson("/api/a");
const b = await getJson("/api/b");
const c = await getJson("/api/c");

// Faster: parallel
const [a2, b2, c2] = await Promise.all([
  getJson("/api/a"), getJson("/api/b"), getJson("/api/c")
]);`,
f:["When must calls stay sequential? (When one needs the result of another.)","Can too many parallel calls hurt? (Yes, browsers limit connections per host; batch or combine endpoints.)"],
tip:"Dependency ho to sequential hi rakhna — yeh condition bolna zaroori hai, warna answer adhoora lagta hai."},
{t:"Explain destructuring, spread and rest with examples.",s:0,
a:"Destructuring unpacks values from objects or arrays into variables, with optional defaults and renaming. Spread expands an array or object, which I use to copy or merge, for example creating a new object with one field changed. Rest collects the remaining items into an array or object, in function parameters or in destructuring. One thing to remember is that spread makes a shallow copy, so nested objects are still shared.",
h:"Destructuring = dabba khol ke cheezein alag variables mein. Spread = dabba khol ke naye dabbe mein daal do. Rest = bachi hui cheezein ek dabbe mein. Spread shallow copy hai, nested object share hi rehta hai.",
c:`const applicant = { id: 7, name: "Asha", district: { id: 3 } };
const { name, mobile = "NA" } = applicant;       // default
const updated = { ...applicant, name: "Asha K" }; // copy + change
const [first, ...others] = [10, 20, 30];         // rest: others = [20, 30]

function sum(...nums) { return nums.reduce(function (a, b) { return a + b; }, 0); }
sum(1, 2, 3);  // 6`,
f:["How do you deep copy an object? (structuredClone in modern browsers.)","Is spread the same as Object.assign? (Similar shallow copy; assign mutates the target.)"],
tip:"\"Shallow copy\" ka mention zaroor karo — Day 1 ka concept yahan bhi lagta hai."},
{t:"A page shows 'Fee: Not available' even when the fee is 0. The code uses ||. What's the bug?",s:1,
a:"The || operator falls back for any falsy value, and 0, empty string and false are all falsy. So a legitimate zero fee was treated as missing. The fix is the nullish coalescing operator ??, which only falls back for null or undefined. Combined with optional chaining, data?.fee?.amount ?? 'Not available', it safely handles missing objects without hiding real zero values. These are ES2020 features, so very old browsers need transpiling.",
h:"|| ke liye 0 bhi \"khaali\" hai. ?? sirf null/undefined ko khaali maanta hai. C# ke ?? jaisa hi. Paise wale fields mein yeh bug bahut hota hai.",
c:`const fee = 0;
fee || "Not available";   // "Not available"  (bug)
fee ?? "Not available";   // 0                (correct)

const amount = response?.payment?.amount ?? "Not available";`,
f:["What does a?.b return if a is null? (undefined, no error.)","Can you use ?. on a function call? (Yes, obj.fn?.().)"],
tip:"Falsy values ki list yaad rakho: false, 0, \"\", null, undefined, NaN. Interviewer yeh pooch sakta hai."},
{t:"Two scripts on a legacy MVC page both declare a global function init() and one breaks. How do you prevent this?",s:1,
a:"Classic scripts share the global scope, so the later declaration overwrites the earlier one. Short term, I'd wrap each file in an IIFE or a single namespace object, like App.Payment.init, so only one global exists. Longer term, ES modules solve it properly: each module has its own scope and you import and export explicitly, using script type module or a bundler. Modules are also deferred and run in strict mode by default.",
h:"Sab script files ek hi global ghar mein rehti hain, same naam ho to baad wali pehli ko mita deti hai. IIFE ya namespace object se apna alag kamra banao. ES modules mein har file ka apna scope hota hai.",
c:`// Namespace + IIFE (works in old browsers)
var App = App || {};
App.Payment = (function () {
  function init() { /* ... */ }
  return { init: init };
})();

// ES module
// payment.js:  export function init() { }
// page:        <script type="module"> import { init } from "./payment.js"; init(); </script>`,
f:["What's the difference between default and named exports?","Do modules run in strict mode? (Yes, always.)"],
tip:"Legacy fix (IIFE/namespace) aur modern fix (modules) dono batao — real project mein dono milte hain."},
{t:"A click handler using this.saveUrl inside a setTimeout callback throws 'Cannot read properties of undefined'. Why?",s:1,
a:"Inside the setTimeout callback, written as a normal function, this is no longer the object, because the timer calls it as a plain function. So this.saveUrl is undefined. Fixes: use an arrow function for the callback so it inherits the outer this, store const self = this before the timeout, or use bind. I prefer the arrow function in modern code and self or bind in older ES5 files.",
h:"setTimeout callback ko normal function ki tarah bulata hai, isliye this badal jaata hai. Arrow function bahar ka this pakad leta hai, ya pehle self = this save kar lo.",
c:`const form = {
  saveUrl: "/Application/Save",
  submit: function () {
    setTimeout(function () { console.log(this.saveUrl); }, 100); // undefined
    setTimeout(() => console.log(this.saveUrl), 100);           // works
    const self = this;
    setTimeout(function () { console.log(self.saveUrl); }, 100); // works (ES5)
  }
};`,
f:["Does bind work here too? (Yes, function(){...}.bind(this).)"],
tip:"Pichhle arrow wale sawaal se link karo: wahan arrow galat tha, yahan arrow hi sahi hai. Context samjho."}
],
coding:[
{t:"C69 · Debounce function for a search box",p:"Write <code>debounce(fn, delay)</code> that returns a function which calls <code>fn</code> only after the user stops typing for <code>delay</code> ms. Use it on an applicant search box that calls <code>/Applicant/Search?q=</code>. Keep <code>this</code> and arguments working.",hint:"Closure mein ek timer id rakho. Har keypress pe purana timer clear karo, naya set karo.",
sol:{code:`function debounce(fn, delay) {
  let timerId = null;                       // remembered by the closure
  return function () {
    const ctx = this;
    const args = arguments;
    clearTimeout(timerId);                  // cancel the previous call
    timerId = setTimeout(function () {
      fn.apply(ctx, args);                  // keep this + arguments
    }, delay);
  };
}

// Usage
const searchBox = document.getElementById("applicantSearch");
const runSearch = debounce(function () {
  const q = this.value.trim();
  if (q.length < 2) return;
  fetch("/Applicant/Search?q=" + encodeURIComponent(q))
    .then(function (r) { return r.json(); })
    .then(renderSuggestions)
    .catch(function (e) { console.error(e); });
}, 300);
searchBox.addEventListener("input", runSearch);`,expl:"<p><b>Complexity:</b> O(1) work per keystroke; at most one request per pause instead of one per character.</p><p><b>Common mistakes:</b> creating a new debounced function on every event (so the timer is never shared), losing <code>this</code> by not using <code>apply</code>, forgetting <code>encodeURIComponent</code>, and not handling out-of-order responses (an older slow response overwriting a newer one; fix with AbortController or by checking the query still matches).</p><p><b>How to present:</b> \"The returned function closes over timerId. Every call clears the old timer and starts a new one, so fn runs only after a quiet period. Throttle is different: it runs at most once per interval.\"</p><p class=\"note\">Hinglish: Lift ka darwaza jaisa — koi naya aadmi aaye to timer phir se shuru. Jab 300 ms tak koi nahi aaya, tab lift chalti hai (API call).</p>"}},
{t:"C70 · Group an array of objects by a key using reduce",p:"Given <code>[{id:1, status:\"Approved\"}, {id:2, status:\"Pending\"}, {id:3, status:\"Approved\"}]</code>, write <code>groupBy(items, key)</code> using <code>reduce</code> that returns <code>{ Approved:[…], Pending:[…] }</code>. Then also return counts per status.",hint:"reduce ka accumulator ek khaali object {} se shuru karo. Key nahi hai to pehle [] banao, phir push.",
sol:{code:`function groupBy(items, key) {
  return items.reduce(function (acc, item) {
    const k = item[key] ?? "Unknown";       // handle missing key
    if (!acc[k]) acc[k] = [];
    acc[k].push(item);
    return acc;                             // must return the accumulator
  }, {});
}

function countBy(items, key) {
  return items.reduce(function (acc, item) {
    const k = item[key] ?? "Unknown";
    acc[k] = (acc[k] || 0) + 1;
    return acc;
  }, {});
}

const apps = [
  { id: 1, status: "Approved" },
  { id: 2, status: "Pending" },
  { id: 3, status: "Approved" }
];
console.log(groupBy(apps, "status")); // { Approved: [1, 3], Pending: [2] } (objects)
console.log(countBy(apps, "status")); // { Approved: 2, Pending: 1 }`,expl:"<p><b>Complexity:</b> O(n) time, O(n) space.</p><p><b>Common mistakes:</b> forgetting <code>return acc</code> (next iteration gets undefined), forgetting the initial value <code>{}</code>, and using <code>||</code> on the key so a valid value like 0 becomes \"Unknown\". Newer browsers also have <code>Object.groupBy</code>, but reduce works everywhere and is what interviewers want to see.</p><p><b>How to present:</b> compare it to LINQ <code>GroupBy</code> in C#: \"same idea, the accumulator is my dictionary.\"</p><p class=\"note\">Hinglish: reduce ek register jaisa hai — har item aata hai, uske status wale page pe entry ho jaati hai, aakhir mein poora register return.</p>"}}],
sql:{schema:`-- DB2
CREATE TABLE APPLICANT (
  APPLICANT_ID   INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APPLICANT_NAME VARCHAR(100) NOT NULL,
  MOBILE         CHAR(10),
  DISTRICT_ID    INTEGER,
  CREATED_AT     TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP
);`,
items:[
{t:"S69 · Autocomplete query: applicant names starting with a prefix",p:"The search box sends a prefix like <code>ram</code>. Return at most 10 applicants whose name <b>starts with</b> the prefix, case-insensitive, ordered by name. The prefix comes from the user, so it must be parameterised and should not let <code>%</code> or <code>_</code> act as wildcards.",
sol:{code:`-- DB2 · parameter ? = the escaped prefix followed by '%', built in C#
SELECT APPLICANT_ID, APPLICANT_NAME
FROM APPLICANT
WHERE UPPER(APPLICANT_NAME) LIKE UPPER(?) ESCAPE '!'
ORDER BY APPLICANT_NAME
FETCH FIRST 10 ROWS ONLY;

-- C# side (ADO.NET / DB2 provider)
-- string safe = prefix.Replace("!", "!!").Replace("%", "!%").Replace("_", "!_");
-- cmd.Parameters.Add(new DB2Parameter("p", safe + "%"));`,expl:"<p><b>Approach:</b> <code>LIKE 'prefix%'</code> means \"starts with\". UPPER on both sides makes it case-insensitive. <code>FETCH FIRST 10 ROWS ONLY</code> is DB2's version of TOP 10 / LIMIT 10.</p><p><b>Wildcards:</b> without ESCAPE, a user typing <code>%</code> would match everything. Escaping is not about SQL injection (the parameter already prevents that) but about correct results.</p><p><b>Index use:</b> <code>UPPER(APPLICANT_NAME)</code> on the column usually stops a normal index on APPLICANT_NAME from being used for a range scan, so on a big table this scans. S70 fixes that.</p><p><b>NULLs:</b> the column is NOT NULL here; if it weren't, NULL names simply don't match LIKE.</p><p class=\"note\">Hinglish: Prefix ke baad % lagao, dono taraf UPPER karo, aur 10 rows pe ruk jao. User ka % bhi escape karo warna sab kuch match ho jaayega.</p>"}},
{t:"S70 · Same query made index-friendly",p:"The APPLICANT table has lakhs of rows and the autocomplete is slow because of <code>UPPER(APPLICANT_NAME)</code>. Show two ways to make the search use an index, and the final query.",
sol:{code:`-- DB2 · Option 1: index on expression (DB2 LUW 10.5+)
CREATE INDEX IX_APPLICANT_NAME_UP
  ON APPLICANT (UPPER(APPLICANT_NAME));

SELECT APPLICANT_ID, APPLICANT_NAME
FROM APPLICANT
WHERE UPPER(APPLICANT_NAME) LIKE ? ESCAPE '!'   -- param already upper-cased in C#
ORDER BY APPLICANT_NAME
FETCH FIRST 10 ROWS ONLY;

-- DB2 · Option 2: stored upper-case column + normal index
ALTER TABLE APPLICANT ADD COLUMN NAME_UPPER VARCHAR(100);
UPDATE APPLICANT SET NAME_UPPER = UPPER(APPLICANT_NAME);
-- keep it in sync in the insert/update procedure (or a trigger),
-- or define it as GENERATED ALWAYS AS (UPPER(APPLICANT_NAME))
-- which needs SET INTEGRITY after the ALTER
CREATE INDEX IX_APPLICANT_NAMEUP ON APPLICANT (NAME_UPPER);

SELECT APPLICANT_ID, APPLICANT_NAME
FROM APPLICANT
WHERE NAME_UPPER LIKE ? ESCAPE '!'
ORDER BY NAME_UPPER
FETCH FIRST 10 ROWS ONLY;`,expl:"<p><b>Approach:</b> the optimizer can use an index for a leading-prefix LIKE only if the indexed value matches the expression in the WHERE clause. Either index the expression itself or store the upper-case value in its own column and index that.</p><p><b>Check it:</b> run EXPLAIN (or db2exfmt) before and after and confirm an index scan instead of a table scan. With a parameter marker the optimizer may estimate differently than with a literal; test with realistic data.</p><p><b>Notes:</b> a leading wildcard (<code>'%ram'</code>) can never use a normal B-tree index. Ordering by NAME_UPPER lets the same index also satisfy ORDER BY. On z/OS, indexes on expressions exist too, but check your version.</p><p class=\"note\">Hinglish: Column pe function lagao to index bekaar ho jaata hai. Ya to function ka hi index banao, ya upper-case value ek alag column mein rakh ke uska index banao.</p>"}}]},
yourTurn:["What's printed: console.log(typeof hoisted); var hoisted = function(){}; and why?","Write a function once(fn) that lets fn run only the first time it's called. What concept does it use?","Why does await inside a forEach not wait for each item? What do you use instead?","What is the difference between debounce and throttle? Give one use of each.","Scenario: an autocomplete sometimes shows results for 'ra' after the user has typed 'ram'. What's happening and how do you fix it?"],
yourTurnAns:["\"undefined\". The var is hoisted and initialised to undefined; the function value is only assigned when that line runs.","Keep a flag and a result in a closure: let done = false, result; return function () { if (!done) { done = true; result = fn.apply(this, arguments); } return result; }. It uses a closure to remember state between calls.","forEach ignores the promise returned by an async callback, so the loop doesn't wait. Use for...of with await for sequential processing, or map to promises and Promise.all for parallel.","Debounce runs once after activity stops (search box). Throttle runs at most once per interval while activity continues (scroll or resize handler).","Responses are arriving out of order: the slower 'ra' request finishes after the 'ram' one and overwrites it. Debounce the input, cancel the previous request with AbortController, or ignore responses whose query no longer matches the current text."],
revision:["Default const, then let; var is function-scoped and hoisted as undefined.","let/const are hoisted but in the TDZ: access before declaration throws ReferenceError.","Function declarations hoist with their body; function expressions and arrows don't.","Closure = function + remembered outer variables; used for private state, debounce, handlers.","var in a loop with async callbacks shares one variable; let creates one per iteration.","this depends on the call site; arrow functions take this from the outer scope.","Always use ===; form inputs are strings.","Event loop order: sync code, then all microtasks (promises), then one macrotask (timers).","Return promises inside then and always end with catch (or try/catch with await).","Use ?? instead of || when 0 or empty string are valid values."]};
