/* Day 45 */
DAYS[45]={title:"Final revision + HR mock",week:"Week 7 · Final week",
chips:["Rapid-fire revision","HR templates","STAR stories","BD to IT story","Salary & notice","Interview-day checklist"],
concepts:`
<h2>Day 44 recap (2 minute)</h2>
<ul><li>NOT IN + NULL = zero rows; NOT EXISTS safe hai.</li><li>.Result in MVC 5 = deadlock; async all the way. Captive dependency = scoped/transient inside singleton.</li><li>Middleware order: routing → CORS → authentication → authorization → endpoints.</li><li>DB2 RR = ANSI Serializable; clustering index best-effort hai, REORG se order wapas.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Aaj ka plan</h3>
<p>Pehle 8 <b>rapid-fire technical</b> sawaal (har ek 20–30 second), phir 10 <b>HR/managerial mock</b> sawaal (har ek 60–90 second). HR mock ko kisi dost ya family member se poochhwao, ya phone pe record karo. Rapid-fire mein score 0–2 (sahi + crisp). HR mein score 0–3: <b>structure</b> (STAR: Situation, Task, Action, Result), <b>honesty</b> (sirf asli kaam), <b>positivity</b> (purani company ya logon ki burai nahi).</p>
<h3>HR answers ka golden rule</h3>
<p>Saare HR answers <b>templates</b> hain — <code>[brackets]</code> mein apna sach bharo. Business Development se IT mein aana weakness nahi, ek <b>story</b> hai: aap requirement samajhte ho, stakeholders se baat kar lete ho, aur [X] saal se ASP.NET MVC + DB2 pe government projects deliver kar rahe ho. Jo kaam nahi kiya, woh mat bolo. Ek follow-up mein jhooth pakda jaata hai aur poora interview kharab ho jaata hai.</p>
<p><b>Analogy:</b> HR round ek shaadi ke rishte ki baat-cheet jaisa hai: dono taraf yeh dekh rahe hain ki saath chal payenge ya nahi. Badha-chadha ke bologe to baad mein dono pachtaayenge.</p>
<h3>Interview-day checklist</h3>
<ul><li><b>Raat pehle:</b> resume ki 2 copies (ya PDF ready), ID proof, latest payslips/offer details agar maange; 7 ghante neend.</li><li><b>Online interview:</b> laptop charged, earphones, stable internet + mobile hotspot backup, shaant kamra, plain background, camera aankhon ke level pe. 10 minute pehle link test karo.</li><li><b>Saath mein yaad:</b> 2-minute intro, apne 2 projects ke facts (module, tables, users, aapka role), 3 STAR stories (prod bug, deadline, disagreement).</li><li><b>Interview ke dauraan:</b> sawaal samajh na aaye to clarify karo; coding mein bol ke socho; nahi pata to bolo "I haven't used that in production, but here's how I'd approach it".</li><li><b>End mein poochhne ke liye 2 sawaal:</b> team ka tech stack/roadmap, aur pehle 90 din mein expectation.</li><li><b>Baad mein:</b> jo sawaal atke, unhe note karo; HR ko chhota thank-you mail.</li></ul>`,
qa:[
{t:"Rapid-fire: record vs class in C#, in one breath.",s:0,
a:"Records, from C# 9, are reference types built for data. They give value-based equality, so two records with the same values are equal, a readable ToString, and with-expressions for non-destructive copies. Positional records have init-only properties, so they're immutable by default. Classes use reference equality by default. I use records for DTOs and value objects, and classes for entities with identity and behaviour.",
h:"Record = data ka packet, values same to dono barabar. Class = identity wala object, do alag objects alag hi hain chahe values same hon. C# 9 se available.",
c:`public record ApplicationDto(string No, string Status);
var a = new ApplicationDto("RJ-1", "PEND");
var b = a with { Status = "APPR" };    // copy with one change
Console.WriteLine(a == new ApplicationDto("RJ-1", "PEND"));   // True`,
f:["What is a record struct? (C# 10: a value-type record.)","Should EF Core entities be records? (Usually not; entities have identity and mutable state.)"],
tip:"Version (C# 9) aur value equality — dono ek line mein. Rapid-fire mein lamba mat kheencho."},
{t:"Rapid-fire: what does a using statement compile into, and what does 'await using' add?",s:0,
a:"A using statement becomes a try/finally block that calls Dispose in the finally, so the resource is released even if an exception is thrown. C# 8 added the using declaration without braces, which disposes at the end of the scope. await using works with IAsyncDisposable and awaits DisposeAsync, which is useful for resources that need asynchronous cleanup, like flushing a stream or closing an async database connection.",
h:"using = automatic try/finally, jisme Dispose pakka chalega. await using = jab safai (dispose) khud async ho, jaise network pe flush karna.",
c:`using (var conn = new DB2Connection(cs)) { conn.Open(); }   // try/finally + Dispose

await using var stream = File.OpenWrite("report.csv");      // C# 8+, IAsyncDisposable`,
f:["Does using catch exceptions? (No, it only guarantees cleanup.)","Which types support IAsyncDisposable? (For example FileStream, DbConnection, and EF Core's DbContext in .NET Core 3.0+.)"],
tip:"\"try/finally\" sunna chahta hai interviewer. using ko exception handling samajhna common galti hai."},
{t:"Rapid-fire: Html.Partial vs Html.RenderPartial vs Html.Action in MVC 5.",s:0,
a:"Html.Partial renders a partial view and returns it as an HTML string, so you use it in an expression. Html.RenderPartial writes directly to the response output, which is slightly more efficient and is called in a code block. Both just use the model you pass. Html.Action runs a child action through a controller, so it can fetch its own data, like a menu or a notifications count. In ASP.NET Core, child actions are replaced by view components.",
h:"Partial/RenderPartial = sirf view ka tukda, data aap do. Action = poora mini controller call, apna data khud laata hai. Core mein iski jagah View Component.",
c:`@Html.Partial("_ApplicantInfo", Model.Applicant)
@{ Html.RenderPartial("_ApplicantInfo", Model.Applicant); }
@Html.Action("PendingCount", "Dashboard")      // child action`,
f:["How do you stop a child action being called directly by URL? ([ChildActionOnly].)","What replaces partials with logic in Core? (View components.)"],
tip:"Core mein View Component bolna bonus hai. Child action ko \"partial\" bolna galti hai."},
{t:"Rapid-fire: what's a DB2 package, and why might you see SQLCODE -805?",s:0,
a:"In DB2, the access plans for static SQL are stored in a package, created by binding the program or, for CLI and .NET clients, the driver's own packages, usually in the NULLID collection. SQLCODE -805 means DB2 couldn't find the package the application needs, typically after a new driver version, a new database or a missing bind. The fix is to bind the required packages, for example the client packages with the db2 bind command, or on z/OS to bind the package into the plan's collection. -818 is the related timestamp mismatch between program and package.",
h:"Package = DB2 ke paas rakhi hui \"pehle se bani query recipes\". -805 = recipe ki kitaab mili hi nahi — naya driver ya naya database aaya aur bind nahi hua. Bind karo, theek.",
f:["What is rebinding used for? (Regenerating access plans after statistics or index changes.)","Static vs dynamic SQL in DB2? (Static is bound in advance into a package; dynamic is prepared at run time and cached.)"],
tip:"-805 aur -818 ka fark yaad rakho. DB2 specific sawaal pe confident jawab aapko alag dikhata hai."},
{t:"Rapid-fire: IOptions vs IOptionsSnapshot vs IOptionsMonitor.",s:0,
a:"All three give typed access to configuration sections. IOptions is a singleton and reads values once, so changes to appsettings aren't picked up. IOptionsSnapshot is scoped and re-reads per request, so it picks up changes but can't be injected into singletons. IOptionsMonitor is a singleton that always gives the current value through CurrentValue and has an OnChange callback, so it's the one for singletons and background services that need live updates.",
h:"IOptions = ek baar padha, bas. Snapshot = har request pe taaza. Monitor = hamesha taaza aur badlaav ki khabar bhi deta hai, singleton mein bhi chalta hai.",
c:`builder.Services.Configure<SmsSettings>(builder.Configuration.GetSection("Sms"));

public class SmsSender {
    private readonly IOptionsMonitor<SmsSettings> _opt;
    public SmsSender(IOptionsMonitor<SmsSettings> opt) => _opt = opt;
    public string Sender => _opt.CurrentValue.SenderId;   // always current
}`,
f:["How do you validate options at startup? (ValidateDataAnnotations plus ValidateOnStart.)","Where do secrets go? (User secrets in development, environment variables or a vault in production, never in appsettings in source control.)"],
tip:"Lifetime ka link (singleton/scoped) bolna zaroori hai. Snapshot ko singleton mein inject karna captive dependency hai."},
{t:"Rapid-fire: what is a covering index, and how do you get one in DB2?",s:0,
a:"A covering index contains every column a query needs, so DB2 can answer from the index alone, an index-only access, without touching the table pages. In DB2 you either add the extra columns to the index key, or, on DB2 LUW, use INCLUDE columns, which are allowed only on unique indexes. The trade-off is a bigger index and slower inserts and updates, so I cover only hot queries, like the officer inbox or a status count.",
h:"Covering index = kitaab ki index mein hi jawab likha hai, poori kitaab kholne ki zarurat nahi. Lekin index mota hoga aur insert slow, isliye sirf important queries ke liye.",
c:`-- DB2 LUW: INCLUDE only on a unique index
CREATE UNIQUE INDEX UX_APP_NO ON APPLICATION (APPLICATION_NO) INCLUDE (STATUS, OFFICE_ID);

-- Non-unique: put the columns in the key
CREATE INDEX IX_APP_OFF_STATUS ON APPLICATION (OFFICE_ID, STATUS, CREATED_DATE);
-- SELECT STATUS, COUNT(*) FROM APPLICATION WHERE OFFICE_ID = ? GROUP BY STATUS  -> index-only`,
f:["How do you confirm index-only access? (EXPLAIN shows an index scan with no table fetch.)","Why not cover every query? (Write cost, storage, and more indexes for the optimizer to consider.)"],
tip:"DB2 ka INCLUDE-only-on-unique wala rule SQL Server se alag hai — yeh nuance bolo."},
{t:"Rapid-fire: what does the [ApiController] attribute give you in ASP.NET Core?",s:0,
a:"It makes attribute routing required, and it automatically returns a 400 with a ValidationProblemDetails body when the model state is invalid, so I don't write ModelState.IsValid checks in every action. It infers binding sources, so complex types come from the body and simple types from the route or query. It also turns error status codes into ProblemDetails responses. You can switch off the automatic 400 if you need a custom error format.",
h:"[ApiController] ek package deal hai: validation fail to apne aap 400, body/query binding apne aap, aur errors ka standard format. Har action mein if (!ModelState.IsValid) likhne ki zarurat nahi.",
f:["How do you disable the automatic 400? (SuppressModelStateInvalidFilter in ApiBehaviorOptions.)","Can you apply it to a whole assembly? (Yes, as an assembly attribute.)"],
tip:"Automatic 400 sabse important point hai. Binding source inference bhi bolo to answer complete lagta hai."},
{t:"Rapid-fire: what is RUNSTATS, and when do you run it?",s:0,
a:"RUNSTATS collects statistics about a table and its indexes, such as row counts, distinct values, value distribution and cluster ratio, and stores them in the catalog. The DB2 optimizer uses them to choose access plans. Stale statistics are a common reason a query suddenly picks a bad plan. I run it after large loads or deletes, after creating indexes, and after REORG, then rebind static packages if needed. Many DB2 LUW setups also have automatic statistics collection, but I still run it explicitly after big data changes.",
h:"Optimizer ek GPS hai, aur RUNSTATS uska map update karta hai. Purana map = galat raasta (bura plan). Bade data change ke baad map update karo.",
c:`-- DB2 LUW
RUNSTATS ON TABLE PORTAL.APPLICATION
  WITH DISTRIBUTION AND DETAILED INDEXES ALL;`,
f:["Why WITH DISTRIBUTION? (Captures skewed values, like one huge district.)","What's the order after a big purge? (REORG, then RUNSTATS, then REBIND for static SQL.)"],
tip:"\"Optimizer statistics pe chalta hai\" — yeh link zaroori hai. REORG → RUNSTATS → REBIND sequence bonus hai."},
{t:"HR mock: walk me through your career so far, including your switch from business development to IT.",s:0,
a:"I started my career in business development at [company type], where I worked with clients to understand their requirements and [one real responsibility]. I got interested in how the software we sold actually worked, so I [how you learned: course, certification, self-study] and moved into development in [year]. For the last [X] years I've worked on ASP.NET MVC and IBM DB2 for government portals, mainly [your module, e.g. applications and payments]. The BD background still helps me: I'm comfortable talking to officers and users, and I understand why a feature matters. Now I want to deepen my work in [ASP.NET Core / APIs].",
h:"Career switch ko sorry bol ke nahi, confidently batao. Formula: kahan se shuru → switch kyun (asli wajah) → kaise seekha → abhi kya karte ho → BD se kya fayda → aage kya. Saal aur module sach bharo.",
f:["Why did you really leave business development?","What was the hardest part of learning to code?"],
tip:"Switch ka reason positive rakho (\"interest in building\"), \"sales se bachne ke liye\" jaisa mat bolo. Dates resume se match karni chahiye."},
{t:"HR mock: why should we hire you over a candidate with a pure computer science background?",s:0,
a:"I won't claim to know more theory than a CS graduate. What I bring is [X] years of delivering features on live government systems in ASP.NET MVC and DB2, plus the ability to understand users. In [your module], I [one honest example, e.g. clarified a confusing requirement with officers before coding, which avoided rework]. I'm consistent about filling gaps; recently I [real learning, e.g. built a practice API in ASP.NET Core]. So you'd get someone who's productive on day one in your stack and who communicates well with business teams.",
h:"Doosre candidate ko neecha mat dikhao. Apni do taakat batao: real project delivery + business samajh. Ek sachcha example zaroor do, warna yeh sirf daawa lagega.",
f:["Give me an example where your business background changed a technical decision.","What CS fundamentals have you worked on recently?"],
tip:"Interviewer confidence aur humility dono dekhta hai. Comparison mein arrogant ya defensive mat bano."},
{t:"HR mock: tell me about a production issue that happened on your watch. What did you do?",s:1,
a:"Situation: on [date or period], [describe the real issue, e.g. applicants couldn't download receipts after a release]. Task: I was responsible for [your part]. Action: first I [contained it, e.g. informed my lead and rolled back or applied a workaround], then I [found the root cause, e.g. checked logs and found a null value for older records], fixed it, tested it on UAT with real-like data, and deployed it with approval. Result: it was resolved in [time], and I [prevention, e.g. added a test and a log alert]. What I learned was [one honest learning].",
h:"STAR format: Situation, Task, Action, Result. Sabse zaroori: aapne kya kiya (\"I\"), aur aage rokne ke liye kya badla. Galti aapki thi to maano — yeh maturity hai, weakness nahi.",
f:["Whose mistake was it?","What would you do differently now?"],
tip:"Kahani asli honi chahiye. Blame team pe mat daalo. \"Prevention\" step bolna (test, alert, checklist) senior signal hai."},
{t:"HR mock: your manager commits to a go-live date for a government portal that you believe is unrealistic. How do you respond?",s:1,
a:"I'd first break the work into tasks and estimate it honestly, so my concern is based on data, not a feeling. Then I'd talk to my manager privately and early, showing what fits by the date and what doesn't. I'd offer options: reduce scope to the must-have features for go-live, add help on specific tasks, or move non-critical items to a second release. Once a decision is made, I commit fully and flag risks early if anything slips. In a past situation, [real example if you have one, e.g. we phased the reports module after go-live].",
h:"\"Nahi ho payega\" bolna kaafi nahi. Data ke saath options do: scope kam karo, madad lo, ya phase mein karo. Decision ho jaaye to poori mehnat se lag jao aur risk jaldi batao.",
f:["What if the manager still insists on everything by the date?","Have you ever missed a deadline? What happened?"],
tip:"Interviewer dekhta hai ki aap problem laate ho ya solution. Public mein manager ko challenge karna ya chup-chaap overwork — dono galat."},
{t:"HR mock: tell me about a disagreement with a senior developer or a client officer.",s:1,
a:"Situation: [real example, e.g. a senior wanted to put validation only in JavaScript, and I felt it also needed server-side checks]. I asked for a short discussion rather than arguing in the group chat. I explained my reasoning with a concrete risk, [e.g. requests can bypass the browser], and I listened to theirs, which was [their concern, e.g. the deadline]. We agreed on [outcome, e.g. server-side validation for critical fields now, the rest later]. The relationship stayed good, and I learned [learning]. If they'd decided otherwise, I'd have documented my concern and gone with the decision.",
h:"Disagreement mein jeetna goal nahi, sahi result goal hai. Private mein baat, data/reason ke saath, doosre ki suno, aur decision ho jaaye to respect karo. Kahani apni asli chuno.",
f:["What if you had been wrong?","How do you disagree with a client officer who is senior in government?"],
tip:"\"Maine unhe galat sabit kar diya\" wali tone mat rakho. Listening aur outcome pe focus karo."},
{t:"HR mock: what's a technical area you're weak in, and what are you doing about it?",s:0,
a:"Honestly, [a real gap, e.g. I haven't used ASP.NET Core in a production project yet; my production work is on MVC 5 and .NET Framework]. To close it, I've [concrete steps, e.g. built a practice Web API with JWT and EF Core, and studied middleware and DI]. I can explain how I'd migrate [a module] from MVC 5 to Core. I expect to be productive quickly because the concepts carry over, and I'd ask for code reviews in the first few weeks.",
h:"Asli weakness batao jo job ke liye fatal na ho, aur saath mein uska plan. \"Main perfectionist hoon\" jaise ghise-pite jawab interviewer ko pasand nahi aate.",
f:["What did you build to practise?","How would you migrate one MVC 5 controller to ASP.NET Core?"],
tip:"Jo seekha hai uske baare mein sawaal aayenge, isliye sirf woh bolo jo sach mein kiya. Practice project ko production mat batao."},
{t:"HR mock: describe a time you had to learn something new very quickly to deliver.",s:1,
a:"Situation: [real example, e.g. our portal needed integration with a payment gateway or SMS API that I hadn't used before], with [time limit]. I read the provider's documentation first, built a small proof of concept outside the main code, and asked [a colleague or the vendor] specific questions instead of general ones. Then I integrated it with logging and error handling and tested the failure cases. Result: [outcome, e.g. delivered in time and documented the steps for the team]. My approach is: small prototype first, then production code.",
h:"Learning speed dikhane ka best tareeka: ek asli example + aapka tareeka (docs, chhota prototype, sahi sawaal). BD se IT ka switch khud ek bada \"jaldi seekha\" example ho sakta hai.",
f:["How do you learn a new framework in general?","What did you document for the team?"],
tip:"Process batao, sirf \"maine raat bhar padha\" nahi. Interviewer repeatable approach sunna chahta hai."},
{t:"HR mock: an officer escalates that a citizen's application has been stuck for weeks, and your lead is on leave. What do you do?",s:1,
a:"I'd acknowledge the escalation quickly and tell the officer when they'll hear back. Then I'd investigate: check the application's status history, workflow tasks and logs to see whether it's a data issue, a stuck task or a bug. If it's data, I'd prepare the fix script but get it approved by whoever covers for my lead, following the change process, not fix production directly on my own. I'd update the officer, inform my lead by email for the record, and check whether other applications are stuck the same way so we fix the cause, not just one case.",
h:"Lead nahi hai to bhi zimmedari lo: jaldi jawab, jaanch, sahi approval ke saath fix, aur sabko update. Production pe chupke se direct fix mat karo, process follow karo.",
f:["What if the fix needs a code change?","How do you prevent this in future? (SLA alerts on overdue tasks.)"],
tip:"Ownership + process — dono chahiye. \"Main seedha DB mein update kar dunga\" bolna red flag hai."},
{t:"HR mock: where do you see yourself in three years?",s:0,
a:"In three years I'd like to be a senior developer who owns a module end to end: design, database, APIs and production support, and who helps newer team members. Technically, I want to be strong in ASP.NET Core, API design and cloud deployment, building on my MVC and DB2 base. I'd like to do that here, because [real reason connected to the company's work, e.g. your public-sector projects match my domain experience].",
h:"Realistic aur company se juda hua goal batao. \"Aapki seat pe\" ya \"apna startup\" jaise jawab avoid karo. Company ke kaam se link karna zaroori hai.",
f:["What are you doing now towards that?","Are you interested in management?"],
tip:"Ambition ho, lekin company ke saath. Goal ke saath current steps bolo to answer bharosemand lagta hai."},
{t:"HR mock: why are you leaving your current job, and what are your salary expectations?",s:0,
a:"I've learned a lot in my current role, especially [real learning], and I'm grateful for it. I'm looking for [real, positive reason, e.g. work on newer .NET versions and larger projects]. On salary, based on my [X] years of experience, my skills and the market for this role, I'm looking for [your researched range] in total compensation. I'm open to discussing it based on the overall package and the role. My notice period is [N days], and [buyout or early-release possibility only if true].",
h:"Leaving reason hamesha positive aur future ki taraf. Salary ke liye pehle market research karo aur range bolo, ek number nahi. Notice period sach batao — baad mein badalna bharosa todta hai.",
f:["What's your current CTC? (Answer truthfully; it's often verified.)","Can you join earlier than your notice period?"],
tip:"Purani company ki burai = turant minus. Salary pe bina research ke number bolna ya current CTC badha ke batana — dono galat."}
],
coding:[
{t:"C89 · FizzBuzz with a twist (configurable rules)",p:"Write FizzBuzz where the rules are <b>configuration</b>, not hard-coded. Rules come as a dictionary of divisor → word, for example <code>{3:\"Fizz\", 5:\"Buzz\", 7:\"Jazz\"}</code>. For each number 1..n, print the concatenated words of all matching rules in ascending divisor order (21 → <code>FizzJazz</code>, 105 → <code>FizzBuzzJazz</code>), or the number itself if none match. Design it so new kinds of rules (e.g. \"contains digit 3\") can be added without changing the engine.",hint:"Engine ko sirf ek rule list chahiye: \"match karta hai?\" + \"kya word?\". Dictionary se rules banana ek factory ka kaam hai. Dictionary ka order guaranteed nahi, isliye divisor se sort karo.",
sol:{code:`public interface IFizzRule
{
    bool Matches(int n);
    string Word { get; }
}

public sealed class DivisibleRule : IFizzRule
{
    private readonly int _divisor;
    public DivisibleRule(int divisor, string word)
    {
        if (divisor <= 0) throw new ArgumentOutOfRangeException(nameof(divisor));
        _divisor = divisor; Word = word ?? throw new ArgumentNullException(nameof(word));
    }
    public string Word { get; }
    public bool Matches(int n) => n % _divisor == 0;
}

public sealed class ContainsDigitRule : IFizzRule        // a new kind of rule, no engine change
{
    private readonly char _digit;
    public ContainsDigitRule(char digit, string word) { _digit = digit; Word = word; }
    public string Word { get; }
    public bool Matches(int n) => n.ToString().IndexOf(_digit) >= 0;
}

public sealed class FizzBuzzEngine
{
    private readonly IReadOnlyList<IFizzRule> _rules;
    public FizzBuzzEngine(IEnumerable<IFizzRule> rules) => _rules = rules.ToList();

    public static FizzBuzzEngine FromDivisors(IDictionary<int, string> map) =>
        new FizzBuzzEngine(map.OrderBy(kv => kv.Key)             // explicit order
                              .Select(kv => new DivisibleRule(kv.Key, kv.Value)));

    public string Convert(int n)
    {
        var sb = new StringBuilder();
        foreach (var rule in _rules)
            if (rule.Matches(n)) sb.Append(rule.Word);
        return sb.Length > 0 ? sb.ToString() : n.ToString();
    }

    public IEnumerable<string> Run(int n)
    {
        for (int i = 1; i <= n; i++) yield return Convert(i);
    }
}

// Usage
var engine = FizzBuzzEngine.FromDivisors(new Dictionary<int, string> { [3] = "Fizz", [5] = "Buzz", [7] = "Jazz" });
foreach (var line in engine.Run(105)) Console.WriteLine(line);`,expl:"<p><b>Complexity:</b> O(n × r) for n numbers and r rules; O(r) extra space (plus output).</p><p><b>Design points:</b> the engine depends only on <code>IFizzRule</code>, so new rule types are new classes (Open/Closed principle, Strategy pattern). The dictionary is just one way to build rules, through a factory method. <code>Convert</code> is a pure function, which makes unit tests trivial: <code>Convert(21) == \"FizzJazz\"</code>. <code>Run</code> uses <code>yield</code>, so it streams instead of building a huge list.</p><p><b>Common mistakes:</b> relying on <code>Dictionary</code> enumeration order (it isn't guaranteed by the contract, so sort by divisor or use an ordered list), a hard-coded <code>if (n % 15 == 0)</code> chain that breaks when a rule is added, not validating a zero divisor (<code>DivideByZeroException</code>), and string <code>+=</code> in the loop.</p><p><b>How to present:</b> write the simple version in 30 seconds to show you can, then say \"if rules change, I'd make them data\" and refactor to this. Mention how you'd test it: one test per rule, one combined, one with no match, one with a custom rule.</p><p class=\"note\">Hinglish: Engine ko sirf itna pata hai: \"rule match hua? to uska word jodo\". Rules bahar se aate hain, isliye naya rule = nayi class, engine ko chhuna nahi padta.</p>"}},
{t:"C90 · Reverse a linked list (iterative)",p:"Given the head of a singly linked list (<code>class Node { int Value; Node Next; }</code>), reverse it <b>in place, iteratively</b>, and return the new head. Example: <code>1 → 2 → 3 → 4 → null</code> becomes <code>4 → 3 → 2 → 1 → null</code>. Handle empty and single-node lists.",hint:"Teen pointer: prev (shuru mein null), current, next. Har step: next ko bachao, current ka teer ulta karo (prev ki taraf), phir sab ek kadam aage.",
sol:{code:`public class Node
{
    public int Value;
    public Node Next;
    public Node(int value, Node next = null) { Value = value; Next = next; }
}

public static Node Reverse(Node head)
{
    Node prev = null;
    Node current = head;

    while (current != null)
    {
        Node next = current.Next;   // 1. save the rest of the list
        current.Next = prev;        // 2. reverse the arrow
        prev = current;             // 3. move prev forward
        current = next;             // 4. move current forward
    }
    return prev;                    // prev is the new head
}

// Helper to test
static string Print(Node n)
{
    var sb = new StringBuilder();
    for (; n != null; n = n.Next) sb.Append(n.Value).Append(" -> ");
    return sb.Append("null").ToString();
}
// Print(Reverse(new Node(1, new Node(2, new Node(3, new Node(4))))))  ->  "4 -> 3 -> 2 -> 1 -> null"`,expl:"<p><b>Complexity:</b> O(n) time, O(1) extra space. Each node is visited once and only pointers change; no new nodes are created.</p><p><b>Common mistakes:</b> overwriting <code>current.Next</code> before saving it (the rest of the list is lost), returning <code>head</code> or <code>current</code> instead of <code>prev</code> (head is now the tail, current is null), and forgetting that the old head's <code>Next</code> must become null, which the algorithm does automatically because <code>prev</code> starts as null. Empty list: the loop doesn't run, and null is returned. Single node: one iteration, same node returned.</p><p><b>How to present:</b> draw three boxes and the arrows, say the four steps (\"save, reverse, move, move\"), and trace two iterations aloud. Mention the recursive version uses O(n) stack space and can overflow on very long lists, which is why the iterative one is preferred. .NET's <code>LinkedList&lt;T&gt;</code> is doubly linked, so this exercise is about pointer handling, not the built-in class.</p><p class=\"note\">Hinglish: Har node ka teer ulta karna hai. Teer palatne se pehle aage ka raasta (next) bachao, warna list kho jaayegi. Aakhir mein prev hi naya head hai.</p>"}}],
sql:{schema:`-- DB2
CREATE TABLE DEPARTMENT (
  DEPT_ID   INTEGER NOT NULL PRIMARY KEY,
  DEPT_NAME VARCHAR(50) NOT NULL
);
CREATE TABLE EMPLOYEE (
  EMP_ID     INTEGER NOT NULL PRIMARY KEY,
  EMP_NAME   VARCHAR(50) NOT NULL,
  DEPT_ID    INTEGER REFERENCES DEPARTMENT(DEPT_ID),
  SALARY     DECIMAL(10,2),
  JOIN_DATE  DATE NOT NULL,
  LEAVE_DATE DATE,                 -- NULL = still working
  CHECK (LEAVE_DATE IS NULL OR LEAVE_DATE >= JOIN_DATE)
);
CREATE INDEX IX_EMP_DEPT_SAL ON EMPLOYEE (DEPT_ID, SALARY);`,
items:[
{t:"S89 · Employees with the same salary in the same department",p:"List employees who share their exact salary with at least one other employee in the <b>same department</b>. Show department name, salary and employee name, grouped so that matching people appear together. Then give a version that shows one row per (department, salary) with the names in a comma-separated list.",
sol:{code:`-- DB2 · Approach 1: window COUNT, one row per employee
SELECT D.DEPT_NAME, X.SALARY, X.EMP_NAME
FROM (
    SELECT E.*, COUNT(*) OVER (PARTITION BY E.DEPT_ID, E.SALARY) AS SAME_CNT
    FROM EMPLOYEE E
    WHERE E.SALARY IS NOT NULL AND E.DEPT_ID IS NOT NULL
) X
JOIN DEPARTMENT D ON D.DEPT_ID = X.DEPT_ID
WHERE X.SAME_CNT > 1
ORDER BY D.DEPT_NAME, X.SALARY DESC, X.EMP_NAME;

-- DB2 · Approach 2: one row per group with LISTAGG (DB2 LUW 9.7+)
SELECT D.DEPT_NAME, E.SALARY, COUNT(*) AS EMP_COUNT,
       LISTAGG(E.EMP_NAME, ', ') WITHIN GROUP (ORDER BY E.EMP_NAME) AS EMPLOYEES
FROM EMPLOYEE E
JOIN DEPARTMENT D ON D.DEPT_ID = E.DEPT_ID
WHERE E.SALARY IS NOT NULL
GROUP BY D.DEPT_NAME, E.SALARY
HAVING COUNT(*) > 1
ORDER BY D.DEPT_NAME, E.SALARY DESC;

-- Approach 3 (works everywhere): EXISTS with a different employee
-- WHERE EXISTS (SELECT 1 FROM EMPLOYEE O WHERE O.DEPT_ID = E.DEPT_ID
--               AND O.SALARY = E.SALARY AND O.EMP_ID <> E.EMP_ID)`,expl:"<p><b>Approach:</b> the window <code>COUNT(*) OVER (PARTITION BY DEPT_ID, SALARY)</code> tells every row how many people in its department earn exactly the same, in one pass, without a self-join. Keep rows where the count is above 1. Approach 2 answers the \"one line per group\" version with <code>GROUP BY</code> + <code>HAVING</code>, and <code>LISTAGG</code> builds the name list.</p><p><b>NULLs:</b> NULL salaries are excluded on purpose: two unknown salaries aren't \"the same\". In the window version, NULLs would otherwise form their own partition and be reported as a match. Employees with no department are excluded too; say this assumption.</p><p><b>Self-join trap:</b> a plain self-join on dept and salary without <code>O.EMP_ID &lt;&gt; E.EMP_ID</code> matches every employee with themselves, and without DISTINCT it duplicates people who have several matches. EXISTS avoids both.</p><p><b>Index use:</b> <code>(DEPT_ID, SALARY)</code> matches the partition and the EXISTS probe. LISTAGG output is limited by VARCHAR size, so very large groups may need truncation handling.</p><p class=\"note\">Hinglish: Department + salary ka group banao aur gino. Ginti 1 se zyada = salary share karne wale log. NULL salary ko \"same\" mat maano.</p>"}},
{t:"S90 · Year-wise joiners and leavers with net headcount change",p:"From <code>EMPLOYEE</code> (<code>JOIN_DATE</code>, <code>LEAVE_DATE</code> NULL if still working), show for <b>every calendar year</b> from the first joining year to the current year: number of joiners, number of leavers, net change, and headcount at year end. Years with no movement must still appear with zeros.",
sol:{code:`-- DB2
WITH YEARS (YR) AS (                                  -- recursive CTE: no RECURSIVE keyword in DB2
    SELECT MIN(YEAR(JOIN_DATE)) FROM EMPLOYEE
    UNION ALL
    SELECT YR + 1 FROM YEARS WHERE YR < YEAR(CURRENT DATE)
),
MOVES (YR, JOINED, LEFT_CNT) AS (
    SELECT YEAR(JOIN_DATE), 1, 0 FROM EMPLOYEE
    UNION ALL
    SELECT YEAR(LEAVE_DATE), 0, 1 FROM EMPLOYEE WHERE LEAVE_DATE IS NOT NULL
)
SELECT Y.YR,
       COALESCE(SUM(M.JOINED), 0)                               AS JOINERS,
       COALESCE(SUM(M.LEFT_CNT), 0)                             AS LEAVERS,
       COALESCE(SUM(M.JOINED), 0) - COALESCE(SUM(M.LEFT_CNT), 0) AS NET_CHANGE,
       SUM(COALESCE(SUM(M.JOINED), 0) - COALESCE(SUM(M.LEFT_CNT), 0))
           OVER (ORDER BY Y.YR ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS HEADCOUNT_YEAR_END
FROM YEARS Y
LEFT JOIN MOVES M ON M.YR = Y.YR
GROUP BY Y.YR
ORDER BY Y.YR;`,expl:"<p><b>Approach:</b> turn each employee into \"events\": a +1 join event in the joining year and a +1 leave event in the leaving year, stacked with <code>UNION ALL</code> (not UNION, which would wrongly merge identical event rows). Grouping by year gives joiners and leavers. The year-end headcount is a running total of net change, computed with a window SUM over the grouped result. DB2 allows an aggregate inside a window function like this because the window is applied after GROUP BY.</p><p><b>All years:</b> the recursive <code>YEARS</code> CTE generates every year, and the <code>LEFT JOIN</code> plus <code>COALESCE</code> shows zeros for quiet years. DB2 may return warning SQL0347W (possible infinite recursion) for recursive CTEs; the <code>WHERE YR &lt; YEAR(CURRENT DATE)</code> condition is the stop condition.</p><p><b>Edge cases:</b> someone who joins and leaves in the same year counts in both columns, so net is 0, which is correct. Decide whether a person leaving on 31 Dec is counted at year end (here they're not). For financial years, replace <code>YEAR(d)</code> with the April–March expression from S88.</p><p class=\"note\">Hinglish: Har employee ke do event: aaya (+1 joiner) aur gaya (+1 leaver). Saal ke hisaab se gino, net nikaalo, aur running SUM se saal ke end ka headcount. Khaali saal bhi dikhane ke liye recursive CTE se saare saal banao.</p>"}}]},
yourTurn:["Rapid-fire: what's the difference between Task.Run and an async method that awaits I/O?","Rapid-fire: in DB2, how do you get the first 10 rows, and how would you get rows 11 to 20?","HR: how do you answer 'Do you have any other offers?' honestly without hurting your position?","HR: what two questions would you ask the interviewer at the end, and why?","Scenario (HR): the interviewer asks about a technology on your resume that you only used briefly. How do you handle it?"],
yourTurnAns:["Task.Run queues CPU work onto a thread-pool thread. An async method that awaits I/O uses no thread while waiting, so it frees the thread for other requests. In a web app, wrapping I/O in Task.Run adds overhead without benefit.","FETCH FIRST 10 ROWS ONLY with an ORDER BY. For rows 11 to 20: ORDER BY ... OFFSET 10 ROWS FETCH FIRST 10 ROWS ONLY on DB2 LUW 11.1+ or z/OS 12+, or on older versions ROW_NUMBER() OVER (ORDER BY ...) in a subquery with WHERE RN BETWEEN 11 AND 20.","Tell the truth at a high level: 'I'm in process with [N] other companies' or 'I have an offer, and this role is my preference because [real reason]'. Don't invent offers or numbers; they may ask for proof, and a bluff can cost you the offer.","For example: 'What would success look like for this role in the first 90 days?' and 'What's the current tech stack, and are there plans to move to newer .NET versions?' They show you're thinking about delivery and growth, and the answers help you decide.","Be upfront about the depth: 'I used it for [specific task] for about [time]; I'm comfortable with [basics] but haven't used [advanced area].' Then explain how you'd approach their question. Afterwards, remove or reword anything on your resume you can't defend."],
revision:["Rapid-fire answers: one-line definition, one nuance, stop.","Records (C# 9): value equality and with-expressions; classes: reference identity.","using = try/finally + Dispose; await using for IAsyncDisposable.","DB2 -805 = package not found, bind it; -818 = timestamp mismatch.","IOptionsMonitor for singletons and live config; IOptionsSnapshot is scoped.","DB2 LUW INCLUDE columns only on unique indexes; REORG → RUNSTATS → REBIND.","HR answers are templates: fill with your real facts, never invent achievements.","STAR: Situation, Task, Action (what I did), Result + learning.","BD to IT is a strength story: requirements, stakeholders, plus [X] years of MVC + DB2 delivery.","Interview day: tested setup, 2-minute intro, 3 STAR stories, 2 questions for them, honest 'not in production'."]};
