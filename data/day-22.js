/* Day 22 */
DAYS[22]={title:"ADO.NET with DB2, calling stored procedures",week:"Week 4 · Data access & Web API",
chips:["IBM DB2 .NET providers","DB2Connection / DB2Command","Parameters & procedures","Multiple result sets","DB2Transaction","Driver issues"],
concepts:`
<h2>Week 3 recap (2 minute)</h2>
<ul><li>MVC request: routing → controller → action → ActionResult → view; filters wrap actions (auth, action, result, exception).</li><li>Model binding fills parameters, DataAnnotations + <code>ModelState.IsValid</code> validate them; client-side validation is only convenience.</li><li>TempData survives one redirect (PRG pattern); Session is per user, so keep it small.</li><li>Security basics: anti-forgery token, Razor HTML encoding, parameterised SQL, custom errors on, HTTPS.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>ADO.NET kya hai</h3>
<p>ADO.NET .NET ka sabse low-level data access layer hai. Har database ka apna <b>provider</b> hota hai jo same pattern follow karta hai: <code>Connection</code> → <code>Command</code> → <code>DataReader</code> / <code>DataAdapter</code>. DB2 ke liye IBM ka provider: <code>DB2Connection</code>, <code>DB2Command</code>, <code>DB2DataReader</code>, <code>DB2DataAdapter</code>, <code>DB2Transaction</code>.</p>
<h3>Kaunsa package?</h3>
<ul><li><b>.NET Framework (MVC 5):</b> <code>IBM.Data.DB2</code> assembly, jo IBM Data Server client/driver install ke saath aata hai (GAC mein register hota hai).</li><li><b>.NET Core / modern .NET:</b> NuGet packages. Purane: <code>IBM.Data.DB2.Core</code> (Windows) aur <code>-lnx</code>/<code>-osx</code> variants. Naye (.NET 6+): <code>Net.IBM.Data.Db2</code> family, namespace <code>IBM.Data.Db2</code>. Ye package apna <i>clidriver</i> saath laate hain.</li></ul>
<p>DB2 for z/OS ya IBM i se connect karne ke liye generally DB2 Connect license bhi chahiye hota hai — yeh driver issue nahi, licensing issue hai.</p>
<h3>Stored procedure call</h3>
<p><code>CommandType.StoredProcedure</code> + procedure ka naam, phir parameters <b>usi order</b> mein jo procedure signature mein hai. OUT parameter ke liye <code>Direction = ParameterDirection.Output</code>. Result set ho to pehle reader poora padho, reader band karo, phir OUT value padho.</p>
<p><b>Analogy:</b> Stored procedure ek sarkari counter jaisa hai. Tum form (IN parameters) dete ho, counter ek receipt number (OUT parameter) aur documents ki list (result set) wapas deta hai. Counter ka andar ka process tumhe nahi pata, bas contract pata hai.</p>
<h3>Connected vs disconnected</h3>
<p><code>DataReader</code> = forward-only, read-only, fast stream; connection khula rehta hai. <code>DataSet</code>/<code>DataTable</code> via <code>DataAdapter</code> = poora data memory mein, connection band — lekin memory zyada.</p>
<h3>Golden rules</h3>
<ul><li>Har Connection, Command, Reader <code>using</code> mein — pool mein connection wapas jaana chahiye.</li><li>Kabhi string concatenation se SQL mat banao — parameters use karo.</li><li><code>DBNull.Value</code> ko map karna mat bhoolo.</li><li>Driver bitness (32/64-bit) aur app pool bitness match honi chahiye.</li></ul>`,
qa:[
{t:"Which IBM providers do you use to connect .NET to DB2, and how do they differ between .NET Framework and .NET Core?",s:0,
a:"On .NET Framework the usual choice is IBM.Data.DB2, which comes with the IBM Data Server client or driver install and is often registered in the GAC. On .NET Core and modern .NET you use NuGet packages instead: the older IBM.Data.DB2.Core family, and for newer .NET versions the Net.IBM.Data.Db2 packages with the IBM.Data.Db2 namespace. The class names stay the same, DB2Connection, DB2Command and so on, so most ADO.NET code ports easily. The NuGet packages bring their own CLI driver, so you don't need a full client install on the server.",
h:".NET Framework mein driver machine pe install hota hai (IBM client). .NET Core mein NuGet package hi driver saath laata hai. Class ke naam same hain, bas package aur namespace alag — isliye migration mein zyada code nahi badalta.",
c:`// .NET Framework 4.x (IBM client installed, reference IBM.Data.DB2.dll)
using IBM.Data.DB2;

// Modern .NET (NuGet: Net.IBM.Data.Db2 / -lnx / -osx)
using IBM.Data.Db2;

using var conn = new DB2Connection(connString);`,
f:["What else do you need for DB2 on z/OS or IBM i? (Usually a DB2 Connect license.)","Can you use ODBC or OLE DB instead? (Yes, but the native provider supports more features and performs better.)"],
tip:"Interviewer dekhta hai ki aapko Framework vs Core packaging ka fark pata hai ya sirf \"DB2Connection use kiya\" bolte ho. Package naam galat yaad ho to generic bolo, guess mat karo."},
{t:"Explain the core ADO.NET objects with DB2: connection, command, reader, adapter.",s:0,
a:"DB2Connection opens a session to the database using a connection string. DB2Command holds the SQL text or procedure name, its parameters, the command type and the timeout, and executes with ExecuteReader, ExecuteNonQuery or ExecuteScalar. DB2DataReader streams rows forward-only while the connection stays open. DB2DataAdapter fills a DataSet or DataTable and closes the connection when it's done, so you can work with the data disconnected. All of them implement the common ADO.NET interfaces, so code written against DbConnection or IDbCommand stays provider-neutral.",
h:"Connection = phone call lagana. Command = jo baat bolni hai. Reader = jawaab sunte jaana, line pe rehkar. Adapter = poora jawaab likh ke le lena (DataSet) aur phone kaat dena.",
c:`using (var conn = new DB2Connection(cs))
using (var cmd = new DB2Command("SELECT APP_ID, APPLICANT_NAME FROM APP.APPLICATION WHERE STATUS = ?", conn))
{
    cmd.Parameters.Add(new DB2Parameter("status", DB2Type.VarChar, 20) { Value = "PENDING" });
    conn.Open();
    using (DB2DataReader rd = cmd.ExecuteReader())
        while (rd.Read())
            Console.WriteLine(rd.GetInt32(0) + " " + rd.GetString(1));
}`,
f:["ExecuteScalar vs ExecuteNonQuery? (First column of first row vs rows affected.)","Why code against DbConnection? (Provider-neutral, easier testing.)"],
tip:"Teen Execute methods ka use-case ek line mein bolo. Sirf class names ratna kaafi nahi."},
{t:"What does a typical DB2 connection string look like, and how does connection pooling work?",s:0,
a:"A typical IBM provider string has Server with host and port, Database, UID, PWD, and options like CurrentSchema, Pooling, Min Pool Size, Max Pool Size and Connect Timeout. Pooling is on by default. When you call Close or Dispose, the physical connection goes back to a pool keyed by the exact connection string, and the next Open reuses it. So opening late and closing early is cheap. Any small difference in the string creates a separate pool, and the password should come from protected config, not source code.",
h:"Pool = taxi stand. Gaadi (connection) kaam ke baad wapas stand pe aati hai, naya customer turant le jaata hai. Dispose nahi kiya to gaadi kabhi wapas nahi aati aur stand khaali ho jaata hai.",
c:`<!-- Web.config (.NET Framework); encrypt this section in production -->
<connectionStrings>
  <add name="PortalDb2"
       connectionString="Server=db2host:50000;Database=PORTALDB;UID=appuser;PWD=***;CurrentSchema=APP;Pooling=true;Min Pool Size=0;Max Pool Size=100;Connect Timeout=30"
       providerName="IBM.Data.DB2" />
</connectionStrings>`,
f:["What happens when the pool is exhausted? (Open waits, then times out.)","How do you protect the password? (aspnet_regiis encryption, Key Vault, user secrets in dev.)"],
tip:"\"Pool per exact connection string\" — yeh point bahut log miss karte hain."},
{t:"How do you pass parameters to DB2 commands? Positional markers vs named parameters?",s:0,
a:"DB2 natively uses the question-mark parameter marker, and binding is positional, so parameters must be added in the same order as the markers. The IBM .NET provider also supports named parameters, typically written with an @ prefix, which makes long statements easier to read. I don't mix both styles in one command. For stored procedures I add parameters in the same order as the procedure signature, set an explicit DB2Type and size, and never build SQL by concatenating user input.",
h:"Question mark = \"seat number\" wala system, order galat hua to galat value galat column mein. Named parameter = naam likha hua seat. Dono ko ek hi command mein mix mat karo.",
c:`// Positional markers: order matters
var cmd = new DB2Command(
  "UPDATE APP.APPLICATION SET STATUS = ? WHERE APP_ID = ?", conn);
cmd.Parameters.Add("p1", DB2Type.VarChar, 20).Value = "APPROVED";
cmd.Parameters.Add("p2", DB2Type.Integer).Value = appId;

// Named parameters (IBM provider)
var cmd2 = new DB2Command(
  "SELECT * FROM APP.APPLICATION WHERE DISTRICT_ID = @district AND STATUS = @status", conn);
cmd2.Parameters.Add("@district", DB2Type.Integer).Value = districtId;
cmd2.Parameters.Add("@status", DB2Type.VarChar, 20).Value = status;`,
f:["Why avoid AddWithValue? (Type and length are inferred, which can cause conversions or plan issues.)","Can you parameterise a table or column name? (No, whitelist it instead.)"],
tip:"Positional binding ka order wala bug real life mein bahut hota hai — yeh bolna practical lagta hai."},
{t:"How do you call a DB2 stored procedure with IN, OUT and INOUT parameters?",s:1,
a:"I set CommandType to StoredProcedure with the schema-qualified name, or use CommandType.Text with a CALL statement and markers. Each parameter gets a DB2Type, size and Direction: Input, Output or InputOutput. For OUT parameters I read the Value after execution. If the procedure also returns a result set, I read and close the reader first, then read the OUT values, because some providers only populate them after the result is consumed. Finally I map DBNull to null before converting.",
h:"IN = form mein bhara data, OUT = counter se mili receipt, INOUT = form jo counter pe update hokar wapas aata hai. Direction set karna bhool gaye to value kabhi wapas nahi aayegi.",
c:`using var cmd = new DB2Command("APP.SP_SUBMIT_APPLICATION", conn) { CommandType = CommandType.StoredProcedure };
cmd.Parameters.Add("P_APPLICANT_ID", DB2Type.Integer).Value = applicantId;            // IN
var pRef = cmd.Parameters.Add("P_REF_NO", DB2Type.VarChar, 20);
pRef.Direction = ParameterDirection.Output;                                           // OUT
var pAmt = cmd.Parameters.Add("P_FEE", DB2Type.Decimal);
pAmt.Precision = 10; pAmt.Scale = 2;
pAmt.Direction = ParameterDirection.InputOutput; pAmt.Value = baseFee;                // INOUT
cmd.ExecuteNonQuery();
string refNo = pRef.Value == DBNull.Value ? null : (string)pRef.Value;
decimal fee = Convert.ToDecimal(pAmt.Value);
// Alternative: CommandType.Text, "CALL APP.SP_SUBMIT_APPLICATION(?, ?, ?)"`,
f:["What is ParameterDirection.ReturnValue for? (A procedure's RETURN status integer.)","Why set Size on an OUT VARCHAR? (Otherwise the value can be truncated or the call fails.)"],
tip:"OUT VARCHAR ka Size set karna aur DBNull check — yeh do details aapko experienced dikhati hain."},
{t:"How do you read multiple result sets returned by one DB2 procedure?",s:0,
a:"The procedure declares DYNAMIC RESULT SETS with the count and opens several cursors WITH RETURN. In .NET I call ExecuteReader once, read the first set with a while Read loop, then call NextResult to move to the next set. The order matches the order in which the cursors were opened. With a DataAdapter, Fill creates one DataTable per result set inside the DataSet. This saves round trips, for example loading an application header and its documents in one call.",
h:"Ek hi call mein do lists aati hain — jaise application ki detail aur uske documents. Pehli list padho, phir NextResult() bolke agli list pe jao. Order wahi jisme cursors open hue.",
c:`using var rd = cmd.ExecuteReader();
var app = new ApplicationDto();
if (rd.Read()) { app.Id = rd.GetInt32(0); app.Status = rd.GetString(1); }

if (rd.NextResult())                      // second cursor: documents
    while (rd.Read())
        app.Documents.Add(rd.GetString(rd.GetOrdinal("DOC_NAME")));`,
f:["What does DYNAMIC RESULT SETS 2 mean? (Max two cursors can be returned.)","What if a cursor is declared but not opened? (That set is simply not returned.)"],
tip:"NextResult ka naam aur cursor order — dono bolna zaroori hai."},
{t:"DataSet vs DataReader: when do you use which?",s:0,
a:"DataReader is a fast, forward-only, read-only stream with low memory use, but it keeps the connection open while you read. I use it for mapping to DTOs, large lists and anything performance-sensitive. DataSet with a DataAdapter loads everything into memory and closes the connection, supports multiple related tables, relations and change tracking, and can push updates back. I'd use it for small, disconnected scenarios, legacy grid binding or reports, not for thousands of rows in a web request.",
h:"DataReader = live streaming, kam memory, lekin line busy. DataSet = poori movie download karke offline dekho — flexible, lekin memory bhaari. Web app mein zyada tar DataReader + DTO best hai.",
f:["Is a DataSet thread-safe for writes? (No.)","What does DataAdapter.Update need? (Insert/Update/Delete commands or a CommandBuilder.)"],
tip:"Sirf \"DataReader fast hai\" mat bolo — connection open rehne ka trade-off bhi bolo."},
{t:"How do you safely map DBNull values from a DB2DataReader to C# types?",s:0,
a:"A nullable column returns DBNull.Value, not null, so a direct cast throws InvalidCastException. I check IsDBNull with the ordinal before reading, or use a small helper or extension method that returns a nullable type. I cache ordinals with GetOrdinal outside the loop so I'm not looking up column names on every row. For DECIMAL columns I use GetDecimal so money stays exact.",
h:"DB ka NULL C# ka null nahi hai, woh DBNull.Value hai. Seedha cast karoge to crash. Pehle IsDBNull check karo, ya helper bana lo jo nullable type wapas de.",
c:`int oRemarks = rd.GetOrdinal("REMARKS");
int oPaidOn  = rd.GetOrdinal("PAID_ON");
while (rd.Read())
{
    string remarks = rd.IsDBNull(oRemarks) ? null : rd.GetString(oRemarks);
    DateTime? paidOn = rd.IsDBNull(oPaidOn) ? (DateTime?)null : rd.GetDateTime(oPaidOn);
}

static T? GetNullable<T>(this IDataRecord r, int i) where T : struct
    => r.IsDBNull(i) ? (T?)null : (T)r.GetValue(i);`,
f:["How do you send null as a parameter? (Value = (object)x ?? DBNull.Value.)","Why cache ordinals? (Avoids a name lookup per row.)"],
tip:"Parameter bhejte waqt bhi DBNull.Value chahiye — dono direction batao."},
{t:"How do you use DB2Transaction, and how do .NET isolation levels map to DB2?",s:0,
a:"I open the connection, call BeginTransaction, assign the transaction to every command, commit at the end, and roll back in a catch. Using blocks ensure that if Commit is never reached, disposing the transaction rolls it back. On isolation: ReadUncommitted maps to DB2's UR, ReadCommitted to Cursor Stability (CS), which is the usual default, RepeatableRead to Read Stability (RS), and Serializable to Repeatable Read (RR). The naming is confusing, because DB2's RR is the strictest level.",
h:"Transaction = ya sab hoga ya kuch nahi. Har command ko cmd.Transaction = tx dena padta hai, warna woh transaction ke bahar chalega. DB2 ka RR naam se dhoka mat khao — woh sabse strict hai, .NET ka Serializable.",
c:`using var conn = new DB2Connection(cs);
conn.Open();
using DB2Transaction tx = conn.BeginTransaction(IsolationLevel.ReadCommitted); // CS
try
{
    using var cmd = conn.CreateCommand();
    cmd.Transaction = tx;
    cmd.CommandText = "UPDATE APP.APPLICATION SET STATUS = 'PAID' WHERE APP_ID = ?";
    cmd.Parameters.Add("id", DB2Type.Integer).Value = appId;
    cmd.ExecuteNonQuery();
    tx.Commit();
}
catch { tx.Rollback(); throw; }`,
f:["What is TransactionScope and when does it escalate? (Ambient transaction; can need a distributed coordinator with multiple connections.)","What SQLCODE is a deadlock? (-911 with rollback, -913 without.)"],
tip:"DB2 isolation names (UR, CS, RS, RR) ka mapping 4–5 saal wale DB2 developer se expect kiya jaata hai."},
{t:"After a few hours in production the site throws \"timeout expired, max pool size reached\". How do you debug it?",s:1,
a:"That almost always means connections are being leaked, not that the pool is too small. I'd search for connections, commands and readers that aren't in using blocks, readers returned from methods without CommandBehavior.CloseConnection, and code paths where an exception skips Close. I'd also look for long-running queries holding connections, and check the DB2 side for many idle application connections. Raising Max Pool Size only hides the leak. The fix is consistent using blocks, then load testing to confirm.",
h:"Pool bhar gaya matlab koi connection wapas nahi kar raha. Max Pool Size badhana patti lagana hai, ilaaj nahi. Jahan using nahi hai, ya exception mein Close skip hota hai, wahi leak hai.",
c:`// Leak: if ExecuteReader throws, conn is never closed
var conn = new DB2Connection(cs); conn.Open();
var rd = new DB2Command(sql, conn).ExecuteReader();

// Fix
using (var conn2 = new DB2Connection(cs))
using (var cmd = new DB2Command(sql, conn2))
{
    conn2.Open();
    using (var rd2 = cmd.ExecuteReader()) { /* map */ }
}`,
f:["How do you see active connections on DB2 LUW? (LIST APPLICATIONS or MON_GET_CONNECTION.)","What does CommandBehavior.CloseConnection do?"],
tip:"\"Badha do Max Pool Size\" sabse galat pehla jawaab hai. Root cause = leak, yeh confidently bolo."},
{t:"How do you handle timeouts for DB2 commands and connections?",s:1,
a:"There are two timeouts. Connect Timeout in the connection string controls how long Open waits for a connection. CommandTimeout on the command controls how long a single statement can run. I set CommandTimeout explicitly for known heavy reports instead of relying on the default, and I don't set it to zero, which means wait forever. When a timeout fires I log the procedure name and parameters, check the access plan and indexes, and look for lock waits, because a lock timeout on DB2 shows up as SQLCODE -913 or -911 rather than a client timeout.",
h:"Connect timeout = darwaaza khulne ka intezaar. Command timeout = andar kaam poora hone ka intezaar. Timeout aaye to pehle query aur locks dekho, sirf number badhana solution nahi.",
c:`using var cmd = new DB2Command("APP.SP_DISTRICT_REPORT", conn)
{
    CommandType = CommandType.StoredProcedure,
    CommandTimeout = 120   // seconds; this report is known to be heavy
};`,
f:["Is CommandTimeout applied per row read? (It covers execution; long reading loops are on you.)","How would you make the report faster instead? (Index, pre-aggregated table, async export.)"],
tip:"Lock timeout (-911/-913) aur client timeout ka fark batana DB2 experience dikhata hai."},
{t:"Your MVC app runs fine locally but on the server throws BadImageFormatException or an SQL1159 initialization error from the DB2 provider. What do you check?",s:1,
a:"These usually point to a client and bitness mismatch. BadImageFormatException means a 32-bit assembly is loaded into a 64-bit process or the reverse, so I check the IIS app pool's Enable 32-bit Applications setting, the project's platform target, and which IBM client is installed. Initialization errors usually mean the IBM client is missing, the wrong version, or PATH points to another DB2 copy. I'd verify with IBM's testconn tool, check which IBM.Data.DB2 version the GAC and binding redirects resolve to, and make sure the server matches what we develop on.",
h:"Local pe 64-bit, server pe app pool 32-bit (ya ulta) — classic problem. Driver, app pool aur build target teeno ki bitness same honi chahiye. Ek machine pe do DB2 clients ho to PATH bhi confuse karta hai.",
f:["How does the .NET Core NuGet package change this? (Driver ships with the app, but the platform still must match the package.)","Where do you check the app pool bitness? (IIS Manager, Advanced Settings.)"],
tip:"Step-by-step checklist do: bitness, client version, PATH, GAC/binding redirect, test tool. Guess-work wala answer kamzor lagta hai."},
{t:"A stored procedure call fails with SQLCODE -440 or -204. What do these mean and how do you fix them?",s:1,
a:"-204 means the object isn't found, so usually the schema is wrong: the procedure was created under a different schema than the connection's current schema, so I qualify the name or set CurrentSchema. -440 means no routine matched the name and the number or types of arguments, so I check that I'm passing exactly as many parameters as the signature expects, with compatible types, and the right schema and CURRENT PATH. On z/OS, -805 or -818 point to package or bind issues instead, which the DBA handles with a rebind.",
h:"-204 = cheez mili hi nahi (schema galat). -440 = procedure naam mila lekin parameters ki ginti ya type match nahi hui. Schema hamesha qualify karo: APP.SP_NAME.",
c:`-- DB2: check the actual signature
SELECT ROUTINESCHEMA, ROUTINENAME, PARM_COUNT
FROM SYSCAT.ROUTINES
WHERE ROUTINENAME = 'SP_GET_APPLICATIONS';

SELECT PARMNAME, ROWTYPE, TYPENAME, LENGTH, ORDINAL
FROM SYSCAT.ROUTINEPARMS
WHERE ROUTINENAME = 'SP_GET_APPLICATIONS'
ORDER BY ORDINAL;`,
f:["Where do you see the current schema? (VALUES CURRENT SCHEMA.)","What is SQLCODE -551? (Authorization: user lacks EXECUTE privilege.)"],
tip:"Catalog views (SYSCAT.ROUTINES, ROUTINEPARMS) se khud verify karna batana strong debugging sense dikhata hai."},
{t:"How do you insert 50,000 rows into DB2 from .NET efficiently?",s:1,
a:"Row-by-row inserts in separate round trips and separate transactions are the slowest option. Better choices are: reuse one prepared command and commit in batches of, say, a few thousand rows; use the IBM provider's bulk copy class, DB2BulkCopy, where it's supported for your target; or load a staging table with the DB2 LOAD or IMPORT utility and then move validated rows with INSERT … SELECT. I'd also consider indexes and triggers on the target, and log rejected rows instead of failing the whole file.",
h:"Har row ke liye alag call aur alag commit = slow. Ek prepared command, batch mein commit, ya staging table mein bulk load karke phir ek INSERT…SELECT — yeh fast aur safe hai.",
c:`using var tx = conn.BeginTransaction();
using var cmd = new DB2Command("INSERT INTO APP.STG_APPLICATION (APPLICANT_NAME, DISTRICT_ID) VALUES (?, ?)", conn, tx);
var pName = cmd.Parameters.Add("n", DB2Type.VarChar, 100);
var pDist = cmd.Parameters.Add("d", DB2Type.Integer);
cmd.Prepare();
for (int i = 0; i < rows.Count; i++)
{
    pName.Value = rows[i].Name; pDist.Value = rows[i].DistrictId;
    cmd.ExecuteNonQuery();
}
tx.Commit();   // in practice commit every N rows to keep logs small`,
f:["Why not one giant transaction for millions of rows? (Transaction log full, lock escalation.)","What is lock escalation? (Many row locks converted to a table lock.)"],
tip:"Staging + INSERT…SELECT pattern aaj ke S44 se link karo, aur log/lock escalation ka risk bolo."},
{t:"Should a web app call DB2 synchronously or asynchronously from ADO.NET?",s:0,
a:"In a web app, async I/O frees the request thread while the database works, which helps under load. ADO.NET exposes OpenAsync, ExecuteReaderAsync and ReadAsync on the base classes. The catch with DB2 is that the base-class async methods only help if the provider truly implements them, otherwise they may run synchronously underneath. So I'd use async signatures for consistency, check the provider version's behaviour, and never block on async code with .Result in MVC 5 because of deadlock risk.",
h:"Async ka fayda tabhi hai jab driver sach mein async I/O kare. Warna andar se sync hi chalega. MVC 5 mein .Result lagaoge to deadlock ka khatra — async ko upar tak async rakho.",
f:["Why can .Result deadlock in MVC 5 but usually not in ASP.NET Core? (Core has no SynchronizationContext.)","Does async make a single query faster? (No, it improves throughput.)"],
tip:"Yeh nuance ki \"provider pe depend karta hai\" honest aur senior answer hai — false claim mat karo."},
{t:"In an existing MVC 5 portal, data access code is copy-pasted ADO.NET in every controller. How would you restructure it?",s:1,
a:"I'd move data access out of controllers into repository or data-service classes behind interfaces, like IApplicationRepository. A small helper would centralise connection creation, parameter building, DBNull mapping and logging. Connection strings come from one config place. Controllers then depend on interfaces, which makes them testable. I'd do it gradually, one module at a time, with regression tests, rather than a big-bang rewrite. Optionally I'd add a micro-ORM like Dapper for mapping while still calling the same procedures.",
h:"Controller ka kaam request handle karna hai, SQL likhna nahi. Data access ko alag class mein daalo, interface ke peeche. Dheere-dheere ek module karke karo, sab ek saath nahi.",
c:`public interface IApplicationRepository
{
    Task<IReadOnlyList<ApplicationDto>> GetByStatusAsync(string status);
}

public class ApplicationsController : Controller
{
    private readonly IApplicationRepository _repo;
    public ApplicationsController(IApplicationRepository repo) => _repo = repo;
    public async Task<ActionResult> Pending() => View(await _repo.GetByStatusAsync("PENDING"));
}`,
f:["How do you inject dependencies in MVC 5? (A container like Unity or Autofac via DependencyResolver.)","Does Dapper work with DB2? (Yes, it works on any ADO.NET connection.)"],
tip:"\"Gradually, module by module\" bolna practical lagta hai. Big-bang rewrite suggest karna risky impression deta hai."}
],
coding:[
{t:"C43 · Call a DB2 stored procedure with an OUT parameter and map results to a list (ADO.NET)",p:"Call <code>APP.SP_GET_APPLICATIONS(IN P_DISTRICT_ID, IN P_STATUS, OUT P_TOTAL)</code> (see S43). It returns one result set of applications and an OUT total count. Map rows to <code>List&lt;ApplicationDto&gt;</code>, handle NULL remarks and NULL status filter, and return both the list and the total.",hint:"CommandType.StoredProcedure, parameters signature ke order mein, OUT ka Direction aur size. Reader poora padho, band karo, phir OUT value lo.",
sol:{code:`public sealed class ApplicationDto
{
    public int AppId { get; set; }
    public string ApplicantName { get; set; }
    public string Status { get; set; }
    public DateTime SubmittedOn { get; set; }
    public string Remarks { get; set; }      // nullable column
}

public async Task<(List<ApplicationDto> Items, int Total)> GetApplicationsAsync(int districtId, string status)
{
    var list = new List<ApplicationDto>();
    using (var conn = new DB2Connection(_connString))
    using (var cmd = new DB2Command("APP.SP_GET_APPLICATIONS", conn))
    {
        cmd.CommandType = CommandType.StoredProcedure;
        cmd.CommandTimeout = 30;

        cmd.Parameters.Add("P_DISTRICT_ID", DB2Type.Integer).Value = districtId;
        cmd.Parameters.Add("P_STATUS", DB2Type.VarChar, 20).Value =
            string.IsNullOrWhiteSpace(status) ? (object)DBNull.Value : status;
        var pTotal = cmd.Parameters.Add("P_TOTAL", DB2Type.Integer);
        pTotal.Direction = ParameterDirection.Output;

        await conn.OpenAsync();
        using (var rd = await cmd.ExecuteReaderAsync())
        {
            int oId = rd.GetOrdinal("APP_ID"), oName = rd.GetOrdinal("APPLICANT_NAME"),
                oStatus = rd.GetOrdinal("STATUS"), oDate = rd.GetOrdinal("SUBMITTED_ON"),
                oRem = rd.GetOrdinal("REMARKS");
            while (await rd.ReadAsync())
            {
                list.Add(new ApplicationDto
                {
                    AppId = rd.GetInt32(oId),
                    ApplicantName = rd.GetString(oName),
                    Status = rd.GetString(oStatus),
                    SubmittedOn = rd.GetDateTime(oDate),
                    Remarks = rd.IsDBNull(oRem) ? null : rd.GetString(oRem)
                });
            }
        }   // reader closed here, so the OUT value is available

        int total = pTotal.Value == DBNull.Value ? 0 : Convert.ToInt32(pTotal.Value);
        return (list, total);
    }
}`,expl:"<p><b>Complexity:</b> O(n) over returned rows, one round trip for list + count.</p><p><b>Common mistakes:</b> reading the OUT parameter before the reader is closed (may be empty), forgetting <code>Direction</code>, adding parameters in a different order than the signature, passing <code>null</code> instead of <code>DBNull.Value</code>, calling <code>GetOrdinal</code> inside the loop, and not qualifying the schema (SQLCODE -204).</p><p><b>How to present:</b> \"One call returns the page of rows and the total. I bind parameters in signature order with explicit types, stream with a reader, close it, then read the OUT value and map DBNull safely.\" On .NET Framework the namespace is <code>IBM.Data.DB2</code>; with the newer NuGet packages it's <code>IBM.Data.Db2</code>. Tuples need C# 7+.</p><p class=\"note\">Hinglish: Pehle saari rows padho, reader band karo, tab OUT total uthao. NULL ko DBNull.Value se bhejo aur DBNull ko null mein badlo.</p>"}},
{t:"C44 · Transaction that inserts an application and its payment, rolling back on failure",p:"Insert a row into <code>APP.APPLICATION</code>, get its generated <code>APP_ID</code>, then insert a row into <code>APP.PAYMENT</code> for it. Both must succeed or neither. Handle a duplicate payment reference (SQLCODE -803) with a friendly message.",hint:"Ek connection, ek DB2Transaction, har command ko tx do. Identity value lene ke liye SELECT FROM FINAL TABLE (INSERT …) DB2 ka neat feature hai.",
sol:{code:`public async Task<int> SubmitWithPaymentAsync(NewApplication a, PaymentInfo p)
{
    using (var conn = new DB2Connection(_connString))
    {
        await conn.OpenAsync();
        using (DB2Transaction tx = conn.BeginTransaction(IsolationLevel.ReadCommitted))
        {
            try
            {
                int appId;
                using (var cmd = new DB2Command(
                    "SELECT APP_ID FROM FINAL TABLE (" +
                    " INSERT INTO APP.APPLICATION (APPLICANT_ID, DISTRICT_ID, STATUS, SUBMITTED_ON)" +
                    " VALUES (?, ?, 'SUBMITTED', CURRENT TIMESTAMP))", conn, tx))
                {
                    cmd.Parameters.Add("a", DB2Type.Integer).Value = a.ApplicantId;
                    cmd.Parameters.Add("d", DB2Type.Integer).Value = a.DistrictId;
                    appId = Convert.ToInt32(await cmd.ExecuteScalarAsync());
                }

                using (var cmd = new DB2Command(
                    "INSERT INTO APP.PAYMENT (APP_ID, AMOUNT, GATEWAY_REF, PAID_ON, STATUS)" +
                    " VALUES (?, ?, ?, CURRENT TIMESTAMP, 'SUCCESS')", conn, tx))
                {
                    cmd.Parameters.Add("id", DB2Type.Integer).Value = appId;
                    var amt = cmd.Parameters.Add("amt", DB2Type.Decimal);
                    amt.Precision = 10; amt.Scale = 2; amt.Value = p.Amount;
                    cmd.Parameters.Add("ref", DB2Type.VarChar, 40).Value = p.GatewayRef;
                    await cmd.ExecuteNonQueryAsync();
                }

                tx.Commit();
                return appId;
            }
            catch (DB2Exception ex) when (ex.Errors.Count > 0 && ex.Errors[0].NativeError == -803)
            {
                tx.Rollback();
                throw new InvalidOperationException("This payment reference is already recorded.", ex);
            }
            catch
            {
                tx.Rollback();
                throw;
            }
        }
    }
}`,expl:"<p><b>Complexity:</b> two statements, one transaction, one connection.</p><p><b>Common mistakes:</b> forgetting <code>cmd.Transaction</code> (the command then fails or runs outside the transaction), using two different connections (not one unit of work), reading the identity with a separate <code>SELECT MAX(APP_ID)</code> (race condition), swallowing the exception after rollback, and catching -803 by parsing message text.</p><p><b>How to present:</b> \"Both inserts share one connection and one DB2Transaction. I get the identity atomically with SELECT FROM FINAL TABLE, commit only at the end, and roll back on any failure. Duplicate key -803 is translated into a business message.\" Alternatives for the identity: <code>IDENTITY_VAL_LOCAL()</code> right after the insert, or a sequence with <code>NEXT VALUE FOR</code>. Check how your provider version exposes SQLCODE on <code>DB2Error</code> before relying on <code>NativeError</code>.</p><p class=\"note\">Hinglish: Application aur payment ek hi transaction mein — ek fail to dono rollback. Naya ID FINAL TABLE se lo, MAX() se nahi, warna do users ek saath aaye to galat ID milega.</p>"}}],
sql:{schema:`-- DB2 LUW
CREATE TABLE APP.APPLICANT (
  APPLICANT_ID   INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  FULL_NAME      VARCHAR(100) NOT NULL,
  MOBILE         VARCHAR(15)
);
CREATE TABLE APP.APPLICATION (
  APP_ID         INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APPLICANT_ID   INTEGER NOT NULL REFERENCES APP.APPLICANT(APPLICANT_ID),
  DISTRICT_ID    INTEGER NOT NULL,
  STATUS         VARCHAR(20) NOT NULL,
  SUBMITTED_ON   TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP,
  REMARKS        VARCHAR(500)
);
CREATE INDEX APP.IX_APP_DIST_STATUS ON APP.APPLICATION (DISTRICT_ID, STATUS, SUBMITTED_ON);
CREATE TABLE APP.PAYMENT (
  PAYMENT_ID     INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APP_ID         INTEGER NOT NULL REFERENCES APP.APPLICATION(APP_ID),
  AMOUNT         DECIMAL(10,2) NOT NULL,
  GATEWAY_REF    VARCHAR(40) NOT NULL UNIQUE,
  PAID_ON        TIMESTAMP NOT NULL,
  STATUS         VARCHAR(20) NOT NULL
);`,
items:[
{t:"S43 · The stored procedure used by C43 (SQL PL)",p:"Write <code>APP.SP_GET_APPLICATIONS(IN P_DISTRICT_ID INTEGER, IN P_STATUS VARCHAR(20), OUT P_TOTAL INTEGER)</code>. If <code>P_STATUS</code> is NULL, return all statuses. Return the matching applications (newest first) as a result set and the count in <code>P_TOTAL</code>.",
sol:{code:`-- DB2 LUW, SQL PL (run with a statement terminator other than ;, e.g. @)
CREATE OR REPLACE PROCEDURE APP.SP_GET_APPLICATIONS (
    IN  P_DISTRICT_ID INTEGER,
    IN  P_STATUS      VARCHAR(20),
    OUT P_TOTAL       INTEGER )
LANGUAGE SQL
DYNAMIC RESULT SETS 1
READS SQL DATA
BEGIN
    DECLARE C1 CURSOR WITH RETURN TO CALLER FOR
        SELECT A.APP_ID, P.FULL_NAME AS APPLICANT_NAME, A.STATUS,
               A.SUBMITTED_ON, A.REMARKS
        FROM APP.APPLICATION A
        JOIN APP.APPLICANT P ON P.APPLICANT_ID = A.APPLICANT_ID
        WHERE A.DISTRICT_ID = P_DISTRICT_ID
          AND (P_STATUS IS NULL OR A.STATUS = P_STATUS)
        ORDER BY A.SUBMITTED_ON DESC, A.APP_ID DESC;

    SELECT COUNT(*) INTO P_TOTAL
    FROM APP.APPLICATION A
    WHERE A.DISTRICT_ID = P_DISTRICT_ID
      AND (P_STATUS IS NULL OR A.STATUS = P_STATUS);

    OPEN C1;   -- leave it open so the caller receives the result set
END@

-- Test from the command line
CALL APP.SP_GET_APPLICATIONS(12, 'PENDING', ?)@`,expl:"<p><b>Approach:</b> declare a cursor WITH RETURN, set the OUT count with SELECT INTO, then OPEN the cursor and don't close it, so DB2 returns it to the caller. <code>DYNAMIC RESULT SETS 1</code> declares the maximum number of returned sets.</p><p><b>NULLs:</b> <code>(P_STATUS IS NULL OR A.STATUS = P_STATUS)</code> gives an optional filter. It's simple but can lead to a less specific plan; if the table is huge, consider two separate queries or REOPT options.</p><p><b>Index use:</b> <code>(DISTRICT_ID, STATUS, SUBMITTED_ON)</code> supports both the filter and the sort. Add <code>APP_ID</code> as a tie-breaker so ordering is deterministic.</p><p><b>Common mistakes:</b> closing the cursor before END (caller gets nothing), using <code>;</code> as the script terminator, forgetting the schema.</p><p class=\"note\">Hinglish: Cursor ko OPEN karke chhod do — wahi result set caller ko jaata hai. Count OUT parameter mein SELECT INTO se.</p>"}},
{t:"S44 · Bulk-insert friendly staging table and an INSERT … SELECT to move validated rows",p:"Design <code>APP.STG_APPLICATION</code> for bulk loads from a district file (no constraints that slow loading, a batch id, a validation status and error column). Then write SQL to (1) mark invalid rows with a reason and (2) move only valid rows into <code>APP.APPLICATION</code>, skipping rows that already exist.",
sol:{code:`-- DB2 LUW
CREATE TABLE APP.STG_APPLICATION (
  STG_ID          BIGINT NOT NULL GENERATED ALWAYS AS IDENTITY,
  BATCH_ID        INTEGER NOT NULL,
  APPLICANT_ID    VARCHAR(20),          -- raw text, validated later
  DISTRICT_ID     VARCHAR(10),
  SUBMITTED_ON    VARCHAR(30),
  VALID_FLAG      CHAR(1) NOT NULL DEFAULT 'N',   -- N = new, Y = valid, E = error
  ERROR_MSG       VARCHAR(200)
) NOT LOGGED INITIALLY;               -- optional: faster loads, but not recoverable
CREATE INDEX APP.IX_STG_BATCH ON APP.STG_APPLICATION (BATCH_ID, VALID_FLAG);

-- 1) Mark errors (first failing rule wins)
UPDATE APP.STG_APPLICATION S
SET VALID_FLAG = 'E',
    ERROR_MSG = CASE
      WHEN S.APPLICANT_ID IS NULL OR TRIM(S.APPLICANT_ID) = '' THEN 'Applicant id missing'
      WHEN NOT EXISTS (SELECT 1 FROM APP.APPLICANT P
                       WHERE CHAR(P.APPLICANT_ID) = TRIM(S.APPLICANT_ID)) THEN 'Unknown applicant'
      WHEN S.DISTRICT_ID IS NULL THEN 'District missing'
    END
WHERE S.BATCH_ID = ? AND S.VALID_FLAG = 'N'
  AND ( S.APPLICANT_ID IS NULL OR TRIM(S.APPLICANT_ID) = ''
        OR NOT EXISTS (SELECT 1 FROM APP.APPLICANT P
                       WHERE CHAR(P.APPLICANT_ID) = TRIM(S.APPLICANT_ID))
        OR S.DISTRICT_ID IS NULL );

UPDATE APP.STG_APPLICATION SET VALID_FLAG = 'Y'
WHERE BATCH_ID = ? AND VALID_FLAG = 'N';

-- 2) Move valid rows, skip duplicates already in the target
INSERT INTO APP.APPLICATION (APPLICANT_ID, DISTRICT_ID, STATUS, SUBMITTED_ON)
SELECT INTEGER(TRIM(S.APPLICANT_ID)), INTEGER(S.DISTRICT_ID), 'SUBMITTED',
       COALESCE(TIMESTAMP(S.SUBMITTED_ON), CURRENT TIMESTAMP)
FROM APP.STG_APPLICATION S
WHERE S.BATCH_ID = ? AND S.VALID_FLAG = 'Y'
  AND NOT EXISTS (SELECT 1 FROM APP.APPLICATION A
                  WHERE A.APPLICANT_ID = INTEGER(TRIM(S.APPLICANT_ID))
                    AND A.DISTRICT_ID  = INTEGER(S.DISTRICT_ID));`,expl:"<p><b>Approach:</b> load raw text quickly (LOAD/IMPORT or batched inserts) into a table with no FKs or unique constraints, validate with set-based UPDATEs, then move good rows in one INSERT … SELECT. Rejected rows stay with a reason for the district office to fix.</p><p><b>Why VARCHAR columns:</b> a bad value like \"12A\" shouldn't fail the whole load; you catch it in validation. In production also validate numeric format before casting (for example with a regex function or TRANSLATE check) so <code>INTEGER()</code> doesn't fail.</p><p><b>NULLs and duplicates:</b> the NOT EXISTS check makes reruns safe (idempotent). Using a <code>MERGE</code> is an alternative.</p><p><b>Caution:</b> <code>NOT LOGGED INITIALLY</code> speeds loading, but if the unit of work fails the table can become unusable; only use it for disposable staging data. Commit in chunks for very large batches.</p><p class=\"note\">Hinglish: Pehle sab kuch kachcha data staging mein daalo, phir SQL se check karo, galat rows pe reason likho, aur sirf sahi rows ek INSERT…SELECT se main table mein bhejo.</p>"}}]},
yourTurn:["What's the difference between ExecuteReader, ExecuteNonQuery and ExecuteScalar, and which would you use to call a procedure that only returns an OUT parameter?","Why must you set Size on a VARCHAR OUT parameter?","Which DB2 isolation level corresponds to .NET's IsolationLevel.Serializable?","How do you get the identity value of a row you just inserted in DB2 without a race condition?","Scenario: after moving the app to a new 64-bit server, every page that touches DB2 fails with BadImageFormatException. List your checks in order."],
yourTurnAns:["ExecuteReader returns rows, ExecuteNonQuery returns rows affected, ExecuteScalar returns the first column of the first row. For a procedure that only sets OUT parameters, ExecuteNonQuery, then read the parameter values.","Without a size the provider may allocate a buffer that's too small, so the value is truncated or the call fails; the size should match the procedure's declared length.","Repeatable Read (RR), DB2's strictest level. ReadCommitted maps to Cursor Stability (CS) and RepeatableRead maps to Read Stability (RS).","Use SELECT … FROM FINAL TABLE (INSERT …) or call IDENTITY_VAL_LOCAL() on the same connection right after the insert, or take the key first from a sequence with NEXT VALUE FOR. Never SELECT MAX(id).","Check the app pool's Enable 32-bit Applications setting, the project platform target, which IBM client (32 or 64-bit, and version) is installed, PATH pointing to the right DB2 copy, and the IBM.Data.DB2 version resolved by the GAC and binding redirects; then validate with IBM's connection test tool."],
revision:["DB2 providers: IBM.Data.DB2 on .NET Framework (client install); IBM.Data.DB2.Core / Net.IBM.Data.Db2 NuGet packages on .NET Core and modern .NET.","Connection → Command → Reader/Adapter; always wrap them in using.","Pooling is per exact connection string; 'max pool size reached' usually means a leak.","DB2 parameter markers are positional (?); add parameters in signature order with explicit types and sizes.","OUT parameters: set Direction and Size; read them after closing the reader.","Multiple result sets: DYNAMIC RESULT SETS n + cursors WITH RETURN; NextResult() in .NET.","DBNull.Value both ways: IsDBNull when reading, (object)x ?? DBNull.Value when sending.","Isolation mapping: ReadUncommitted=UR, ReadCommitted=CS, RepeatableRead=RS, Serializable=RR.","Get new identities with SELECT FROM FINAL TABLE or IDENTITY_VAL_LOCAL(), never MAX().","Driver issues: match bitness of driver, app pool and build; check client version and PATH."]};
