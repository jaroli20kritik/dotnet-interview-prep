/* Day 3 */
DAYS[3]={title:"Encapsulation, access modifiers, static, sealed",week:"Week 1 · C# Fundamentals",
chips:["Encapsulation","Access modifiers","Properties & init","Indexers","static members & classes","Partial & extension methods"],
concepts:`
<h2>Day 2 recap (2 minute)</h2>
<ul><li>Overloading = compile-time, overriding (virtual + override) = run-time polymorphism.</li><li><code>override</code> mein object ka type jeet-ta hai, <code>new</code> mein reference ka type.</li><li>Shared code ho to abstract class, sirf capability/contract ho to interface.</li><li>Lambi if-else type pe → Strategy pattern; deep hierarchy ki jagah composition.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Encapsulation</h3>
<p>Encapsulation ka matlab sirf field ko <code>private</code> karna nahi hai. Asli matlab hai object apne <b>rules (invariants)</b> khud protect kare. Bahar wala seedha <code>Status = "Approved"</code> na kar sake, use <code>Approve()</code> method bulana pade jo check kare ki fee paid hai ya nahi.</p>
<p><b>Analogy:</b> Bank ka locker. Aap andar haath nahi daal sakte; counter pe form bharte ho, staff verify karta hai, tab locker khulta hai. Counter = public method, locker = private state.</p>
<h3>Access modifiers</h3>
<ul><li><code>public</code> — sab jagah. <code>private</code> — sirf usi class (type) mein.</li><li><code>protected</code> — class + uske derived classes. <code>internal</code> — sirf usi assembly (DLL) mein.</li><li><code>protected internal</code> — same assembly <b>YA</b> derived class (union). <code>private protected</code> (C# 7.2) — same assembly <b>AUR</b> derived class (intersection).</li></ul>
<p>Default: top-level class = <code>internal</code>, class members = <code>private</code>.</p>
<h3>Properties</h3>
<p>Property = field ke aage ek gatekeeper. Auto-property <code>{ get; set; }</code>, read-only <code>{ get; }</code>, <code>private set</code>, <code>init</code> (C# 9: sirf object banate waqt set), aur computed property <code>=&gt; FirstName + " " + LastName</code> jo store nahi hoti, har baar calculate hoti hai.</p>
<h3>static</h3>
<p><code>static</code> member object ka nahi, <b>class ka</b> hota hai — ek hi copy, sab users ke liye shared. Web app mein yeh bahut important hai: static field = saare requests aur saare users ke beech shared. Static class (jaise helper/utility) ka object nahi banta, woh implicitly sealed aur abstract hoti hai.</p>
<h3>Partial aur extension methods</h3>
<p><code>partial class</code> ek class ko kai files mein baant deta hai — generated code (EDMX, designer files) ek file mein, aapka code doosri mein. Extension method ek static class ka static method hai jiska pehla parameter <code>this</code> se shuru hota hai; isse aap kisi existing type (jaise <code>string</code>) pe naya method "chipka" sakte ho bina uska source badle.</p>`,
qa:[
{t:"What is encapsulation really about, beyond making fields private?",s:0,
a:"Encapsulation means an object owns its state and protects its invariants. Private fields are only the mechanism. The real goal is that callers can't put the object into an invalid state: they go through methods or properties that validate input and enforce business rules. That keeps rules in one place, so when a rule changes I change one class instead of hunting through every controller that used to set the field directly.",
h:"Private field sirf taala hai, asli cheez hai rules. Agar koi bhi Status ko kuch bhi set kar sakta hai, to encapsulation nahi hai, chahe property ho. Object khud decide kare ki kaunsa change valid hai.",
f:["What is an invariant? (A rule that must always hold, e.g. balance never negative.)","Is a class with only public get/set properties encapsulated? (Barely — it's an anemic model.)"],
tip:"Fresher answer hota hai \"data hiding\". 4–5 saal wala bolta hai \"protect invariants, keep rules in one place\"."},
{t:"Explain all the access modifiers, including protected internal and private protected.",s:0,
a:"public is visible everywhere and private only inside the containing type. protected adds derived classes, and internal means anywhere in the same assembly. protected internal is the union: same assembly or any derived class, even in another assembly. private protected, added in C# 7.2, is the intersection: only derived classes that are also in the same assembly. I use private protected when I want a base-class hook for my own subclasses without exposing it to outside libraries.",
h:"protected internal = \"ya to ghar ka ho, ya bachcha ho\" (OR). private protected = \"ghar ka bhi ho AUR bachcha bhi ho\" (AND). Yahi ek line yaad rakho.",
c:`public class BaseService {
    protected internal void A() { }  // same assembly OR derived (anywhere)
    private protected  void B() { }  // same assembly AND derived
}
// In another assembly:
class Ext : BaseService {
    void Test() { A(); /* OK */  /* B(); compile error */ }
}`,
f:["What are the default modifiers for a class and its members? (internal, private)","Can you reduce accessibility when overriding? (No, it must match.)"],
tip:"Union vs intersection wali line bolo — interviewer isi confusion ko check karta hai."},
{t:"Why expose properties instead of public fields?",s:0,
a:"A property gives me a place to add validation, lazy loading, change notification or logging later without changing the public contract. Changing a public field to a property later is a binary-breaking change, so every dependent assembly must recompile. Many frameworks, such as model binding, data annotations, serializers and data binding, work with properties rather than fields. Properties also allow different access on get and set, like a public getter with a private setter.",
h:"Field = khula darwaza. Property = darwaza jisme baad mein guard bitha sakte ho, bina ghar ka naksha badle. MVC model binding bhi properties pe hi kaam karta hai.",
c:`public class Applicant {
    private string _mobile;
    public string Mobile {
        get => _mobile;
        set {
            if (value == null || value.Length != 10) throw new ArgumentException("Invalid mobile");
            _mobile = value;
        }
    }
}`,
f:["Does MVC model binding bind public fields? (No, it binds public settable properties.)","Should a getter throw exceptions? (Avoid it; getters should be cheap and safe.)"],
tip:"\"Binary-breaking change\" aur \"model binding\" — dono points practical experience dikhate hain."},
{t:"Explain auto, read-only, init-only, required and computed properties.",s:0,
a:"An auto-property lets the compiler generate the backing field. A get-only auto-property can be set only in the constructor or an initializer. An init accessor, from C# 9, can be set in an object initializer but not afterwards, which is great for immutable DTOs. The required modifier, from C# 11, forces callers to set the property in the initializer. A computed property has no backing field and calculates its value on every read.",
h:"init = \"sirf janm ke waqt naam rakh sakte ho, baad mein nahi\". Computed property = koi store nahi, har baar formula chalta hai, jaise FullName.",
c:`public class ApplicantDto {
    public int Id { get; }                       // set in constructor only
    public string FirstName { get; init; }       // C# 9
    public required string LastName { get; init; } // C# 11
    public string FullName => FirstName + " " + LastName; // computed
    public DateTime CreatedOn { get; private set; } = DateTime.Now;
    public ApplicantDto(int id) => Id = id;
}
var a = new ApplicantDto(1) { FirstName = "Ravi", LastName = "Sharma" };
// a.FirstName = "X";  // compile error: init-only`,
f:["Can you use init on .NET Framework 4.8? (Not officially; it needs C# 9 and an IsExternalInit type, so treat it as .NET 5+.)","Is a computed property serialized? (By default yes in most serializers, as it has a getter.)"],
tip:"Version bolna zaroori hai: init C# 9, required C# 11. Legacy MVC 5 project mein yeh available nahi maana jaata."},
{t:"Your Application entity has public setters, and Status is being set to Approved from five places, sometimes without payment. How do you fix it?",s:1,
a:"I'd make the setter private and move the transition into a method on the entity, such as Approve, which checks the rules: the fee must be paid and the current status must be UnderReview. All five places then call that method, so the rule lives in one place. Invalid transitions throw a clear domain exception. I'd also add unit tests for the allowed and blocked transitions, and search the code for direct database updates that bypass the entity.",
h:"Har jagah se Status set ho raha hai, to rule bhi har jagah likhna padega, aur koi ek jagah bhool jayega. Setter private karo, Approve() method banao jisme check ho. Ab galat kaam karna hi mushkil hai.",
c:`public class Application {
    public string Status { get; private set; } = "Submitted";
    public bool FeePaid { get; private set; }

    public void MarkFeePaid() => FeePaid = true;

    public void Approve() {
        if (!FeePaid) throw new InvalidOperationException("Fee not paid");
        if (Status != "UnderReview") throw new InvalidOperationException("Invalid state: " + Status);
        Status = "Approved";
    }
}`,
f:["Would you use an enum instead of strings for status? (Yes.)","How does EF handle private setters? (EF6 and EF Core can map them.)"],
tip:"Yeh real-world encapsulation sawaal hai. \"Rules ek jagah\" aur \"invalid state impossible\" bolo."},
{t:"A class exposes public List<Document> Documents { get; }. A caller does app.Documents.Clear() and data is lost. What's wrong?",s:1,
a:"A get-only property only stops the reference from being replaced. The list itself is still mutable, so any caller can add, remove or clear items and bypass validation. I'd keep a private List and expose IReadOnlyList or IReadOnlyCollection, or wrap it with AsReadOnly, and add methods like AddDocument that enforce rules such as a maximum count or allowed file types. Note that a read-only view is still live: it reflects changes made through the owning class.",
h:"get-only ka matlab hai doosri list assign nahi kar sakte, lekin list ke andar tod-phod abhi bhi ho sakti hai. Private list rakho, bahar sirf read-only view do, aur add karne ka apna method banao.",
c:`public class Application {
    private readonly List<Document> _documents = new List<Document>();
    public IReadOnlyList<Document> Documents => _documents.AsReadOnly();

    public void AddDocument(Document d) {
        if (_documents.Count >= 5) throw new InvalidOperationException("Max 5 documents");
        _documents.Add(d);
    }
}`,
f:["Can a caller cast IReadOnlyList back to List? (If you return the list itself, yes — that's why AsReadOnly is safer.)","Is ReadOnlyCollection immutable? (No, it's a read-only wrapper over a mutable list.)"],
tip:"Bahut log sochte hain { get; } se collection safe ho gaya. Yeh trap pakadna senior-level samajh hai."},
{t:"What is an indexer, and when would you write one?",s:0,
a:"An indexer lets an object be accessed with square brackets, like an array, using the this keyword with parameters. It can be overloaded by parameter type, for example by int position and by string key. I'd write one for a class that naturally wraps a collection, such as a settings bag or a form with fields looked up by name. I keep indexers simple and fast, because callers expect array-like cost.",
h:"Indexer se object ko array jaisa use kar sakte ho: form[\"Mobile\"]. Andar aap dictionary ya list rakhte ho, bahar se seedha bracket syntax milta hai.",
c:`public class FormData {
    private readonly Dictionary<string, string> _fields =
        new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
    public string this[string name] {
        get => _fields.TryGetValue(name, out var v) ? v : null;
        set => _fields[name] = value;
    }
}
var form = new FormData();
form["Mobile"] = "9876543210";
Console.WriteLine(form["mobile"]);  // 9876543210`,
f:["Can indexers be static? (No.)","Indexer vs property? (Indexer has parameters and no name; you access it via this[...].)"],
tip:"Real example do (FormData, Settings). Sirf definition se kaam nahi chalega."},
{t:"What are static members and static classes? When do you use them?",s:0,
a:"A static member belongs to the type, not to an instance, so there's one copy shared by all callers. A static class can contain only static members, can't be instantiated or inherited, and is implicitly abstract and sealed. I use static for pure, stateless helpers, such as formatting, parsing or extension methods, and for constants. I avoid static mutable state in web apps, because it's shared across all requests and users and needs thread safety.",
h:"Static = ek hi copy, sabki common. Stateless helper ke liye perfect. Lekin web app mein static variable mein data rakha to woh saare users mein share hoga, wahi bug ka source banta hai.",
c:`public static class DateHelper {
    public static string ToIndianFormat(DateTime d) => d.ToString("dd-MM-yyyy");
}
public class Counter {
    public static int Total;   // shared by all instances
    public int Mine;           // per instance
}`,
f:["Can a static class have a constructor? (Only a static one.)","Can a static class implement an interface? (No.)"],
tip:"\"Static = shared across requests\" — web context mein yeh line zaroor bolo."},
{t:"Users sometimes see another applicant's data after login. You find a static field CurrentApplicant in a helper class. Explain the bug and the fix.",s:1,
a:"A static field is shared by the whole application domain, so every request from every user reads and writes the same variable. When two users are active at once, one request overwrites it and the other displays the wrong applicant. It's also a race condition, not just a logic error. The fix is to keep per-user data in per-request or per-user storage: Session, claims from authentication, or values passed through method parameters or a scoped service. Then I'd search for other static mutable fields.",
h:"Static field = poore app ka ek hi notice board. User A ne naam likha, user B ne mita ke apna likh diya, ab A ko B ka data dikh raha hai. Per-user data ko Session, claims ya parameters mein rakho, static mein kabhi nahi.",
c:`// BUG
public static class AppContext {
    public static Applicant CurrentApplicant;   // shared by ALL users
}

// FIX (MVC 5): per user
Session["ApplicantId"] = applicant.Id;
// or read from the authenticated user
var userId = User.Identity.GetUserId();`,
f:["Is this bug reproducible on a developer machine? (Rarely — it needs concurrent users, so it shows up under load.)","Where is static safe in a web app? (Immutable data, caches built with thread-safe types, pure functions.)"],
tip:"Yeh classic production bug hai. \"Shared across all users + race condition\" dono bolo, aur fix mein Session/claims."},
{t:"Static class vs singleton: which would you choose?",s:0,
a:"A static class can't implement interfaces, can't be passed as a dependency and can't be mocked, so code using it is hard to unit test. A singleton is a normal object with one instance, so it can implement an interface, be injected, be lazily created and be replaced with a fake in tests. Today I'd rarely hand-write a singleton: I register a class with singleton lifetime in the DI container. Static classes I keep for pure, stateless helpers.",
h:"Static class = deewar pe pakka likha hua number, badal nahi sakte. Singleton = ek hi object, lekin interface ke peeche, to test mein fake laga sakte ho. Modern tareeka: DI mein singleton register karo.",
f:["How do you write a thread-safe singleton by hand? (Lazy<T> or a static readonly instance.)","What lifetimes does the ASP.NET Core container offer? (Transient, scoped, singleton — Day 7.)"],
tip:"Testability ka point sabse important hai. \"Can't be mocked\" bolna mat bhoolna."},
{t:"A static helper uses DateTime.Now to decide if a form is past its deadline, and unit tests fail randomly. How do you make it testable?",s:1,
a:"The method has a hidden dependency on the system clock, so results depend on when the tests run. I'd pass the time in as a parameter, or introduce an IClock abstraction with a SystemClock implementation and inject it, so tests can supply a fixed date. In .NET 8 there's also a built-in TimeProvider abstraction. The same idea applies to other static dependencies like file access, configuration and random numbers.",
h:"DateTime.Now chhupi hui dependency hai — aaj test pass, kal fail. Time ko bahar se do (parameter ya IClock), tab test mein fixed date daal sakte ho.",
c:`public interface IClock { DateTime Now { get; } }
public class SystemClock : IClock { public DateTime Now => DateTime.Now; }

public class DeadlineService {
    private readonly IClock _clock;
    public DeadlineService(IClock clock) => _clock = clock;
    public bool IsClosed(DateTime lastDate) => _clock.Now.Date > lastDate.Date;
}
// Test: new DeadlineService(new FakeClock(new DateTime(2026, 3, 31)))`,
f:["Simplest fix without interfaces? (Pass DateTime as a method parameter.)","What other hidden static dependencies are common? (ConfigurationManager, HttpContext.Current, File.)"],
tip:"\"Hidden dependency\" term use karo. HttpContext.Current bhi isi category mein aata hai — legacy MVC experience dikhega."},
{t:"What are partial classes and partial methods?",s:0,
a:"A partial class splits one class across multiple files; the compiler merges them into one type, so all parts must be in the same assembly and namespace. Its main use is separating generated code, like Entity Framework database-first entities or WinForms designer files, from hand-written code, so regenerating doesn't wipe your changes. A partial method is declared in one part and optionally implemented in another; if not implemented, the call is removed at compile time, for the classic void, private form.",
h:"Generated code aur apna code alag file mein. EDMX dobara generate karo, to aapki file safe rahegi. Compiler dono files ko jod ke ek hi class banata hai.",
c:`// Generated: Applicant.cs (EF database-first)
public partial class Applicant { public int Id { get; set; } public string Name { get; set; } }

// Yours: Applicant.Custom.cs
public partial class Applicant {
    public string DisplayName => Id + " - " + Name;
}`,
f:["Can partial parts be in different assemblies? (No.)","How do you add data annotations to a generated class? (MetadataType attribute with a buddy class.)"],
tip:"EF database-first + MetadataType ka example DB2/legacy projects mein bahut common hai — mention karo."},
{t:"How do extension methods work, and what are their rules?",s:0,
a:"An extension method is a static method in a non-generic static class, whose first parameter is prefixed with this. The compiler rewrites the call into a normal static call, so it's syntactic sugar: it can't access private members. It's only visible when its namespace is imported. If the type already has an instance method with the same signature, the instance method wins. LINQ is entirely built on extension methods over IEnumerable.",
h:"Extension method = kisi aur ki class pe apna method chipkana, bina uska code chhuye. Andar se yeh bas ek static method call hai, isliye private cheezein nahi dikhti.",
c:`public static class StringExtensions {
    public static string MaskMobile(this string mobile) =>
        string.IsNullOrEmpty(mobile) || mobile.Length < 4
            ? mobile
            : new string('X', mobile.Length - 4) + mobile.Substring(mobile.Length - 4);
}
// using MyApp.Extensions;
"9876543210".MaskMobile();   // XXXXXX3210
// compiled as StringExtensions.MaskMobile("9876543210")`,
f:["Can you write extension properties? (Not in classic C#; newer C# versions add extension members.)","Can an extension method be called on null? (Yes, because it's a static call.)"],
tip:"\"Instance method wins\" aur \"needs using\" — yeh do rules sabse zyada poochhe jaate hain."},
{t:"Your extension method IsValid() never runs; a different method runs instead, and calling another extension on a null string doesn't throw. Explain both.",s:1,
a:"Extension methods have the lowest priority in overload resolution. If the type, or a closer extension in an imported namespace, already provides a matching method, that one is chosen and yours is silently ignored. For the null case, the call compiles to StaticClass.Method(null), so no instance member is dereferenced and it doesn't throw by itself. Good extension methods should therefore check their this parameter for null explicitly, and avoid names that clash with instance members.",
h:"Compiler pehle class ke apne methods dekhta hai, extension sabse aakhir mein. Isliye same naam ka instance method ho to aapka extension kabhi nahi chalega. Null pe call isliye chal jaata hai kyunki asal mein yeh static call hai.",
c:`public static bool IsBlank(this string s) => string.IsNullOrWhiteSpace(s);
string remarks = null;
bool b = remarks.IsBlank();   // true, no NullReferenceException

public static int WordCount(this string s) {
    if (s == null) throw new ArgumentNullException(nameof(s));
    return s.Split(' ').Length;
}`,
f:["How do you call an extension method explicitly? (As a static call: StringExtensions.IsBlank(x).)","What happens if two imported namespaces define the same extension? (Ambiguity compile error.)"],
tip:"Null pe extension call wala behaviour bahut logon ko surprise karta hai — yahi interviewer dekhna chahta hai."},
{t:"You want to unit test internal classes from a separate test project. How?",s:1,
a:"I'd add the InternalsVisibleTo attribute to the main assembly, naming the test assembly. Then the test project can use internal types and members without making them public. In .NET Framework projects it goes into AssemblyInfo.cs; in SDK-style projects you can put it in any file or in the project file. If assemblies are strong-named, the attribute must include the test assembly's public key. I'd still prefer testing through the public API where it makes sense.",
h:"internal ko public mat banao sirf test ke liye. InternalsVisibleTo se ek khaas assembly (test project) ko internal cheezein dikhne lagti hain.",
c:`// AssemblyInfo.cs (or any .cs file in the main project)
using System.Runtime.CompilerServices;
[assembly: InternalsVisibleTo("Portal.Services.Tests")]

internal class FeeRules {
    internal decimal LateFee(int days) => days * 10m;
}`,
f:["Can you test private methods the same way? (No — test them through public behaviour.)","Why not just make everything public? (It widens the API and breaks encapsulation.)"],
tip:"Encapsulation todna (sab public karna) galat answer hai. InternalsVisibleTo jaanna practical testing experience dikhata hai."},
{t:"Should classes be sealed by default? What are the trade-offs?",s:1,
a:"Many teams now seal classes that aren't designed for inheritance. It documents intent, prevents subclasses from breaking assumptions in code that was never meant to be extended, and lets the JIT devirtualize some calls. The downside is that consumers can't subclass to customise or to create test doubles, although mocking should target interfaces anyway. For a library I'd seal by default and unseal deliberately; inside an application it matters less, but sealing internal implementation classes is a reasonable default.",
h:"Sealed = \"yeh class inheritance ke liye design nahi hui\". Baad mein unseal karna aasaan hai, lekin pehle open chhoda aur logon ne inherit kar liya to seal karna breaking change ban jaata hai.",
f:["Is unsealing a class a breaking change? (No; sealing an existing class is.)","Can you mock a sealed class with Moq? (Not directly — mock its interface.)"],
tip:"Day 2 mein sealed ka basic dekha. Yahan design trade-off bolo: intent, safety, performance vs extensibility."}
],
coding:[
{t:"C5 · Palindrome check",p:"Write <code>bool IsPalindrome(string s)</code> that <b>ignores case and non-alphanumeric characters</b>. Example: <code>\"A man, a plan, a canal: Panama\"</code> → <code>true</code>, <code>\"race a car\"</code> → <code>false</code>. Don't build a cleaned copy of the string.",hint:"Two pointers: dono taraf se aao, jo letter/digit nahi hai use skip karo, phir lowercase mein compare karo.",
sol:{code:`public static bool IsPalindrome(string s)
{
    if (s == null) return false;

    int left = 0, right = s.Length - 1;
    while (left < right)
    {
        while (left < right && !char.IsLetterOrDigit(s[left])) left++;
        while (left < right && !char.IsLetterOrDigit(s[right])) right--;

        if (char.ToLowerInvariant(s[left]) != char.ToLowerInvariant(s[right]))
            return false;

        left++;
        right--;
    }
    return true;
}

// Simple version (extra memory), fine to mention:
// var clean = new string(s.Where(char.IsLetterOrDigit).Select(char.ToLowerInvariant).ToArray());
// return clean.SequenceEqual(clean.Reverse());`,expl:"<p><b>Complexity:</b> O(n) time, O(1) extra space, because we compare in place instead of creating a cleaned string.</p><p><b>Common mistakes:</b> forgetting the <code>left &lt; right</code> check inside the inner loops (index out of range on strings like <code>\"!!\"</code>), using <code>ToLower()</code> (culture-sensitive; <code>ToLowerInvariant</code> is safer), and comparing before skipping punctuation.</p><p><b>How to present:</b> \"First the readable LINQ version, then the optimised two-pointer version with O(1) space.\" Clarify with the interviewer: is an empty string a palindrome? (Usually yes.) What should null return?</p><p class=\"note\">Hinglish: Do pointer, dono side se andar aao. Kachra (space, comma) skip, baaki ko lowercase mein milao. Ek bhi mismatch = false.</p>"}},
{t:"C6 · Find the missing number in 1..n",p:"An array contains <b>n-1 distinct numbers</b> from <code>1..n</code> in any order; exactly one is missing. Example: <code>{3, 7, 1, 2, 8, 4, 5}</code> → <code>6</code>. Solve in O(n) time and O(1) space. What about overflow for large n?",hint:"1 se n tak ka sum formula n(n+1)/2 hai. Expected sum minus actual sum = missing. Overflow se bachne ke liye long ya XOR.",
sol:{code:`// Approach 1: sum formula (use long to avoid overflow)
public static int FindMissing(int[] nums)
{
    int n = nums.Length + 1;
    long expected = (long)n * (n + 1) / 2;
    long actual = 0;
    foreach (int x in nums) actual += x;
    return (int)(expected - actual);
}

// Approach 2: XOR (no overflow at all)
public static int FindMissingXor(int[] nums)
{
    int n = nums.Length + 1;
    int xor = 0;
    for (int i = 1; i <= n; i++) xor ^= i;
    foreach (int x in nums) xor ^= x;   // pairs cancel out, missing one remains
    return xor;
}`,expl:"<p><b>Complexity:</b> both are O(n) time and O(1) space. Sorting would be O(n log n); a HashSet would be O(n) space.</p><p><b>Common mistakes:</b> computing <code>n * (n + 1) / 2</code> in <code>int</code> (overflows once n is above about 65,000), using <code>nums.Length</code> as n (it's Length + 1), and not asking whether the input can contain duplicates (then these formulas break).</p><p><b>How to present:</b> start with the sum formula, point out the overflow risk yourself, then offer XOR as the overflow-free version. That self-correction impresses interviewers.</p><p class=\"note\">Hinglish: Poora sum kitna hona chahiye tha minus kitna hai = jo gayab hai. XOR mein same number do baar aaye to cancel ho jaata hai, bacha hua number hi missing hai.</p>"}}],
sql:{schema:`-- DB2
CREATE TABLE DEPARTMENT (
  DEPT_ID   INTEGER NOT NULL PRIMARY KEY,
  DEPT_NAME VARCHAR(50) NOT NULL
);
CREATE TABLE EMPLOYEE (
  EMP_ID     INTEGER NOT NULL PRIMARY KEY,
  EMP_NAME   VARCHAR(50),
  DEPT_ID    INTEGER REFERENCES DEPARTMENT(DEPT_ID),
  MANAGER_ID INTEGER,
  SALARY     DECIMAL(10,2)
);
CREATE INDEX IX_EMP_DEPT ON EMPLOYEE (DEPT_ID);`,
items:[
{t:"S5 · Departments with no employees",p:"List all departments (id and name) that have <b>no employees</b>. Write it with a <code>LEFT JOIN</code> anti-join and with <code>NOT EXISTS</code>.",
sol:{code:`-- DB2 · Approach 1: LEFT JOIN anti-join
SELECT D.DEPT_ID, D.DEPT_NAME
FROM DEPARTMENT D
LEFT JOIN EMPLOYEE E ON E.DEPT_ID = D.DEPT_ID
WHERE E.EMP_ID IS NULL;

-- DB2 · Approach 2: NOT EXISTS
SELECT D.DEPT_ID, D.DEPT_NAME
FROM DEPARTMENT D
WHERE NOT EXISTS (SELECT 1
                  FROM EMPLOYEE E
                  WHERE E.DEPT_ID = D.DEPT_ID);`,expl:"<p><b>Approach:</b> the LEFT JOIN keeps every department; departments without a match get NULLs in the employee columns, so we keep only those rows. NOT EXISTS says it directly: \"there is no employee for this department\". Both are usually optimised to the same anti-join plan, and the index on <code>EMPLOYEE.DEPT_ID</code> makes the lookup cheap.</p><p><b>NULLs:</b> in the LEFT JOIN version, check a column that can't be NULL in a real row (the primary key <code>EMP_ID</code>), not something like <code>SALARY</code>. Avoid <code>NOT IN (SELECT DEPT_ID FROM EMPLOYEE)</code>: if any employee has a NULL DEPT_ID, it returns no rows at all (Day 7 covers this trap).</p><p><b>Common mistake:</b> putting an employee filter in WHERE (e.g. <code>WHERE E.SALARY &gt; 0</code>) turns the LEFT JOIN into an inner join; such filters belong in the ON clause.</p><p class=\"note\">Hinglish: Saare departments lo, employees ko left join karo. Jahan employee ka ID NULL aaya, woh department khaali hai. NOT EXISTS seedha yahi baat bolta hai.</p>"}},
{t:"S6 · Employee count per department with HAVING",p:"Show each department's name and employee count, but only departments with <b>more than 3 employees</b>, highest count first. Then change it to show <b>all</b> departments including those with zero employees.",
sol:{code:`-- DB2 · Departments with more than 3 employees
SELECT D.DEPT_NAME, COUNT(*) AS EMP_COUNT
FROM DEPARTMENT D
JOIN EMPLOYEE E ON E.DEPT_ID = D.DEPT_ID
GROUP BY D.DEPT_ID, D.DEPT_NAME
HAVING COUNT(*) > 3
ORDER BY EMP_COUNT DESC;

-- DB2 · All departments, including zero
SELECT D.DEPT_NAME, COUNT(E.EMP_ID) AS EMP_COUNT
FROM DEPARTMENT D
LEFT JOIN EMPLOYEE E ON E.DEPT_ID = D.DEPT_ID
GROUP BY D.DEPT_ID, D.DEPT_NAME
ORDER BY EMP_COUNT DESC, D.DEPT_NAME;`,expl:"<p><b>Approach:</b> join, group by department, aggregate, then HAVING filters groups after aggregation (WHERE filters rows before). Group by <code>DEPT_ID</code> as well as the name, so two departments with the same name aren't merged.</p><p><b>Zero counts:</b> with a LEFT JOIN, use <code>COUNT(E.EMP_ID)</code>, not <code>COUNT(*)</code>. <code>COUNT(*)</code> counts the NULL-padded row and shows 1 for an empty department.</p><p><b>DB2 note:</b> DB2 lets you use the column alias in ORDER BY but not in HAVING, so repeat <code>COUNT(*)</code> in HAVING.</p><p class=\"note\">Hinglish: WHERE = group banne se pehle chhaanta, HAVING = group banne ke baad. Zero wale departments chahiye to LEFT JOIN + COUNT(column), COUNT(*) nahi.</p>"}}]},
yourTurn:["What is the difference between protected internal and private protected? Give a one-line rule.","Can a static class have instance members, a constructor, or implement an interface?","Why is changing a public field to a property a breaking change for other assemblies?","What does an init accessor give you that a private set doesn't?","Scenario: a junior added a static List<string> ErrorMessages to a validation helper in your MVC app. Users report seeing errors from other people's forms. Explain and fix."],
yourTurnAns:["protected internal = same assembly OR derived class (union). private protected = same assembly AND derived class (intersection).","No instance members and no instance constructor (only a static constructor). It can't implement interfaces and can't be inherited, because it's implicitly abstract and sealed.","A field access and a property access compile to different IL (direct field load vs a get_ method call). Dependent assemblies compiled against the field break until they're recompiled.","init lets callers set the value in an object initializer (new X { Name = \"A\" }) and then makes it immutable; private set only allows the class itself to set it, at any time.","The static list is shared by all requests and users, and List isn't thread-safe either, so errors from one user's request appear in another's. Make the list a local variable or return a new result object per call (or use ModelState), and remove the static mutable state."],
revision:["Encapsulation = protect invariants; expose behaviour (Approve()) instead of setters.","protected internal = OR; private protected = AND (C# 7.2).","Defaults: top-level class internal, members private.","Prefer properties over public fields: validation, binding, binary compatibility.","init (C# 9) for immutable DTOs; required (C# 11); computed properties have no backing field.","Expose collections as IReadOnlyList; get-only doesn't make the list immutable.","Static = one shared copy across all requests and users; never keep per-user data in static fields.","Static dependencies like DateTime.Now hurt testability; inject an IClock or pass values in.","Partial classes separate generated code; extension methods are static calls, lowest priority, need the namespace."]};
