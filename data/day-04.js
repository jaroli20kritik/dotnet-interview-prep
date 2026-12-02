/* Day 4 */
DAYS[4]={title:"Exceptions, delegates, events, lambdas",week:"Week 1 · C# Fundamentals",
chips:["try / catch / finally","throw vs throw ex","Custom exceptions & when","Global error handling","Func / Action / Predicate","Events & closures"],
concepts:`
<h2>Day 3 recap (2 minute)</h2>
<ul><li>Encapsulation = object apne rules khud protect kare; setter ki jagah <code>Approve()</code> jaise methods.</li><li><code>protected internal</code> = OR, <code>private protected</code> = AND.</li><li>Static field web app mein saare users ka shared hota hai — per-user data kabhi nahi.</li><li>Extension method asal mein static call hai; instance method hamesha jeet-ta hai.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Exceptions</h3>
<p><code>try</code> mein risky kaam, <code>catch</code> mein handle, <code>finally</code> mein cleanup jo hamesha chalna chahiye (connection band karna). Rule simple hai: <b>sirf wahi exception pakdo jise aap sach mein handle kar sakte ho</b>. Baaki ko upar jaane do, aur ek jagah (global handler) log karo.</p>
<p><code>throw;</code> original stack trace bachata hai. <code>throw ex;</code> stack trace ko wahin se reset kar deta hai, isliye debugging mein asli line kho jaati hai.</p>
<p><b>Analogy:</b> Hospital ka emergency system. Ward ka nurse (catch) chhoti problem khud sambhaalti hai; badi problem ho to senior doctor (global handler) ko bhejti hai, poori report (stack trace) ke saath. Report phaad ke nayi likhna = <code>throw ex</code>.</p>
<h3>Delegates</h3>
<p>Delegate = method ka <b>type-safe pointer</b>. Aap method ko variable ki tarah pass kar sakte ho. Ready-made delegates: <code>Func&lt;T,TResult&gt;</code> (value return karta hai), <code>Action&lt;T&gt;</code> (void), <code>Predicate&lt;T&gt;</code> (bool return).</p>
<h3>Events</h3>
<p>Event = delegate ke upar ek suraksha layer. Bahar wale sirf <code>+=</code> (subscribe) aur <code>-=</code> (unsubscribe) kar sakte hain; event ko <b>raise sirf owner class</b> kar sakti hai. Jaise YouTube channel: aap subscribe kar sakte ho, lekin video sirf channel wala upload karta hai.</p>
<h3>Lambdas aur closures</h3>
<p>Lambda = chhota anonymous method: <code>x =&gt; x * 2</code>. Jab lambda bahar ka variable use karta hai, to woh variable ko <b>capture</b> karta hai (value nahi, variable khud). Isliye loop mein lambda banao to sab ek hi variable dekh sakte hain — yeh classic interview trap hai.</p>`,
qa:[
{t:"How does try/catch/finally work, and when does finally not run?",s:0,
a:"The try block runs the risky code, catch blocks are checked top to bottom and the first matching type handles the exception, so specific types must come before general ones. finally runs whether or not an exception occurred, even after a return, which is why cleanup goes there. It doesn't run if the process dies: Environment.FailFast, a StackOverflowException, the process being killed, or an infinite loop inside try. In practice I use using blocks for most cleanup, which compile to try/finally.",
h:"finally = \"kuch bhi ho, yeh kaam karna hai\" — return ke baad bhi chalta hai. Sirf tab nahi chalta jab process hi mar jaaye. Catch order mein specific pehle, Exception sabse last.",
c:`try {
    conn.Open();
    return cmd.ExecuteScalar();
}
catch (DB2Exception ex) when (ex.Errors[0].NativeError == -911) { /* deadlock: retry */ throw; }
catch (DB2Exception ex) { _log.Error(ex); throw; }
finally {
    conn.Close();   // runs even after return
}`,
f:["What if catch(Exception) is placed before catch(DB2Exception)? (Compile error CS0160: the later catch is unreachable.)","Can finally change the returned value? (Not for a value already evaluated by return.)"],
tip:"\"finally return ke baad bhi chalta hai\" + \"kab nahi chalta\" — dono parts bolo."},
{t:"throw vs throw ex vs throw new: what's the difference?",s:0,
a:"throw; rethrows the current exception and preserves the original stack trace. throw ex; rethrows the same object but resets the stack trace to the current line, so you lose where the error actually happened. throw new SomeException(message, ex) wraps it with more context, and the original stays in InnerException. So I use throw; to rethrow after logging, and wrapping when I want to add meaning at a layer boundary, always passing the inner exception.",
h:"throw; = asli report aage bhejo. throw ex; = report ka pehla page phaad do, ab lagta hai galti yahin hui. Wrap karna ho to inner exception zaroor pass karo.",
c:`catch (Exception ex) {
    _log.Error(ex);
    throw;          // keeps original stack trace
    // throw ex;    // stack trace now starts HERE (bad)
}

catch (DB2Exception ex) {
    throw new DataAccessException("Failed to load application " + id, ex); // inner kept
}`,
f:["What is ExceptionDispatchInfo.Capture used for? (Rethrowing a captured exception later while keeping its stack trace.)","Which code analysis rule flags throw ex? (CA2200.)"],
tip:"Bahut common sawaal hai. Code se dikhana ki throw ex kya kho deta hai — wahi poora answer hai."},
{t:"Production logs show every error's stack trace ending in BaseRepository.Execute, never in the actual query method. What's going on?",s:1,
a:"Most likely BaseRepository catches exceptions and does throw ex, or throws a new exception without passing the original as the inner exception. Either way the original stack trace is lost, so every log points to the same line. I'd change it to throw; or wrap with the inner exception, and make sure the logger writes ex.ToString(), which includes inner exceptions and full stack traces, rather than only ex.Message.",
h:"Sab errors ek hi line pe dikh rahe hain = kisi ne beech mein stack trace reset kar diya. throw ex hatao, inner exception pass karo, aur log mein ex.ToString() likho, sirf Message nahi.",
c:`// Before
catch (Exception ex) { throw new Exception("DB error"); }   // original lost

// After
catch (DB2Exception ex) {
    throw new DataAccessException("DB error in " + procName, ex);
}
// Logging
_log.Error(ex.ToString());   // includes inner exceptions + stack`,
f:["What does ex.Message miss? (Stack trace, type and inner exceptions.)","Should a repository catch exceptions at all? (Only to add context or translate; otherwise let them bubble up.)"],
tip:"Debugging scenario: symptom → cause (throw ex / no inner) → fix → logging improvement. Yeh structure follow karo."},
{t:"When and how would you create a custom exception?",s:0,
a:"When callers need to react differently to a specific business failure, such as ApplicationNotFoundException or PaymentAlreadyProcessedException, and a built-in type wouldn't express it. I derive from Exception, name it ending in Exception, provide the standard constructors including one that takes an inner exception, and add useful properties like an application number. I don't create custom exceptions for every error, and I don't use them for normal validation flow.",
h:"Custom exception tab banao jab upar wala code usko alag tareeke se handle karega, jaise NotFound pe 404 dikhana. Har chhoti cheez ke liye nayi class banana zaroori nahi.",
c:`public class ApplicationNotFoundException : Exception {
    public string ApplicationNo { get; }
    public ApplicationNotFoundException(string appNo)
        : base("Application " + appNo + " not found") => ApplicationNo = appNo;
    public ApplicationNotFoundException(string message, Exception inner)
        : base(message, inner) { }
}`,
f:["Should you derive from ApplicationException? (No, Microsoft recommends Exception.)","Do you still need [Serializable] and the serialization constructor? (It was the .NET Framework guidance; that constructor is obsolete in .NET 8.)"],
tip:"Kab NAHI banana — yeh bolna maturity dikhata hai. Inner exception wala constructor mat bhoolna."},
{t:"What are exception filters (the when keyword), and why are they better than catching and rethrowing?",s:0,
a:"Exception filters, from C# 6, let a catch block run only if a condition is true, such as catch (DB2Exception ex) when (ex.Errors[0].NativeError == -911). If the condition is false, the exception keeps propagating as if that catch didn't exist, and the stack isn't unwound at that point. That's cleaner than catching, checking and rethrowing, and it preserves full debugging context. A common trick is a logging filter that logs and returns false.",
h:"when = \"yeh catch sirf is condition pe lagega\". Condition false ho to exception aage nikal jaata hai, jaise yeh catch tha hi nahi. Rethrow ki zarurat hi nahi padti.",
c:`try { await SaveAsync(app); }
catch (DB2Exception ex) when (ex.Errors[0].NativeError == -803)
{
    // duplicate key: show friendly message
    ModelState.AddModelError("", "Application already submitted.");
}
catch (Exception ex) when (Log(ex)) { }   // Log returns false: logs, never catches

static bool Log(Exception ex) { _log.Error(ex); return false; }`,
f:["Which C# version added exception filters? (C# 6.)","What happens if the filter itself throws? (That exception is swallowed and the filter is treated as false.)"],
tip:"DB2 SQLCODE (-803 duplicate, -911 deadlock) ke saath example do — real project jaisa lagta hai."},
{t:"Payment failures were going unnoticed for weeks. You find catch (Exception) { } in the payment service. How do you fix this properly?",s:1,
a:"An empty catch swallows the error, so the caller believes the payment succeeded. First I'd remove it or narrow it to exceptions we can genuinely handle, like a gateway timeout we can retry. Anything else should be logged with context, such as the application number and transaction id, and rethrown or turned into a clear failed result. I'd mark the payment as pending verification rather than success, add alerting on failures, and check other code for similar empty catches.",
h:"Khaali catch = aag lagi, alarm band kar diya. Sirf handle hone wale exceptions pakdo, baaki log karke aage bhejo, aur payment ko galti se success mat maano.",
c:`// Before
try { gateway.Charge(req); } catch (Exception) { }

// After
try { await gateway.ChargeAsync(req); }
catch (TimeoutException ex) {
    _log.Warn(ex, "Gateway timeout for txn " + req.TxnId);
    await _repo.MarkPendingVerificationAsync(req.TxnId);
    throw;
}`,
f:["How would you find similar issues across the codebase? (Search for empty catch blocks, use analyzers.)","Why is retrying a payment dangerous? (Double charge — needs idempotency keys.)"],
tip:"Payment = paisa. Idempotency aur \"pending verification\" status bolna real experience jaisa lagta hai."},
{t:"Users see the yellow screen of death with a stack trace in your ASP.NET MVC 5 portal. How do you set up global exception handling?",s:1,
a:"Showing stack traces is a security risk. In MVC 5, I'd register HandleErrorAttribute or a custom subclass in FilterConfig, which handles exceptions from controllers and views and shows an Error view when customErrors is On or RemoteOnly. Application_Error in Global.asax catches what MVC filters don't, such as errors outside the MVC pipeline, logs Server.GetLastError and redirects to a friendly page. Web API 2 has its own exception filters and IExceptionLogger. In ASP.NET Core it's UseExceptionHandler middleware.",
h:"Global handler = ek central jagah jahan saare unhandled errors aate hain. User ko friendly page, log mein poori detail. Stack trace user ko dikhana security risk hai.",
c:`// FilterConfig.cs
filters.Add(new CustomHandleErrorAttribute()); // logs + shows Error view

// Global.asax.cs
protected void Application_Error() {
    var ex = Server.GetLastError();
    Logger.Error(ex);
}

// Web.config
<customErrors mode="RemoteOnly" defaultRedirect="~/Error" />`,
f:["Does HandleErrorAttribute catch 404s? (No, only exceptions thrown in the MVC pipeline; 404s need customErrors/httpErrors.)","How is this done in ASP.NET Core? (UseExceptionHandler, plus IExceptionHandler in .NET 8.)"],
tip:"MVC 5 aur Core dono ka naam lo — legacy + modern dono samajh dikhegi. customErrors ka mode bhi yaad rakho."},
{t:"Why shouldn't exceptions be used for normal control flow?",s:0,
a:"Throwing is expensive compared to a normal return, because the runtime builds a stack trace and unwinds frames, and it makes code harder to read and debug. Expected situations, like invalid user input or a missing optional record, should be handled with checks, TryParse-style methods or result objects. Exceptions are for truly unexpected failures, such as the database being down or a broken invariant. In a busy API, exceptions in hot paths also flood logs.",
h:"Galat mobile number expected hai, exception nahi. int.TryParse jaisa pattern use karo. Exception tab, jab sach mein kuch unexpected tootega.",
c:`// Bad
try { age = int.Parse(input); } catch (FormatException) { age = 0; }

// Good
if (!int.TryParse(input, out age)) ModelState.AddModelError("Age", "Invalid age");`,
f:["What is the Try pattern? (bool TryX(..., out T result).)","What is a Result object? (A return type carrying success/failure and errors instead of throwing.)"],
tip:"TryParse ka example sabse simple aur powerful hai."},
{t:"What is a delegate, and why do we need it?",s:0,
a:"A delegate is a type-safe reference to a method with a specific signature. It lets you pass behaviour around as data: callbacks, strategies, event handlers and LINQ predicates all rely on delegates. The compiler checks that the method's parameters and return type match, unlike function pointers in C. Anonymous methods and lambdas are just short ways of creating delegate instances.",
h:"Delegate = method ka phone number. Aap number kisi ko de do, woh baad mein call kar lega. Type-safe hai, matlab galat signature wala method assign hi nahi hoga.",
c:`public delegate decimal FeeRule(decimal area);

decimal Residential(decimal a) => a * 100m;
FeeRule rule = Residential;
rule += a => a * 150m;            // multicast (see next question)
Console.WriteLine(rule(200m));    // 30000 (last one's result)`,
f:["Is a delegate a class? (Yes, it compiles to a class deriving from MulticastDelegate.)","What's the difference between a delegate and an interface with one method? (Both work; delegates are lighter for single callbacks.)"],
tip:"\"Type-safe function pointer\" bolo aur LINQ/events se jodo."},
{t:"Func vs Action vs Predicate: when do you use each?",s:0,
a:"They're built-in generic delegates, so you rarely need custom delegate types. Func has up to 16 inputs and its last type parameter is the return type. Action takes up to 16 inputs and returns void. Predicate takes one input and returns bool, used by methods like List.FindAll and RemoveAll. LINQ uses Func instead of Predicate, for example Where takes a Func returning bool, so Func is the more general choice.",
h:"Func = kuch wapas deta hai (last type = return). Action = kuch wapas nahi (void). Predicate = haan/na (bool) batata hai.",
c:`Func<decimal, decimal, decimal> addGst = (amt, rate) => amt + amt * rate / 100;
Action<string> notify = msg => Console.WriteLine("SMS: " + msg);
Predicate<Application> isPending = a => a.Status == "Pending";

var pending = applications.FindAll(isPending);         // List<T>.FindAll
var pending2 = applications.Where(a => a.Status == "Pending"); // Func<T,bool>`,
f:["Can you pass a Predicate to LINQ Where? (Not directly; the types are different.)","What does Func<int> mean? (No input, returns int.)"],
tip:"\"Last generic parameter = return type\" — Func ka yeh point zaroor bolo."},
{t:"What is a multicast delegate? What happens to return values and exceptions?",s:0,
a:"A delegate can hold an invocation list of several methods, combined with += and removed with -=. Invoking it calls them in order. If they return values, you only get the last method's result. If one handler throws, the remaining handlers don't run and the exception goes to the caller. When I need every result, or need each handler isolated, I loop over GetInvocationList and call each one in its own try/catch.",
h:"Multicast = ek delegate mein kai methods ki list. Return value sirf aakhri wale ka milta hai, aur beech mein koi fail hua to baaki chalte hi nahi.",
c:`Action<string> notify = SendSms;
notify += SendEmail;
notify += SendPush;

foreach (Action<string> handler in notify.GetInvocationList()) {
    try { handler("Application approved"); }
    catch (Exception ex) { _log.Error(ex); }   // one failure doesn't stop others
}`,
f:["Are delegates immutable? (Yes; += creates a new delegate instance.)","What happens if you invoke a null delegate? (NullReferenceException — use ?.Invoke.)"],
tip:"\"Last return value wins\" aur \"exception stops the rest\" — dono traps bolo."},
{t:"Events vs delegates: why does the event keyword exist?",s:0,
a:"An event is a delegate with restricted access. Outside the class, subscribers can only add or remove handlers with += and -=. They can't invoke the event, set it to null or replace the whole list with =. Only the owning class can raise it. With a public delegate field, any caller could wipe out other subscribers or fire the notification falsely. By convention events use EventHandler or EventHandler<TEventArgs> with a sender and args.",
h:"Public delegate = koi bhi poori subscriber list mita sakta hai ya khud notification bhej sakta hai. Event lagao to bahar wale sirf subscribe/unsubscribe kar sakte hain, raise sirf owner karega.",
c:`public class PaymentService {
    public event EventHandler<PaymentEventArgs> PaymentReceived;

    protected virtual void OnPaymentReceived(PaymentEventArgs e)
        => PaymentReceived?.Invoke(this, e);   // thread-safe null check
}
// Outside:
svc.PaymentReceived += (s, e) => SendReceipt(e.TxnId);  // OK
// svc.PaymentReceived = null;                         // compile error
// svc.PaymentReceived(this, args);                    // compile error`,
f:["Why ?.Invoke instead of if (X != null) X(...)? (It reads the delegate once, avoiding a race with an unsubscribe.)","What are event accessors (add/remove)? (Custom logic for subscribe/unsubscribe.)"],
tip:"Ek line: \"event = encapsulated delegate\". Phir 2 cheezein jo bahar se nahi kar sakte."},
{t:"Memory keeps growing in a long-running service. Profiling shows thousands of ReportViewer objects still alive. They subscribe to a static event. Why?",s:1,
a:"An event holds strong references to its subscribers' handlers. Because the publisher is static, it lives for the whole application, so every ReportViewer that subscribed stays reachable and can never be garbage collected. That's the classic event-handler memory leak. The fix is to unsubscribe with -= when the subscriber is done, typically in Dispose, or avoid static events, or use a weak event pattern. Lambdas are tricky here: you must store the handler in a variable to unsubscribe it.",
h:"Event publisher subscriber ka haath pakad ke rakhta hai. Publisher static hai to kabhi nahi marega, aur subscribers bhi nahi marenge. Kaam khatam → -= karo, Dispose mein.",
c:`public class ReportViewer : IDisposable {
    private readonly EventHandler _handler;
    public ReportViewer() {
        _handler = (s, e) => Refresh();
        AppEvents.DataChanged += _handler;   // static publisher
    }
    public void Dispose() => AppEvents.DataChanged -= _handler;
}`,
f:["Does a subscriber keep the publisher alive? (No, the publisher references the subscriber, not the other way.)","Why can't you unsubscribe an inline lambda? (Each lambda expression creates a new delegate instance.)"],
tip:"Direction yaad rakho: publisher → subscriber reference. Galat direction bolna common mistake hai."},
{t:"What is a closure? What exactly does a lambda capture?",s:0,
a:"A closure is a lambda or anonymous method that uses variables from its enclosing scope. It captures the variable itself, not a copy of its value at that moment. The compiler moves the captured variables into a hidden class on the heap, so the lambda sees later changes and the variable lives as long as the delegate does. That's powerful, but it can extend object lifetimes and cause surprises when the variable changes after the lambda is created.",
h:"Lambda variable ki photo nahi leta, variable ka live link rakhta hai. Baad mein variable badla to lambda ko naya value dikhega.",
c:`int threshold = 1000;
Func<decimal, bool> isHigh = fee => fee > threshold;
threshold = 5000;
Console.WriteLine(isHigh(2000));  // False — sees the updated 5000

// The compiler generates roughly:
// class DisplayClass { public int threshold; public bool M(decimal fee) => fee > threshold; }`,
f:["What is a static lambda (C# 9)? (A lambda marked static that can't capture, avoiding accidental allocations.)","Why can closures cause memory leaks? (The captured objects live as long as the delegate.)"],
tip:"\"Captures the variable, not the value\" — yahi line interviewer sunna chahta hai."},
{t:"This loop should print 0, 1, 2 but prints 3, 3, 3. Why, and how do you fix it?",s:1,
a:"All three lambdas capture the same loop variable i, not its value at each iteration. By the time they run, the loop has finished and i is 3. The fix is to copy i into a new local variable inside the loop body, so each lambda captures its own variable. Since C# 5, foreach creates a fresh variable per iteration, so foreach doesn't have this problem, but a for loop still does.",
h:"Teeno lambdas ek hi i ko dekh rahe hain, aur jab chalte hain tab tak i = 3 ho chuka hai. Loop ke andar naya local variable banao, har lambda ko apna copy milega.",
c:`var actions = new List<Action>();
for (int i = 0; i < 3; i++)
    actions.Add(() => Console.Write(i + " "));
actions.ForEach(a => a());         // 3 3 3

actions.Clear();
for (int i = 0; i < 3; i++) {
    int copy = i;                  // fresh variable per iteration
    actions.Add(() => Console.Write(copy + " "));
}
actions.ForEach(a => a());         // 0 1 2`,
f:["Does foreach have this issue in C# 5 and later? (No.)","Where does this bite in real code? (Starting tasks or timers inside a for loop.)"],
tip:"Pehle output bolo, phir reason (same variable captured), phir fix. C# 5 ka foreach change bonus point hai."},
{t:"An exception is thrown in a finally block, and the logs show only that error, not the original one. Why?",s:1,
a:"If an exception escapes a finally block while another exception is already propagating, the new one replaces it and the original is lost. A typical case is Close or Dispose throwing during cleanup after a database error. The fix is to keep finally blocks, and Dispose methods, from throwing: guard the cleanup with its own try/catch and log, or use using, since well-written Dispose implementations shouldn't throw. Then the original root cause reaches the logs.",
h:"Pehla exception upar ja raha tha, beech mein finally ne naya exception phenk diya — purana gayab. Cleanup code ko khud safe banao, uske andar try/catch lagao.",
c:`DB2Connection conn = null;
try {
    conn = new DB2Connection(cs);
    conn.Open();
    RunQuery(conn);              // throws -911 (original)
}
finally {
    try { conn?.Close(); }       // guard cleanup
    catch (Exception ex) { _log.Warn(ex, "Close failed"); }
}`,
f:["Should Dispose ever throw? (Design guidelines say avoid it.)","How does AggregateException relate? (It's used when multiple exceptions must be kept, e.g. by Task.WhenAll.)"],
tip:"Yeh tricky hai — \"original exception masked\" phrase bolo. Kam log jaante hain."}
],
coding:[
{t:"C7 · Fibonacci",p:"Return the n-th Fibonacci number (F(0)=0, F(1)=1). Write an <b>iterative</b> version and a <b>memoized recursive</b> version. Explain why plain recursion is slow and what happens with large n (overflow).",hint:"Iterative: sirf do variables chahiye (prev, curr). Memoization: jo calculate ho chuka use dictionary/array mein save karo. long bhi F(92) ke baad overflow karta hai.",
sol:{code:`// Iterative: O(n) time, O(1) space
public static long Fib(int n)
{
    if (n < 0) throw new ArgumentOutOfRangeException(nameof(n));
    if (n > 92) throw new OverflowException("F(n) exceeds long for n > 92");
    long prev = 0, curr = 1;
    if (n == 0) return 0;
    for (int i = 2; i <= n; i++)
    {
        long next = prev + curr;
        prev = curr;
        curr = next;
    }
    return curr;
}

// Memoized recursion: O(n) time, O(n) space
private static readonly Dictionary<int, long> _memo = new Dictionary<int, long>();
public static long FibMemo(int n)
{
    if (n <= 1) return n;
    if (_memo.TryGetValue(n, out long cached)) return cached;
    long value = FibMemo(n - 1) + FibMemo(n - 2);
    _memo[n] = value;
    return value;
}`,expl:"<p><b>Complexity:</b> naive recursion is O(2^n) because it recomputes the same values again and again (F(3) is computed many times for F(10)). Memoization stores each result once: O(n) time, O(n) space. Iterative is O(n) time, O(1) space and has no recursion depth issue.</p><p><b>Overflow:</b> <code>int</code> overflows after F(46), <code>long</code> after F(92). In C# integer overflow wraps silently by default; use <code>checked</code> to throw, or <code>System.Numerics.BigInteger</code> for very large n.</p><p><b>Common mistakes:</b> forgetting n = 0/1 base cases, a static memo Dictionary used from many threads (not thread-safe; use a local array or ConcurrentDictionary), and deep recursion for huge n.</p><p><b>How to present:</b> mention naive recursion and why it's exponential, then give iterative as the production answer, and memoization to show you know dynamic programming.</p><p class=\"note\">Hinglish: Har number = pichhle do ka sum. Recursion mein same kaam baar-baar hota hai, isliye memo (yaad rakhna) ya simple loop use karo.</p>"}},
{t:"C8 · Prime check and primes up to n",p:"1) Write <code>bool IsPrime(int n)</code>. 2) Return all primes up to <code>n</code> using the <b>Sieve of Eratosthenes</b>. Example: n = 20 → <code>2, 3, 5, 7, 11, 13, 17, 19</code>.",hint:"Prime check ke liye sirf square root tak divide karke dekho. Sieve: har prime ke multiples ko cross kar do, i*i se shuru karke.",
sol:{code:`public static bool IsPrime(int n)
{
    if (n < 2) return false;
    if (n < 4) return true;           // 2, 3
    if (n % 2 == 0) return false;
    for (int i = 3; (long)i * i <= n; i += 2)
        if (n % i == 0) return false;
    return true;
}

public static List<int> PrimesUpTo(int n)
{
    var result = new List<int>();
    if (n < 2) return result;
    var composite = new bool[n + 1];
    for (int i = 2; (long)i * i <= n; i++)
    {
        if (composite[i]) continue;
        for (int j = i * i; j <= n; j += i)
            composite[j] = true;
    }
    for (int i = 2; i <= n; i++)
        if (!composite[i]) result.Add(i);
    return result;
}`,expl:"<p><b>Complexity:</b> IsPrime is O(√n). Checking every number up to n with IsPrime is O(n√n); the sieve is O(n log log n) time and O(n) space, much faster for ranges.</p><p><b>Common mistakes:</b> treating 1 as prime, looping to n instead of √n, writing <code>i * i &lt;= n</code> in int (can overflow near int.MaxValue, hence the long cast), and starting the inner sieve loop at <code>2*i</code> instead of <code>i*i</code> (correct but slower).</p><p><b>How to present:</b> \"For one number, trial division up to the square root. For many numbers, the sieve, because it marks multiples once instead of testing each number.\" Explain why √n is enough: if n = a × b, one of them must be ≤ √n.</p><p class=\"note\">Hinglish: Ek number check karna ho to √n tak divide karo. Range chahiye to chalni (sieve) lagao: har prime ke saare multiples kaat do, jo bache woh prime.</p>"}}],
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
-- S8 adds the joining date
ALTER TABLE EMPLOYEE ADD COLUMN HIRE_DATE DATE;
CREATE INDEX IX_EMP_HIRE ON EMPLOYEE (HIRE_DATE);`,
items:[
{t:"S7 · Nth highest salary (generic)",p:"Write a query that returns the employee(s) with the <b>Nth highest distinct salary</b>, where N is a parameter. Handle ties. Bonus: wrap it in a DB2 stored procedure.",
sol:{code:`-- DB2 · DENSE_RANK (N passed as a parameter marker ?)
SELECT EMP_ID, EMP_NAME, SALARY
FROM (SELECT EMP_ID, EMP_NAME, SALARY,
             DENSE_RANK() OVER (ORDER BY SALARY DESC) AS RNK
      FROM EMPLOYEE
      WHERE SALARY IS NOT NULL) T
WHERE RNK = ?;

-- DB2 · Without window functions (correlated subquery)
SELECT E1.EMP_ID, E1.EMP_NAME, E1.SALARY
FROM EMPLOYEE E1
WHERE ? - 1 = (SELECT COUNT(DISTINCT E2.SALARY)
               FROM EMPLOYEE E2
               WHERE E2.SALARY > E1.SALARY);

-- DB2 · Stored procedure
CREATE OR REPLACE PROCEDURE GET_NTH_SALARY (IN P_N INTEGER)
  LANGUAGE SQL
  DYNAMIC RESULT SETS 1
BEGIN
  DECLARE C1 CURSOR WITH RETURN FOR
    SELECT EMP_ID, EMP_NAME, SALARY
    FROM (SELECT EMP_ID, EMP_NAME, SALARY,
                 DENSE_RANK() OVER (ORDER BY SALARY DESC) AS RNK
          FROM EMPLOYEE WHERE SALARY IS NOT NULL) T
    WHERE RNK = P_N;
  OPEN C1;
END`,expl:"<p><b>Approach:</b> DENSE_RANK gives equal salaries the same rank with no gaps, so rank N is exactly the Nth distinct salary and tied employees all appear. RANK would leave gaps (1, 1, 3) and ROW_NUMBER would pick one arbitrary row, both wrong for \"Nth highest salary\".</p><p><b>Correlated version:</b> \"exactly N-1 distinct salaries are higher than mine\". It works on old versions but is O(n²) on large tables, so prefer DENSE_RANK.</p><p><b>NULLs:</b> in DB2, NULLs sort high in descending order, so they would get rank 1 unless you filter them out or add <code>NULLS LAST</code>.</p><p><b>From C#:</b> pass N as a parameter (DB2Parameter), never by string concatenation. If N is larger than the number of distinct salaries, the result is empty; handle that in the UI.</p><p class=\"note\">Hinglish: DENSE_RANK barabar salary walon ko same rank deta hai bina gap ke, isliye rank = N wala hi Nth highest hai. N ko hamesha parameter se bhejo.</p>"}},
{t:"S8 · Employees who joined in the last 30 days",p:"Using the new <code>HIRE_DATE</code> column, list employees who joined in the <b>last 30 days</b> (including today), with how many days ago they joined. Newest first.",
sol:{code:`-- DB2
SELECT EMP_ID, EMP_NAME, HIRE_DATE,
       DAYS(CURRENT DATE) - DAYS(HIRE_DATE) AS DAYS_AGO
FROM EMPLOYEE
WHERE HIRE_DATE >= CURRENT DATE - 30 DAYS
  AND HIRE_DATE <= CURRENT DATE
ORDER BY HIRE_DATE DESC;

-- If the column were a TIMESTAMP (e.g. CREATED_TS):
-- WHERE CREATED_TS >= CURRENT TIMESTAMP - 30 DAYS

-- For comparison, SQL Server:
-- WHERE HireDate >= DATEADD(DAY, -30, CAST(GETDATE() AS date))`,expl:"<p><b>Approach:</b> DB2 uses labeled durations for date arithmetic: <code>CURRENT DATE - 30 DAYS</code>. <code>DAYS(d)</code> returns a day number, so subtracting two of them gives the difference in days. The upper bound excludes wrongly future-dated rows.</p><p><b>Index use:</b> keep the column bare on one side of the comparison so the index on HIRE_DATE can be used. Writing <code>WHERE DAYS(CURRENT DATE) - DAYS(HIRE_DATE) &lt;= 30</code> gives the same rows but wraps the column in a function, which usually prevents an index range scan.</p><p><b>NULLs:</b> employees with NULL HIRE_DATE are excluded automatically (comparisons with NULL are unknown). Clarify with the interviewer whether \"last 30 days\" includes today; adjust the boundary (29 or 30) accordingly.</p><p class=\"note\">Hinglish: DB2 mein date se seedha \"- 30 DAYS\" kar sakte ho. Column pe function mat lagao, warna index kaam nahi aata.</p>"}}]},
yourTurn:["What does this print: Func<int> f = () => x; with x = 5 at creation and x = 10 before calling f()?","Can you catch a StackOverflowException in .NET? Why or why not?","How do you unsubscribe from an event if you subscribed with an inline lambda?","What's the difference between Action<string> and Func<string, bool>?","Scenario: a background job loops over 500 applications and calls an external API. One failure stops all the remaining ones. How would you restructure the error handling?"],
yourTurnAns:["It prints 10, because the lambda captures the variable x itself, not the value it had when the lambda was created.","No. Since .NET 2.0 a stack overflow terminates the process and can't be caught. You must prevent it, for example by fixing unbounded recursion or converting recursion to a loop.","You can't with the same inline lambda, because a new lambda creates a different delegate instance. Store the lambda in a variable or field, subscribe with it, and later unsubscribe with -= using that same variable.","Action<string> takes a string and returns nothing (void). Func<string, bool> takes a string and returns a bool, like a predicate.","Put a try/catch around each item's processing inside the loop, log the failure with the application id, record it as failed (or queue it for retry) and continue with the next one. Report a summary at the end and only stop the whole job for fatal errors such as the database being down."],
revision:["finally runs even after return; it doesn't run if the process dies.","throw; keeps the stack trace; throw ex; resets it; wrapping must pass the inner exception.","Catch only what you can handle; log ex.ToString() once, at a global handler.","Exception filters (when, C# 6) avoid catch-and-rethrow; great for DB2 SQLCODEs.","MVC 5: HandleErrorAttribute + Application_Error + customErrors; Core: UseExceptionHandler.","Func returns a value (last type param), Action returns void, Predicate returns bool.","Multicast delegate: last return value wins; one exception stops the rest.","event = encapsulated delegate: outsiders can only += / -=.","Static or long-lived publishers keep subscribers alive: unsubscribe in Dispose.","Lambdas capture variables, not values: for-loop closures need a local copy."]};
