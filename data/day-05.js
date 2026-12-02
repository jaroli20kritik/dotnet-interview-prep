/* Day 5 */
DAYS[5]={title:"Collections, generics, LINQ",week:"Week 1 · C# Fundamentals",
chips:["List / Dictionary / HashSet","Big-O of operations","Generic constraints","Deferred execution","IEnumerable vs IQueryable","GroupBy / Join / SelectMany"],
concepts:`
<h2>Day 4 recap (2 minute)</h2>
<ul><li><code>throw;</code> stack trace bachata hai, <code>throw ex;</code> reset kar deta hai.</li><li>Exception filter <code>when</code> se sirf matching error pakdo (jaise DB2 -803, -911).</li><li>Func = value return, Action = void, Predicate = bool. Event = protected delegate.</li><li>Lambda variable capture karta hai, value nahi — for-loop mein local copy banao.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Sahi collection chuno</h3>
<ul><li><code>List&lt;T&gt;</code> — order wali list, index se fast access; <code>Contains</code> slow (poori list scan).</li><li><code>Dictionary&lt;K,V&gt;</code> — key se O(1) lookup, jaise application number se application.</li><li><code>HashSet&lt;T&gt;</code> — unique values, O(1) "hai ya nahi" check.</li><li><code>Queue&lt;T&gt;</code> — FIFO (pehle aao pehle pao), <code>Stack&lt;T&gt;</code> — LIFO (undo jaisa).</li></ul>
<p><b>Analogy:</b> List = register jisme naam dhoondhne ke liye har page palatna padta hai. Dictionary = register ka index page: naam dekho, seedha page number.</p>
<h3>Generics</h3>
<p>Generics se ek hi code kai types ke liye type-safe ban jaata hai, bina boxing ke. Constraints (<code>where T : class</code>, <code>new()</code>, interface) se compiler ko batate ho ki T mein kya-kya hoga.</p>
<h3>LINQ: deferred vs immediate</h3>
<p>LINQ query likhne se query <b>chalti nahi</b>, sirf "recipe" banti hai. Asli kaam tab hota hai jab aap usse ghoomte ho (<code>foreach</code>) ya <code>ToList()</code>, <code>Count()</code>, <code>First()</code> bulate ho. Isliye ek hi query ko do baar ghumaoge to woh do baar chalegi — database query ho to do baar DB hit.</p>
<h3>IEnumerable vs IQueryable</h3>
<p><code>IEnumerable</code> = data memory mein aa chuka, filter C# mein lagega. <code>IQueryable</code> = filter SQL mein convert hoke database pe chalega. Galti se pehle <code>ToList()</code> kar diya to poori table memory mein aa jaati hai — slow report ka sabse common reason.</p>
<h3>Important operators</h3>
<p><code>GroupBy</code> (department-wise group), <code>Join</code> (do lists jodna), <code>SelectMany</code> (list of lists ko flat karna), <code>First/Single</code> (ek item lena, alag rules ke saath).</p>`,
qa:[
{t:"How do you choose between List, Dictionary, HashSet, Queue and Stack?",s:0,
a:"I choose by the main operation. List when I need ordered items and access by index. Dictionary when I look things up by a key, like application number to application. HashSet when I need uniqueness or fast membership checks. Queue for first-in-first-out processing, like pending SMS jobs, and Stack for last-in-first-out, like undo or parsing. For sorted keys I'd consider SortedDictionary, and for concurrent access the System.Collections.Concurrent types.",
h:"Sawaal yeh hai ki aap sabse zyada kya karoge: index se lena (List), key se dhoondhna (Dictionary), duplicate rokna (HashSet), line mein lagana (Queue), ulta nikalna (Stack).",
c:`var pendingSms   = new Queue<SmsJob>();                     // FIFO
var undo         = new Stack<FormState>();                  // LIFO
var byAppNo      = new Dictionary<string, Application>();   // key lookup
var seenAadhaar  = new HashSet<string>();                   // uniqueness
if (!seenAadhaar.Add(aadhaar)) Console.WriteLine("Duplicate applicant");`,
f:["When would you use LinkedList? (Frequent inserts/removes in the middle when you already hold the node — rare in practice.)","What does HashSet.Add return for a duplicate? (false.)"],
tip:"Har collection ke saath ek real use-case bolo. Sirf definitions boring lagti hain."},
{t:"What is the time complexity of common collection operations?",s:0,
a:"For List, index access is O(1), Add is amortized O(1) because the array occasionally doubles, while Insert at the start, Remove and Contains are O(n). Dictionary and HashSet give average O(1) for add, lookup and remove, degrading towards O(n) only with very poor hash codes. Queue and Stack operations are O(1), amortized for growth. SortedDictionary is O(log n) because it's a balanced tree. Setting an initial capacity avoids repeated resizing for large lists.",
h:"List ke andar array hai: index se seedha pahunch, lekin dhoondhna ho to poori scan. Dictionary hash se seedha bucket pe jaati hai. Pata ho ki kitne items aayenge to capacity pehle se de do.",
c:`var list = new List<int>(100_000);          // pre-size: avoids resizing
list.Add(1);                                 // amortized O(1)
list.Insert(0, 5);                           // O(n): shifts everything
bool has = list.Contains(5);                 // O(n)

var set = new HashSet<int>(list);
bool fast = set.Contains(5);                 // O(1) average`,
f:["What does amortized O(1) mean? (Most adds are O(1); an occasional resize is O(n), averaging out to constant.)","Why can a bad GetHashCode make Dictionary slow? (Many keys collide into the same bucket.)"],
tip:"\"Amortized\" word aur List.Insert(0) ka O(n) — yeh do points 4–5 saal level dikhate hain."},
{t:"A duplicate check over 100,000 applicant IDs takes minutes. The code calls List.Contains inside a loop. How do you fix it?",s:1,
a:"List.Contains is a linear scan, so calling it inside a loop makes the whole thing O(n squared): roughly ten billion comparisons for 100,000 items. I'd load the existing IDs into a HashSet once, which gives average O(1) lookups, so the whole check becomes O(n). If the data comes from the database, it may be better still to let DB2 find duplicates with GROUP BY or a unique index instead of pulling everything into memory.",
h:"Loop ke andar List.Contains = har baar poora register palatna. HashSet = index page. Ek baar HashSet banao, phir har check turant.",
c:`// Before: O(n^2)
foreach (var id in incoming)
    if (existing.Contains(id)) duplicates.Add(id);   // existing is a List

// After: O(n)
var existingSet = new HashSet<string>(existing, StringComparer.OrdinalIgnoreCase);
foreach (var id in incoming)
    if (existingSet.Contains(id)) duplicates.Add(id);`,
f:["How would you do this in SQL? (GROUP BY ... HAVING COUNT(*) > 1, or a join with the staging table.)","Why pass a StringComparer? (Case-insensitive matching without calling ToLower on every item.)"],
tip:"Complexity number ke saath bolo (n² vs n). Database-side solution mention karna bonus hai."},
{t:"You put Applicant objects into a HashSet, then changed an applicant's Mobile, and now Contains returns false for the same object. Why?",s:1,
a:"The class overrides Equals and GetHashCode using Mobile. When an object is added, it's stored in a bucket based on its hash code at that moment. Changing Mobile changes the hash code, so lookups search a different bucket and can't find it, even though it's the same object. Keys in hash-based collections must be effectively immutable. I'd base equality on an immutable identifier like ApplicantId, or remove the item, change it and add it again.",
h:"HashSet ne object ko purane hash wale khaane mein rakha. Aapne Mobile badla, ab naya hash naye khaane mein dhoondhta hai — mil hi nahi raha. Key wali property kabhi mat badlo.",
c:`public class Applicant {
    public int ApplicantId { get; }          // immutable identity
    public string Mobile { get; set; }       // mutable
    public Applicant(int id) => ApplicantId = id;
    public override bool Equals(object o) => o is Applicant a && a.ApplicantId == ApplicantId;
    public override int GetHashCode() => ApplicantId.GetHashCode();
}`,
f:["Would records help? (They give value equality over all properties, so mutating a property still breaks lookups.)","Does this affect Dictionary keys too? (Yes, exactly the same way.)"],
tip:"Day 1 mein Equals/GetHashCode dekha tha. Yahan uska production consequence samjhao — mutable key."},
{t:"Why use generics, and what constraints can you put on a type parameter?",s:0,
a:"Generics give type safety and reuse without boxing or casting, for example one Repository<T> instead of one per entity. Constraints tell the compiler what T can do: where T : class or struct, new() for a parameterless constructor, a base class, an interface, or another type parameter. Newer ones include unmanaged, from C# 7.3, and notnull, from C# 8. Constraints let me call members safely inside generic code, like an Id property from an IEntity interface.",
h:"Generic = ek saancha (mould), kai types ke liye. Constraint = saanche pe shart, jaise \"T ke paas Id property honi chahiye\" — tab compiler aapko T.Id use karne deta hai.",
c:`public interface IEntity { int Id { get; } }

public class Repository<T> where T : class, IEntity, new()
{
    private readonly Dictionary<int, T> _store = new Dictionary<int, T>();
    public void Save(T item) => _store[item.Id] = item;   // Id available via IEntity
    public T GetOrNew(int id) => _store.TryGetValue(id, out var x) ? x : new T();
}`,
f:["What does default(T) return? (null for reference types, zero/default for value types.)","Can you constrain T to have a constructor with parameters? (No, only new().)"],
tip:"Real example (Repository<T> with IEntity) do. Constraint ka purpose bolo: compiler ko T ke baare mein guarantee."},
{t:"Why can't you pass a List<Clerk> to a method that takes List<Employee>, but you can pass it as IEnumerable<Employee>?",s:0,
a:"List<T> is invariant: if it were allowed, the method could add a Manager to what is really a list of clerks, breaking type safety. IEnumerable<out T> is covariant, because it only gives items out, so treating a sequence of clerks as a sequence of employees is safe. Contravariance is the opposite, marked in, as in Action<in T>: a handler for Employee can be used where a handler for Clerk is expected. Variance works only for interfaces and delegates with reference-type arguments.",
h:"List mein daal bhi sakte ho, isliye risk hai: clerks ki list mein manager ghus jayega. IEnumerable sirf padhne deta hai, isliye safe hai. Method parameter IEnumerable rakho, flexible ban jaata hai.",
c:`void PrintAll(IEnumerable<Employee> people) { foreach (var p in people) Console.WriteLine(p.Name); }

var clerks = new List<Clerk>();
PrintAll(clerks);                       // OK: covariance
// void AddAll(List<Employee> l) ...
// AddAll(clerks);                      // compile error: List<T> is invariant

Action<Employee> log = e => Console.WriteLine(e.Name);
Action<Clerk> logClerk = log;           // OK: contravariance`,
f:["Are arrays covariant? (Yes, unsafely: storing the wrong type throws ArrayTypeMismatchException at run time.)","Does variance work for List<int> to IEnumerable<object>? (No, value types are excluded.)"],
tip:"Pura theory mat padhao. \"out = sirf nikalta hai, isliye safe\" — yeh intuition bolo."},
{t:"Which collection type should a method accept and return: IEnumerable, ICollection, IList or IReadOnlyList?",s:0,
a:"For parameters I accept the most general type I actually need, usually IEnumerable if I only iterate, so callers can pass anything. For return values I return something specific enough to be useful and safe: IReadOnlyList or IReadOnlyCollection when the result is already materialized, so callers get Count and indexing without being able to modify it. I return IEnumerable mainly for lazy or streamed results, and I avoid returning a mutable List that exposes internal state.",
h:"Lo general (IEnumerable), do specific aur safe (IReadOnlyList). Isse caller ko flexibility bhi milti hai aur aapka internal data bhi safe rehta hai.",
f:["What's the risk of returning IEnumerable from a repository? (Callers may enumerate it multiple times or after the connection closes.)","Does IReadOnlyList guarantee immutability? (No, only a read-only view.)"],
tip:"\"Accept general, return specific\" — yeh rule ek line mein bolo."},
{t:"What is deferred execution versus immediate execution in LINQ?",s:0,
a:"Most LINQ operators, like Where, Select and OrderBy, are deferred: they build a query that runs only when it's enumerated, and it runs again every time it's enumerated, seeing the current data. Operators that return a single value or a concrete collection, such as ToList, ToArray, ToDictionary, Count, Sum, First and Any, execute immediately. I call ToList when I want a snapshot, or when I'll use the results several times.",
h:"Deferred = recipe likhi, khaana abhi nahi bana. Jab foreach ya ToList bulaoge tab banega — aur har baar naya banega. ToList = ek baar bana ke dabba pack kar lo.",
c:`var list = new List<int> { 1, 2, 3 };
var query = list.Where(x => x > 1);   // not executed yet
list.Add(4);
Console.WriteLine(query.Count());      // 3  (2, 3, 4) — sees the new item

var snapshot = list.Where(x => x > 1).ToList();  // executed now
list.Add(5);
Console.WriteLine(snapshot.Count);     // 3 — unchanged`,
f:["Is OrderBy fully lazy? (It's deferred, but must read the whole source before yielding the first item.)","How does yield return relate? (Iterators are deferred too.)"],
tip:"Output wala example yaad rakho — interviewer aksar yahi code dikhata hai."},
{t:"A page makes the same DB2 query twice and sometimes shows different counts in the header and the grid. You find a method returning IEnumerable<Application>. What's happening?",s:1,
a:"The method returns an un-materialized query, so each enumeration runs it again. The view calls Count() for the header, which is one database round trip, and then loops for the grid, which is a second one. If data changes in between, the numbers differ. This is the multiple-enumeration problem. I'd materialize once with ToList in the service or controller, return IReadOnlyList, and pass that to the view. Analyzers and ReSharper warn about possible multiple enumeration.",
h:"IEnumerable query har baar ghumane pe dobara chalti hai: Count() ne ek baar DB hit kiya, foreach ne doosri baar. Beech mein data badla to numbers alag. Ek baar ToList karo, phir wahi list use karo.",
c:`// Before
public IEnumerable<Application> GetPending() =>
    _db.Applications.Where(a => a.Status == "PENDING");
var apps = svc.GetPending();
ViewBag.Total = apps.Count();   // query #1
return View(apps);              // query #2 when the view loops

// After
public IReadOnlyList<Application> GetPending() =>
    _db.Applications.Where(a => a.Status == "PENDING").ToList();`,
f:["Can lazy enumeration fail after the connection is disposed? (Yes, with EF a disposed context throws.)","When is lazy streaming actually useful? (Very large result sets processed once, row by row.)"],
tip:"\"Multiple enumeration\" term + do DB hits + inconsistent data — teeno point bolo."},
{t:"IEnumerable vs IQueryable: what's the difference?",s:0,
a:"IEnumerable works on objects in memory: Where and Select take delegates and run as C# code. IQueryable takes expression trees, which a provider such as Entity Framework translates into SQL, so filtering, sorting and paging happen in the database. Once you switch to IEnumerable, for example with AsEnumerable or ToList, every later operator runs in memory. So I keep queries as IQueryable while composing filters and paging, and materialize at the end.",
h:"IQueryable = order abhi kitchen (database) mein ja raha hai, wahin pakega. IEnumerable = khaana table pe aa gaya, ab jo bhi chhaanna hai plate mein hi hoga. Filter jitna jaldi DB mein lage utna achha.",
c:`IQueryable<Application> q = _db.Applications;      // nothing executed
q = q.Where(a => a.DistrictId == districtId);      // becomes SQL WHERE
var page = q.OrderBy(a => a.Id)
            .Skip(40).Take(20)                     // becomes SQL paging
            .ToList();                             // executes now

IEnumerable<Application> e = _db.Applications.AsEnumerable();
var bad = e.Where(a => a.DistrictId == districtId); // filters in memory!`,
f:["Why can't EF translate a custom C# method in Where? (The provider can't convert arbitrary code to SQL.)","Should a repository return IQueryable? (Debatable — flexible, but leaks query logic; revisited in Day 7 mock.)"],
tip:"Expression tree vs delegate ka fark ek line mein bolo. Performance angle zaroor do."},
{t:"A district report times out. The code does _db.Applications.ToList().Where(a => a.DistrictId == id). What's wrong?",s:1,
a:"ToList runs immediately, so the whole APPLICATION table, possibly millions of rows, is pulled into memory and then filtered in C#. That causes long DB2 reads, heavy network traffic and high memory use. Moving Where before ToList makes it part of the SQL, so DB2 filters using an index on DISTRICT_ID. I'd also project only the columns the report needs with Select, add paging, and check the generated SQL in a profiler or log.",
h:"Pehle ToList = poori table ghar le aao, phir chhaanto. Ulta karo: pehle Where (DB mein filter), phir ToList. Sirf zaroori columns Select karo.",
c:`// Before: loads the whole table
var rows = _db.Applications.ToList().Where(a => a.DistrictId == id);

// After: filter + projection in SQL
var rows = _db.Applications
    .Where(a => a.DistrictId == id)
    .Select(a => new { a.ApplicationNo, a.ApplicantName, a.Status })
    .ToList();`,
f:["How do you see the SQL EF generates? (EF6: Database.Log; EF Core: ToQueryString or logging.)","What index would you suggest? (On DISTRICT_ID, possibly including STATUS.)"],
tip:"Yeh real production bug hai. Fix ke saath \"projection\" aur \"generated SQL check\" bolna strong answer hai."},
{t:"First vs FirstOrDefault vs Single vs SingleOrDefault?",s:0,
a:"First returns the first match and throws if there's none. FirstOrDefault returns default, null for classes, if there's none. Single expects exactly one match and throws if there are zero or more than one. SingleOrDefault returns default for zero but still throws for more than one. Single is useful when duplicates would be a data bug, like looking up by a unique application number, but it must check for a second match, so it reads a little more.",
h:"First = pehla de do. Single = sirf ek hona chahiye, do mile to error. OrDefault = na mile to null, error nahi. Unique cheez dhoondh rahe ho to Single, data ki galti pakad lega.",
c:`var app  = apps.First(a => a.Status == "PENDING");          // throws if none
var app2 = apps.FirstOrDefault(a => a.Id == id);           // null if none
var byNo = apps.Single(a => a.ApplicationNo == "APP-1001"); // throws if 0 or 2+
var opt  = apps.SingleOrDefault(a => a.ApplicationNo == no); // throws only if 2+
if (app2 == null) return HttpNotFound();`,
f:["What does FirstOrDefault return for an int list with no match? (0, which can be confused with a real 0.)","How does EF translate Single? (It fetches up to 2 rows to detect duplicates.)"],
tip:"Sabse common galti: FirstOrDefault ke baad null check bhool jaana. Woh mention karo."},
{t:"Select vs SelectMany?",s:0,
a:"Select maps each item to exactly one result, so a list of applications projected to their documents gives a list of lists. SelectMany maps each item to a sequence and flattens all of them into one sequence, so you get every document across all applications. It's the LINQ equivalent of a nested loop, and in query syntax it appears as two from clauses.",
h:"Select = har dabbe ka ek result (dabbon ki list). SelectMany = saare dabbe khol ke sab saamaan ek line mein. Nested foreach ka shortcut.",
c:`IEnumerable<List<Document>> nested = apps.Select(a => a.Documents);
IEnumerable<Document> flat = apps.SelectMany(a => a.Documents);

// with parent info
var rows = apps.SelectMany(a => a.Documents,
                           (a, d) => new { a.ApplicationNo, d.FileName });`,
f:["How would you write it in query syntax? (from a in apps from d in a.Documents select d.)","What does SelectMany give on a list of strings? (All characters, flattened.)"],
tip:"\"List of lists vs flat list\" — ek line mein clear karo."},
{t:"How do GroupBy and Join work in LINQ? How do you do a left join?",s:0,
a:"GroupBy partitions items by a key and returns groups, each with a Key and its items, so you can aggregate per group with Count, Sum or Average. Join is an inner join matching keys from two sequences. For a left join, you use GroupJoin, or join ... into in query syntax, followed by DefaultIfEmpty, so outer items without matches still appear with null. With IQueryable, EF translates these into SQL GROUP BY and JOINs.",
h:"GroupBy = department-wise dher banana. Join = do lists ko common key se jodna (inner). Left join ke liye join...into + DefaultIfEmpty, taaki khaali department bhi dikhe.",
c:`var perDept = employees.GroupBy(e => e.DeptId)
    .Select(g => new { DeptId = g.Key, Count = g.Count(), Avg = g.Average(e => e.Salary) });

// Left join: all departments, even without employees
var q = from d in departments
        join e in employees on d.DeptId equals e.DeptId into grp
        from e in grp.DefaultIfEmpty()
        select new { d.DeptName, EmpName = e == null ? "(none)" : e.EmpName };`,
f:["What does GroupBy return? (IEnumerable<IGrouping<TKey, TElement>>.)","Is ToLookup different from GroupBy? (ToLookup executes immediately and gives an indexable lookup.)"],
tip:"Left join ka syntax bahut log bhool jaate hain — DefaultIfEmpty yaad rakho."},
{t:"Removing rejected applications in a foreach throws \"Collection was modified; enumeration operation may not execute\". How do you fix it?",s:1,
a:"A List's enumerator detects that the list changed during iteration and throws InvalidOperationException, because continuing could skip or repeat items. The simplest fix is list.RemoveAll with a predicate, which is also O(n). Alternatives are iterating over a copy with ToList, or a reverse for loop removing by index. If other threads modify it, that's a separate thread-safety problem needing a lock or a concurrent collection.",
h:"foreach chal raha hai aur aap beech mein list se cheezein nikaal rahe ho — enumerator confuse ho jaata hai. RemoveAll use karo, ya copy pe loop chalao, ya ulta for loop.",
c:`// Throws
foreach (var a in apps)
    if (a.Status == "REJECTED") apps.Remove(a);

// Fix 1 (best)
apps.RemoveAll(a => a.Status == "REJECTED");

// Fix 2: reverse loop
for (int i = apps.Count - 1; i >= 0; i--)
    if (apps[i].Status == "REJECTED") apps.RemoveAt(i);`,
f:["Why is a forward for loop with RemoveAt buggy? (Indexes shift, so you skip the next item.)","Does Dictionary have the same issue? (Yes, modifying during enumeration throws on .NET Framework; .NET Core 3.0+ allows Remove during enumeration.)"],
tip:"RemoveAll sabse clean answer hai. Forward loop wala skip bug bolna extra marks."},
{t:"A static Dictionary used as a cache in your MVC app throws random exceptions under load and once caused 100% CPU. Why, and what do you use instead?",s:1,
a:"Dictionary isn't thread-safe for writes. A static cache is shared by all request threads, so concurrent adds can corrupt its internal buckets, causing exceptions, lost entries or even infinite loops that pin the CPU. I'd use ConcurrentDictionary with GetOrAdd, noting that the value factory can run more than once, so wrap it in Lazy if it's expensive. For real caching with expiry, MemoryCache is better. A plain Dictionary is fine only if it's filled once at startup and then only read.",
h:"Static Dictionary = saare threads ek saath likh rahe hain, andar ka structure toot jaata hai. ConcurrentDictionary ya MemoryCache use karo. Sirf startup pe bhara aur baad mein sirf padha, tab hi normal Dictionary safe hai.",
c:`private static readonly ConcurrentDictionary<int, Lazy<District>> _cache =
    new ConcurrentDictionary<int, Lazy<District>>();

public District GetDistrict(int id) =>
    _cache.GetOrAdd(id, k => new Lazy<District>(() => _repo.LoadDistrict(k))).Value;`,
f:["Is ConcurrentDictionary.GetOrAdd atomic for the factory? (No, the factory may run more than once; only one value is stored.)","What's the difference between MemoryCache and a dictionary? (Expiry, eviction and memory limits.)"],
tip:"\"Concurrent writes corrupt internal state\" — CPU 100% wala symptom jaanna real production experience jaisa lagta hai."},
{t:"What does yield return do, and what's the gotcha with argument validation?",s:0,
a:"yield return turns a method into an iterator: the compiler generates a state machine, and items are produced one by one as the caller enumerates, so it's deferred and memory-efficient for large sequences. The gotcha is that nothing in the method runs until enumeration starts, including argument checks, so an ArgumentNullException appears later, far from the call. The fix is a public wrapper that validates immediately and calls a private iterator method.",
h:"yield return = ek-ek item dena, poori list banaye bina. Lekin method ka code tab tak chalta hi nahi jab tak koi foreach na kare — isliye null check bhi der se fail hota hai.",
c:`public static IEnumerable<string> ReadLines(string path)
{
    if (path == null) throw new ArgumentNullException(nameof(path)); // runs now
    return ReadLinesIterator(path);
}
private static IEnumerable<string> ReadLinesIterator(string path)
{
    using (var reader = new StreamReader(path))
    {
        string line;
        while ((line = reader.ReadLine()) != null)
            yield return line;    // one line at a time
    }
}`,
f:["What does yield break do? (Ends the sequence.)","When does the using block dispose the reader? (When enumeration completes or the enumerator is disposed.)"],
tip:"Validation wala gotcha bahut kam log jaante hain — yeh aapko alag dikhata hai."}
],
coding:[
{t:"C9 · LINQ exercises",p:"Given <code>List&lt;Employee&gt;</code> (<code>Id, Name, DeptId, Salary</code>) and <code>List&lt;Department&gt;</code> (<code>DeptId, DeptName</code>), write LINQ to:<br>1) group employees by department name with count,<br>2) get the top 3 highest-paid employees,<br>3) get the average salary per department, highest first.",hint:"Pehle Join se department ka naam lao, phir GroupBy. Top 3 ke liye OrderByDescending + Take(3).",
sol:{code:`// 1) Employees per department (with name)
var perDept = employees
    .Join(departments, e => e.DeptId, d => d.DeptId,
          (e, d) => new { d.DeptName, e.Name })
    .GroupBy(x => x.DeptName)
    .Select(g => new { Dept = g.Key, Count = g.Count(),
                       Names = string.Join(", ", g.Select(x => x.Name)) });

// 2) Top 3 highest-paid employees
var top3 = employees
    .OrderByDescending(e => e.Salary)
    .ThenBy(e => e.Name)            // deterministic order for ties
    .Take(3)
    .ToList();

// 2b) Employees earning the top 3 DISTINCT salaries
var top3Salaries = employees.Select(e => e.Salary).Distinct()
    .OrderByDescending(s => s).Take(3).ToList();
var inTop3 = employees.Where(e => top3Salaries.Contains(e.Salary));

// 3) Average salary per department, highest first (query syntax)
var avg = from e in employees
          group e by e.DeptId into g
          let average = g.Average(x => x.Salary)
          orderby average descending
          select new { DeptId = g.Key, Average = Math.Round(average, 2) };`,expl:"<p><b>Complexity:</b> GroupBy and Join are hash-based, about O(n + m). OrderBy is O(n log n); Take(3) after OrderBy still sorts everything in LINQ to Objects (a single pass with a small heap would be O(n) if it mattered).</p><p><b>Common mistakes:</b> confusing \"top 3 employees\" with \"top 3 distinct salaries\" (ask which one!), forgetting ThenBy so ties come back in random order, and an inner Join silently dropping employees with no matching department (use a left join if they must appear).</p><p><b>How to present:</b> clarify ties first, write method syntax, and mention that against EF/IQueryable the same LINQ becomes SQL GROUP BY / ORDER BY / FETCH FIRST.</p><p class=\"note\">Hinglish: Join se naam lao, GroupBy se dher banao, har dher pe Count/Average. Top 3 mein pehle poochho: 3 log chahiye ya 3 alag salaries?</p>"}},
{t:"C10 · First non-repeating character",p:"Return the first character that appears <b>exactly once</b> in a string. Examples: <code>\"swiss\"</code> → <code>'w'</code>, <code>\"aabbcc\"</code> → none. Decide how to signal \"none\".",hint:"Do pass: pehle har character ki ginti (Dictionary), phir string ko order mein dobara ghoomo aur pehla count == 1 wala lautao.",
sol:{code:`public static char? FirstNonRepeating(string s)
{
    if (string.IsNullOrEmpty(s)) return null;

    var counts = new Dictionary<char, int>();
    foreach (char ch in s)
        counts[ch] = counts.TryGetValue(ch, out int c) ? c + 1 : 1;

    foreach (char ch in s)            // second pass keeps original order
        if (counts[ch] == 1) return ch;

    return null;                      // none found
}

// LINQ version (readable)
public static char? FirstNonRepeatingLinq(string s) =>
    s?.GroupBy(ch => ch)
      .Where(g => g.Count() == 1)
      .Select(g => (char?)g.Key)
      .FirstOrDefault();`,expl:"<p><b>Complexity:</b> O(n) time, O(k) space for k distinct characters. For plain ASCII you can use an <code>int[128]</code> instead of a Dictionary.</p><p><b>Common mistakes:</b> iterating over the dictionary instead of the string in the second pass (Dictionary enumeration order isn't guaranteed), nested loops (O(n²)), and returning <code>'\\0'</code> or a space as \"none\", which is ambiguous; <code>char?</code> is clearer. The LINQ version relies on GroupBy keeping the order of first appearance, which LINQ to Objects does.</p><p><b>How to present:</b> \"Two passes: count, then scan in original order.\" Ask whether the check should be case-insensitive ('S' vs 's').</p><p class=\"note\">Hinglish: Pehle sab ki ginti karo, phir string ko shuru se dobara padho — jiski ginti 1 hai, wahi jawab. Dictionary pe loop mat chalao, order ki guarantee nahi.</p>"}}],
sql:{schema:`-- DB2
CREATE TABLE DEPARTMENT (
  DEPT_ID   INTEGER NOT NULL PRIMARY KEY,
  DEPT_NAME VARCHAR(50) NOT NULL
);
CREATE TABLE EMPLOYEE (
  EMP_ID   INTEGER NOT NULL PRIMARY KEY,
  EMP_NAME VARCHAR(50),
  DEPT_ID  INTEGER REFERENCES DEPARTMENT(DEPT_ID),
  SALARY   DECIMAL(10,2)
);
CREATE TABLE APPLICANT (
  APPLICANT_ID INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  FULL_NAME    VARCHAR(100) NOT NULL,
  MOBILE       CHAR(10),
  EMAIL        VARCHAR(100),
  CREATED_ON   TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP
);`,
items:[
{t:"S9 · Delete duplicate records keeping the lowest ID",p:"The <code>APPLICANT</code> table has duplicate rows for the same <code>MOBILE</code> (a bulk upload ran twice). Delete the duplicates, <b>keeping the row with the lowest APPLICANT_ID</b> for each mobile. Then make sure it can't happen again.",
sol:{code:`-- DB2 · Step 1: preview what will be deleted
SELECT APPLICANT_ID, MOBILE, FULL_NAME
FROM (SELECT APPLICANT_ID, MOBILE, FULL_NAME,
             ROW_NUMBER() OVER (PARTITION BY MOBILE ORDER BY APPLICANT_ID) AS RN
      FROM APPLICANT
      WHERE MOBILE IS NOT NULL) T
WHERE RN > 1;

-- DB2 · Step 2a: delete using ROW_NUMBER
DELETE FROM APPLICANT
WHERE APPLICANT_ID IN (
    SELECT APPLICANT_ID
    FROM (SELECT APPLICANT_ID,
                 ROW_NUMBER() OVER (PARTITION BY MOBILE ORDER BY APPLICANT_ID) AS RN
          FROM APPLICANT
          WHERE MOBILE IS NOT NULL) T
    WHERE RN > 1);

-- DB2 · Step 2b: alternative with EXISTS
DELETE FROM APPLICANT A
WHERE EXISTS (SELECT 1 FROM APPLICANT B
              WHERE B.MOBILE = A.MOBILE
                AND B.APPLICANT_ID < A.APPLICANT_ID);

-- Step 3: prevent it (fails with SQLCODE -803 on future duplicates)
CREATE UNIQUE INDEX UX_APPLICANT_MOBILE ON APPLICANT (MOBILE);`,expl:"<p><b>Approach:</b> ROW_NUMBER numbers rows inside each MOBILE group in ID order; everything with RN &gt; 1 is a duplicate. The EXISTS version says \"delete a row if a row with the same mobile and a smaller ID exists\". Both keep exactly the lowest ID.</p><p><b>NULL trap:</b> a tempting version is <code>DELETE ... WHERE APPLICANT_ID NOT IN (SELECT MIN(APPLICANT_ID) FROM APPLICANT GROUP BY MOBILE)</code>. GROUP BY puts all NULL mobiles in one group, so it would delete every NULL-mobile applicant except one. Here we exclude NULLs explicitly (and <code>B.MOBILE = A.MOBILE</code> is never true for NULLs).</p><p><b>Safety:</b> preview with SELECT first, take a backup or export, run inside a transaction and check the row count before COMMIT. Check child tables first (FK violations give SQLCODE -532 or cascade, depending on the delete rule). Note that in DB2 a unique index allows only one NULL unless you add <code>EXCLUDE NULL KEYS</code> (DB2 LUW 10.5+).</p><p><b>Other databases:</b> MySQL doesn't allow the same table in a DELETE subquery like this (error 1093); SQL Server can delete through a CTE directly.</p><p class=\"note\">Hinglish: Har mobile ke group mein sabse chhota ID rakho, baaki hatao. Pehle SELECT se dekho kya udega, backup lo, phir unique index lagao taaki dobara na ho.</p>"}},
{t:"S10 · Top 2 salaries per department",p:"For every department, show the employees earning the <b>top 2 distinct salaries</b>, with department name, employee name, salary and rank.",
sol:{code:`-- DB2 · DENSE_RANK per department
SELECT D.DEPT_NAME, T.EMP_NAME, T.SALARY, T.RNK
FROM (SELECT E.DEPT_ID, E.EMP_NAME, E.SALARY,
             DENSE_RANK() OVER (PARTITION BY E.DEPT_ID
                                ORDER BY E.SALARY DESC) AS RNK
      FROM EMPLOYEE E
      WHERE E.SALARY IS NOT NULL) T
JOIN DEPARTMENT D ON D.DEPT_ID = T.DEPT_ID
WHERE T.RNK <= 2
ORDER BY D.DEPT_NAME, T.RNK, T.EMP_NAME;

-- DB2 · Without window functions (correlated)
SELECT E1.DEPT_ID, E1.EMP_NAME, E1.SALARY
FROM EMPLOYEE E1
WHERE 2 > (SELECT COUNT(DISTINCT E2.SALARY)
           FROM EMPLOYEE E2
           WHERE E2.DEPT_ID = E1.DEPT_ID
             AND E2.SALARY > E1.SALARY)
ORDER BY E1.DEPT_ID, E1.SALARY DESC;`,expl:"<p><b>Approach:</b> <code>PARTITION BY DEPT_ID</code> restarts the ranking for every department; filtering RNK &lt;= 2 keeps the top two salary levels. The ranking must be in a subquery (or CTE) because a window function can't be used directly in WHERE.</p><p><b>Ties:</b> DENSE_RANK returns everyone on the top two salary levels (could be more than 2 people). If the requirement is \"exactly 2 people per department\", use ROW_NUMBER with a tie-breaker like <code>ORDER BY SALARY DESC, EMP_ID</code>. RANK would skip rank 2 after a tie at the top. Say which one you're using and why.</p><p><b>Performance:</b> an index on <code>(DEPT_ID, SALARY DESC)</code> helps both versions; the correlated version is O(n²)-ish and only for old systems.</p><p class=\"note\">Hinglish: PARTITION BY = har department ki alag ranking. DENSE_RANK ties ko saath rakhta hai, ROW_NUMBER exact 2 log deta hai — requirement poochh ke chuno.</p>"}}]},
yourTurn:["What's the output: var q = nums.Where(n => n > 2); nums.Add(10); Console.WriteLine(q.Count()); if nums starts as {1, 2, 3}?","When would you choose SortedDictionary over Dictionary?","What does where T : new() allow, and what doesn't it allow?","Why might Single() be slower than First() on a database query?","Scenario: a background job reads 2 million rows from DB2 into a List and then processes them, and the server runs out of memory. How would you redesign it?"],
yourTurnAns:["2. The query is deferred, so it runs at Count() time and sees both 3 and 10.","When you need keys kept in sorted order (for example to iterate in order or find ranges). It costs O(log n) per operation instead of average O(1).","It allows new T() inside generic code because T must have a public parameterless constructor. It doesn't let you call constructors with parameters, and it must be the last constraint listed.","Single must check that there's no second match, so it fetches up to 2 rows (and may scan further for the second), while First can stop at the first row.","Stream instead of loading everything: read with a DataReader / IEnumerable and process row by row, or process in batches using keyset paging (WHERE ID > lastId ORDER BY ID FETCH FIRST 5000 ROWS ONLY), commit per batch and log progress so the job can resume. If possible, push set-based work into DB2 SQL itself."],
revision:["Choose collections by main operation: index (List), key (Dictionary), uniqueness (HashSet), FIFO (Queue), LIFO (Stack).","List.Contains is O(n); in a loop it becomes O(n²) — use HashSet.","Keys in hash collections must not change after insertion.","Generic constraints: class, struct, new(), base, interface, unmanaged (7.3), notnull (8).","IEnumerable<out T> is covariant; List<T> is invariant.","LINQ is deferred until enumerated; ToList/Count/First execute immediately.","Multiple enumeration of a DB query = multiple DB hits and inconsistent data.","IQueryable builds SQL; ToList before Where loads the whole table.","Single = exactly one (throws on duplicates); FirstOrDefault needs a null check.","Static Dictionary under concurrent writes corrupts — use ConcurrentDictionary or MemoryCache."]};
