/* Day 38 */
DAYS[38]={title:"Design patterns, clean code, unit testing",week:"Week 6 · Frontend, engineering & interviews",
chips:["Singleton, Factory, Builder","Decorator, Adapter, Observer","Clean code & smells","Safe refactoring","xUnit + Moq, AAA","Integration tests & coverage"],
concepts:`
<h2>Day 37 recap (2 minute)</h2>
<ul><li>Government projects aksar hybrid: fixed SRS + UAT sign-off, andar sprints.</li><li>Shared branch pe revert, local pe reset. Rebase sirf apni local branch pe.</li><li>Build once, deploy same artifact Dev → UAT → Prod, sirf config alag.</li><li>Hotfix prod tag se banao, phir develop mein merge back.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Design patterns</h3>
<p>Pattern = baar-baar aane wali problem ka tested solution, ek "common naam" ke saath. Teen family:</p>
<ul><li><b>Creational</b> (object kaise bane): Singleton, Factory, Builder.</li><li><b>Structural</b> (objects kaise jude): Adapter, Decorator.</li><li><b>Behavioural</b> (objects kaise baat karein): Strategy, Observer.</li></ul>
<p><b>Analogy:</b> Decorator = chai mein extra cheezein daalna (adrak, elaichi) — chai wahi, features upar se jude. Adapter = travel plug adapter — purana plug, naya socket, beech mein converter.</p>
<p>Repository aur Strategy pehle cover ho chuke hain (Day 2, Day 24); aaj focus hai ki pattern kab lagana hai aur kab <b>nahi</b>.</p>
<h3>Clean code</h3>
<p>Code computer ke liye kam, agle developer ke liye zyada likha jaata hai. Achhe naam (<code>CalculateLateFee</code>, <code>x1</code> nahi), chhote methods jo ek kaam karein, <b>guard clauses</b> (galat input pe turant return/throw, gehri nesting nahi), magic numbers ki jagah named constants. <b>DRY</b> (repeat mat karo), <b>KISS</b> (simple rakho), <b>YAGNI</b> (jo abhi nahi chahiye woh mat banao).</p>
<h3>Unit testing</h3>
<p>Unit test = ek chhote unit (method/class) ko baaki duniya (DB, network, time) se alag karke check karna. Structure <b>AAA</b>: Arrange (setup), Act (call), Assert (check). DB ki jagah <b>mock</b> (Moq) use karte hain taaki test fast aur repeatable ho.</p>
<ul><li><b>xUnit</b>: <code>[Fact]</code>, <code>[Theory]</code> + <code>[InlineData]</code>, har test ke liye naya class instance.</li><li><b>NUnit</b>: <code>[Test]</code>, <code>[TestCase]</code>. <b>MSTest</b>: <code>[TestMethod]</code>, <code>[DataRow]</code>.</li></ul>
<h3>Integration test aur coverage</h3>
<p>Integration test asli pieces ko saath chala ke dekhta hai (controller + DI + DB). ASP.NET Core mein <code>WebApplicationFactory</code> app ko memory mein chala deta hai. <b>Code coverage</b> batata hai kaunsi lines chali, yeh nahi ki sahi check hui — 90% coverage bhi bina asserts ke bekaar hai.</p>`,
qa:[
{t:"Which design patterns have you used in .NET, and how do you group them?",s:0,
a:"I group them as creational, structural and behavioural. Creational patterns control object creation, like Singleton, Factory and Builder. Structural ones compose objects, like Adapter and Decorator. Behavioural ones manage communication, like Strategy and Observer. In ASP.NET, many come built in: DI containers manage singletons, middleware is a chain of responsibility, events are observers, and LINQ and StringBuilder are builder-style. In my answer I'd name only the ones I've actually applied in [my project], with one concrete example each.",
h:"Teen family yaad rakho: banana (creational), jodna (structural), baat karna (behavioural). Interview mein sirf woh patterns bolo jo aapne sach mein use kiye, ek real example ke saath.",
f:["Which pattern does ASP.NET Core middleware follow? (Chain of responsibility.)","Is dependency injection a pattern? (Yes, a form of inversion of control.)"],
tip:"10 patterns ke naam ginana impress nahi karta. 2–3 patterns + real use case + kyun — yeh strong answer hai."},
{t:"How do you implement a thread-safe Singleton in C#? Is it still needed with DI?",s:0,
a:"The cleanest way is a sealed class with a private constructor and a static Lazy of T field, which is thread-safe by default and creates the instance only on first use. Older code used double-checked locking, which is easy to get wrong. In modern ASP.NET Core I usually don't hand-write singletons at all; I register the class with AddSingleton, which gives one instance for the app and keeps it testable through an interface. The instance must then be thread-safe itself, since all requests share it.",
h:"Lazy<T> = pehli baar maangne pe hi object banega, aur thread-safe bhi. DI ke zamane mein AddSingleton zyada achha, kyunki test mein mock kar sakte ho. Shared object ke andar ka state bhi thread-safe hona chahiye.",
c:`public sealed class AppSettingsCache
{
    private static readonly Lazy<AppSettingsCache> _instance =
        new Lazy<AppSettingsCache>(() => new AppSettingsCache());

    public static AppSettingsCache Instance => _instance.Value;

    private AppSettingsCache() { /* load settings once */ }
}

// Preferred in ASP.NET Core
builder.Services.AddSingleton<IAppSettingsCache, AppSettingsCache>();`,
f:["Why is a static-class singleton hard to test? (Can't mock or replace it.)","Can a singleton depend on a scoped service? (No, captive dependency; DI validation throws in Development.)"],
tip:"Lazy<T> + DI singleton dono bolo, aur \"singleton ka state thread-safe hona chahiye\" — yeh 4–5 saal wala point hai."},
{t:"Explain the Factory pattern with a .NET example. How does it differ from just using new?",s:0,
a:"A factory hides which concrete class gets created behind one method, so callers depend on an interface. For example, a ReportExporterFactory returns a PDF, Excel or CSV exporter based on the format the user picked. Callers don't change when a new format is added. With DI, the factory can resolve implementations from the container, for example by injecting IEnumerable of IReportExporter and picking by a Format property, instead of a switch with new. Using new directly ties the caller to one concrete class.",
h:"Factory = ek counter jahan aap bolte ho \"PDF chahiye\" aur woh sahi object de deta hai. Caller ko nahi pata andar kaunsi class bani. Naya format aaye to caller ka code nahi badalta.",
c:`public interface IReportExporter { string Format { get; } byte[] Export(ReportData d); }

public class ReportExporterFactory
{
    private readonly IEnumerable<IReportExporter> _exporters;
    public ReportExporterFactory(IEnumerable<IReportExporter> exporters) => _exporters = exporters;

    public IReportExporter Create(string format) =>
        _exporters.FirstOrDefault(e => e.Format.Equals(format, StringComparison.OrdinalIgnoreCase))
        ?? throw new NotSupportedException("Format not supported: " + format);
}`,
f:["Factory Method vs Abstract Factory? (One method in a subclass vs a family of related objects.)","How is this different from Strategy? (Factory creates; Strategy is the interchangeable behaviour.)"],
tip:"Factory aur Strategy aksar saath aate hain — factory strategy chunti hai. Yeh link karna samajh dikhata hai."},
{t:"What is the Decorator pattern? Show how you'd add caching or logging to a repository.",s:0,
a:"A decorator implements the same interface as the object it wraps, adds behaviour before or after delegating to it, and the caller doesn't know the difference. For example, a CachedDistrictRepository implements IDistrictRepository, checks the memory cache first, and calls the real DB2 repository only on a miss. Logging, retry and timing can be added the same way, each in its own small class, without touching the original code. That follows the open-closed principle.",
h:"Decorator = chai mein adrak daalna. Chai (asli repository) wahi, upar se caching/logging ki layer. Asli class ko chhua bhi nahi.",
c:`public class CachedDistrictRepository : IDistrictRepository
{
    private readonly IDistrictRepository _inner;
    private readonly IMemoryCache _cache;
    public CachedDistrictRepository(IDistrictRepository inner, IMemoryCache cache)
    { _inner = inner; _cache = cache; }

    public IReadOnlyList<District> GetByState(int stateId) =>
        _cache.GetOrCreate("districts_" + stateId, e =>
        {
            e.AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(6);
            return _inner.GetByState(stateId);
        });
}`,
f:["How do you register a decorator in ASP.NET Core DI? (Manually with a factory lambda, or a library like Scrutor.)","Decorator vs inheritance? (Composable at run time, no subclass explosion.)"],
tip:"Same interface implement karna aur inner ko call karna — yeh do points decorator ki pehchaan hain."},
{t:"When would you use the Adapter pattern?",s:0,
a:"When existing code expects one interface but the class you have offers a different one, typically a legacy component or third-party SDK. For example, the application expects ISmsSender with SendAsync(mobile, message), but the department's SMS gateway provides a SOAP client with different method names and an XML response. An SmsGatewayAdapter implements ISmsSender and translates calls and responses. The rest of the code stays clean, and swapping providers later means writing a new adapter only.",
h:"Adapter = travel plug converter. Aapka code ek shape ka plug maangta hai, purani service alag shape ki hai. Beech mein adapter class translate karti hai.",
c:`public class SmsGatewayAdapter : ISmsSender
{
    private readonly LegacySmsSoapClient _client;
    public SmsGatewayAdapter(LegacySmsSoapClient client) => _client = client;

    public async Task<bool> SendAsync(string mobile, string message)
    {
        var resp = await _client.PushMessageAsync("91" + mobile, message, "PORTAL");
        return resp.StatusCode == "000";      // translate the vendor's result
    }
}`,
f:["Adapter vs Facade? (Adapter converts one interface; Facade simplifies a whole subsystem.)"],
tip:"Legacy SOAP / payment gateway ka example government project mein bahut natural lagta hai."},
{t:"Explain the Observer pattern and how C# supports it.",s:0,
a:"Observer lets one object, the subject, notify many subscribers when something happens, without knowing who they are. C# supports it directly with events and delegates, and there's also IObservable and IObserver. For example, when an application is approved, an ApplicationApproved event can trigger an SMS, an audit entry and a dashboard update, each in its own handler. The risks are memory leaks when subscribers forget to unsubscribe, and exceptions in one handler affecting others.",
h:"Observer = WhatsApp group. Admin ek message bhejta hai, sab members ko mil jaata hai, admin ko har member ka kaam nahi pata. C# mein event + delegate se hota hai.",
c:`public class ApplicationService
{
    public event EventHandler<int> Approved;

    public void Approve(int appId)
    {
        // ... update DB
        Approved?.Invoke(this, appId);      // notify subscribers
    }
}
service.Approved += (s, id) => _sms.Notify(id);
service.Approved += (s, id) => _audit.Log("Approved", id);`,
f:["How can events cause memory leaks? (Publisher holds a reference to subscribers.)","What's MediatR's notification feature? (In-process publish/subscribe.)"],
tip:"Memory leak (unsubscribe bhoolna) ka risk batana practical maturity dikhata hai."},
{t:"What is the Builder pattern? Where have you seen it in .NET?",s:0,
a:"Builder constructs a complex object step by step, often with a fluent API, so you avoid constructors with many optional parameters. .NET uses it widely: StringBuilder, WebApplication.CreateBuilder, the configuration builder, and DbContextOptionsBuilder. I find it most useful in tests: a test data builder like new ApplicationBuilder().WithStatus(\"Pending\").ForDistrict(5).Build() gives valid defaults and lets each test override only what matters, which keeps tests short and readable.",
h:"Builder = Subway sandwich order: bread chuno, phir sabzi, phir sauce, aakhir mein Build. Bahut saare optional parameters wale constructor se bachata hai.",
c:`public class ApplicationBuilder
{
    private string _status = "Submitted";
    private int _districtId = 1;
    public ApplicationBuilder WithStatus(string s) { _status = s; return this; }
    public ApplicationBuilder ForDistrict(int id) { _districtId = id; return this; }
    public Application Build() => new Application { Status = _status, DistrictId = _districtId };
}

var app = new ApplicationBuilder().WithStatus("Pending").Build();`,
f:["What is a telescoping constructor? (Many overloads with growing parameter lists.)"],
tip:"Test data builder ka example dena rare hai aur interviewer ko achha lagta hai."},
{t:"A junior adds an interface, factory and strategy for a feature that has one simple rule. How do you review it?",s:1,
a:"I'd appreciate the intent but point to KISS and YAGNI: patterns have a cost in indirection and reading time, and today there's one rule and no sign of more. I'd suggest a simple, well-named method with tests, and say we can extract an interface or strategy when a second variant actually appears, which is cheap if the code is clean. I'd keep the feedback specific and kind, maybe pair for a few minutes, since over-engineering usually comes from wanting to do things right.",
h:"Pattern lagane ki bhi keemat hoti hai. Ek hi rule hai to simple method kaafi hai. Jab doosra variant aaye tab refactor karna aasaan hai. Feedback pyaar se aur specific do.",
f:["When is an interface justified even with one implementation? (For mocking an external dependency like DB or SMS.)"],
tip:"Yeh sawaal judgement aur soft skills dono check karta hai. \"Pattern for pattern's sake\" se bachna senior soch hai."},
{t:"What clean-code practices do you follow for naming, methods and guard clauses?",s:0,
a:"Names should reveal intent: GetPendingApplicationsByDistrict rather than GetData2, booleans like isEligible, no unclear abbreviations. Methods should do one thing at one level of abstraction and be short enough to read without scrolling. I use guard clauses to handle invalid input early and return or throw, instead of nesting the main logic inside several ifs. I also keep parameter lists short, avoid flag arguments that make a method do two things, and write comments for why, not what.",
h:"Naam padh ke kaam samajh aa jaaye. Method ek hi kaam kare. Galat input pe shuru mein hi bahar nikal jao (guard clause), taaki asli logic gehri nesting mein na chhupe.",
c:`// Nested
public void Approve(Application app) {
    if (app != null) {
        if (app.Status == "Pending") {
            if (app.FeePaid) { /* approve */ }
        }
    }
}
// Guard clauses
public void Approve(Application app) {
    if (app == null) throw new ArgumentNullException(nameof(app));
    if (app.Status != "Pending") throw new InvalidOperationException("Only pending applications can be approved.");
    if (!app.FeePaid) throw new InvalidOperationException("Fee not paid.");
    // approve
}`,
f:["What is a flag argument and why avoid it? (bool param switching behaviour; split into two methods.)"],
tip:"Before/after example dikhana sabse convincing hai. Guard clause ka naam zaroor lo."},
{t:"What are magic numbers, and what do DRY, KISS and YAGNI mean in practice?",s:0,
a:"Magic numbers are unexplained literals like 1.1 or status 3 in the code. I replace them with named constants or enums, like CornerPlotSurcharge or ApplicationStatus.Approved, or move business values to configuration or a DB table when they can change. DRY means one source of truth for each piece of knowledge, not just removing similar-looking lines. KISS means prefer the simplest solution that works. YAGNI means don't build features or abstractions until they're needed. These sometimes pull against each other, so judgement matters.",
h:"Code mein seedha 1.1 ya 3 likha ho to koi nahi samjhega — naam do. DRY = ek hi jagah pe sach. KISS = simple. YAGNI = abhi zarurat nahi to mat banao.",
c:`// Before
if (app.StatusId == 3 && area > 500) fee = fee * 1.1m;

// After
private const decimal LargePlotSurcharge = 1.10m;
private const int LargePlotAreaSqm = 500;
if (app.Status == ApplicationStatus.Approved && area > LargePlotAreaSqm)
    fee *= LargePlotSurcharge;`,
f:["Can DRY be overdone? (Yes, forcing unrelated code to share an abstraction couples it.)"],
tip:"Badalne wale business rates config/DB mein — yeh point government fee rules ke liye bahut relevant hai."},
{t:"Which code smells do you look for in a code review?",s:0,
a:"Long methods and god classes that do everything, like a 3,000-line controller. Duplicate code. Long parameter lists. Primitive obsession, such as passing mobile numbers and amounts as plain strings everywhere. Feature envy, where a method uses another class's data more than its own. Shotgun surgery, where one change needs edits in many files. Also swallowed exceptions in empty catch blocks, dead code, commented-out code, and SQL built with string concatenation. Smells aren't always bugs, but they make bugs likely.",
h:"Smell = kuch gadbad lag rahi hai, abhi bug nahi par jaldi banega. Lamba method, sab kuch karne wali class, khaali catch block, string jod ke SQL — yeh sab red flags.",
f:["What is shotgun surgery? (One change requires many small edits across files.)","Why is an empty catch block dangerous? (Hides failures; data silently goes wrong.)"],
tip:"Naam ke saath real example do (\"3000 line ka controller\"). Khaali catch aur SQL concatenation security/reliability angle bhi dikhate hain."},
{t:"You must change a 400-line legacy method with no tests. How do you refactor safely?",s:1,
a:"First I'd write characterization tests that capture the current behaviour, including odd cases, using real inputs from logs or UAT data, even if the behaviour looks wrong. Then I refactor in small steps with the IDE's automated refactorings, like extract method and rename, running the tests after each step and committing often. I keep behaviour changes separate from refactoring commits. If dependencies like DB2 calls or DateTime.Now block testing, I introduce seams such as interfaces first. And I keep the scope to what my change needs.",
h:"Pehle aisi tests likho jo \"abhi jo hota hai\" usko pakad lein (characterization tests). Phir chhote-chhote steps mein refactor, har step ke baad test. Refactor aur behaviour change alag commits mein.",
f:["What is a seam? (A place where you can change behaviour without editing the code, e.g. an injected interface.)","Why separate refactoring and behaviour changes? (Easier review and easier to find what broke.)"],
tip:"\"Characterization test\" shabd aur \"small steps\" — yeh dono bolne se answer professional lagta hai. Poora rewrite suggest karna red flag hai."},
{t:"Unit test vs integration test, and xUnit vs NUnit vs MSTest?",s:0,
a:"A unit test checks one class or method in isolation, with dependencies replaced by test doubles, so it's fast and pinpoints failures. An integration test runs real components together, like the API pipeline with DI and a test database, which catches wiring and SQL issues but is slower. All three frameworks work well. xUnit uses Fact and Theory and creates a new class instance per test, with the constructor as setup. NUnit uses Test and TestCase with SetUp methods. MSTest uses TestMethod and DataRow. I'd follow whatever the solution already uses.",
h:"Unit = ek part akela, baaki sab nakli. Integration = asli parts saath mein. Framework ka fark zyada nahi; xUnit modern .NET mein common hai, team jo use kar rahi hai wahi chalao.",
c:`// xUnit
[Theory]
[InlineData(100, 1000)]
[InlineData(0, 0)]
public void Fee_is_area_times_rate(int area, int expected) { ... }  // ints: attributes can't hold decimals

// NUnit:  [TestCase(100, 1000)]
// MSTest: [DataTestMethod][DataRow(100, 1000)]`,
f:["How does xUnit share setup across tests? (Constructor, IClassFixture, collection fixtures.)","What is the test pyramid? (Many unit, fewer integration, few UI tests.)"],
tip:"Framework ki ladai mein mat pado. Unit vs integration ka purpose clear bolna zyada important hai."},
{t:"What makes a good unit test, and what is the AAA pattern?",s:0,
a:"AAA means Arrange the objects and inputs, Act by calling the method under test once, and Assert the outcome. Good unit tests are fast, independent of each other and of order, repeatable without depending on time, network or a shared database, self-validating with clear asserts, and test one behaviour each. The name should describe the scenario and expected result, like CalculateFee_CornerPlot_AddsTenPercent. I test behaviour through public methods, not private implementation details, so refactoring doesn't break tests.",
h:"Arrange = taiyaari, Act = ek call, Assert = jaanch. Test fast, alag-alag, har baar same result, aur naam se samajh aaye kya check ho raha hai.",
f:["Should you test private methods? (Test them through public behaviour.)","What does FIRST stand for? (Fast, Independent, Repeatable, Self-validating, Timely.)"],
tip:"Test ka naam bhi code quality ka hissa hai — ek achha naam example ke saath bolo."},
{t:"What are test doubles, and how do you use Moq for mocks and stubs?",s:0,
a:"Test doubles replace real dependencies. A dummy is just passed around. A stub returns canned data. A fake has a working but simple implementation, like an in-memory repository. A mock also verifies how it was called. With Moq, Setup with Returns or ReturnsAsync makes it a stub, and Verify checks interactions, for example that the SMS sender was called exactly once after approval. I only verify interactions that matter to the behaviour, otherwise tests become brittle and break on harmless refactors.",
h:"Stub = nakli data dene wala. Mock = check bhi karta hai ki usse kaise bulaya gaya. Fake = chhota working version (in-memory). Har call verify mat karo, warna test har chhote change pe tootega.",
c:`var repo = new Mock<IApplicationRepository>();
repo.Setup(r => r.GetAsync(101))
    .ReturnsAsync(new Application { Id = 101, Status = "Pending", FeePaid = true });
var sms = new Mock<ISmsSender>();

var svc = new ApprovalService(repo.Object, sms.Object);
await svc.ApproveAsync(101);

sms.Verify(s => s.SendAsync(It.IsAny<string>(), It.IsAny<string>()), Times.Once);`,
f:["Can Moq mock a non-virtual method of a concrete class? (No; depend on interfaces or virtual members.)","What does MockBehavior.Strict do? (Throws for any call that wasn't set up.)"],
tip:"Stub vs mock ka fark ek line mein bolo. Over-verification se brittle tests — yeh experienced line hai."},
{t:"A test for an async method passes even when the code throws. What's wrong?",s:1,
a:"Usually the test isn't awaiting the async call: it's declared async void, or the Task returned by the method isn't awaited, so the exception happens after the test has already finished. Test methods for async code should be async Task and await the call; xUnit, NUnit and MSTest all support that. To assert exceptions, use await Assert.ThrowsAsync. Also avoid .Result or .Wait() in tests, which can deadlock or wrap exceptions in AggregateException.",
h:"Test ne Task ka intezaar hi nahi kiya, isliye exception test khatam hone ke baad aaya. Test ko async Task banao aur await karo. Exception check ke liye Assert.ThrowsAsync.",
c:`// Wrong: exception escapes after the test ends
[Fact]
public async void Approve_throws_when_fee_unpaid() { svc.ApproveAsync(5); }

// Right
[Fact]
public async Task Approve_throws_when_fee_unpaid()
{
    await Assert.ThrowsAsync<InvalidOperationException>(() => svc.ApproveAsync(5));
}`,
f:["How do you mock an async method in Moq? (ReturnsAsync / ThrowsAsync.)","Why avoid async void in general? (Exceptions can't be caught by the caller.)"],
tip:"async void ka problem Day 6 se link karo — consistency dikhti hai."},
{t:"A method uses DateTime.Now and a static DB helper, so you can't unit test it. How do you fix that?",s:1,
a:"Both are hidden dependencies. I'd inject them: replace DateTime.Now with an abstraction, either a small IClock interface or TimeProvider, which is built in from .NET 8, and replace the static DB helper with an injected repository interface. Then tests pass a fixed time and a mocked repository. In legacy code where I can't change all callers at once, I add a constructor overload or a default implementation so existing code keeps working while new tests use the seam.",
h:"DateTime.Now aur static helper chhupi hui dependencies hain. Inko constructor se inject karo (IClock / TimeProvider, IRepository). Test mein fixed date aur nakli repository de do.",
c:`public interface IClock { DateTime Now { get; } }
public class SystemClock : IClock { public DateTime Now => DateTime.Now; }

public class LateFeeService
{
    private readonly IClock _clock;
    public LateFeeService(IClock clock) => _clock = clock;
    public bool IsLate(DateTime dueDate) => _clock.Now.Date > dueDate.Date;
}
// Test: new LateFeeService(new FixedClock(new DateTime(2026, 4, 1)))`,
f:["Which .NET version added TimeProvider? (.NET 8.)","How do you test code that reads configuration? (Inject IOptions or build an in-memory configuration.)"],
tip:"Version detail (TimeProvider .NET 8) sahi bolo. Legacy ke liye IClock approach hamesha safe hai."},
{t:"How do you write integration tests for an ASP.NET Core API with WebApplicationFactory?",s:0,
a:"WebApplicationFactory, from the Microsoft.AspNetCore.Mvc.Testing package, starts the real app in memory with its middleware, routing, DI and filters, and gives an HttpClient to call endpoints. In WithWebHostBuilder I override services, for example replacing the real database with a test database or replacing the SMS sender with a fake. Then tests send real HTTP requests and assert status codes and JSON. This catches routing, model binding, auth and serialization issues that unit tests miss. For classic MVC 5 there's no direct equivalent, so tests are more service and DB-level.",
h:"WebApplicationFactory app ko memory mein asli tarah chala deta hai. Sirf DB/SMS jaise bahar ke parts badal do, baaki sab real. HTTP request bhejo aur response check karo.",
c:`public class ApplicationApiTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _client;
    public ApplicationApiTests(WebApplicationFactory<Program> factory)
    {
        _client = factory.WithWebHostBuilder(b => b.ConfigureServices(s =>
        {
            s.AddSingleton<ISmsSender, FakeSmsSender>();   // later registration wins
        })).CreateClient();
    }

    [Fact]
    public async Task Get_unknown_application_returns_404()
    {
        var res = await _client.GetAsync("/api/applications/999999");
        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }
}`,
f:["Why does Program need to be visible to the test project? (Top-level Program is internal; add public partial class Program or InternalsVisibleTo.)","Real DB or in-memory provider for integration tests? (Prefer a real test DB of the same engine; in-memory hides SQL differences.)"],
tip:"MVC 5 mein yeh nahi hai — yeh honesty se bolna achha hai. In-memory DB vs real DB ka trade-off bhi bolo."},
{t:"The project has 85% code coverage but bugs still reach production. How do you explain that?",s:1,
a:"Coverage only measures which lines ran during tests, not whether the tests checked the right things. Tests may have weak or no assertions, cover easy paths but not edge cases like nulls, boundaries and concurrency, or mock so much that real SQL and configuration are never exercised. I'd look at the escaped bugs and add tests for those cases, add integration tests for DB and API layers, review assertion quality, and use coverage to find untested risky code, not as a target number.",
h:"Coverage batata hai line chali, yeh nahi ki sahi check hui. Bina assert ke test bhi coverage badhata hai. Jo bugs prod mein gaye unke liye test likho aur integration tests jodo.",
f:["Branch coverage vs line coverage? (Branch checks both sides of each condition.)","What is mutation testing? (Changes code deliberately to see if tests catch it.)"],
tip:"\"Coverage is a tool, not a target\" — yeh line yaad rakho. Escaped bugs se seekhna practical approach hai."}
],
coding:[
{t:"C75 · Unit test a FeeCalculator service with xUnit + Moq",p:"<code>FeeCalculator.CalculateAsync(plotType, areaSqm, isCorner)</code> gets the rate per sq. m. from <code>IFeeRepository.GetRateAsync(plotType)</code>. Fee = area × rate, +10% for corner plots, rounded to 2 decimals. Throw <code>ArgumentOutOfRangeException</code> for area ≤ 0 and <code>InvalidOperationException</code> if no rate exists. Write the service and xUnit tests that mock the repository.",hint:"Repository ko mock karo (ReturnsAsync). Har rule ka ek test: normal, corner, invalid area, missing rate. Invalid area pe repository call hi nahi honi chahiye.",
sol:{code:`public interface IFeeRepository { Task<decimal?> GetRateAsync(string plotType); }

public class FeeCalculator
{
    private const decimal CornerSurcharge = 1.10m;
    private readonly IFeeRepository _repo;
    public FeeCalculator(IFeeRepository repo) => _repo = repo;

    public async Task<decimal> CalculateAsync(string plotType, decimal areaSqm, bool isCorner)
    {
        if (areaSqm <= 0) throw new ArgumentOutOfRangeException(nameof(areaSqm));
        var rate = await _repo.GetRateAsync(plotType)
                   ?? throw new InvalidOperationException("No rate for " + plotType);
        var fee = areaSqm * rate;
        if (isCorner) fee *= CornerSurcharge;
        return Math.Round(fee, 2, MidpointRounding.AwayFromZero);
    }
}

public class FeeCalculatorTests
{
    private readonly Mock<IFeeRepository> _repo = new Mock<IFeeRepository>();
    private FeeCalculator Sut() => new FeeCalculator(_repo.Object);

    public static TheoryData<bool, decimal> FeeCases => new TheoryData<bool, decimal>
    {
        { false, 20000.00m },
        { true,  22000.00m }
    };

    [Theory]
    [MemberData(nameof(FeeCases))]
    public async Task Calculates_fee_with_corner_surcharge(bool isCorner, decimal expected)
    {
        _repo.Setup(r => r.GetRateAsync("RES")).ReturnsAsync(100m);       // Arrange
        var fee = await Sut().CalculateAsync("RES", 200m, isCorner);       // Act
        Assert.Equal(expected, fee);                                       // Assert
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-5)]
    public async Task Invalid_area_throws_and_skips_repository(int area)
    {
        await Assert.ThrowsAsync<ArgumentOutOfRangeException>(
            () => Sut().CalculateAsync("RES", area, false));
        _repo.Verify(r => r.GetRateAsync(It.IsAny<string>()), Times.Never);
    }

    [Fact]
    public async Task Missing_rate_throws()
    {
        _repo.Setup(r => r.GetRateAsync("XYZ")).ReturnsAsync((decimal?)null);
        await Assert.ThrowsAsync<InvalidOperationException>(
            () => Sut().CalculateAsync("XYZ", 100m, false));
    }
}`,expl:"<p><b>Complexity:</b> each test is O(1) and runs in milliseconds because no database is touched.</p><p><b>Common mistakes:</b> <code>async void</code> tests, using <code>double</code> for money, putting decimals in <code>InlineData</code> (attributes can't hold decimal constants, hence <code>TheoryData</code> + <code>MemberData</code> here), asserting on mock calls that don't matter, and one giant test that checks everything.</p><p><b>How to present:</b> name the rules first, then map one test per rule, and point out the AAA comments and the <code>Times.Never</code> check proving validation happens before the DB call.</p><p class=\"note\">Hinglish: DB ki jagah nakli repository jo 100 rate deti hai. Har rule ka apna chhota test — normal, corner, galat area, rate missing.</p>"}},
{t:"C76 · Refactor a long method into clean smaller methods",p:"Refactor this method: <code>public string Process(int id)</code> loads an application with inline ADO.NET, checks status with nested ifs, calculates fee with magic numbers (<code>1.1</code>, <code>500</code>, status <code>2</code>), updates the DB, sends SMS inside a try with an empty catch, and returns <code>\"OK\"</code> or <code>\"ERR\"</code>. Show before (short) and after.",hint:"Guard clauses, named constants, ek method = ek kaam, dependencies inject karo, empty catch hatao (log karo), string result ki jagah exception ya result object.",
sol:{code:`// BEFORE (abridged)
public string Process(int id) {
    var con = new DB2Connection(cs); con.Open();
    // ... 40 lines of SELECT + mapping ...
    if (app != null) {
        if (app.StatusId == 2) {
            decimal fee = app.Area * app.Rate;
            if (app.Area > 500) fee = fee * 1.1m;
            // ... UPDATE ...
            try { sms.Send(app.Mobile, "Approved"); } catch { }
            return "OK";
        }
    }
    return "ERR";
}

// AFTER
public class ApprovalService
{
    private const decimal LargePlotSurcharge = 1.10m;
    private const decimal LargePlotAreaSqm = 500m;
    private readonly IApplicationRepository _repo;
    private readonly ISmsSender _sms;
    private readonly ILogger<ApprovalService> _log;

    public ApprovalService(IApplicationRepository repo, ISmsSender sms, ILogger<ApprovalService> log)
    { _repo = repo; _sms = sms; _log = log; }

    public async Task ApproveAsync(int applicationId)
    {
        var app = await _repo.GetAsync(applicationId)
                  ?? throw new NotFoundException("Application " + applicationId);
        EnsureCanBeApproved(app);
        app.Fee = CalculateFee(app.AreaSqm, app.RatePerSqm);
        app.Status = ApplicationStatus.Approved;
        await _repo.UpdateAsync(app);
        await NotifyApplicantAsync(app);
    }

    private static void EnsureCanBeApproved(Application app)
    {
        if (app.Status != ApplicationStatus.Verified)
            throw new InvalidOperationException("Only verified applications can be approved.");
    }

    private static decimal CalculateFee(decimal area, decimal rate)
    {
        var fee = area * rate;
        return area > LargePlotAreaSqm ? fee * LargePlotSurcharge : fee;
    }

    private async Task NotifyApplicantAsync(Application app)
    {
        try { await _sms.SendAsync(app.Mobile, "Your application is approved."); }
        catch (Exception ex)
        {   // SMS failure must not undo the approval, but it must be visible
            _log.LogWarning(ex, "SMS failed for application {Id}", app.Id);
        }
    }
}`,expl:"<p><b>What changed:</b> data access moved to a repository (testable, parameterised in one place), nested ifs became a guard method, magic numbers became named constants and the status became an enum, the fee rule is a small pure method that's trivial to unit test, and the empty catch now logs. The \"OK\"/\"ERR\" string became exceptions the controller can map to messages.</p><p><b>Common mistakes:</b> changing behaviour while refactoring (e.g. quietly fixing the status rule), refactoring without tests first, and splitting into many tiny methods with vague names.</p><p><b>How to present:</b> \"First I'd pin current behaviour with tests, then extract step by step: guard, calculation, persistence, notification. Each method now has one reason to change.\" If the DB update and SMS must be consistent, mention an outbox table as a next step.</p><p class=\"note\">Hinglish: Ek lambi kahani ko chhote chapters mein todo — har chapter ka naam batata hai usme kya hai. Khaali catch hata ke log karo, taaki failure chhupe nahi.</p>"}}],
sql:{schema:`-- DB2
CREATE TABLE APPLICANT (
  APPLICANT_ID   INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APPLICANT_NAME VARCHAR(100) NOT NULL,
  MOBILE         CHAR(10)
);
CREATE TABLE APPLICATION (
  APP_ID       INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APPLICANT_ID INTEGER NOT NULL REFERENCES APPLICANT(APPLICANT_ID),
  STATUS       VARCHAR(20) NOT NULL,
  SUBMITTED_ON TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP
);
CREATE TABLE PAYMENT (
  PAYMENT_ID INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APP_ID     INTEGER NOT NULL REFERENCES APPLICATION(APP_ID),
  AMOUNT     DECIMAL(12,2) NOT NULL,
  PAID_ON    DATE
);
-- migration pair used in S76
CREATE TABLE PAYMENT_OLD (PAYMENT_ID INTEGER NOT NULL PRIMARY KEY, APP_ID INTEGER, AMOUNT DECIMAL(12,2), PAID_ON DATE);
CREATE TABLE PAYMENT_NEW (PAYMENT_ID INTEGER NOT NULL PRIMARY KEY, APP_ID INTEGER, AMOUNT DECIMAL(12,2), PAID_ON DATE);`,
items:[
{t:"S75 · Test data setup and cleanup scripts for integration tests",p:"Integration tests need one applicant, two applications (Pending, Approved) and one payment. Write a <b>setup</b> script that inserts them in the right order and returns the generated IDs, and a <b>cleanup</b> script that removes only test data, in the right order, so tests can be re-run on a shared test database.",
sol:{code:`-- DB2 · SETUP: mark test rows with a recognisable prefix
SELECT APPLICANT_ID FROM FINAL TABLE (
  INSERT INTO APPLICANT (APPLICANT_NAME, MOBILE)
  VALUES ('ZZTEST_Applicant_1', '9000000001')
);                                     -- returns the identity value, e.g. :aid

SELECT APP_ID, STATUS FROM FINAL TABLE (
  INSERT INTO APPLICATION (APPLICANT_ID, STATUS)
  VALUES (?, 'PENDING'), (?, 'APPROVED')      -- both ? = :aid
);

INSERT INTO PAYMENT (APP_ID, AMOUNT, PAID_ON)
VALUES (?, 2500.00, CURRENT DATE);             -- ? = APP_ID of the APPROVED row
COMMIT;

-- DB2 · CLEANUP: children first, parents last (FK order)
DELETE FROM PAYMENT
WHERE APP_ID IN (SELECT A.APP_ID FROM APPLICATION A
                 JOIN APPLICANT P ON P.APPLICANT_ID = A.APPLICANT_ID
                 WHERE P.APPLICANT_NAME LIKE 'ZZTEST!_%' ESCAPE '!');
DELETE FROM APPLICATION
WHERE APPLICANT_ID IN (SELECT APPLICANT_ID FROM APPLICANT
                       WHERE APPLICANT_NAME LIKE 'ZZTEST!_%' ESCAPE '!');
DELETE FROM APPLICANT WHERE APPLICANT_NAME LIKE 'ZZTEST!_%' ESCAPE '!';
COMMIT;`,expl:"<p><b>Approach:</b> <code>SELECT … FROM FINAL TABLE (INSERT …)</code> is a DB2 feature that returns generated identity values from the insert itself (similar to SQL Server's OUTPUT or Oracle's RETURNING), so the test code gets the real IDs. Inserts go parent → child; deletes go child → parent to avoid SQLCODE -530/-532 FK errors.</p><p><b>Isolation:</b> a clear marker (prefix, or better a TEST_RUN_ID column) means cleanup never touches other data. Run cleanup both before and after the suite so a crashed run doesn't break the next one. Alternatively, wrap each test in a transaction and roll back, but that doesn't work when the code under test commits on its own connection.</p><p><b>Escaping:</b> <code>_</code> is a LIKE wildcard, hence <code>ESCAPE '!'</code>. Never run these scripts against production; guard with a check on the database name.</p><p class=\"note\">Hinglish: Test data pe ek pehchaan ka thappa lagao (ZZTEST_). Daalte waqt pehle parent, hataate waqt pehle child. FINAL TABLE se naye ID turant mil jaate hain.</p>"}},
{t:"S76 · Verify a migration: row counts and checksums match",p:"Payments were migrated from <code>PAYMENT_OLD</code> to <code>PAYMENT_NEW</code>. Write queries that prove the migration is correct: total row counts, amount totals (overall and per month), and the exact rows that are missing or different on either side.",
sol:{code:`-- DB2 · 1. Counts and aggregate checksums side by side
SELECT 'OLD' AS SRC, COUNT(*) AS ROWS_CNT, SUM(AMOUNT) AS TOTAL_AMT,
       COUNT(DISTINCT APP_ID) AS APPS, MIN(PAID_ON) AS FIRST_DT, MAX(PAID_ON) AS LAST_DT
FROM PAYMENT_OLD
UNION ALL
SELECT 'NEW', COUNT(*), SUM(AMOUNT), COUNT(DISTINCT APP_ID), MIN(PAID_ON), MAX(PAID_ON)
FROM PAYMENT_NEW;

-- DB2 · 2. Per-month totals that don't match
SELECT COALESCE(O.YM, N.YM) AS YM, O.CNT AS OLD_CNT, N.CNT AS NEW_CNT,
       O.AMT AS OLD_AMT, N.AMT AS NEW_AMT
FROM (SELECT YEAR(PAID_ON) * 100 + MONTH(PAID_ON) AS YM, COUNT(*) CNT, SUM(AMOUNT) AMT
      FROM PAYMENT_OLD GROUP BY YEAR(PAID_ON) * 100 + MONTH(PAID_ON)) O
FULL OUTER JOIN
     (SELECT YEAR(PAID_ON) * 100 + MONTH(PAID_ON) AS YM, COUNT(*) CNT, SUM(AMOUNT) AMT
      FROM PAYMENT_NEW GROUP BY YEAR(PAID_ON) * 100 + MONTH(PAID_ON)) N
  ON O.YM = N.YM
WHERE O.CNT IS DISTINCT FROM N.CNT OR O.AMT IS DISTINCT FROM N.AMT;

-- DB2 · 3. Exact row differences, both directions
SELECT 'MISSING_IN_NEW' AS ISSUE, T.* FROM (
  SELECT PAYMENT_ID, APP_ID, AMOUNT, PAID_ON FROM PAYMENT_OLD
  EXCEPT
  SELECT PAYMENT_ID, APP_ID, AMOUNT, PAID_ON FROM PAYMENT_NEW) T
UNION ALL
SELECT 'EXTRA_OR_CHANGED_IN_NEW', T.* FROM (
  SELECT PAYMENT_ID, APP_ID, AMOUNT, PAID_ON FROM PAYMENT_NEW
  EXCEPT
  SELECT PAYMENT_ID, APP_ID, AMOUNT, PAID_ON FROM PAYMENT_OLD) T;`,expl:"<p><b>Approach:</b> start cheap (counts and sums), narrow down by month to find where totals differ, then use EXCEPT in both directions for the exact rows. A changed row appears in both directions; a missing one appears only in the first.</p><p><b>NULLs:</b> EXCEPT treats NULLs as equal, which is what you want for comparison. In the month query, <code>IS DISTINCT FROM</code> (DB2 LUW 9.7+) handles a month present on only one side; NULL PAID_ON rows group together under a NULL month. SUM ignores NULL amounts, so also compare <code>COUNT(AMOUNT)</code> if amounts can be NULL.</p><p><b>Performance:</b> EXCEPT sorts both tables; on very large tables run it per month or per ID range. Save the results as migration evidence for sign-off.</p><p class=\"note\">Hinglish: Pehle ginti aur total milao, phir mahine ke hisaab se dekho kahan fark hai, phir EXCEPT se exact rows nikaalo — dono taraf se.</p>"}}]},
yourTurn:["Why is Lazy<T> preferred over double-checked locking for a Singleton?","What's the difference between a stub and a mock? Give a Moq example of each.","Name three code smells and the refactoring you'd apply to each.","When would you choose a Decorator over adding an if-statement inside the existing class?","Scenario: a unit test passes on your machine but fails on the build server every morning before 5:30 AM. What's the likely cause and fix?"],
yourTurnAns:["Lazy<T> is thread-safe by default (ExecutionAndPublication mode) and simple to read; hand-written double-checked locking is easy to get wrong (missing volatile, wrong lock object) and adds code to maintain.","A stub just returns data: repo.Setup(r => r.GetAsync(1)).ReturnsAsync(app). A mock is also verified: sms.Verify(s => s.SendAsync(It.IsAny<string>(), It.IsAny<string>()), Times.Once).","Long method → extract method; magic numbers → named constants or enum; duplicated code → extract a shared method or class (others: god class → split by responsibility, empty catch → log or handle).","When the behaviour is a cross-cutting addition (caching, logging, retry) that can be turned on or off or combined, and you don't want to modify or retest a class that already works (open-closed principle).","The test depends on the current date/time and the build server runs in UTC (5:30 AM IST is midnight UTC), so the \"today\" date differs. Inject a clock (IClock or TimeProvider) and use a fixed time in the test."],
revision:["Patterns: creational (Singleton, Factory, Builder), structural (Adapter, Decorator), behavioural (Strategy, Observer).","Thread-safe Singleton: sealed class + private ctor + static Lazy<T>; in ASP.NET Core prefer AddSingleton.","Decorator wraps the same interface to add caching/logging without touching the original.","Adapter translates a legacy or vendor API into the interface your code expects.","Don't add patterns for one simple rule: KISS and YAGNI.","Clean code: intention-revealing names, small methods, guard clauses, no magic numbers, no empty catch.","Refactor legacy safely: characterization tests first, small steps, separate behaviour changes.","Unit tests: AAA, fast, isolated, one behaviour each; async tests return Task.","Stub returns data, mock is verified; don't over-verify.","Coverage shows what ran, not what was checked."]};
