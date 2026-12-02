/* Day 6 */
DAYS[6]={title:"Async/await, Task, GC, IDisposable, records",week:"Week 1 · C# Fundamentals",
chips:["async / await","Deadlocks & ConfigureAwait","WhenAll & cancellation","Thread safety & lock","GC & Dispose pattern","Records & pattern matching"],
concepts:`
<h2>Day 5 recap (2 minute)</h2>
<ul><li>Collection operation dekh ke chuno: key lookup = Dictionary, uniqueness = HashSet.</li><li>LINQ deferred hai: query tab chalti hai jab ghumate ho; ToList = snapshot.</li><li>IQueryable filter SQL mein bhejta hai; pehle ToList kiya to poori table memory mein.</li><li>Static Dictionary pe concurrent writes = corruption; ConcurrentDictionary/MemoryCache use karo.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>async/await</h3>
<p><code>await</code> ka matlab hai: "yeh I/O kaam (DB, API, file) shuru ho gaya, jab tak jawab nahi aata, thread ko <b>chhod do</b> taaki woh doosre requests sambhaale". Await naya thread nahi banata. Jawab aane pe method wahin se continue hota hai.</p>
<p><b>Analogy:</b> Restaurant ka waiter order kitchen mein deke khada nahi rehta, doosri table pe chala jaata hai. Khaana ready → wapas aata hai. <code>.Result</code> ya <code>.Wait()</code> = waiter kitchen ke bahar khada intezaar kar raha hai — aur purane ASP.NET mein yeh deadlock bhi kar sakta hai.</p>
<h3>Task vs Thread</h3>
<p>Thread = asli OS worker. Task = "kaam ka promise", jo thread pool pe chal sakta hai ya bina thread ke I/O ka intezaar kar sakta hai. Web apps mein hum Tasks aur async I/O use karte hain, threads khud nahi banate.</p>
<h3>Thread safety</h3>
<p>Do requests ek hi shared data ko saath mein badlein to race condition. <code>lock</code> ek time pe ek hi thread ko andar aane deta hai. Simple counter ke liye <code>Interlocked</code>.</p>
<h3>GC aur IDisposable</h3>
<p>Garbage Collector managed memory khud saaf karta hai, generations mein (Gen 0 naye objects, Gen 2 purane). Lekin DB connection, file, socket jaise <b>unmanaged resources</b> GC ke bharose nahi chhodte — unke liye <code>Dispose()</code> aur <code>using</code>.</p>
<h3>Records aur modern C#</h3>
<p><code>record</code> (C# 9) = data ke liye bana type: value-based equality, immutable style, aur <code>with</code> se copy-with-change. Pattern matching (<code>switch</code> expressions) aur nullable reference types (C# 8) code ko chhota aur safe banate hain. Yaad rakho: yeh features modern .NET (5+) ke saath officially aate hain, purane .NET Framework MVC 5 projects mein nahi.</p>`,
qa:[
{t:"What actually happens when you await a task? Does async create a new thread?",s:0,
a:"No, async doesn't create a thread. The compiler turns the method into a state machine. When it hits an await on an incomplete task, the method returns an incomplete Task to its caller and the current thread is released. When the I/O completes, the rest of the method is scheduled as a continuation, on the captured synchronization context if there is one, otherwise on a thread-pool thread. For I/O-bound work like database or HTTP calls, no thread is blocked while waiting.",
h:"await = \"intezaar karo, lekin thread ko pakad ke mat baitho\". Thread doosre requests sambhaal leta hai. Kaam khatam hone pe method wahin se aage chalta hai, shayad doosre thread pe.",
c:`public async Task<ActionResult> Details(int id)
{
    // thread released while DB2/HTTP work is in progress
    var app = await _repo.GetApplicationAsync(id);
    var fee = await _feeApi.GetFeeAsync(app.SchemeCode);
    return View(new DetailsVm(app, fee));
}`,
f:["What does an async method return before the awaited work finishes? (An incomplete Task.)","Does an async method that never awaits run asynchronously? (No, it runs synchronously; the compiler warns CS1998.)"],
tip:"\"Async != new thread\" — yeh line sabse important hai. State machine ka naam lo."},
{t:"Task vs Thread: what's the difference, and when would you create a Thread directly?",s:0,
a:"A Thread is an OS-level worker with its own stack, so it's expensive to create. A Task represents an operation that will complete in the future; CPU work runs on thread-pool threads, and I/O tasks may use no thread at all while waiting. Tasks support return values, continuations, composition with WhenAll and cancellation tokens, and exceptions flow to the awaiting code. I'd create a dedicated Thread only for rare long-running, special cases, like a background loop needing specific thread settings.",
h:"Thread = naya karmachari bharti karna (mehnga). Task = kaam ka ticket, jo pool ke karmachari utha lete hain. Roz ke kaam ke liye Task, Thread sirf khaas cases mein.",
f:["What does TaskCreationOptions.LongRunning do? (Hints the scheduler to use a dedicated thread.)","How do exceptions differ? (An unhandled exception on a Thread crashes the process; a Task stores it for the awaiter.)"],
tip:"\"Task is a promise of work, not a thread\" — yeh clarity interviewer dekhta hai."},
{t:"An ASP.NET MVC 5 action calls _service.GetDataAsync().Result and the request hangs forever. Explain the deadlock and the fix.",s:1,
a:"Classic ASP.NET has a synchronization context that allows only one thread at a time per request. .Result blocks that request thread while waiting. Inside GetDataAsync, the await captured the context, so when the I/O completes, the continuation waits to resume on that same context, which is blocked by .Result. Each waits for the other, so it deadlocks. The real fix is async all the way: make the action async and await. ConfigureAwait(false) in library code also avoids it, but it's a mitigation, not the fix.",
h:"Request thread .Result pe ruk ke baitha hai. Async method ka baaki hissa usi context (usi thread ki baari) pe wapas aana chahta hai. Dono ek-doosre ka intezaar — deadlock. Upar tak async/await karo.",
c:`// Deadlocks in ASP.NET (classic) / WinForms
public ActionResult Index() {
    var data = _service.GetDataAsync().Result;   // blocks the context
    return View(data);
}

// Fix: async all the way
public async Task<ActionResult> Index() {
    var data = await _service.GetDataAsync();
    return View(data);
}`,
f:["Does the same code deadlock in ASP.NET Core? (No, Core has no SynchronizationContext, but blocking still wastes threads and can starve the pool.)","Is GetAwaiter().GetResult() safer? (Same deadlock; it only unwraps the exception instead of AggregateException.)"],
tip:"Deadlock ka chain clearly bolo: block → captured context → continuation waits. Core mein deadlock nahi, lekin thread starvation hai."},
{t:"What does ConfigureAwait(false) do, and when should you use it?",s:0,
a:"It tells the awaiter not to resume on the captured synchronization context, so the continuation can run on any thread-pool thread. In general-purpose library code it avoids unnecessary context switches and makes deadlocks less likely if a caller blocks. In UI or classic ASP.NET application code, you usually need the context afterwards for HttpContext.Current, culture or UI controls, so you don't use it there. ASP.NET Core has no synchronization context, so it matters mainly for libraries shared with older apps.",
h:"ConfigureAwait(false) = \"wapas usi jagah aane ki zarurat nahi, koi bhi thread chalega\". Library code mein achha; controller mein (classic ASP.NET) HttpContext chahiye ho to mat lagao.",
c:`// Shared library (used by MVC 5 and .NET 8 apps)
public async Task<Fee> GetFeeAsync(string scheme)
{
    var json = await _http.GetStringAsync("fees/" + scheme).ConfigureAwait(false);
    return Parse(json);   // no HttpContext needed here
}`,
f:["After ConfigureAwait(false), is HttpContext.Current available in MVC 5? (Not reliably — it can be null.)","Does ConfigureAwait(false) apply to later awaits in the method? (No, each await decides for itself.)"],
tip:"\"Library haan, app code mein soch ke\" — yeh balanced answer do, blind rule mat bolo."},
{t:"What does 'async all the way' mean, and why is async void dangerous?",s:0,
a:"It means that once a call chain is asynchronous, every caller up to the entry point should await instead of blocking with Result or Wait; mixing sync and async causes deadlocks and thread starvation. async void should be used only for event handlers. The caller can't await it, so it can't know when it finishes, and an exception thrown inside it can't be caught by the caller: it's raised on the synchronization context and can crash the process. Use async Task instead.",
h:"Ek jagah async kiya to upar tak await karo, beech mein .Result mat lagao. async void = fire and forget; error aaya to pakadne wala koi nahi, app crash ho sakta hai. Sirf event handlers ke liye.",
c:`// Bad: caller can't await or catch
public async void SendReceipt(int txnId) { await _mailer.SendAsync(txnId); }

// Good
public async Task SendReceiptAsync(int txnId) { await _mailer.SendAsync(txnId); }

// Acceptable: event handler
private async void btnSave_Click(object s, EventArgs e) {
    try { await SaveAsync(); } catch (Exception ex) { ShowError(ex); }
}`,
f:["How do you safely run background work after a response in MVC 5? (HostingEnvironment.QueueBackgroundWorkItem, .NET 4.5.2+, or a proper job system.)","What is the Async suffix convention? (Methods returning Task end with Async.)"],
tip:"async void ka \"exception catch nahi hota\" point sabse critical hai."},
{t:"How do Task.WhenAll and Task.WhenAny work, and how are exceptions handled?",s:0,
a:"WhenAll returns a task that completes when all the tasks complete, so independent calls run concurrently and total time is roughly the slowest call, not the sum. If any fail, awaiting it throws only the first exception, but the returned task's Exception property is an AggregateException with all of them, and each original task can be inspected. WhenAny completes when the first task finishes, useful for timeouts or first-response-wins; the other tasks keep running unless you cancel them.",
h:"WhenAll = teen kaam ek saath shuru, sabse lambe wale jitna time. Error aaya to await sirf pehla dikhata hai; baaki dekhne ke liye har task check karo. WhenAny = jo pehle khatam, woh jeeta.",
c:`var t1 = _profile.GetAsync(id);
var t2 = _payments.GetAsync(id);
var all = Task.WhenAll(t1, t2);
try { await all; }
catch {
    foreach (var ex in all.Exception.InnerExceptions) _log.Error(ex);
    throw;
}`,
f:["Sequential awaits vs WhenAll — when is sequential correct? (When the second call depends on the first's result.)","Can you run two EF DbContext queries in parallel with WhenAll? (Not on the same context — it isn't thread-safe.)"],
tip:"DbContext parallel use na karna — yeh practical trap bolo, interviewer impress hota hai."},
{t:"A user closes the browser, but a 2-minute report query keeps running on the server and DB2. How do you stop wasted work?",s:1,
a:"I'd use cooperative cancellation with a CancellationToken. In ASP.NET Core, the request's token, HttpContext.RequestAborted, can be accepted as an action parameter and fires when the client disconnects. In MVC 5 there's Response.ClientDisconnectedToken. I'd pass the token through every layer to the async database and HTTP calls, and check it in loops with ThrowIfCancellationRequested. I'd also add a server-side timeout with CancelAfter, and look at why the report takes two minutes: indexing, paging or pre-aggregation.",
h:"Cancellation cooperative hai: token har layer tak pass karo, DB/HTTP calls ko do, loop mein check karo. User gaya to token fire hoga aur kaam ruk jayega. Saath mein query ko tez bhi karo.",
c:`// ASP.NET Core
public async Task<IActionResult> Report(int year, CancellationToken ct)
{
    using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct);
    cts.CancelAfter(TimeSpan.FromSeconds(60));          // server-side limit
    var rows = await _reportRepo.GetYearlyAsync(year, cts.Token);
    return View(rows);
}
// inside long loops:
// token.ThrowIfCancellationRequested();`,
f:["Does cancelling the token kill the DB2 query? (Only if the provider honours the token; otherwise use a command timeout.)","What exception does cancellation raise? (OperationCanceledException / TaskCanceledException.)"],
tip:"\"Cooperative\" word bolo — token khud kuch nahi rokta, code ko check karna padta hai."},
{t:"A developer wraps a synchronous DB2 call in Task.Run inside a controller to 'make it async'. Is that good?",s:1,
a:"Not in ASP.NET. Task.Run moves the work to another thread-pool thread while the request awaits, so you still block one thread, plus pay for an extra switch: no scalability gain, and under load it can make thread starvation worse. Task.Run is for offloading CPU-bound work from a UI thread. On the server, true async needs the I/O itself to be async, like ExecuteReaderAsync on a provider that really implements it; base DbCommand async methods run synchronously unless the provider overrides them. Otherwise, keep the call synchronous and honest.",
h:"Task.Run = kaam ek thread se uthake doosre thread pe daal diya, block to abhi bhi koi thread ho raha hai. Server pe isse fayda nahi. Asli async ke liye I/O khud async hona chahiye.",
c:`// Fake async: still blocks a pool thread
public async Task<ActionResult> List() {
    var rows = await Task.Run(() => _repo.GetApplications()); // sync DB2 call inside
    return View(rows);
}

// Real async (if the provider supports async I/O)
var reader = await cmd.ExecuteReaderAsync(ct);`,
f:["When is Task.Run fine? (CPU-bound work in desktop apps, or parallelising CPU work in a background job.)","What is thread-pool starvation? (All pool threads blocked, so new requests queue and time out.)"],
tip:"CPU-bound vs I/O-bound ka fark samjhao. \"Fake async\" phrase use karo."},
{t:"How do you make code thread-safe with lock, and what are the rules?",s:0,
a:"lock ensures only one thread at a time runs a block for a given lock object. I lock on a private readonly object, never on this, a type or a string, because outside code could lock on the same thing and cause deadlocks. I keep the locked section short, don't call unknown code inside it, and take multiple locks in a consistent order. You can't await inside a lock, which is a compile error, so for async code I use SemaphoreSlim with WaitAsync. A lock only protects within one process.",
h:"lock = bathroom ki kundi: ek time pe ek hi andar. Kundi private rakho (this pe nahi), andar kam se kam kaam karo, aur async ke liye SemaphoreSlim.",
c:`private static readonly object _sync = new object();
private static readonly SemaphoreSlim _gate = new SemaphoreSlim(1, 1);

public void AddToCache(string k, string v) { lock (_sync) { _cache[k] = v; } }

public async Task RefreshTokenAsync() {
    await _gate.WaitAsync();
    try { _token = await _auth.GetTokenAsync(); }
    finally { _gate.Release(); }
}`,
f:["What does lock compile to? (Monitor.Enter/Exit inside try/finally.)","Does lock work across two web servers? (No — use a database lock or a distributed lock.)"],
tip:"\"await inside lock not allowed → SemaphoreSlim\" — yeh modern answer hai."},
{t:"A static int counting today's applications shows lower numbers than the database under load. Why, and how do you fix it?",s:1,
a:"count++ isn't atomic: it reads, increments and writes back. Two threads can read the same value and both write value plus one, losing an increment. That's a race condition. For a simple counter I'd use Interlocked.Increment, which is atomic; for more complex shared state, a lock. But the bigger point is that an in-memory static counter resets on app pool recycle and isn't shared across servers, so for a figure that matters, I'd read it from DB2 with COUNT or keep a counter row updated atomically in the database.",
h:"count++ teen steps hai (padho, badhao, likho). Do threads ek saath padhenge to ek increment gayab. Interlocked.Increment use karo — aur asli report ke liye database se count lo, kyunki memory wala counter restart pe zero ho jaata hai.",
c:`private static int _count;

// Bug: lost updates under concurrency
_count++;

// Fix: atomic
Interlocked.Increment(ref _count);

// Better for reports (DB2):
// SELECT COUNT(*) FROM APPLICATION WHERE DATE(APPLIED_ON) = CURRENT DATE`,
f:["Does volatile fix this? (No, volatile doesn't make ++ atomic.)","What else resets static state in IIS? (App pool recycles, deployments, idle timeout.)"],
tip:"Race condition explain karo, Interlocked do, aur phir \"web farm / recycle\" wala design point — yeh senior answer hai."},
{t:"How does the .NET garbage collector work? What are generations and the Large Object Heap?",s:0,
a:"The GC tracks reachable objects from roots like static fields, locals and CPU registers; anything unreachable is reclaimed, and the heap is compacted. It's generational because most objects die young. New objects go to Gen 0, which is collected often and cheaply; survivors are promoted to Gen 1 and then Gen 2, which is collected rarely and is expensive. Objects of 85,000 bytes or more go to the Large Object Heap, collected only with Gen 2 and not compacted by default, so big temporary arrays can cause fragmentation.",
h:"GC dekhta hai kaun object abhi bhi kisi ke haath mein hai; baaki saaf. Naye objects Gen 0 mein (jaldi saaf), lambe jeene wale Gen 2 mein. 85 KB se bade objects LOH mein jaate hain, jo kam saaf hota hai.",
f:["Should you call GC.Collect()? (Almost never in application code.)","How do you reduce LOH pressure? (Reuse buffers with ArrayPool, stream large data instead of loading byte arrays.)"],
tip:"85,000 bytes aur \"most objects die young\" — yeh do facts specific aur sahi bolo."},
{t:"The w3wp.exe process memory keeps growing for days until the app pool recycles. How would you investigate?",s:1,
a:"First I'd confirm it's a managed leak using performance counters or dotnet-counters for GC heap size and Gen 2 size. Then I'd take two memory dumps some time apart, using Task Manager, ProcDump or DebugDiag, and compare them in a tool like Visual Studio, PerfView or dotMemory to see which types grow and what roots keep them alive. Usual suspects are static collections and caches without limits, event handlers never unsubscribed, undisposed objects, large session data and timers. Then fix, deploy and watch the trend.",
h:"Andaaza mat lagao, data lo: do dumps lo kuch ghanton ke gap pe, compare karo ki kaunsa type badh raha hai aur use kaun pakde hue hai. Aksar culprit: static cache, event subscription, bina Dispose ke objects.",
f:["What is a GC root? (Something always reachable: statics, active locals, GC handles.)","Is high memory always a leak? (No, the GC may just not need to collect yet; look for growth after Gen 2 collections.)"],
tip:"Step-by-step process bolo: measure → dump → compare → root cause → fix → verify. Common suspects ki list bhi do."},
{t:"Explain the full Dispose pattern. When do you need a finalizer?",s:0,
a:"A class owning disposable fields implements IDisposable and disposes them in Dispose. The full pattern, for unsealed classes or ones holding raw unmanaged handles, uses a protected virtual Dispose(bool disposing): when true, called from Dispose, it releases managed and unmanaged resources; when false, called from a finalizer, only unmanaged ones. Dispose calls GC.SuppressFinalize(this). You rarely need a finalizer today: wrap raw handles in SafeHandle, which already has one. Dispose should be safe to call multiple times.",
h:"Dispose = kaam khatam, resources abhi wapas karo. Finalizer = backup plan agar koi Dispose bhool jaaye, lekin slow aur unpredictable. Aajkal SafeHandle use karo, khud finalizer likhne ki zarurat kam padti hai.",
c:`public class ReportExporter : IDisposable
{
    private readonly DB2Connection _conn;
    private bool _disposed;
    public ReportExporter(string cs) { _conn = new DB2Connection(cs); }

    public void Dispose() { Dispose(true); GC.SuppressFinalize(this); }

    protected virtual void Dispose(bool disposing)
    {
        if (_disposed) return;
        if (disposing) _conn?.Dispose();   // managed resources
        // free raw unmanaged resources here (if any)
        _disposed = true;
    }
}`,
f:["Why GC.SuppressFinalize? (The object is already cleaned up, so skip the costly finalization queue.)","What should a method do after Dispose? (Throw ObjectDisposedException.)"],
tip:"Day 1 mein basics the. Yahan Dispose(bool) ka disposing flag samjhao — yahi depth chahiye."},
{t:"using statement vs using declaration vs IAsyncDisposable?",s:0,
a:"A using statement wraps a block and calls Dispose in a finally when the block ends, even on exceptions. A using declaration, from C# 8, is written as using var x and disposes at the end of the enclosing scope, which reduces nesting. For resources whose cleanup involves I/O, like flushing a stream or closing a connection asynchronously, IAsyncDisposable, from .NET Core 3.0 and C# 8, is used with await using. I order usings so dependent resources are disposed first, which happens naturally because disposal is in reverse order.",
h:"using block = block khatam, Dispose. using var = method/scope khatam, Dispose (kam brackets). await using = cleanup bhi async ho, jaise flush karna.",
c:`// Classic (works on .NET Framework)
using (var conn = new DB2Connection(cs))
using (var cmd = conn.CreateCommand()) { conn.Open(); /* ... */ }

// C# 8 using declaration
using var stream = File.OpenRead(path);

// Async disposal
await using var writer = new StreamWriter(output);
await writer.WriteLineAsync("done");`,
f:["In what order are multiple using declarations disposed? (Reverse order of declaration.)","Is a using declaration disposed at the end of the method? (At the end of the enclosing scope/block.)"],
tip:"Version (C# 8) aur reverse disposal order — dono bolna precision dikhata hai."},
{t:"After a traffic spike, calls to the payment gateway fail with socket errors. Each call does using (var client = new HttpClient()). What's wrong?",s:1,
a:"Disposing an HttpClient closes its connections, but the sockets stay in TIME_WAIT for a while. Creating one per request under load exhausts available sockets, so new connections fail. HttpClient is designed to be reused. In .NET Framework I'd use a single static or singleton instance, keeping DNS changes in mind. In .NET Core 2.1 and later I'd use IHttpClientFactory with typed clients, which pools and recycles handlers. I'd also add timeouts and retry policies for the gateway.",
h:"Har request pe naya HttpClient = har baar naya socket, aur band hone ke baad bhi socket kuch der busy rehta hai. Load pe socket khatam. Ek shared client ya IHttpClientFactory use karo.",
c:`// Bad
using (var client = new HttpClient()) { await client.PostAsync(url, body); }

// .NET Framework: reuse
private static readonly HttpClient _client = new HttpClient { Timeout = TimeSpan.FromSeconds(30) };

// ASP.NET Core
services.AddHttpClient<PaymentGatewayClient>(c => {
    c.BaseAddress = new Uri(config["Gateway:BaseUrl"]);
    c.Timeout = TimeSpan.FromSeconds(30);
});`,
f:["What's the downside of a static HttpClient forever? (It may not pick up DNS changes; the factory or PooledConnectionLifetime solves it.)","Is HttpClient thread-safe? (Yes, for sending requests concurrently.)"],
tip:"Ironically IDisposable hai phir bhi dispose mat karo har baar — yahi trap interviewer check karta hai."},
{t:"What are records? How are they different from classes, and what does with do?",s:0,
a:"Records, from C# 9, are types built for data. They give value-based equality, so two records with the same values are equal, plus a readable ToString and deconstruction. Positional records create init-only properties, so they're immutable by default. A with-expression creates a copy with some properties changed, a non-destructive mutation, and it's a shallow copy. record is a reference type; C# 10 adds record struct. I use them for DTOs, messages and value objects, not usually for EF entities that change over time.",
h:"Record = data ka dabba jisme equality values se hoti hai, reference se nahi. with = \"copy banao, bas yeh ek cheez badal do\". DTO ke liye perfect, entity ke liye class.",
c:`public record ApplicantDto(int Id, string Name, string District);

var a = new ApplicantDto(1, "Ravi", "Jaipur");
var b = new ApplicantDto(1, "Ravi", "Jaipur");
Console.WriteLine(a == b);            // True (value equality)

var moved = a with { District = "Ajmer" };   // copy with change
Console.WriteLine(moved);  // ApplicantDto { Id = 1, Name = Ravi, District = Ajmer }`,
f:["Is with a deep copy? (No, shallow — reference properties are shared.)","Can records inherit? (Yes, from other records only.)"],
tip:"C# 9 version + \"value equality\" + \"shallow with\" — teen precise points."},
{t:"How has pattern matching changed how you write conditionals in modern C#?",s:0,
a:"Pattern matching lets you test a value's type and shape and extract data in one step. Type patterns with is avoid separate casts, switch expressions from C# 8 make mapping logic concise, property patterns check members, and C# 9 added relational and logical patterns like greater-than checks combined with and, or and not. The compiler also warns if a switch expression isn't exhaustive. I use them for status-to-label mapping and fee slabs, but keep complex business rules in proper classes.",
h:"Pattern matching = ek hi line mein type check + value nikaalna. switch expression se lambi if-else chain chhoti aur readable ho jaati hai.",
c:`string Label(Application a) => a switch
{
    { Status: "APPROVED", FeePaid: true } => "Allotted",
    { Status: "APPROVED" }               => "Approved - fee pending",
    { Status: "REJECTED" }               => "Rejected",
    _                                    => "Under review"
};

decimal Fee(decimal area) => area switch
{
    <= 100            => 5000m,
    > 100 and <= 300  => 12000m,
    _                 => 25000m
};
if (obj is Payment { Amount: > 0 } p) Process(p);`,
f:["What happens if no arm matches? (SwitchExpressionException at run time; the compiler warns.)","Can you use this on .NET Framework 4.8? (Not officially; these are C# 8/9 features targeted at modern .NET.)"],
tip:"Real example (fee slab, status label) do. Version ka dhyan rakho: switch expression C# 8, relational C# 9."},
{t:"What are nullable reference types, and how would you introduce them into an existing project?",s:0,
a:"Nullable reference types, from C# 8, make the compiler track whether a reference may be null. string means it shouldn't be null and string? means it may be; the compiler warns when you dereference a maybe-null value or assign null to a non-nullable one. It's compile-time only, with no runtime checks. In an existing project I'd enable it file by file with #nullable enable, or per project, fix warnings starting with core models, and avoid silencing them with the null-forgiving operator unless I'm certain.",
h:"Compiler ko batao kaunsa reference null ho sakta hai (string?) aur kaunsa nahi (string). Galat jagah null aaya to compile-time pe hi warning. Runtime pe koi check nahi, sirf warning.",
c:`#nullable enable
public class Applicant {
    public string Name { get; set; } = "";     // never null
    public string? MiddleName { get; set; }    // may be null
}

int len = applicant.MiddleName.Length;   // warning CS8602: possible null
int ok  = applicant.MiddleName?.Length ?? 0;
string forced = applicant.MiddleName!;   // null-forgiving: use rarely`,
f:["Does string? change the runtime type? (No, it's an annotation; for value types int? is a real Nullable<int>.)","How do you enable it for a whole project? (<Nullable>enable</Nullable> in the .csproj.)"],
tip:"\"Compile-time only\" aur \"gradual rollout\" — dono points practical lagte hain."}
],
coding:[
{t:"C11 · Call 3 services in parallel with Task.WhenAll and a timeout",p:"A dashboard needs data from 3 independent services: <code>GetProfileAsync</code>, <code>GetPaymentsAsync</code>, <code>GetNoticesAsync</code> (each accepts a <code>CancellationToken</code>). Call them <b>in parallel</b>, fail if all three don't finish within <b>5 seconds</b>, respect the caller's cancellation, and build one result.",hint:"Teeno tasks pehle start karo (await mat karo), phir Task.WhenAll. Timeout ke liye linked CancellationTokenSource + CancelAfter.",
sol:{code:`public async Task<DashboardVm> LoadDashboardAsync(int applicantId, CancellationToken ct)
{
    using (var cts = CancellationTokenSource.CreateLinkedTokenSource(ct))
    {
        cts.CancelAfter(TimeSpan.FromSeconds(5));
        var token = cts.Token;

        // start all three: no await yet
        Task<Profile> profileTask = _profile.GetProfileAsync(applicantId, token);
        Task<IReadOnlyList<Payment>> paymentsTask = _payments.GetPaymentsAsync(applicantId, token);
        Task<IReadOnlyList<Notice>> noticesTask = _notices.GetNoticesAsync(applicantId, token);

        try
        {
            await Task.WhenAll(profileTask, paymentsTask, noticesTask);
        }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested)
        {
            throw new TimeoutException("Dashboard services did not respond within 5 seconds.");
        }

        // all completed: await just unwraps the results
        return new DashboardVm(await profileTask, await paymentsTask, await noticesTask);
    }
}

// If a service does NOT accept a token (.NET 6+ has WaitAsync):
// var profile = await _legacy.GetProfileAsync(id).WaitAsync(TimeSpan.FromSeconds(5), ct);`,expl:"<p><b>Complexity:</b> total time ≈ the slowest call (not the sum). Sequential awaits would take p + q + r.</p><p><b>Common mistakes:</b> writing <code>await A(); await B(); await C();</code> (sequential), using <code>.Result</code> (blocking/deadlock in MVC 5), forgetting to dispose the CancellationTokenSource, using one EF DbContext in all three calls (not thread-safe), and not distinguishing a timeout from a user cancellation (the <code>when</code> filter does that).</p><p><b>Partial results:</b> if the dashboard should still load when notices fail, await each task in its own try/catch after WhenAll and show a placeholder for the failed section.</p><p><b>How to present:</b> \"Start all tasks, then await WhenAll; a linked token gives both a timeout and client cancellation.\" Mention <code>WaitAsync</code> (.NET 6+) for APIs without a token.</p><p class=\"note\">Hinglish: Teeno kaam ek saath shuru karo, phir sabka intezaar ek saath. Linked token = user ka cancel + humara 5 second ka timeout, dono ek token mein.</p>"}},
{t:"C12 · Factorial",p:"Write factorial <b>iteratively</b> and <b>recursively</b>. What's the largest n for <code>int</code> and <code>long</code>? Then support large n (e.g. 50!) using <code>BigInteger</code>.",hint:"int 12! tak, long 20! tak fit hota hai. checked se overflow pakdo. Bade n ke liye System.Numerics.BigInteger.",
sol:{code:`// Iterative with overflow detection
public static long Factorial(int n)
{
    if (n < 0) throw new ArgumentOutOfRangeException(nameof(n));
    long result = 1;
    for (int i = 2; i <= n; i++)
        result = checked(result * i);   // throws OverflowException after 20!
    return result;
}

// Recursive
public static long FactorialRec(int n)
{
    if (n < 0) throw new ArgumentOutOfRangeException(nameof(n));
    return n <= 1 ? 1 : checked(n * FactorialRec(n - 1));
}

// Large n
using System.Numerics;
public static BigInteger FactorialBig(int n)
{
    if (n < 0) throw new ArgumentOutOfRangeException(nameof(n));
    BigInteger result = BigInteger.One;
    for (int i = 2; i <= n; i++) result *= i;
    return result;
}
// FactorialBig(50) = 30414093201713378043612608166064768844377641568960512000000000000`,expl:"<p><b>Complexity:</b> O(n) multiplications. Recursive uses O(n) stack; iterative uses O(1) extra space. BigInteger multiplications get slower as numbers grow, but that's fine for interview-sized n.</p><p><b>Overflow:</b> 12! fits in int, 13! doesn't; 20! fits in long, 21! doesn't. C# wraps silently on overflow by default, so without <code>checked</code> you get a wrong (even negative) number with no error.</p><p><b>Common mistakes:</b> no guard for negative n, using int and returning garbage for n = 13, and deep recursion for very large n (stack overflow can't be caught).</p><p><b>How to present:</b> iterative first, mention the overflow limits and <code>checked</code> yourself, then BigInteger as the scalable answer.</p><p class=\"note\">Hinglish: Factorial bahut tezi se badhta hai — long bhi 20! ke baad fail. checked lagao taaki galat number chupchaap na aaye; bade n ke liye BigInteger.</p>"}}],
sql:{schema:`-- DB2
CREATE TABLE APPLICATION (
  APPLICATION_ID INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APPLICATION_NO VARCHAR(20) NOT NULL UNIQUE,
  APPLICANT_ID   INTEGER NOT NULL,
  SCHEME_CODE    VARCHAR(10) NOT NULL,
  STATUS         VARCHAR(15) NOT NULL DEFAULT 'SUBMITTED',
  APPLIED_ON     TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP
);
CREATE TABLE PAYMENT (
  PAYMENT_ID     INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APPLICATION_ID INTEGER NOT NULL REFERENCES APPLICATION(APPLICATION_ID),
  PAY_DATE       DATE NOT NULL,
  AMOUNT         DECIMAL(12,2) NOT NULL,
  STATUS         VARCHAR(10) NOT NULL      -- SUCCESS / FAILED / PENDING
);
CREATE INDEX IX_APP_APPLIED ON APPLICATION (APPLIED_ON);
CREATE INDEX IX_PAY_DATE ON PAYMENT (PAY_DATE);`,
items:[
{t:"S11 · Running total of payments by date",p:"Show, for each date, the total successful payment amount that day and the <b>running (cumulative) total</b> up to that date. Then show a running total <b>per application</b>.",
sol:{code:`-- DB2 · Daily total + cumulative total
SELECT PAY_DATE,
       DAILY_TOTAL,
       SUM(DAILY_TOTAL) OVER (ORDER BY PAY_DATE
                              ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS RUNNING_TOTAL
FROM (SELECT PAY_DATE, SUM(AMOUNT) AS DAILY_TOTAL
      FROM PAYMENT
      WHERE STATUS = 'SUCCESS'
      GROUP BY PAY_DATE) T
ORDER BY PAY_DATE;

-- DB2 · Running total per application (each payment row)
SELECT APPLICATION_ID, PAYMENT_ID, PAY_DATE, AMOUNT,
       SUM(AMOUNT) OVER (PARTITION BY APPLICATION_ID
                         ORDER BY PAY_DATE, PAYMENT_ID
                         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS PAID_SO_FAR
FROM PAYMENT
WHERE STATUS = 'SUCCESS'
ORDER BY APPLICATION_ID, PAY_DATE, PAYMENT_ID;

-- Old-style alternative (no window functions), slower: O(n^2)
-- SELECT P1.PAY_DATE, (SELECT SUM(P2.AMOUNT) FROM PAYMENT P2
--                      WHERE P2.STATUS = 'SUCCESS' AND P2.PAY_DATE <= P1.PAY_DATE) ...`,expl:"<p><b>Approach:</b> first aggregate to one row per date, then apply <code>SUM() OVER (ORDER BY ...)</code>. The window sums everything from the first row up to the current one. <code>PARTITION BY</code> restarts the total for each application.</p><p><b>Ties and frame:</b> with only ORDER BY, the default frame is RANGE-based, so rows with the same PAY_DATE get the same (combined) running total. Writing <code>ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code> plus a unique tie-breaker (PAYMENT_ID) gives a true row-by-row total.</p><p><b>Filters:</b> decide whether FAILED/PENDING payments count; here only SUCCESS. Dates with no payments simply don't appear (join to a calendar if needed, see S12).</p><p class=\"note\">Hinglish: Pehle din ka total nikaalo, phir SUM OVER se ab tak ka jod. PARTITION BY = har application ka alag khaata. Same date wale rows ke liye ROWS + tie-breaker lagao.</p>"}},
{t:"S12 · Month-wise application count report",p:"For the year 2026, show the number of applications per month (<code>YYYY-MM</code>), plus how many of them are APPROVED. Bonus: show months with <b>zero</b> applications too.",
sol:{code:`-- DB2 · Month-wise counts
SELECT VARCHAR_FORMAT(APPLIED_ON, 'YYYY-MM') AS MONTH_LABEL,
       COUNT(*) AS TOTAL,
       SUM(CASE WHEN STATUS = 'APPROVED' THEN 1 ELSE 0 END) AS APPROVED
FROM APPLICATION
WHERE APPLIED_ON >= TIMESTAMP('2026-01-01-00.00.00')
  AND APPLIED_ON <  TIMESTAMP('2027-01-01-00.00.00')
GROUP BY VARCHAR_FORMAT(APPLIED_ON, 'YYYY-MM')
ORDER BY MONTH_LABEL;

-- DB2 · Including months with zero (recursive CTE calendar)
WITH MONTHS (M_START) AS (
    SELECT DATE('2026-01-01') FROM SYSIBM.SYSDUMMY1
    UNION ALL
    SELECT M_START + 1 MONTH FROM MONTHS WHERE M_START < DATE('2026-12-01')
)
SELECT YEAR(M.M_START) AS YR, MONTH(M.M_START) AS MON,
       COUNT(A.APPLICATION_ID) AS TOTAL,
       SUM(CASE WHEN A.STATUS = 'APPROVED' THEN 1 ELSE 0 END) AS APPROVED
FROM MONTHS M
LEFT JOIN APPLICATION A
       ON A.APPLIED_ON >= TIMESTAMP(M.M_START)
      AND A.APPLIED_ON <  TIMESTAMP(M.M_START + 1 MONTH)
GROUP BY M.M_START
ORDER BY M.M_START;`,expl:"<p><b>Approach:</b> group by a month label built with <code>VARCHAR_FORMAT</code> (or by <code>YEAR(APPLIED_ON), MONTH(APPLIED_ON)</code>). Conditional aggregation with <code>SUM(CASE ...)</code> gives several counts in one pass instead of separate queries.</p><p><b>Index use:</b> the WHERE clause uses a half-open range on the bare column (&gt;= start, &lt; next year), so the index on APPLIED_ON can be used. <code>WHERE YEAR(APPLIED_ON) = 2026</code> is simpler but wraps the column in a function.</p><p><b>Zero months:</b> GROUP BY only returns months that have rows. A recursive CTE (DB2 syntax: <code>WITH name (cols) AS (... UNION ALL ...)</code>, no RECURSIVE keyword) generates all 12 months, then a LEFT JOIN with <code>COUNT(A.APPLICATION_ID)</code> gives 0 for empty months. In the zero-months query, SUM(CASE ...) returns 0 for them too, since the CASE yields 0 for the NULL-padded row. DB2 may show warning SQL0347W for recursive queries; it's harmless here because the WHERE stops the recursion.</p><p><b>Other DBs:</b> SQL Server uses <code>FORMAT</code>/<code>DATEFROMPARTS</code>, Oracle <code>TO_CHAR(d, 'YYYY-MM')</code>.</p><p class=\"note\">Hinglish: Mahine ka label banao aur uspe group karo. Khaali mahine bhi chahiye to pehle 12 mahino ki list (calendar) banao aur usse LEFT JOIN karo.</p>"}}]},
yourTurn:["Does await Task.Delay(1000) block a thread for one second? Why or why not?","What's the difference between Task.WhenAll(t1, t2) and awaiting t1 then t2 when both were already started?","Why should a class that owns a DB2Connection field implement IDisposable?","What does var b = a with { Name = \"X\" }; do if a is a record, and is a changed?","Scenario: after you add async/await to a legacy MVC 5 controller, a user reports that HttpContext.Current is null inside a helper called after an await. What's likely happening and how do you fix it?"],
yourTurnAns:["No. It registers a timer and releases the thread; when the timer fires, the continuation is scheduled. Thread.Sleep(1000) is the one that blocks a thread.","Both take about the same total time because both tasks are already running. The difference is exceptions: WhenAll waits for both and records every exception on the combined task, while sequential awaits would throw t1's exception before ever observing t2's result or error.","Because the connection is an unmanaged-backed resource that should be released deterministically. The owning class must dispose it in its own Dispose so that callers can use the owner in a using block.","It creates a new record that copies all of a's values but with Name set to \"X\". a is unchanged (non-destructive mutation). It's a shallow copy.","Probably ConfigureAwait(false) somewhere in the chain, or work moved to another thread with Task.Run, so the continuation runs without the ASP.NET context. Remove ConfigureAwait(false) from application-level code in classic ASP.NET (keep it only in context-free libraries), and better, pass the needed values (user id, culture) as parameters instead of reading HttpContext.Current deep inside helpers. Also make sure targetFramework 4.5+ (httpRuntime) is set."],
revision:["await releases the thread during I/O; async doesn't create threads.","Task = promise of work; Thread = OS worker. Prefer Tasks.",".Result/.Wait() in classic ASP.NET can deadlock — go async all the way.","ConfigureAwait(false) for library code; async void only for event handlers.","Task.WhenAll for independent calls; await shows the first exception, the task holds all.","Pass CancellationToken through every layer; CancelAfter for timeouts.","Task.Run in ASP.NET is fake async; true async needs async I/O.","lock on a private object; no await inside lock (use SemaphoreSlim); Interlocked for counters.","GC: Gen 0/1/2, LOH for 85,000+ bytes; Dispose(bool) + SafeHandle; reuse HttpClient.","Records (C# 9): value equality, with-copies; switch expressions (C# 8); nullable reference types (C# 8)."]};
