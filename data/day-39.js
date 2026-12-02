/* Day 39 */
DAYS[39]={title:"Project day: explaining your role and projects",week:"Week 6 · Frontend, engineering & interviews",
chips:["Your role in 60 seconds","STAR method","Architecture end to end","SP integration","My part vs team's","Confidentiality & honesty"],
concepts:`
<h2>Day 38 recap (2 minute)</h2>
<ul><li>Patterns: creational, structural, behavioural. Singleton = Lazy&lt;T&gt; ya DI AddSingleton.</li><li>Decorator = same interface + extra layer (caching/logging); Adapter = legacy API ka translator.</li><li>Clean code: achhe naam, chhote methods, guard clauses, magic numbers nahi, khaali catch nahi.</li><li>Unit tests: AAA, Moq se repository mock, async test = async Task. Coverage target nahi, tool hai.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Project round asal mein kya check karta hai</h3>
<p>Interviewer yeh dekhna chahta hai ki aapne <b>sach mein</b> kaam kiya hai ya sirf resume pe likha hai. Woh ek feature pakad ke 3–4 level gehra poochta hai: "SP kaise call hota hai? Error aaye to kya hota hai? Transaction kahan hai?" Jo khud kiya hai uska jawaab aasaani se aata hai; jo ratta hai woh doosre follow-up pe toot jaata hai.</p>
<h3>Architecture ka ek seedha flow yaad karo</h3>
<p><b>Browser → MVC Controller → Service/Business layer → Data layer (ADO.NET) → Stored Procedure → DB2</b>, aur wapas: result → model/ViewModel → Razor View → HTML. <b>Analogy:</b> sarkari daftar. Citizen (browser) counter (controller) pe form deta hai, clerk (service) rules check karta hai, record room (repository) register (DB2) se file laata hai, aur jawaab wapas counter se citizen tak.</p>
<h3>STAR method</h3>
<ul><li><b>S</b>ituation: background, ek–do line.</li><li><b>T</b>ask: aapki zimmedari kya thi.</li><li><b>A</b>ction: <i>aapne</i> kya kiya ("I", "we" nahi) — sabse lamba hissa.</li><li><b>R</b>esult: kya badla — sirf woh number bolo jo sach mein measure hua tha.</li></ul>
<h3>Imaandari ke rules</h3>
<p>Placeholders jaise <code>[your module]</code>, <code>[N] users</code> ko apne sach se bharo. Jo team ne kiya use "team ne kiya, mera part yeh tha" bolo. Exact number nahi pata to "roughly" ya "I don't have the exact figure" bolna bilkul theek hai. Bada-chadha ke bolna (exaggeration) doosre follow-up pe pakda jaata hai aur poora interview kharab karta hai.</p>
<h3>Confidentiality</h3>
<p>Government project ke baare mein architecture, technologies aur aapka role bata sakte ho. Department ke andar ke documents, server IPs, citizens ka data, passwords, ya jo NDA mein hai — kabhi nahi. Generic shabd use karo: "a state government land allotment portal".</p>
<h3>Taiyaari</h3>
<p>Aaj ke saare answers apne project ke hisaab se likh ke 2–3 baar bol ke practice karo — padhna kaafi nahi, bolna zaroori hai.</p>`,
qa:[
{t:"Tell me about your current role and responsibilities.",s:1,
a:"I'm working as a [designation] at [company type, e.g. an IT services company that builds e-governance portals] since 2022. I work mainly on [project type, e.g. a citizen services portal] built with ASP.NET MVC, C# and IBM DB2. My day-to-day work is developing and maintaining modules like [your module 1] and [your module 2]: writing controllers and services, stored procedures in DB2, Razor views with jQuery, and fixing production issues. I also [handle UAT support / coordinate with the department team / review juniors' code, only if true]. Before IT, I worked in business development, which helps me in requirement discussions.",
h:"Yeh 45–60 second ka jawaab hai: designation, kab se, project type, tech stack, aapke modules, aur ek extra responsibility. BD background ko ek line mein strength ki tarah jodo. Jo kaam nahi kiya woh list mein mat daalo.",
f:["What does a typical day look like for you?","Who do you report to, and how big is your team? (Give the real numbers.)"],
tip:"Yeh sawaal pehle 2 minute mein aata hai aur poore interview ka tone set karta hai. Ratta nahi, natural bolo; har line pe follow-up ke liye taiyaar raho."},
{t:"Walk me through your project's architecture end to end.",s:1,
a:"It's a [layered / N-tier] ASP.NET MVC application on .NET Framework [4.x], hosted on IIS, with IBM DB2 as the database. The browser sends a request, routing sends it to a controller action, which validates the input and calls a service class holding the business rules. The service calls a data-access class that uses ADO.NET with the DB2 provider to execute stored procedures. Results are mapped into view models and rendered with Razor views; some screens use jQuery AJAX calls returning JSON. Cross-cutting parts are [forms authentication / role checks], logging with [tool] and [SMS / payment gateway] integration.",
h:"Ek line ka flow yaad karo: Browser → Controller → Service → ADO.NET → SP → DB2 → wapas ViewModel → View. Phir cross-cutting cheezein: auth, logging, integrations. Brackets apne project ke sach se bharo.",
c:`Browser
  -> IIS -> MVC routing -> [Module]Controller.Action (validation, auth filter)
     -> [Module]Service (business rules, transactions)
        -> [Module]Repository (ADO.NET, DB2Command, CommandType.StoredProcedure)
           -> DB2: SP_[MODULE]_[ACTION]
        <- DataReader -> entity / DTO
     <- ViewModel
  <- Razor View (+ jQuery AJAX for dropdowns, grids)`,
f:["Where do transactions live in your code?","Why stored procedures instead of an ORM in your project?"],
tip:"Whiteboard pe draw karne ko bole to boxes aur arrows ke saath yahi flow banao. Jo layer aapke project mein nahi hai (jaise service layer) uska jhooth mat bolo — \"controller directly DAL call karta hai\" bhi honest answer hai."},
{t:"How does data flow from the database to the UI in your application?",s:1,
a:"Take the [application list] screen. The controller action receives filters like district and status, and calls the service, which calls the repository. The repository opens a DB2 connection, calls [SP name pattern] with parameters, and reads the result set with a DataReader. Each row is mapped into a DTO, handling DBNull for optional columns. The service applies any business formatting, then the controller builds a view model with the list, paging info and dropdown data, and returns the view. Razor renders the table, and paging or filtering happens through [full post-back / AJAX partial view].",
h:"Ek real screen pakdo aur uska data ka safar batao. DBNull handling, mapping, ViewModel — yeh chhoti details batati hain ki aapne khud likha hai.",
f:["Where is paging done, in SQL or in C#? (Should be in SQL.)","How do you handle NULL from DB2 in C#?"],
tip:"Ek hi screen ka example lo jo aapne sach mein banayi ho. Generic theory se zyada credible lagta hai."},
{t:"How are stored procedures integrated in your .NET code?",s:1,
a:"We use ADO.NET with the IBM DB2 data provider. In the repository, I create a DB2Connection inside a using block, a DB2Command with CommandType StoredProcedure, add input parameters with explicit types and sizes, and output parameters where the procedure returns a status or new ID. For result sets I use ExecuteReader; for inserts and updates ExecuteNonQuery and then read the output parameters. Connection strings come from Web.config. Errors are caught as DB2Exception, logged with the SQLCODE, and converted into a meaningful message for the user. [Mention any common helper class your project has.]",
h:"Using block, CommandType.StoredProcedure, typed parameters, output parameter, DB2Exception mein SQLCODE log karna — yeh sab bolo. Aapke project mein common DBHelper class ho to uska zikr karo.",
c:`using (var con = new DB2Connection(_connStr))
using (var cmd = new DB2Command("SP_APPLICATION_SAVE", con))
{
    cmd.CommandType = CommandType.StoredProcedure;
    cmd.Parameters.Add("P_APPLICANT_ID", DB2Type.Integer).Value = dto.ApplicantId;
    cmd.Parameters.Add("P_DISTRICT_ID", DB2Type.Integer).Value = dto.DistrictId;
    var outId = cmd.Parameters.Add("P_APP_ID", DB2Type.Integer);
    outId.Direction = ParameterDirection.Output;
    con.Open();
    cmd.ExecuteNonQuery();
    return (int)outId.Value;
}`,
f:["How do you return a result set from a DB2 SQL PL procedure? (DYNAMIC RESULT SETS + cursor WITH RETURN.)","Which SQLCODEs have you actually seen? (-803, -911, -530... only those you met.)"],
tip:"Code ka chhota sketch bana sako to bahut strong impression banta hai. Day 22 ka ADO.NET revise kar lo."},
{t:"What modules does your portal have?",s:1,
a:"A typical [department] portal like ours has: user registration and login with OTP, an online application form with document upload, a multi-level approval workflow where officers at [district / division / HQ] verify and approve or return the application, payments through a [payment gateway] with reconciliation, generation of certificates or letters as PDF, and reports and MIS dashboards for officers. There's also an admin module for masters like districts and fee rates. I worked mainly on [module A] and [module B]; I know the others at a functional level.",
h:"Modules ki list do, phir clear karo ki kaunse aapne banaye aur kaunse sirf jaante ho. Yeh line \"I know the others at a functional level\" aapko safe rakhti hai.",
f:["Walk me through the approval workflow in detail.","How do you reconcile payments when the gateway callback fails?"],
tip:"Jo module bologe, uspe deep sawaal aayega. Sirf wahi modules apne naam pe lo jahan code likha ho."},
{t:"What was your contribution compared to the team's?",s:1,
a:"The project has [N] developers, [N] testers and a [team lead / PM]. The overall architecture was set by [the lead / an earlier team]. My contribution was [module or features]: I [designed the tables and procedures for X / built the screens for Y / implemented the Z report]. I also [fixed production issues in A / optimised a slow query in B], only if you did. Things like the payment integration were done by [colleague], though I understand how it works and have [debugged / supported] it.",
h:"\"We\" aur \"I\" ka fark saaf rakho. Team ka kaam team ka, aapka kaam aapka. Doosre ka module apna batana sabse bada red flag hai, aur follow-up mein turant pakda jaata hai.",
f:["Which part of the code would you say is entirely yours?","What would break if you left tomorrow?"],
tip:"Interviewer \"we\" sun ke poochega \"you specifically kya kiya?\". Pehle se \"I\" mein jawaab do."},
{t:"Describe a feature you built using the STAR method.",s:1,
a:"Situation: in [project], officers had to [describe the manual or slow process, e.g. download data and prepare district reports by hand]. Task: I was asked to [build the feature, e.g. an online MIS report with filters and Excel export]. Action: I [designed the query or stored procedure with conditional aggregation], [built the controller and view with filters], [added an index after checking the plan], and [tested with UAT data and fixed edge cases like zero counts]. Result: [officers now get the report directly; the report loads in about X seconds instead of Y], only numbers you actually observed.",
h:"STAR: Situation, Task, Action (sabse lamba, \"I\" ke saath), Result. Result mein jhoothe percentage mat banao — \"users ne manual Excel banana band kar diya\" bhi achha result hai.",
f:["What would you do differently now?","How did you test it?"],
tip:"Action mein technical detail do — interviewer usi pe follow-up karega. Result mein invented numbers sabse risky hain."},
{t:"What is the STAR method, and why do interviewers like it?",s:0,
a:"STAR stands for Situation, Task, Action and Result. It's a way to answer behavioural and project questions as a short story: the context, what you were responsible for, what you specifically did, and the outcome. Interviewers like it because it gives evidence instead of claims. Saying 'I'm good at troubleshooting' means little; describing a real issue, the steps you took and what changed proves it. I keep the situation brief, spend most time on actions, and end with an honest result and a lesson learned.",
h:"STAR ek kahani ka dhancha hai: kya tha, mera kaam kya tha, maine kya kiya, kya hua. Claim nahi, saboot. Action pe sabse zyada time do.",
f:["How long should a STAR answer be? (Around 1–2 minutes.)","What if the result wasn't good? (Say what you learned and changed.)"],
tip:"Har bada project sawaal STAR mein bolne ki aadat daalo. 3–4 STAR stories pehle se taiyaar rakho."},
{t:"How do you work with legacy code in your project?",s:1,
a:"Much of [our codebase] is older code with [large controllers / inline SQL / little documentation]. Before changing anything I read the flow end to end, check how the stored procedure is used elsewhere, and reproduce the current behaviour in [local / UAT]. I make the smallest safe change, keep the existing style unless I'm asked to refactor, and add logging around risky areas. When I touch a messy method I [extract small methods / add comments on business rules], and I note bigger improvements as separate tickets instead of mixing them into a bug fix.",
h:"Legacy code ka respect karo: pehle samjho, phir chhota safe change. Bade refactor alag ticket mein. Interviewer dekhna chahta hai ki aap bina soche sab tod-phod to nahi karte.",
f:["How do you find all callers of a stored procedure? (Search the solution and DB catalog views like SYSCAT.ROUTINEDEP or SYSCAT.PACKAGEDEP.)","Have you ever refactored something? What?"],
tip:"Legacy ko bura-bhala mat kaho. \"It works and serves users; I improve it carefully\" — yeh mature attitude hai."},
{t:"How do you document your work?",s:1,
a:"For each change I keep the Jira ticket updated with the root cause, the fix and any scripts. Database changes go as versioned scripts with rollback scripts. For modules I've built, I [write / update] a short technical note covering the flow, main tables and procedures, and configuration. I add XML comments or short comments for non-obvious business rules in code. For releases, I contribute to [release notes / deployment checklist]. If your project has little documentation, say so honestly and what you personally do about it.",
h:"Documentation = ticket mein root cause aur fix, DB scripts versioned, module ka chhota technical note, code mein \"kyun\" wale comments. Agar project mein documentation kam hai, imaandari se bolo aur batao aap kya karte ho.",
f:["What goes into a good release note?","How would you onboard a new developer to your module?"],
tip:"\"Hum documentation nahi karte\" bolna nuksaan karta hai, par jhooth bhi mat bolo. Jo aap personally karte ho woh batao."},
{t:"How do you talk about your government project without sharing confidential details?",s:1,
a:"I describe it at a generic level: 'a state government portal for [land allotment / scholarships / licences] with around [approximate scale, if public]'. I talk freely about architecture, technologies, my responsibilities and the kind of problems I solved. I don't share department-internal documents, server names or IPs, real citizen data, credentials, security configurations, or anything covered by an NDA. If an interviewer asks for something sensitive, I politely say I can explain the approach but not the specific details.",
h:"Project ka type, tech, apna role — sab bol sakte ho. Server IP, citizen data, passwords, andar ke documents — kabhi nahi. Politely bolo: \"approach bata sakta hoon, specifics nahi.\"",
f:["Can you show us the code? (No; offer to write a similar sample instead.)"],
tip:"Confidentiality maintain karna interviewer ki nazar mein plus point hai — yeh dikhata hai ki aap unke project ka data bhi safe rakhoge."},
{t:"Your resume lists Web API and Entity Framework, but you've used them only a little. How do you answer questions on them?",s:1,
a:"I'd be upfront about the depth: 'I've used Web API in [a small integration / one module / personal practice]; most of my production work is in MVC with ADO.NET.' Then I'd explain the concepts I do understand well, like routing, status codes or DbContext basics, and connect them to what I've built. If I don't know something, I say so and explain how I'd find out. Ideally, the resume itself should be adjusted so every listed skill can survive two follow-up questions.",
h:"Depth ke baare mein seedha bolo: \"production mein kam, practice mein zyada\". Phir concept samjhao. Jo nahi aata use \"I'm not sure\" bolo. Resume mein wahi likho jispe do follow-up jhel sako.",
f:["Have you built anything with it outside work? (Mention a practice project only if it exists.)"],
tip:"\"I don't know, but here's how I'd approach it\" — yeh honest jawaab jhoothe confident jawaab se hamesha behtar hai."},
{t:"What was the most challenging technical problem in your project?",s:1,
a:"Pick one real issue and use STAR. For example: Situation, [the payment status for some applications stayed 'pending' even though money was deducted]. Task, [I had to find the cause and fix it without disturbing live payments]. Action, [I checked gateway logs against our payment table, found that callbacks failing on timeout were never retried, added a reconciliation job that queries the gateway's status API, and made the update idempotent]. Result, [stuck payments were resolved automatically and support complaints for this dropped]. Replace every bracket with your own true story.",
h:"Ek sachchi problem chuno jo aapne khud debug ki ho. Kahani STAR mein: kya toota, aapki zimmedari, aapke steps, result. Example sirf dhancha hai, apni kahani se bharo.",
f:["How did you find the root cause?","How did you make sure it doesn't happen again?"],
tip:"Challenge itna chhota na ho ki boring lage, itna bada na ho ki jhooth lage. Root cause aur prevention zaroor bolo."},
{t:"How is security handled in your application?",s:1,
a:"Authentication is [forms authentication / ASP.NET Identity / SSO] with [OTP for citizens]. Authorization is role-based, with [Authorize attributes / custom filters] checking the officer's role and jurisdiction, so a district officer sees only their district's applications. All database calls use parameterised stored procedures to prevent SQL injection. Razor encodes output against XSS, forms use anti-forgery tokens, uploads are checked for type and size, and sensitive actions are written to an audit table. [Add HTTPS, session timeout, security audit by the department, only if true.]",
h:"Authentication, authorization (role + jurisdiction), SQL injection, XSS, CSRF, file upload, audit — yeh checklist bolo, phir sirf wahi points rakho jo aapke project mein sach mein hain.",
f:["How do you stop an officer from opening another district's application by changing the ID in the URL?","Has your application gone through a security audit? What did it find?"],
tip:"URL mein ID badal ke doosre ka data dekhna (IDOR) — yeh follow-up bahut common hai. Jurisdiction check server pe hona chahiye."},
{t:"How is your application deployed, and what's your role in it?",s:1,
a:"The application is deployed on IIS in [the department's data centre / state data centre / cloud]. We have [Dev, UAT and Production] environments. Builds are [created in Visual Studio and published as a package / produced by a CI pipeline in TFS or Jenkins]. Database scripts are run by [the DBA / us] with a rollback script. Production deployment is done by [the deployment team / our lead] during an approved window after UAT sign-off. My role is [preparing the build and scripts / verifying after deployment / supporting UAT]. Describe the real process, even if it's manual.",
h:"Asli process batao, chahe manual ho. Manual deployment mein sharm ki baat nahi — jhooth mein hai. Saath mein bolo ki aap CI/CD ke concepts jaante ho aur seekhna chahte ho.",
f:["How do you roll back a bad deployment?","How are config differences between UAT and prod managed?"],
tip:"Day 37 ka CI/CD knowledge yahan jodo: \"hamara process manual hai, par main jaanta hoon pipeline kaise banti hai.\""},
{t:"Your project is on MVC 5 and DB2. Why should we consider you for an ASP.NET Core role?",s:1,
a:"The fundamentals carry over directly: MVC patterns, routing, model binding, filters, C#, SQL and layered design are the same ideas in ASP.NET Core. I understand the differences: middleware instead of the HTTP modules pipeline, built-in dependency injection, appsettings-based configuration and cross-platform hosting, and I've [built practice projects / completed a course / migrated a small module] to apply them. Also, working with stored procedures and DB2 has made me strong in SQL and in debugging production issues, which matter on any stack.",
h:"Purani technology ko kamzori mat banao. Bolo: basics same hain, differences jaanta hoon, practice kar raha hoon, aur SQL/production debugging meri strength hai. Practice project sirf tab bolo jab sach mein ho.",
f:["What's the biggest difference you see between MVC 5 and ASP.NET Core?","How would you migrate one module to .NET Core?"],
tip:"Defensive mat bano. Confident tone + concrete differences (middleware, DI, config) — yeh interviewer ko convince karta hai."},
{t:"If you could redesign your current project, what would you change?",s:1,
a:"I'd keep what works, like the layered structure and stored procedures for heavy reporting. I'd introduce dependency injection and interfaces so services can be unit tested, move repeated ADO.NET code into a small data-access helper, add automated tests around fee and workflow rules, add structured logging with correlation IDs, and set up a CI pipeline. For new modules I'd consider ASP.NET Core and an API layer for mobile use. I'd also improve documentation. These are suggestions from experience, not criticism of the original team, who built it under real constraints.",
h:"Yeh sawaal aapki soch check karta hai. Practical improvements do (DI, tests, logging, CI), aur purani team ki burai mat karo — unki apni constraints thi.",
f:["Which of these could you start tomorrow without a big rewrite?"],
tip:"\"Sab dobara likhunga\" bolna immature lagta hai. Chhote, incremental, high-value badlav suggest karo."}
],
coding:[
{t:"C77 · Layered CRUD feature sketch: controller → service → repository → stored procedure",p:"Sketch the code for <b>creating and viewing an application</b> as you would on a whiteboard: an MVC controller with validation, a service with one business rule (an applicant can't have two pending applications for the same scheme), and a repository that calls DB2 stored procedures with ADO.NET. Use interfaces so the layers are testable.",hint:"Controller patla rakho: validate → service call → redirect. Business rule service mein. SQL sirf repository mein, parameters ke saath. using blocks mat bhoolna.",
sol:{code:`// ---------- Controller ----------
public class ApplicationController : Controller
{
    private readonly IApplicationService _service;
    public ApplicationController(IApplicationService service) => _service = service;

    [HttpPost, ValidateAntiForgeryToken]
    public ActionResult Create(ApplicationVm vm)
    {
        if (!ModelState.IsValid) return View(vm);
        try
        {
            int id = _service.Submit(vm.ApplicantId, vm.SchemeId, vm.DistrictId);
            TempData["Msg"] = "Application submitted. No: " + id;
            return RedirectToAction("Details", new { id });
        }
        catch (BusinessRuleException ex)
        {
            ModelState.AddModelError("", ex.Message);
            return View(vm);
        }
    }

    public ActionResult Details(int id)
    {
        var app = _service.Get(id);
        if (app == null) return HttpNotFound();
        return View(app);
    }
}

// ---------- Service ----------
public class ApplicationService : IApplicationService
{
    private readonly IApplicationRepository _repo;
    public ApplicationService(IApplicationRepository repo) => _repo = repo;

    public int Submit(int applicantId, int schemeId, int districtId)
    {
        if (_repo.HasPending(applicantId, schemeId))
            throw new BusinessRuleException("You already have a pending application for this scheme.");
        return _repo.Insert(applicantId, schemeId, districtId);
    }
    public ApplicationDto Get(int id) => _repo.GetById(id);
}

// ---------- Repository (ADO.NET + DB2) ----------
public class ApplicationRepository : IApplicationRepository
{
    private readonly string _cs;
    public ApplicationRepository(string connectionString) => _cs = connectionString;

    public int Insert(int applicantId, int schemeId, int districtId)
    {
        using (var con = new DB2Connection(_cs))
        using (var cmd = new DB2Command("SP_APPLICATION_INSERT", con))
        {
            cmd.CommandType = CommandType.StoredProcedure;
            cmd.Parameters.Add("P_APPLICANT_ID", DB2Type.Integer).Value = applicantId;
            cmd.Parameters.Add("P_SCHEME_ID", DB2Type.Integer).Value = schemeId;
            cmd.Parameters.Add("P_DISTRICT_ID", DB2Type.Integer).Value = districtId;
            var pId = cmd.Parameters.Add("P_APP_ID", DB2Type.Integer);
            pId.Direction = ParameterDirection.Output;
            con.Open();
            cmd.ExecuteNonQuery();
            return Convert.ToInt32(pId.Value);
        }
    }

    public ApplicationDto GetById(int id)
    {
        using (var con = new DB2Connection(_cs))
        using (var cmd = new DB2Command("SP_APPLICATION_GET", con))
        {
            cmd.CommandType = CommandType.StoredProcedure;
            cmd.Parameters.Add("P_APP_ID", DB2Type.Integer).Value = id;
            con.Open();
            using (var rd = cmd.ExecuteReader())
            {
                if (!rd.Read()) return null;
                return new ApplicationDto {
                    AppId = rd.GetInt32(rd.GetOrdinal("APP_ID")),
                    Status = rd.GetString(rd.GetOrdinal("STATUS")),
                    Remarks = rd.IsDBNull(rd.GetOrdinal("REMARKS")) ? null : rd.GetString(rd.GetOrdinal("REMARKS"))
                };
            }
        }
    }
    // HasPending(...) follows the same pattern with ExecuteScalar
}`,expl:"<p><b>Complexity:</b> one round trip per call; the service rule costs one extra lightweight query (better: enforce it inside the insert procedure too, so two simultaneous submits can't both pass).</p><p><b>Common mistakes:</b> business rules in the controller, SQL in the controller, missing <code>using</code> (connection leaks), not handling DBNull, catching all exceptions and hiding them, and trusting the posted ApplicantId instead of taking it from the logged-in user.</p><p><b>How to present:</b> draw three boxes first, say what each layer owns, then write the repository method fully (that's where interviewers probe). MVC 5 needs a DI container like Unity or Autofac for constructor injection; say what your project uses.</p><p class=\"note\">Hinglish: Controller = counter, Service = niyam wala clerk, Repository = record room. Har ek ka kaam alag, isliye test aur badlav dono aasaan.</p>"}},
{t:"C78 · Explain-your-code exercise: annotate a method and list its risks",p:"An interviewer shows this method and asks: <i>\"What does it do, and what's wrong with it?\"</i> <code>public List&lt;string&gt; GetApps(string district) { var con = new DB2Connection(cs); con.Open(); var cmd = new DB2Command(\"SELECT APP_NO FROM APPLICATION WHERE DISTRICT='\" + district + \"'\", con); var rd = cmd.ExecuteReader(); var list = new List&lt;string&gt;(); while (rd.Read()) list.Add(rd[0].ToString()); return list; }</code> Annotate it line by line and give a fixed version.",hint:"Pehle bolo kya karta hai (ek line). Phir risks priority order mein: SQL injection, connection leak, no paging, error handling. Phir fixed code.",
sol:{code:`// What it does: returns all application numbers for a district.
public List<string> GetApps(string district)
{
    var con = new DB2Connection(cs);            // RISK: no using -> connection leak, pool exhaustion
    con.Open();
    var cmd = new DB2Command(
        "SELECT APP_NO FROM APPLICATION WHERE DISTRICT='" + district + "'", con);
                                                // RISK: SQL injection (district = "x' OR '1'='1")
                                                // RISK: no parameter -> no plan reuse
    var rd = cmd.ExecuteReader();               // RISK: reader never closed
    var list = new List<string>();
    while (rd.Read()) list.Add(rd[0].ToString()); // RISK: no paging -> huge lists; NULL -> ""
    return list;                                // RISK: no error handling / logging
}

// Fixed version
public List<string> GetApps(int districtId, int pageNo, int pageSize)
{
    const string sql =
        "SELECT APP_NO FROM APPLICATION WHERE DISTRICT_ID = ? " +
        "ORDER BY APP_NO OFFSET ? ROWS FETCH FIRST ? ROWS ONLY";   // DB2 LUW 11.1+
    var list = new List<string>();
    using (var con = new DB2Connection(_cs))
    using (var cmd = new DB2Command(sql, con))
    {
        cmd.Parameters.Add("p1", DB2Type.Integer).Value = districtId;
        cmd.Parameters.Add("p2", DB2Type.Integer).Value = (pageNo - 1) * pageSize;
        cmd.Parameters.Add("p3", DB2Type.Integer).Value = pageSize;
        con.Open();
        using (var rd = cmd.ExecuteReader())
        {
            while (rd.Read())
                if (!rd.IsDBNull(0)) list.Add(rd.GetString(0));
        }
    }
    return list;   // exceptions bubble up to a global handler that logs them
}`,expl:"<p><b>How to answer:</b> one sentence on purpose, then risks in order of severity: (1) SQL injection, (2) connection and reader leaks, (3) unbounded result size, (4) NULL handling and type of the filter (district name as string vs ID), (5) no logging. Then the fix.</p><p><b>Common mistakes:</b> starting with style issues (naming) before security, or saying \"add try/catch\" as the main fix. The <code>using</code> blocks and parameters are the key changes. If the DB2 version is older than 11.1, use ROW_NUMBER for paging instead of OFFSET.</p><p><b>How to present:</b> think aloud, number the risks, and say what each could cause in production (\"after a few hundred requests the pool runs out and the site hangs\").</p><p class=\"note\">Hinglish: Pehle \"kya karta hai\", phir \"kya galat ho sakta hai\" — sabse khatarnak pehle (SQL injection), phir leak, phir baaki. Aakhir mein saaf version likho.</p>"}}],
sql:{schema:`-- DB2
CREATE TABLE DISTRICT (
  DISTRICT_ID   INTEGER NOT NULL PRIMARY KEY,
  DISTRICT_NAME VARCHAR(60) NOT NULL
);
CREATE TABLE OFFICER (
  OFFICER_ID   INTEGER NOT NULL PRIMARY KEY,
  OFFICER_NAME VARCHAR(100) NOT NULL,
  ROLE_CODE    VARCHAR(10) NOT NULL,          -- CLERK / SDM / DM
  DISTRICT_ID  INTEGER REFERENCES DISTRICT(DISTRICT_ID)
);
CREATE TABLE WORKFLOW_STAGE (
  STAGE_ID   INTEGER NOT NULL PRIMARY KEY,
  STAGE_NAME VARCHAR(50) NOT NULL,            -- Scrutiny / Verification / Approval
  SEQ_NO     SMALLINT NOT NULL,
  ROLE_CODE  VARCHAR(10) NOT NULL
);
CREATE TABLE APPLICATION (
  APP_ID       INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APP_NO       VARCHAR(20) NOT NULL UNIQUE,
  DISTRICT_ID  INTEGER NOT NULL REFERENCES DISTRICT(DISTRICT_ID),
  STATUS       VARCHAR(12) NOT NULL,          -- PENDING / APPROVED / REJECTED
  SUBMITTED_ON TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP
);
CREATE TABLE APP_WORKFLOW (                   -- one row per stage visit
  WF_ID       INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APP_ID      INTEGER NOT NULL REFERENCES APPLICATION(APP_ID),
  STAGE_ID    INTEGER NOT NULL REFERENCES WORKFLOW_STAGE(STAGE_ID),
  ASSIGNED_TO INTEGER REFERENCES OFFICER(OFFICER_ID),
  RECEIVED_AT TIMESTAMP NOT NULL,
  ACTION      VARCHAR(12),                    -- NULL = still pending at this stage
  ACTION_AT   TIMESTAMP,
  REMARKS     VARCHAR(500)
);
CREATE INDEX IX_WF_OPEN ON APP_WORKFLOW (APP_ID, ACTION);`,
items:[
{t:"S77 · Approval workflow: each application's current stage and pending-with officer",p:"Using the workflow tables above, list every application with its <b>current stage</b>, the <b>officer it is pending with</b>, and <b>days pending</b> at that stage. Applications that have finished (approved/rejected) should still appear with their final status and no officer. Explain the table design.",
sol:{code:`-- DB2
SELECT A.APP_NO,
       D.DISTRICT_NAME,
       A.STATUS,
       COALESCE(S.STAGE_NAME, 'Closed')                        AS CURRENT_STAGE,
       O.OFFICER_NAME                                          AS PENDING_WITH,
       O.ROLE_CODE,
       CASE WHEN W.WF_ID IS NOT NULL
            THEN DAYS(CURRENT DATE) - DAYS(DATE(W.RECEIVED_AT))
       END                                                     AS DAYS_PENDING
FROM APPLICATION A
JOIN DISTRICT D        ON D.DISTRICT_ID = A.DISTRICT_ID
LEFT JOIN APP_WORKFLOW W
       ON W.APP_ID = A.APP_ID
      AND W.ACTION IS NULL                                     -- the open step
LEFT JOIN WORKFLOW_STAGE S ON S.STAGE_ID = W.STAGE_ID
LEFT JOIN OFFICER O        ON O.OFFICER_ID = W.ASSIGNED_TO
ORDER BY DAYS_PENDING DESC NULLS LAST, A.APP_NO;

-- Data rule to protect: at most one open step per application
-- (enforce in the SP that moves the workflow, inside one transaction:
--  close current row, insert next row, update APPLICATION.STATUS)`,expl:"<p><b>Design:</b> WORKFLOW_STAGE is master data (order + which role acts). APP_WORKFLOW is the history: every time a file reaches a stage a row is inserted; when the officer acts, ACTION and ACTION_AT are filled. The row with <code>ACTION IS NULL</code> is the current step. This gives both the current position and a full audit trail (who held the file and for how long).</p><p><b>Joins:</b> LEFT JOINs keep closed applications (no open row), which show 'Closed' and NULL officer. If the data rule breaks and two open rows exist, the application appears twice, so the rule must be enforced in the procedure (or with a check query in monitoring).</p><p><b>Index:</b> (APP_ID, ACTION) supports finding the open step. For an officer's inbox, add an index on (ASSIGNED_TO, ACTION). <code>NULLS LAST</code> is supported in DB2 LUW ORDER BY; drop it on older versions.</p><p class=\"note\">Hinglish: Har stage pe file pahunchi to ek row, officer ne action liya to row band. Jo row abhi khuli hai (ACTION NULL), wahi current stage hai aur ASSIGNED_TO batata hai file kiske paas atki hai.</p>"}},
{t:"S78 · MIS report: district-wise received / approved / rejected / pending",p:"For a date range (parameters), show for <b>every district</b> the number of applications received, approved, rejected and pending, plus a <b>grand total</b> row. Districts with no applications must show zeros.",
sol:{code:`-- DB2 · ? = from date, ? = to date (inclusive)
SELECT CASE WHEN GROUPING(D.DISTRICT_NAME) = 1 THEN 'TOTAL'
            ELSE D.DISTRICT_NAME END                            AS DISTRICT,
       COUNT(A.APP_ID)                                          AS RECEIVED,
       SUM(CASE WHEN A.STATUS = 'APPROVED' THEN 1 ELSE 0 END)   AS APPROVED,
       SUM(CASE WHEN A.STATUS = 'REJECTED' THEN 1 ELSE 0 END)   AS REJECTED,
       SUM(CASE WHEN A.STATUS = 'PENDING'  THEN 1 ELSE 0 END)   AS PENDING,
       GROUPING(D.DISTRICT_NAME)                                AS IS_TOTAL
FROM DISTRICT D
LEFT JOIN APPLICATION A
       ON A.DISTRICT_ID = D.DISTRICT_ID
      AND A.SUBMITTED_ON >= TIMESTAMP(CAST(? AS DATE), '00:00:00')
      AND A.SUBMITTED_ON <  TIMESTAMP(CAST(? AS DATE) + 1 DAY, '00:00:00')
GROUP BY ROLLUP (D.DISTRICT_NAME)
ORDER BY IS_TOTAL, DISTRICT;`,expl:"<p><b>Approach:</b> start from DISTRICT and LEFT JOIN applications so every district appears. Conditional aggregation (<code>SUM(CASE …)</code>) produces all status counts in one pass instead of four queries. <code>ROLLUP</code> adds the grand total row, and <code>GROUPING()</code> labels it.</p><p><b>Key detail:</b> the date filter is in the <b>ON</b> clause. Putting it in WHERE would remove districts with no applications (the LEFT JOIN would behave like an inner join). <code>COUNT(A.APP_ID)</code> gives 0 for empty districts; the <code>ELSE 0</code> makes the SUMs return 0 instead of NULL.</p><p><b>Dates and index:</b> the half-open range (&gt;= from, &lt; to + 1 day) includes the whole last day and lets an index on (DISTRICT_ID, SUBMITTED_ON) or (SUBMITTED_ON) work. Status values should come from a fixed list (check constraint) so counts add up: RECEIVED = APPROVED + REJECTED + PENDING is a good sanity check.</p><p class=\"note\">Hinglish: District table se shuru karo taaki zero wale bhi dikhein, date filter ON mein rakho, ek hi query mein SUM(CASE) se saare status gino, aur ROLLUP se total row.</p>"}}]},
yourTurn:["Write your own 60-second answer to \"Tell me about your current role\" using your real designation, modules and stack.","Draw (on paper) the request flow of one screen you built, from browser to DB2 and back. Which layer handles validation, business rules and transactions?","Prepare two STAR stories: one feature you built and one production issue you fixed. What are the actual results you can state honestly?","An interviewer asks for your project's exact number of users and tables, and you don't know. What do you say?","Scenario: the interviewer says, \"So you built the payment module?\" but your colleague built it and you only fixed two bugs in it. How do you respond?"],
yourTurnAns:["Structure: designation and since when, company type, project type, stack (ASP.NET MVC, C#, DB2), your 2–3 modules and what you do in them, one extra responsibility that's true, and one line on the BD-to-IT switch. Keep it under a minute and practise aloud.","Typical answer: controller does input validation (ModelState) and auth checks; service holds business rules and decides the transaction scope; repository/ADO.NET calls the stored procedure; the procedure may also enforce rules and run in the same unit of work. Say what your project actually does, even if some layers are merged.","Each story: Situation (1–2 lines), Task (your responsibility), Action (your specific steps, technical), Result (only observed outcomes, e.g. complaints stopped, report no longer prepared manually, page now loads noticeably faster if you measured it).","Give an honest approximation with a qualifier: \"Roughly [N] tables in the modules I work on, and the portal serves [approximate] users; I don't have the exact figures.\" Never invent precise numbers.","\"Not entirely. A colleague built the payment module. I worked on it for support: I fixed [two specific bugs], so I understand the flow, the callback and reconciliation logic. The modules I built myself are [X and Y].\" Correcting it builds trust."],
revision:["Your role answer: designation, since when, project type, stack, your modules, one true extra responsibility.","Architecture flow: Browser → Controller → Service → ADO.NET → Stored procedure → DB2 → ViewModel → View.","Explain SP integration concretely: using blocks, CommandType.StoredProcedure, typed and output parameters, DB2Exception with SQLCODE.","Separate \"I\" from \"we\"; never claim a colleague's module.","STAR: short Situation, clear Task, detailed Action, honest Result.","Approximate with a qualifier when you don't know exact numbers; never invent them.","Share architecture and approach, never internal documents, IPs, citizen data or credentials.","For partly used technologies, state the depth honestly, then explain the concepts.","Treat legacy code with respect: understand first, change small, refactor separately.","Practise every project answer aloud, not just by reading."]};
