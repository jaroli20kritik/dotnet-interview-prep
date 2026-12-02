/* Day 2 */
DAYS[2]={title:"Inheritance, polymorphism, abstract class vs interface",week:"Week 1 · C# Fundamentals",
chips:["Inheritance types","Polymorphism","Overloading vs overriding","virtual / override / new","Abstract class vs interface","Casting: is / as"],
concepts:`
<h2>Day 1 recap (2 minute)</h2>
<ul><li>Value type = data ki copy, reference type = address ki copy.</li><li>Boxing = value ko object mein pack karna (heap allocation), isliye generics use karo.</li><li>DB NULL = <code>DBNull.Value</code>; paise ke liye <code>decimal</code>; loops mein <code>StringBuilder</code>.</li><li>Base constructor pehle chalta hai, phir derived.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Inheritance</h3>
<p>Inheritance ka matlab hai child class ko parent class ka code mil jaana. <b>"is-a"</b> relationship: <code>SavingsAccount</code> <i>is a</i> <code>BankAccount</code>. C# mein ek class sirf <b>ek</b> class se inherit kar sakti hai, lekin <b>kai interfaces</b> implement kar sakti hai.</p>
<p><b>Analogy:</b> Parivaar ka business. Beta (derived) baap (base) ki dukaan, naam aur grahak sab inherit karta hai, aur apna naya counter bhi khol sakta hai.</p>
<h3>Polymorphism</h3>
<ul><li><b>Compile-time (static):</b> method overloading — same naam, alag parameters. Compiler decide karta hai kaunsa chalega.</li><li><b>Run-time (dynamic):</b> method overriding — <code>virtual</code> + <code>override</code>. Object ka asli type decide karta hai kaunsa chalega.</li></ul>
<h3>virtual / override / new</h3>
<p><code>override</code> = parent ka method <b>replace</b> (base reference se bhi child wala chalega). <code>new</code> = parent ka method <b>chhupa</b> do (base reference se parent wala hi chalega). Interview mein yeh output-wala sawaal bahut poocha jaata hai.</p>
<h3>Abstract class vs interface</h3>
<p>Abstract class = adhoora parent, jisme kuch code ready hai aur kuch child ko likhna hai. Interface = sirf contract ("yeh kaam karna padega"). Common code share karna ho → abstract class. Alag-alag classes ko ek capability deni ho → interface.</p>`,
qa:[
{t:"What is inheritance, and which types does C# support?",s:0,
a:"Inheritance lets a derived class reuse and extend the members of a base class, modelling an is-a relationship. C# supports single, multilevel and hierarchical inheritance for classes. Multiple inheritance isn't allowed for classes, but a class can implement multiple interfaces, which gives you the same flexibility without the ambiguity.",
h:"Single = ek parent, ek child. Multilevel = dada → baap → beta. Hierarchical = ek parent, kai children. Multiple (do parents) class ke saath allowed nahi hai, interfaces ke saath allowed hai.",
c:`class BaseRepo { public void Log(string m) { /* ... */ } }
class PlotRepo : BaseRepo { }          // single
class SpecialPlotRepo : PlotRepo { }   // multilevel
class LeaseRepo : BaseRepo { }         // hierarchical (with PlotRepo)
class AllotmentService : IAuditable, IExportable { } // multiple via interfaces`,
f:["Why doesn't C# allow multiple class inheritance?","What is the root base class of every type? (System.Object)"],
tip:"Types ke naam ke saath ek chhota diagram-type example do. \"Hybrid\" bolo to saath mein batao ki C# mein yeh interfaces se hi possible hai."},
{t:"Why doesn't C# support multiple inheritance of classes?",s:0,
a:"Mainly to avoid the diamond problem. If class D inherited from B and C, and both overrode a method from A, the compiler couldn't know which implementation D should use. C# keeps class hierarchies simple and lets you combine behaviour through interfaces and composition instead.",
h:"Socho B aur C dono ne A ka Print() apne tareeke se likha. Ab D dono se inherit kare to D.Print() kiska chalega? Yahi confusion \"diamond problem\" hai, isliye C# ne class ke liye multiple inheritance band rakha.",
f:["Can default interface methods cause a diamond problem? (Yes; the class must then provide its own implementation.)"],
tip:"\"Diamond problem\" term zaroor bolo, aur ek line mein samjhao."},
{t:"What is polymorphism? Compile-time vs run-time?",s:0,
a:"Polymorphism means one interface, many forms. Compile-time polymorphism is method overloading: the compiler picks the method based on the parameters. Run-time polymorphism is method overriding: a virtual method is resolved by the object's actual type at run time, so a base-class reference can call the derived implementation.",
h:"Compile-time = compiler pehle hi tay kar leta hai (overloading). Run-time = program chalte waqt object dekh ke tay hota hai (overriding). Notification base reference se Send() bulao, andar SMS ho ya Email, wahi chalega.",
c:`Notification n = new SmsNotification();
n.Send("Allotment approved"); // runs SmsNotification.Send at run time`,
f:["Is operator overloading polymorphism? (Yes, compile-time.)","What is dynamic dispatch?"],
tip:"Dono types ka naam + ek example. Sirf definition se interviewer santusht nahi hota."},
{t:"What are the rules of method overloading?",s:0,
a:"Overloaded methods share a name but must differ in the number, type or order of parameters. The return type alone isn't enough, and neither are only ref vs out. Overloading is resolved at compile time, within the same class or across a base and derived class.",
h:"Sirf return type badalne se overload nahi hota — compiler ko call ke waqt pata hi nahi chalega kaunsa chahiye. Parameters mein fark hona zaroori hai.",
c:`public decimal CalculateFee(int plotArea) { ... }
public decimal CalculateFee(int plotArea, bool isCorner) { ... }
public decimal CalculateFee(decimal plotArea) { ... }
// public int CalculateFee(int plotArea) { ... }  // compile error: only return type differs`,
f:["Can params arrays and optional parameters create ambiguity?","Can you overload a method by ref vs out alone? (No.)"],
tip:"\"Return type alone is not enough\" — yeh line sabse common trick question ka jawaab hai."},
{t:"What are the rules of method overriding?",s:0,
a:"The base method must be virtual, abstract or override, and the derived method uses override with the same signature and return type. You can't change the access level, you can't override static or non-virtual methods, and private members can't be virtual. You can stop further overriding with sealed override.",
h:"Parent ko pehle permission deni padti hai (virtual likh ke). Bina virtual ke child override nahi kar sakta. Static method object ka nahi, class ka hota hai, isliye usko override karna ka matlab hi nahi banta.",
c:`public class FeeCalculator {
    public virtual decimal GetFee(decimal area) => area * 100m;
}
public class CornerPlotFeeCalculator : FeeCalculator {
    public override decimal GetFee(decimal area) => base.GetFee(area) * 1.10m;
}`,
f:["Can you override a static method?","What does sealed override do?","Can an overriding method be more accessible than the base?"],
tip:"base.GetFee() ka use dikhana practical samajh batata hai."},
{t:"virtual/override vs new: what does this code print?",s:0,
a:"With override, the call goes to the derived implementation even through a base reference, because it's resolved at run time. With new, the derived method only hides the base one, so a base reference still calls the base method. Here, Show prints \"Derived\" and Display prints \"Base\".",
h:"override = replace, isliye base reference se bhi child ka chalega. new = sirf chhupaya, isliye base reference se parent ka hi chalega. Reference ka type nahi, override mein object ka type matter karta hai.",
c:`class Base {
    public virtual void Show()    => Console.WriteLine("Base");
    public void Display()         => Console.WriteLine("Base");
}
class Derived : Base {
    public override void Show()   => Console.WriteLine("Derived");
    public new void Display()     => Console.WriteLine("Derived");
}

Base b = new Derived();
b.Show();     // Derived  (override: runtime type wins)
b.Display();  // Base     (new: reference type wins)`,
f:["What warning do you get if you hide without the new keyword? (CS0108)","When would you ever use new?"],
tip:"Output-based sawaal pe pehle answer bolo, phir \"because...\" se reason. Ghabraao mat, reference type vs object type socho."},
{t:"Abstract class vs interface?",s:0,
a:"An abstract class can have fields, constructors and implemented methods, and a class can inherit only one. An interface defines a contract. Since C# 8 it can have default implementations and static members, but it still can't hold instance fields or constructors, and a class can implement many. I use an abstract class to share common code in a family of classes, and an interface for a capability that unrelated classes can have.",
h:"Abstract class = adhoora ghar, deewaren khadi hain, bas kuch kamre tumhe banane hain. Interface = naksha/contract, sirf likha hai kya-kya hona chahiye. Ek hi abstract parent ho sakta hai, interfaces kai.",
c:`public abstract class ReportBase {
    protected string Title;                     // field allowed
    protected ReportBase(string t) => Title = t; // constructor allowed
    public string Header() => $"== {Title} =="; // shared code
    public abstract string Body();              // child must implement
}
public interface IExportable { byte[] ToPdf(); }`,
f:["Can an interface have fields?","What changed in C# 8 for interfaces?","Can an abstract class implement an interface?"],
tip:"Modern C# ka nuance (default interface methods) bolna aapko 4–5 saal wale level pe dikhata hai."},
{t:"You're designing payment, email and SMS modules. When would you pick an abstract class vs an interface?",s:1,
a:"If the classes are one family that shares real code, such as common validation, logging or a template workflow, I use an abstract base class. If I just need a common capability across unrelated classes, like INotifier for SMS and email or IExportable for reports, I use an interface. Often I combine them: the interface for the contract and dependency injection, plus an optional abstract base for shared code.",
h:"Shared code hai → abstract class. Sirf \"yeh kaam kar sakta hai\" batana hai → interface. Real projects mein dono saath chalte hain: DI ke liye interface, common code ke liye abstract base.",
c:`public interface INotifier { Task SendAsync(string to, string msg); }

public abstract class NotifierBase : INotifier {
    public async Task SendAsync(string to, string msg) {
        Validate(to);                 // shared
        await SendCoreAsync(to, msg); // varies
    }
    protected abstract Task SendCoreAsync(string to, string msg);
    private void Validate(string to) { if (string.IsNullOrWhiteSpace(to)) throw new ArgumentException(nameof(to)); }
}
public class SmsNotifier : NotifierBase { protected override Task SendCoreAsync(string to, string msg) => Task.CompletedTask; }`,
f:["Why does DI usually register interfaces?","What is the Template Method pattern?"],
tip:"Design sawaal mein \"it depends\" ke baad clear rule do. Combine karne wala answer senior lagta hai."},
{t:"Can an abstract class have a constructor? Can an interface?",s:0,
a:"Yes, an abstract class can have constructors, usually protected. You can't call it with new directly, but it runs when a derived class is created, so it's used to initialise shared fields. An interface can't have instance constructors or instance fields.",
h:"Abstract class ka object seedha nahi banta, lekin child banate waqt parent ka constructor chalta hai (Day 1 yaad karo: base pehle). Interface mein state hi nahi hoti, to constructor ki zarurat nahi.",
c:`public abstract class Shape {
    protected Shape(string name) { Name = name; }
    public string Name { get; }
}
public class Circle : Shape { public Circle() : base("Circle") { } }`,
f:["Can an abstract class have a static constructor? (Yes.)","Can an abstract class be sealed? (No — contradiction.)"],
tip:"\"Protected constructor\" bolna best practice dikhata hai."},
{t:"A class implements two interfaces that both declare Save(). How do you give each its own behaviour?",s:1,
a:"I use explicit interface implementation: I write IDraft.Save() and IFinal.Save() separately. Those methods are only reachable through the interface type, so the caller decides which one runs by the reference it holds. If both should behave the same, a single public Save() satisfies both.",
h:"Do contracts mein same naam ka method hai. Explicit implementation se har interface ka alag version likh dete ho, aur woh sirf usi interface ke reference se dikhta hai.",
c:`interface IDraft { void Save(); }
interface IFinal { void Save(); }

class Application : IDraft, IFinal {
    void IDraft.Save() => Console.WriteLine("Saved as draft");
    void IFinal.Save() => Console.WriteLine("Submitted");
}

var app = new Application();
((IDraft)app).Save();  // Saved as draft
((IFinal)app).Save();  // Submitted
// app.Save();         // compile error: not visible on the class`,
f:["Can explicit implementations have access modifiers? (No.)","Where else is explicit implementation useful? (Hiding rarely used members, e.g. IDisposable on some types.)"],
tip:"Real-life use case batao: draft vs final submit wale government forms mein yeh naturally fit hota hai."},
{t:"What are the uses of the base keyword?",s:0,
a:"base calls a base-class constructor from a derived constructor, using : base(...), and calls the base implementation of an overridden method, using base.Method(). It's how a derived class extends behaviour instead of completely replacing it.",
h:"base = parent ko awaaz dena. Constructor mein parent ko data bhejne ke liye, aur override mein \"pehle parent wala kaam karo, phir mera\" ke liye.",
c:`public override decimal GetFee(decimal area)
{
    var fee = base.GetFee(area);   // reuse parent logic
    return fee + 500m;             // add extra charge
}`,
f:["Can you call base.base.Method()? (No.)","What's the difference between this and base?"],
tip:"Constructor + method dono uses bolo, ek bhi chhoote to answer adhoora lagta hai."},
{t:"What are sealed classes and sealed methods?",s:0,
a:"A sealed class can't be inherited, for example string. A sealed override stops a method from being overridden further down the hierarchy. I use sealed for security-sensitive or performance-critical classes, and when a class isn't designed to be extended. Sealed calls can also be slightly faster because the runtime can devirtualize them.",
h:"sealed = \"yahan se aage koi inherit nahi karega\". Jaise password hashing wali class, jisme koi child class aake behaviour badal de to risk hai.",
c:`public sealed class PasswordHasher { /* can't be inherited */ }

class A { public virtual void Run() { } }
class B : A { public sealed override void Run() { } }
class C : B { /* public override void Run() → compile error */ }`,
f:["Can a sealed class have virtual methods? (No, pointless; compiler error for new virtual members.)","Is a static class sealed? (Yes, implicitly sealed and abstract.)"],
tip:"string ka example dena sabse aasaan hai, interviewer turant samajh jaata hai."},
{t:"Downcasting a base reference throws InvalidCastException in production. How do you fix it?",s:1,
a:"Upcasting from derived to base is implicit and always safe, but downcasting is explicit and fails if the object isn't really that type. I'd check first, using pattern matching with is, or as, which returns null instead of throwing. Better still, I'd move the type-specific behaviour into a virtual method so callers don't need to cast at all.",
h:"Har Notification SMS nahi hota. Seedha (SmsNotification)n karoge aur woh Email nikla to crash. Pehle check karo (is), ya as use karo jo fail hone pe null deta hai. Sabse achha: casting ki zarurat hi khatam karo, polymorphism se.",
c:`// risky
var sms = (SmsNotification)n;          // InvalidCastException if n is Email

// safe
if (n is SmsNotification s) s.SetSenderId("RJGOV");

var e = n as EmailNotification;        // null if not email
e?.AddAttachment(file);`,
f:["is vs as — which works with value types? (as needs a reference or nullable type.)","Why is frequent downcasting a design smell?"],
tip:"\"Better still, avoid casting with polymorphism\" — yeh line design-sense dikhati hai."},
{t:"A method has a long if-else on payment type (UPI, card, netbanking) and keeps growing. How would you refactor it?",s:1,
a:"I'd replace the conditional with polymorphism. I'd create an IPaymentProcessor interface with one implementation per payment type, then pick the right one through a dictionary or the DI container. Adding a new method then means adding a class, not editing a fragile if-else, which follows the Open/Closed principle.",
h:"Har naya payment type aane pe purana if-else chhedna padta hai aur bug ka darr rehta hai. Har type ki alag class banao jo same interface follow kare. Naya type = nayi class, purana code safe.",
c:`public interface IPaymentProcessor { string Type { get; } Task<bool> PayAsync(decimal amt); }
public class UpiProcessor  : IPaymentProcessor { public string Type => "UPI";  public Task<bool> PayAsync(decimal a) => Task.FromResult(true); }
public class CardProcessor : IPaymentProcessor { public string Type => "CARD"; public Task<bool> PayAsync(decimal a) => Task.FromResult(true); }

public class PaymentService {
    private readonly Dictionary<string, IPaymentProcessor> _map;
    public PaymentService(IEnumerable<IPaymentProcessor> processors)
        => _map = processors.ToDictionary(p => p.Type);
    public Task<bool> Pay(string type, decimal amt) => _map[type].PayAsync(amt);
}`,
f:["Which SOLID principle does this follow?","Which design pattern is this? (Strategy.)"],
tip:"Pattern ka naam (Strategy) aur principle (Open/Closed) dono bolo. Yeh 4–5 saal wale ke liye high-value answer hai."},
{t:"You added a method to an interface used by 10 classes and the build broke everywhere. What are your options?",s:1,
a:"Every implementing class must now implement the new member. Options: use a C# 8+ default interface method so existing classes keep compiling, create a new interface that extends the old one so only classes that need it opt in, or put shared code in an abstract base class. On older .NET Framework versions, default interface methods aren't available, so the new-interface approach is the safe choice.",
h:"Interface contract badla to sab implementers todne lagte hain. Default implementation do (naya C#), ya naya interface banao jo purane ko extend kare. Purane .NET Framework projects mein default methods nahi chalte, wahan naya interface hi safe hai.",
c:`// Option 1: default interface method (C# 8+, .NET Core 3.0+)
public interface IReport {
    string Build();
    string BuildCsv() => Build().Replace("|", ",");  // existing classes still compile
}

// Option 2 (works on .NET Framework too): extend instead of modifying
public interface IReportV1 { string Build(); }
public interface ICsvReport : IReportV1 { string BuildCsv(); }`,
f:["Does .NET Framework 4.8 support default interface methods? (No.)","What is the Interface Segregation Principle?"],
tip:"Framework version ka constraint batana real legacy experience dikhata hai — MVC 5 projects .NET Framework pe hi hote hain."},
{t:"A virtual method called from the base constructor sees null fields in the derived class. Why?",s:1,
a:"The base constructor runs before the derived constructor body. If it calls a virtual method, the derived override runs while the derived constructor hasn't yet set its fields, so they're still null or default. The fix is not to call virtual methods from constructors: use an explicit Initialize step or pass the values into the base constructor.",
h:"Base constructor pehle chalta hai (Day 1). Usne virtual method bulaya, to child ka override chal gaya — lekin child ka constructor abhi chala hi nahi, isliye uske fields khaali hain.",
c:`class Base {
    protected Base() { Init(); }          // calls override too early
    protected virtual void Init() { }
}
class Child : Base {
    private readonly string _conn;
    public Child() { _conn = "DB2Conn"; }
    protected override void Init() => Console.WriteLine(_conn.Length); // NullReferenceException
}`,
f:["Do field initializers run before the base constructor in C#? (Yes, derived field initializers run first.)","How does a code analyzer warn about this? (CA2214.)"],
tip:"Yeh tricky sawaal hai. Constructor order (Day 1) ko link karke answer do."},
{t:"Calling Print(null) gives \"The call is ambiguous\". Why, and how do you fix it?",s:1,
a:"Overload resolution picks the most specific applicable method. If there are overloads for two unrelated reference types, such as string and StringBuilder, null converts to both equally well, so the compiler can't choose. Fix it by casting the argument, like Print((string)null), by using a typed variable, or by redesigning the overloads.",
h:"null kisi bhi reference type mein fit ho jaata hai. Do barabar options mile to compiler confuse. Agar ek overload object ka hota aur ek string ka, to string \"zyada specific\" hai aur woh chun liya jaata.",
c:`void Print(string s) { }
void Print(StringBuilder sb) { }

// Print(null);          // CS0121: ambiguous
Print((string)null);     // OK
string remarks = null;
Print(remarks);          // OK`,
f:["Print(string) and Print(object): which is chosen for null? (string, it's more specific.)","How do optional parameters affect overload resolution?"],
tip:"Compiler error ka code (CS0121) yaad ho to bonus."},
{t:"Your team's 5-level class hierarchy breaks whenever the base class changes. What would you suggest?",s:1,
a:"Deep hierarchies are fragile because a change at the top ripples into every subclass. I'd prefer composition over inheritance: keep inheritance for genuine is-a relationships, and move variable behaviour into small injected components, like an IFeeRule or ILogger, that classes have rather than are. That makes classes easier to test and change independently.",
h:"Inheritance = \"is-a\", composition = \"has-a\". Har cheez inheritance se jodoge to upar ka ek badlav neeche sab tod dega. Behaviour ko chhote parts mein todo aur inject karo.",
c:`// Instead of: CornerPlot : CommercialPlot : Plot : Asset : BaseEntity
public class Plot {
    private readonly IFeeRule _feeRule;              // has-a
    public Plot(IFeeRule feeRule) => _feeRule = feeRule;
    public decimal Fee(decimal area) => _feeRule.Calculate(area);
}`,
f:["What is the fragile base class problem?","How does composition help unit testing?"],
tip:"\"Composition over inheritance\" phrase zaroor bolo, saath mein ek example."}
],
coding:[
{t:"C3 · Second largest number",p:"Given an int array, return the <b>second largest distinct</b> value <b>without sorting</b>. Example: <code>{10, 5, 20, 20, 8}</code> → <code>10</code>. Decide what to return when it doesn't exist.",hint:"Ek hi loop mein do variables: largest aur second. Duplicate largest ko skip karna mat bhoolna."},
{t:"C4 · Find duplicate elements",p:"Given <code>{4, 2, 7, 2, 9, 4, 4}</code>, print each value that appears more than once, only once each (→ <code>4, 2</code>). Write one version with HashSet and one with LINQ.",hint:"Do HashSet: ek \"seen\", ek \"duplicates\"."}],
sql:{schema:`-- DB2
CREATE TABLE DEPARTMENT (
  DEPT_ID   INTEGER NOT NULL PRIMARY KEY,
  DEPT_NAME VARCHAR(50)
);
CREATE TABLE EMPLOYEE (
  EMP_ID     INTEGER NOT NULL PRIMARY KEY,
  EMP_NAME   VARCHAR(50),
  DEPT_ID    INTEGER REFERENCES DEPARTMENT(DEPT_ID),
  MANAGER_ID INTEGER,           -- EMP_ID of the manager, NULL for the top boss
  SALARY     DECIMAL(10,2)
);`,
items:[
{t:"S3 · Employees earning more than their manager",p:"List employee name, salary, manager name and manager salary for every employee whose salary is greater than their manager's."},
{t:"S4 · Department-wise highest paid employee",p:"For every department, show department name, the highest salary and the employee(s) earning it. If two employees tie, show both. Include departments that have no employees."}]},
yourTurn:["What's the output if Derived uses new instead of override and you call the method through a Base reference? Why?","Can an interface inherit from another interface? Can a struct implement an interface?","Can you declare an abstract method inside a non-abstract class?","Give one real reason to use a sealed class in a web application.","Scenario: a junior wants to add a SendWhatsApp() method to INotifier, which SMS, email and push classes implement. What do you advise?"],
yourTurnAns:["It prints the base version. new only hides the method, so the call is bound by the reference type (Base) at compile time; only override is resolved by the object's actual type at run time.","Yes, interfaces can inherit from one or more interfaces. Yes, a struct can implement interfaces (but can't inherit from a class).","No. If a class has any abstract member, the class itself must be marked abstract (compile error CS0513).","For example a password hasher, a security token validator or a config/settings class: sealing prevents a subclass from changing security-critical behaviour, makes the design intent clear and allows small runtime optimizations.","Don't widen the shared contract for one channel. Create a separate WhatsAppNotifier that implements INotifier (its SendAsync sends via WhatsApp), or a separate interface for WhatsApp-only features. Adding SendWhatsApp to INotifier would force SMS, email and push to implement something meaningless (violates Interface Segregation)."],
revision:["Classes: single, multilevel, hierarchical inheritance. Multiple only via interfaces (diamond problem).","Compile-time polymorphism = overloading; run-time = overriding (virtual + override).","Overloading needs different parameters; return type alone is not enough.","override → object type wins; new → reference type wins.","Abstract class: fields, constructors, shared code, one parent. Interface: contract, many allowed, default methods since C# 8 (not on .NET Framework).","Explicit interface implementation for same-named members.","Downcast safely with is / as — or avoid casting with polymorphism.","Long if-else on type → Strategy pattern (Open/Closed).","Never call virtual methods from constructors.","Prefer composition over deep inheritance."]};
