/* Day 11 */
DAYS[11]={title:"DB2 procedures, functions, triggers, sequences, dates",week:"Week 2 · SQL & IBM DB2",
chips:["SQL PL procedures","Calling SPs from C#","Scalar vs table functions","BEFORE / AFTER triggers","Sequence vs identity","DB2 date arithmetic"],
concepts:`
<h2>Day 10 recap (2 minute)</h2>
<ul><li>Window function rows ko rehne deta hai; ROW_NUMBER 1,2,3,4 · RANK 1,2,2,4 · DENSE_RANK 1,2,2,3.</li><li>Top-N per group = <code>ROW_NUMBER() OVER (PARTITION BY ...)</code> phir filter; ORDER BY mein unique tie-breaker.</li><li>Running total ke liye <code>ROWS UNBOUNDED PRECEDING</code> likho, default RANGE ties ko jod deta hai.</li><li>OFFSET/FETCH DB2 LUW 11.1+ mein; gehre pages ke liye keyset pagination.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Stored procedure (SQL PL)</h3>
<p>Procedure database ke andar rakha hua program hai: IN parameters lo, OUT parameters bharo, aur <code>DYNAMIC RESULT SETS 1</code> likh ke ek cursor <code>WITH RETURN</code> khula chhod do, jo caller (C#) ko result set ki tarah milta hai. Cursor ko <b>OPEN karke band mat karo</b>, warna caller ko kuch nahi milega.</p>
<p><b>Analogy:</b> Sarkari office ka counter. Tum form (IN parameters) do, babu andar se file nikaal ke deta hai (result set) aur saath mein token number likh deta hai (OUT parameter). Andar kya hua, tumhe pata nahi chalta, bas contract pata hai.</p>
<h3>Function vs procedure</h3>
<p><b>Scalar function</b> ek value lautata hai aur SELECT ke andar use hota hai (<code>APP.FN_AGE(DOB)</code>). <b>Table function</b> table lautata hai: <code>SELECT * FROM TABLE(APP.FN_DUES(?)) AS T</code>. Procedure ko <code>CALL</code> se chalate hain, SELECT ke andar nahi.</p>
<h3>Triggers</h3>
<p><b>BEFORE</b> trigger row save hone se pehle chalta hai: value set/validate karo, galat ho to <code>SIGNAL</code> se error. <b>AFTER</b> trigger save ke baad: audit table mein entry. <code>REFERENCING OLD AS O NEW AS N</code> se purani aur nayi values milti hain.</p>
<h3>Sequence vs identity</h3>
<p>Identity column ek table se bandha hota hai. Sequence alag object hai, <code>NEXT VALUE FOR APP.SEQ_APPNO</code> se kahin bhi use ho sakta hai. Dono mein <b>gaps</b> aa sakte hain (cache, rollback).</p>
<h3>Dates DB2 style</h3>
<p>DB2 mein dates ke saath seedha English jaisa likhte hain: <code>CURRENT DATE + 30 DAYS</code>, <code>- 1 MONTH</code>. Do dates ka exact farak: <code>DAYS(d2) - DAYS(d1)</code>. Format: <code>VARCHAR_FORMAT(ts, 'DD-MM-YYYY')</code>, parse: <code>TO_DATE('15/08/2026','DD/MM/YYYY')</code> (yeh TIMESTAMP deta hai). Mahine ka aakhri din: <code>LAST_DAY(d)</code>.</p>`,
qa:[
{t:"Stored procedure vs user-defined function in DB2: when do you use each?",s:0,
a:"A procedure is invoked with CALL. It can have IN, OUT and INOUT parameters, return result sets, modify data and control transactions, so I use it for a unit of work like submitting an application. A function returns a value or a table and is used inside SQL statements, so I use a scalar function for a reusable calculation like age or late fee, and a table function for a parameterised row source. Functions should generally not change data.",
h:"Procedure = poora kaam (CALL karo, data badlo, result sets lo). Function = SELECT ke andar chalne wala chhota formula ya parameter wali table. Function se data badalna avoid karo.",
c:`-- DB2
CALL APP.SUBMIT_APPLICATION(?, ?, ?);                 -- procedure
SELECT APP_ID, APP.FN_LATE_FEE(DUE_DATE, CURRENT DATE)  -- scalar function
FROM APP.APPLICATION;
SELECT * FROM TABLE(APP.FN_PENDING_DUES('JAIPUR')) AS T; -- table function`,
f:["Can a function be used in a WHERE clause? (Yes, but on a column it can block index use.)","Can a procedure be used in a SELECT? (No, only via CALL.)"],
tip:"\"Procedure = CALL, function = inside SQL\" yeh ek line pehle bolo, phir examples."},
{t:"Walk me through the structure of a DB2 SQL PL procedure with IN and OUT parameters and a result set.",s:0,
a:"The header declares the parameters with IN, OUT or INOUT, then LANGUAGE SQL, an optional SPECIFIC name, DYNAMIC RESULT SETS with the number of result sets, and the data access level such as READS SQL DATA. The body is BEGIN and END. Inside, I declare variables first, then cursors with WITH RETURN for result sets, then handlers, then the logic. I set OUT parameters with SET or SELECT INTO, and I open the return cursor and leave it open for the caller.",
h:"Header mein parameters aur settings, body mein pehle DECLARE (variables, cursor, handler), phir kaam. Result set wala cursor OPEN karke chhod do. OUT parameter mein SET ya SELECT INTO.",
c:`-- DB2 (run with an alternate terminator, e.g. db2 -td@)
CREATE OR REPLACE PROCEDURE APP.GET_FEE_SUMMARY (
    IN  P_DISTRICT VARCHAR(40),
    OUT P_TOTAL    DECIMAL(14,2))
  LANGUAGE SQL
  DYNAMIC RESULT SETS 1
  READS SQL DATA
BEGIN
  DECLARE C1 CURSOR WITH RETURN TO CALLER FOR
    SELECT APP_ID, FEE FROM APP.APPLICATION WHERE DISTRICT = P_DISTRICT;
  SELECT COALESCE(SUM(FEE), 0) INTO P_TOTAL
  FROM APP.APPLICATION WHERE DISTRICT = P_DISTRICT;
  OPEN C1;            -- leave open: it becomes the result set
END@`,
f:["Why an alternate terminator? (The body contains semicolons, so the CLP needs another end marker.)","What's WITH RETURN TO CLIENT vs TO CALLER? (Nested calls: CLIENT skips intermediate procedures.)"],
tip:"Declaration order (variables → cursors → handlers → statements) DB2 mein strict hai. Yeh bolna hands-on experience dikhata hai."},
{t:"How do you call a DB2 stored procedure from C# with an OUT parameter and a result set?",s:1,
a:"I create a DB2Command with the procedure name and CommandType.StoredProcedure, and add parameters in the same order as the procedure signature, setting Direction to Output for OUT parameters with the right DB2Type and size. I call ExecuteReader, read the result set, and close the reader. Only then do I read the OUT parameter value, because output values are reliably available after the result set is consumed. NULL inputs are passed as DBNull.Value.",
h:"Parameters usi order mein jo procedure mein hain. OUT wale ka Direction = Output. Pehle reader se rows padho, reader band karo, phir OUT value padho. Ulta karoge to value khaali mil sakti hai.",
c:`// C#
using (var con = new DB2Connection(connString))
using (var cmd = new DB2Command("APP.GET_FEE_SUMMARY", con))
{
    cmd.CommandType = CommandType.StoredProcedure;
    cmd.Parameters.Add(new DB2Parameter("P_DISTRICT", DB2Type.VarChar, 40) { Value = district });
    var total = new DB2Parameter("P_TOTAL", DB2Type.Decimal)
        { Direction = ParameterDirection.Output, Precision = 14, Scale = 2 };
    cmd.Parameters.Add(total);
    con.Open();
    var list = new List<(int Id, decimal? Fee)>();
    using (var rd = cmd.ExecuteReader())
        while (rd.Read())
            list.Add((rd.GetInt32(0), rd.IsDBNull(1) ? (decimal?)null : rd.GetDecimal(1)));
    decimal sum = total.Value == DBNull.Value ? 0m : Convert.ToDecimal(total.Value); // after reader closes
}`,
f:["How do you read a second result set? (rd.NextResult().)","Can you use CommandType.Text instead? (Yes: \"CALL APP.GET_FEE_SUMMARY(?, ?)\" with the same parameters.)"],
tip:"\"Read OUT after closing the reader\" aur \"parameter order matters\", yeh do practical gotchas zaroor bolo."},
{t:"A procedure works in the DB2 command line but returns no rows in C#. What would you check?",s:1,
a:"First, that the procedure declares DYNAMIC RESULT SETS 1 or more, and that the cursor is declared WITH RETURN. Second, that the cursor is opened and not closed before END, and isn't fetched from inside the procedure. Third, the C# side: using ExecuteNonQuery instead of ExecuteReader, or reading OUT parameters before the reader. Finally the data itself: different input values, like trailing blanks with CHAR, case-sensitive comparisons, or a different CURRENT SCHEMA pointing at another copy of the procedure.",
h:"Checklist: DYNAMIC RESULT SETS, WITH RETURN, cursor OPEN hai aur CLOSE nahi kiya, C# mein ExecuteReader use kiya, aur input values (case, blanks, schema) same hain ya nahi.",
c:`-- DB2: common mistake
DECLARE C1 CURSOR FOR SELECT ...;   -- missing WITH RETURN
OPEN C1;
CLOSE C1;                           -- closed: nothing reaches the caller

-- correct
DECLARE C1 CURSOR WITH RETURN TO CALLER FOR SELECT ...;
OPEN C1;`,
f:["How do you check a procedure's definition? (SYSCAT.ROUTINES and SYSCAT.ROUTINEPARMS.)","What if two schemas have the same procedure name? (Qualify the name or check CURRENT PATH.)"],
tip:"Database side aur C# side dono ka checklist do. Sirf ek side dekhna adhoora debugging hai."},
{t:"How do you handle errors inside a SQL PL procedure, and how does the C# caller see them?",s:0,
a:"I declare handlers. An EXIT HANDLER FOR SQLEXCEPTION can roll back, log with GET DIAGNOSTICS, and then RESIGNAL so the caller still gets the error. For business rule violations I use SIGNAL with a custom SQLSTATE and message. In C#, any of these arrives as a DB2Exception, and I can read the SQLSTATE, the SQLCODE through NativeError and the message from its Errors collection and map them to user-friendly messages.",
h:"Handler = try-catch jaisa. Error pakdo, log karo, phir RESIGNAL se aage bhejo, nigal mat jao. Business rule tooti to SIGNAL se apna SQLSTATE aur message bhejo. C# mein DB2Exception aata hai.",
c:`-- DB2
DECLARE EXIT HANDLER FOR SQLEXCEPTION
BEGIN
  ROLLBACK;
  RESIGNAL;                     -- don't swallow the error
END;

IF P_FEE < 0 THEN
  SIGNAL SQLSTATE '75001' SET MESSAGE_TEXT = 'Fee cannot be negative';
END IF;

// C#
catch (DB2Exception ex) when (ex.Errors.Count > 0 && ex.Errors[0].SQLState == "75001")
{ /* show validation message */ }`,
f:["What's the difference between EXIT and CONTINUE handlers? (EXIT leaves the block; CONTINUE resumes after the failing statement.)","Which SQLSTATE classes are safe for custom errors? (Classes starting 7-9 or I-Z.)"],
tip:"\"Don't swallow errors\" yeh principle bolo. Khaali handler production mein bugs chhupata hai."},
{t:"Scalar function vs table function in DB2: show both and mention performance.",s:0,
a:"A scalar function returns one value per call and is used like a built-in function in SELECT or WHERE. A table function returns rows, declared with RETURNS TABLE, and you query it with TABLE(function(args)) in the FROM clause. Simple SQL-bodied functions with a single RETURN can often be inlined by DB2, so they're cheap. Complex logic called per row on millions of rows adds up, and a function wrapped around an indexed column in WHERE prevents a normal index lookup.",
h:"Scalar = ek value (jaise age nikalna). Table function = parameter wali view jaisa, FROM TABLE(...) mein. Har row pe bhaari function chalega to query slow. WHERE mein column pe function = index bekaar.",
c:`-- DB2
CREATE OR REPLACE FUNCTION APP.FN_AGE (P_DOB DATE)
  RETURNS INTEGER
  LANGUAGE SQL DETERMINISTIC NO EXTERNAL ACTION
  RETURN YEAR(CURRENT DATE - P_DOB);

CREATE OR REPLACE FUNCTION APP.FN_PENDING_DUES (P_DISTRICT VARCHAR(40))
  RETURNS TABLE (APP_ID INTEGER, DUE DECIMAL(10,2))
  LANGUAGE SQL READS SQL DATA
  RETURN SELECT APP_ID, FEE - COALESCE(PAID_AMT, 0)
         FROM APP.APPLICATION
         WHERE DISTRICT = P_DISTRICT AND FEE > COALESCE(PAID_AMT, 0);

SELECT * FROM TABLE(APP.FN_PENDING_DUES('JAIPUR')) AS T;`,
f:["What does DETERMINISTIC mean? (Same inputs always give the same output, which allows optimisations.)","Why does YEAR(CURRENT DATE - DOB) give age? (Date subtraction returns a duration in YYYYMMDD form; YEAR extracts the years.)"],
tip:"FROM TABLE(...) syntax DB2 specific hai. Performance wala nuance zaroor jodo."},
{t:"Should business logic live in stored procedures or in C#?",s:0,
a:"It depends on the logic. Set-based, data-heavy work, like bulk recalculation or month-end aggregation, is faster near the data, so a procedure makes sense. Business rules that change often, need unit tests, call external services or are shared with other UIs are easier to maintain, version and test in C#. In legacy government systems a lot already lives in procedures, so I'd respect the existing pattern, keep procedures focused, and keep them in source control with deployment scripts.",
h:"Bhaari data ka kaam database ke paas (procedure). Badalte rules, testing, external API C# mein. Legacy project mein jo pattern chal raha hai use todo mat, bas procedures ko chhota aur version-controlled rakho.",
f:["How do you version-control procedures? (DDL scripts in the repo, deployed through the pipeline.)","How do you unit test logic inside a procedure? (Harder; integration tests against a test database.)"],
tip:"Ek-tarafa answer mat do. \"It depends + criteria + legacy reality\" balanced lagta hai."},
{t:"BEFORE vs AFTER triggers in DB2: what can each do?",s:0,
a:"A BEFORE trigger runs before the row is written. It can change the incoming values through the NEW transition variable, like setting UPDATED_TS, and it can reject the change with SIGNAL. It's meant for validation and defaulting, not for changing other tables. An AFTER trigger runs once the change is applied, and it's used for side effects like inserting audit rows or maintaining summary tables. Both can be FOR EACH ROW or, for AFTER triggers, FOR EACH STATEMENT, and INSTEAD OF triggers make views updatable.",
h:"BEFORE = darwaze pe guard: value theek karo ya mana kar do. AFTER = andar aane ke baad register mein entry (audit). Row-level trigger har row pe chalta hai, statement-level poore statement pe ek baar.",
c:`-- DB2: BEFORE trigger sets a column and validates
CREATE TRIGGER APP.TRG_APP_BU
  NO CASCADE BEFORE UPDATE ON APP.APPLICATION
  REFERENCING OLD AS O NEW AS N
  FOR EACH ROW
BEGIN ATOMIC
  IF O.STATUS IN ('APPROVED', 'REJECTED') AND N.STATUS <> O.STATUS THEN
    SIGNAL SQLSTATE '75002' SET MESSAGE_TEXT = 'Final status cannot change';
  END IF;
  SET N.UPDATED_TS = CURRENT TIMESTAMP;
END`,
f:["Can a BEFORE trigger insert into another table? (Avoid it; use AFTER for side effects.)","Are triggers fired by TRUNCATE? (No, not by default.)"],
tip:"BEFORE = validate/modify, AFTER = side effects. Yeh rule ek line mein bolna kaafi hai."},
{t:"Your audit table records the same database user for every change, so you can't tell which officer approved what. How do you fix that?",s:1,
a:"The web app connects to DB2 with one pooled service account, so SESSION_USER is always that account. I'd pass the real user to the database. One option is to set the client information on the connection, such as the client user ID, and read CURRENT CLIENT_USERID in the trigger. The simpler, explicit option is an UPDATED_BY column that the application sets on every update, which the trigger copies into the audit row. I'd also keep application-level logs with the user, IP address and request ID.",
h:"Saare users ek hi service account se DB2 pe aate hain, isliye audit mein sab ka naam same. Asli user ID app se bhejo: UPDATED_BY column ya client info (CURRENT CLIENT_USERID). Trigger wahi copy kare.",
c:`-- DB2: in the audit trigger
INSERT INTO APP.APPLICATION_AUDIT (APP_ID, OLD_STATUS, NEW_STATUS, CHANGED_BY)
VALUES (N.APP_ID, O.STATUS, N.STATUS,
        COALESCE(N.UPDATED_BY, NULLIF(CURRENT CLIENT_USERID, ''), SESSION_USER));

// C#: the application always sets UPDATED_BY
"UPDATE APP.APPLICATION SET STATUS = ?, UPDATED_BY = ? WHERE APP_ID = ?"`,
f:["Is a trigger alone enough for a legal audit trail? (Combine it with app logs and restrict who can modify the audit table.)","Why not use one DB user per officer? (It breaks connection pooling and adds admin overhead.)"],
tip:"Connection pooling ki wajah se service account ka issue samjhana real-world maturity dikhata hai."},
{t:"After adding an audit trigger, a nightly bulk status update runs much slower. What would you look at?",s:1,
a:"A FOR EACH ROW trigger fires once per row, so a 500,000-row update now does 500,000 extra inserts plus their logging and index maintenance. I'd add a WHEN clause so it fires only when the audited column really changes, make sure the audit table has minimal indexes, and consider a FOR EACH STATEMENT trigger that inserts from the transition tables in one set-based statement. I'd also batch the job with periodic commits so lock and log usage stay under control.",
h:"Row trigger = har row pe ek extra insert. Lakhon rows = lakhon inserts. WHEN se sirf zaroori case mein chalao, statement-level trigger se ek hi baar set-based insert, aur job ko batches mein commit karo.",
c:`-- DB2: statement-level audit using transition tables
CREATE TRIGGER APP.TRG_APP_STATUS_STMT
  AFTER UPDATE OF STATUS ON APP.APPLICATION
  REFERENCING OLD TABLE AS OT NEW TABLE AS NT
  FOR EACH STATEMENT
  INSERT INTO APP.APPLICATION_AUDIT (APP_ID, OLD_STATUS, NEW_STATUS)
  SELECT NT.APP_ID, OT.STATUS, NT.STATUS
  FROM OT JOIN NT ON NT.APP_ID = OT.APP_ID
  WHERE OT.STATUS <> NT.STATUS;`,
f:["Why are triggers called hidden logic? (Developers reading C# don't see them, so behaviour surprises them.)","How do you find triggers on a table? (SYSCAT.TRIGGERS.)"],
tip:"\"Row vs statement trigger\" aur WHEN clause, yeh do tuning options zaroor bolo."},
{t:"Sequence vs identity column in DB2: differences and when to use each?",s:0,
a:"An identity column belongs to one table and is generated automatically on insert. GENERATED ALWAYS doesn't allow you to supply a value, while BY DEFAULT does. A sequence is a standalone object: you call NEXT VALUE FOR, so one sequence can feed several tables, and you can get the number before inserting, which helps when building a formatted application number. Both support START WITH, INCREMENT BY and CACHE, and neither guarantees gap-free numbers.",
h:"Identity = table ka apna counter. Sequence = alag machine jo kisi ko bhi number de sakti hai. Insert se pehle number chahiye (receipt banane ke liye) to sequence.",
c:`-- DB2
CREATE SEQUENCE APP.SEQ_APPNO AS INTEGER START WITH 1 INCREMENT BY 1 CACHE 20 NO CYCLE;

SELECT 'RJ/' || VARCHAR(YEAR(CURRENT DATE)) || '/' ||
       LPAD(VARCHAR(NEXT VALUE FOR APP.SEQ_APPNO), 6, '0')
FROM SYSIBM.SYSDUMMY1;           -- RJ/2026/000124

VALUES PREVIOUS VALUE FOR APP.SEQ_APPNO;  -- last value in this session`,
f:["Is PREVIOUS VALUE FOR safe with concurrent users? (Yes, it's per session.)","SQL Server and Oracle equivalents? (IDENTITY and SEQUENCE; Oracle 12c+ also has identity columns.)"],
tip:"Formatted application number wala real use-case batao. Gaps ka caveat saath mein bolo."},
{t:"Auditors ask why application numbers have gaps. How do you explain it, and what if they must be gap-free?",s:1,
a:"Gaps are expected with identity columns and sequences. With CACHE, DB2 pre-allocates a block of values in memory, and unused ones are lost on a restart. A rolled-back insert also consumes a value, because sequences aren't transactional. If the business truly needs gap-free numbers, like statutory receipt numbers, I'd use a counter table updated inside the same transaction, which serialises those inserts and costs concurrency, or assign the number only at a final step. The internal primary key can stay a normal identity.",
h:"Cache ke numbers restart pe kho jaate hain, aur rollback hua insert bhi number kha jaata hai. Gap-free chahiye to counter table lock ke saath, lekin isse ek-ek karke insert hoga (slow). Primary key aur public receipt number alag rakho.",
c:`-- DB2: gap-free counter (serialises callers)
UPDATE APP.COUNTER SET LAST_NO = LAST_NO + 1 WHERE NAME = 'RECEIPT';
SELECT LAST_NO FROM APP.COUNTER WHERE NAME = 'RECEIPT';
-- insert the receipt with this number, then COMMIT (row lock held until commit)`,
f:["Does NO CACHE remove gaps? (It reduces them but rollbacks still create gaps, and it's slower.)","How would you list the gaps? (LEAD over the numbers; see S24 on Day 12.)"],
tip:"Pehle samjhao gaps normal kyun hain, phir gap-free ka cost (serialisation) bolo."},
{t:"While migrating legacy data you get SQLCODE -798, and after switching the column you get -803 on new inserts. What's happening?",s:1,
a:"-798 means you supplied a value for a GENERATED ALWAYS identity column. For migrations people switch to GENERATED BY DEFAULT, or use the load utility's override option, to keep the old IDs. But the identity counter doesn't know about the loaded values, so the next generated ID collides with an existing one, giving -803 duplicate key. The fix is to restart the identity above the current maximum, then test an insert.",
h:"ALWAYS wale column mein khud value daali to -798. BY DEFAULT karke purani IDs load kar di, lekin counter abhi bhi 1 se chal raha hai, to naya insert purani ID se takraata hai (-803). Counter ko MAX + 1 pe restart karo.",
c:`-- DB2
SELECT MAX(APP_ID) FROM APP.APPLICATION;          -- e.g. 184230
ALTER TABLE APP.APPLICATION
  ALTER COLUMN APP_ID RESTART WITH 184231;

-- sequences: ALTER SEQUENCE APP.SEQ_APPNO RESTART WITH 184231;`,
f:["Can RESTART WITH take a subquery? (No, it needs a constant, so look up MAX first.)","What's SQL Server's equivalent? (DBCC CHECKIDENT with RESEED.)"],
tip:"Do errors ko ek kahani mein jodna (-798 phir -803) migration experience jaisa lagta hai."},
{t:"How do you do date arithmetic in DB2: add days, find the difference, and get months between dates?",s:0,
a:"DB2 uses labelled durations, so I write CURRENT DATE + 30 DAYS, minus 1 MONTH, plus 2 YEARS. For an exact number of days between two dates I use DAYS(end) minus DAYS(start), because DAYS returns a day count. TIMESTAMPDIFF gives intervals in minutes, hours or months, but it's an estimate that assumes 30-day months and 365-day years, so I avoid it where exact months matter. DB2 LUW also has MONTHS_BETWEEN and ADD_MONTHS.",
h:"DB2 mein date + 30 DAYS likhna English jaisa hai. Exact din ka farak = DAYS(b) - DAYS(a). TIMESTAMPDIFF andaza lagata hai (30 din ka mahina), exact hisaab ke liye mat use karo.",
c:`-- DB2
SELECT SUBMIT_DATE + 30 DAYS                  AS DUE_DATE,
       DAYS(CURRENT DATE) - DAYS(SUBMIT_DATE) AS AGE_DAYS,
       TIMESTAMPDIFF(4, CHAR(CURRENT TIMESTAMP - CREATED_TS)) AS AGE_MINUTES_APPROX,
       MONTHS_BETWEEN(CURRENT DATE, SUBMIT_DATE)               AS MONTHS
FROM APP.APPLICATION;
-- TIMESTAMPDIFF codes: 2=seconds 4=minutes 8=hours 16=days 64=months 256=years`,
f:["What's SQL Server's version? (DATEADD and DATEDIFF.)","What does CURRENT DATE - SUBMIT_DATE return in DB2? (A date duration like 00010215, not a day count.)"],
tip:"Date minus date DB2 mein duration deta hai, din nahi. Yeh trap bolna zaroori hai."},
{t:"Users enter dates as dd/MM/yyyy and the query fails with -180 or -181. How do you fix it properly?",s:1,
a:"DB2 accepts date strings in fixed formats such as ISO yyyy-MM-dd, USA MM/dd/yyyy and EUR dd.MM.yyyy, so 15/08/2026 is either invalid or misread as month 15. The proper fix is in C#: parse the input with an explicit culture or format into a DateTime, then pass it as a DB2Type.Date parameter, so no string format is involved at all. If I must parse in SQL, I use TO_DATE with a format string, wrapped in DATE(), and VARCHAR_FORMAT for display.",
h:"DB2 ko 15/08/2026 samajh nahi aata (woh MM/DD maanta hai). C# mein DateTime.ParseExact se date banao aur parameter ki tarah bhejo, string nahi. Display ke liye VARCHAR_FORMAT.",
c:`// C#
DateTime d = DateTime.ParseExact(input, "dd/MM/yyyy", CultureInfo.InvariantCulture);
cmd.Parameters.Add(new DB2Parameter { DB2Type = DB2Type.Date, Value = d.Date });

-- DB2: when parsing in SQL is unavoidable
SELECT DATE(TO_DATE('15/08/2026', 'DD/MM/YYYY')) FROM SYSIBM.SYSDUMMY1;
SELECT VARCHAR_FORMAT(SUBMIT_DATE, 'DD/MM/YYYY') FROM APP.APPLICATION;`,
f:["Why wrap TO_DATE in DATE()? (TO_DATE returns a TIMESTAMP in DB2.)","What's the difference between -180 and -181? (-180 bad syntax for a date string; -181 well-formed but not a valid date.)"],
tip:"Asli fix C# mein typed parameter hai. SQL mein string formatting karna second option hai."},
{t:"How do you get the first and last day of a month in DB2, and what happens with Jan 31 + 1 MONTH?",s:0,
a:"LAST_DAY(date) gives the last day of the month. The first day is date minus (DAY(date) - 1) DAYS. For month-based reports I filter with a half-open range, from the first day of the month to the first day of the next month. Adding 1 MONTH to January 31 gives the last valid day of February, 28 or 29, and DB2 raises a warning that the day was adjusted, which matters for due-date logic.",
h:"Aakhri din = LAST_DAY(d). Pehla din = d - (DAY(d) - 1) DAYS. 31 Jan + 1 MONTH = 28/29 Feb, DB2 khud adjust karta hai. Due date rules mein yeh dhyaan rakho.",
c:`-- DB2
SELECT CURRENT DATE - (DAY(CURRENT DATE) - 1) DAYS                  AS FIRST_DAY,
       LAST_DAY(CURRENT DATE)                                        AS LAST_DAY,
       CURRENT DATE - (DAY(CURRENT DATE) - 1) DAYS + 1 MONTH         AS NEXT_MONTH_FIRST,
       DATE('2026-01-31') + 1 MONTH                                  AS FEB_END
FROM SYSIBM.SYSDUMMY1;`,
f:["Is (Jan 31 + 1 MONTH) - 1 MONTH back to Jan 31? (No, Jan 28; date arithmetic isn't reversible.)","How do you get the previous month's range? (Shift the first day by - 1 MONTH.)"],
tip:"Month-end adjustment ka example interviewer ko batata hai ki aapne real due-date logic likha hai."},
{t:"A report for 1 to 30 November misses records created on 30 November. Why?",s:1,
a:"The column is a TIMESTAMP and the filter was BETWEEN '2026-11-01' AND '2026-11-30'. The end value becomes midnight at the start of 30 November, so anything later that day is excluded. I use a half-open range instead: greater than or equal to the start date and less than the day after the end date. That's correct for any precision and still uses an index on the column, unlike wrapping it in DATE().",
h:"BETWEEN ... '2026-11-30' ka matlab 30 Nov raat 12 baje tak, us din ka baaki sab chhoot gaya. >= start AND < agle din ka start likho. DATE(column) lagane se bhi chalega, lekin index bekaar ho jaayega.",
c:`-- DB2: misses most of 30 Nov
WHERE CREATED_TS BETWEEN '2026-11-01' AND '2026-11-30'

-- correct and index-friendly
WHERE CREATED_TS >= TIMESTAMP('2026-11-01-00.00.00')
  AND CREATED_TS <  TIMESTAMP('2026-12-01-00.00.00')

// C#: pass from.Date and to.Date.AddDays(1) as DB2Type.Timestamp parameters`,
f:["Why not DATE(CREATED_TS) BETWEEN ...? (Correct, but the function on the column blocks a normal index; Day 12.)","Does this matter for DATE columns? (No, but the half-open habit is still safe.)"],
tip:"Half-open range (>= start AND < next) ek habit bana lo. Interviewer index angle bhi sunna chahta hai."},
{t:"How do you handle time zones with DB2 timestamps in a web application?",s:0,
a:"CURRENT TIMESTAMP returns the database server's local time, and DB2 LUW TIMESTAMP columns don't store a time zone. So I pick one convention: either store UTC everywhere, using CURRENT TIMESTAMP - CURRENT TIMEZONE in SQL or DateTime.UtcNow in C#, or store local time if the whole system is in one zone and that's documented. DateTimes read back from DB2 have Kind Unspecified, so the application must know which convention applies before converting for display.",
h:"DB2 timestamp mein zone nahi hota. Ek rule chuno: sab UTC mein rakho, ya sab local (agar system ek hi zone mein hai). Mix karoge to report mein ghanton ka farak aayega.",
c:`-- DB2
VALUES CURRENT TIMESTAMP;                       -- server local time
VALUES CURRENT TIMESTAMP - CURRENT TIMEZONE;    -- UTC

// C#
var utc = DateTime.SpecifyKind(rd.GetDateTime(0), DateTimeKind.Utc);
var ist = TimeZoneInfo.ConvertTimeFromUtc(utc, istZone);`,
f:["Should the app server and DB server clocks both use the same zone? (Ideally yes, and NTP-synced.)","Which C# type keeps the offset? (DateTimeOffset.)"],
tip:"Ek clear convention (UTC ya documented local) bolna kaafi hai. DateTimeKind.Unspecified ka point bonus."}
],
coding:[
{t:"C21 · Count vowels and consonants",p:"Given <code>\"Plot Allotment 2026!\"</code>, count vowels and consonants. Ignore digits, spaces and punctuation; treat upper and lower case the same. Then write a LINQ version.",hint:"Pehle check karo letter hai ya nahi (char.IsLetter). Letter hai to vowel set mein hai? Nahi to consonant.",
sol:{code:`public static (int Vowels, int Consonants) CountLetters(string s)
{
    if (string.IsNullOrEmpty(s)) return (0, 0);
    const string vowels = "aeiou";
    int v = 0, c = 0;
    foreach (char ch in s)
    {
        if (!char.IsLetter(ch)) continue;              // skip digits, spaces, symbols
        if (vowels.IndexOf(char.ToLowerInvariant(ch)) >= 0) v++;
        else c++;
    }
    return (v, c);
}

// LINQ version
public static (int, int) CountLettersLinq(string s)
{
    var letters = (s ?? "").Where(char.IsLetter).Select(char.ToLowerInvariant).ToList();
    int v = letters.Count(ch => "aeiou".Contains(ch));
    return (v, letters.Count - v);
}
// "Plot Allotment 2026!" -> (4, 9)`,expl:"<p><b>Complexity:</b> O(n) time, O(1) extra space (the LINQ version allocates a list, O(n)).</p><p><b>Common mistakes:</b> counting every non-vowel as a consonant (digits and spaces get counted), forgetting uppercase vowels, and using <code>ToLower()</code> on the whole string inside the loop.</p><p><b>How to present:</b> clarify the rules first (is 'y' a vowel? only English letters?), then the single loop. Note that <code>char.IsLetter</code> is also true for Devanagari letters, so ask whether to restrict to <code>a-z</code>.</p><p class=\"note\">Hinglish: Pehle dekho akshar hai ya nahi; hai to vowel list mein dhoondo, mila to vowel, warna consonant.</p>"}},
{t:"C22 · Sort an array without Array.Sort (bubble sort, then quicksort complexity)",p:"Sort <code>{5, 1, 4, 2, 8}</code> ascending using <b>bubble sort</b> with an early exit when no swaps happen. Then explain how <b>quicksort</b> works and its best, average and worst-case complexity.",hint:"Har pass mein bada number bulbule ki tarah end tak pahunch jaata hai. Koi swap nahi hua to array sorted hai, ruk jao.",
sol:{code:`public static void BubbleSort(int[] a)
{
    for (int pass = 0; pass < a.Length - 1; pass++)
    {
        bool swapped = false;
        for (int i = 0; i < a.Length - 1 - pass; i++)   // last 'pass' items are final
        {
            if (a[i] > a[i + 1])
            {
                (a[i], a[i + 1]) = (a[i + 1], a[i]);
                swapped = true;
            }
        }
        if (!swapped) break;                              // already sorted
    }
}

// Quicksort (Lomuto partition) for reference
public static void QuickSort(int[] a, int lo, int hi)
{
    if (lo >= hi) return;
    int pivot = a[hi], i = lo;
    for (int j = lo; j < hi; j++)
        if (a[j] < pivot) { (a[i], a[j]) = (a[j], a[i]); i++; }
    (a[i], a[hi]) = (a[hi], a[i]);                         // pivot in final place
    QuickSort(a, lo, i - 1);
    QuickSort(a, i + 1, hi);
}`,expl:"<p><b>Complexity:</b> bubble sort is O(n²) average and worst, O(n) best with the early exit (already sorted), O(1) space, stable. Quicksort picks a pivot, partitions smaller values to the left and larger to the right, then recurses: O(n log n) average, O(n²) worst when the pivot is always the smallest or largest (e.g. sorted input with last-element pivot), O(log n) stack space on average, not stable.</p><p><b>Common mistakes:</b> no early exit, inner loop not shrinking, and claiming quicksort is always O(n log n). Random or median-of-three pivots make the worst case unlikely.</p><p><b>How to present:</b> write bubble sort, then explain quicksort in words. Mention that .NET's <code>Array.Sort</code> uses introsort (quicksort that switches to heapsort/insertion sort), so it avoids the O(n²) worst case.</p><p class=\"note\">Hinglish: Bubble sort = har round mein sabse bhaari number end pe. Quicksort = ek pivot chuno, chhote left, bade right, phir dono taraf yahi dohraao.</p>"}}],
sql:{schema:`-- DB2
CREATE TABLE APP.APPLICATION (
  APP_ID         INTEGER      NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APPLICANT_NAME VARCHAR(100) NOT NULL,
  DISTRICT       VARCHAR(40)  NOT NULL,
  STATUS         VARCHAR(15)  NOT NULL,
  FEE            DECIMAL(10,2),
  PAID_AMT       DECIMAL(10,2),
  SUBMIT_DATE    DATE         NOT NULL,
  UPDATED_BY     VARCHAR(50),
  UPDATED_TS     TIMESTAMP
);
CREATE TABLE APP.APPLICATION_AUDIT (
  AUDIT_ID   BIGINT       NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APP_ID     INTEGER      NOT NULL,
  OLD_STATUS VARCHAR(15),
  NEW_STATUS VARCHAR(15),
  OLD_FEE    DECIMAL(10,2),
  NEW_FEE    DECIMAL(10,2),
  CHANGED_BY VARCHAR(128),
  CHANGED_TS TIMESTAMP    NOT NULL DEFAULT CURRENT TIMESTAMP
);
CREATE INDEX APP.IX_APP_STATUS ON APP.APPLICATION (STATUS, DISTRICT);
CREATE SEQUENCE APP.SEQ_APPNO AS INTEGER START WITH 1 INCREMENT BY 1 CACHE 20;`,
items:[
{t:"S21 · Stored procedure: applications by status with OUT total count",p:"Write <code>APP.GET_APPS_BY_STATUS</code> with IN <code>P_STATUS</code>, IN <code>P_DISTRICT</code> (NULL = all districts), OUT <code>P_TOTAL</code>. It returns the matching applications (newest first) as a result set and the total count in the OUT parameter. Show how C# calls it.",
sol:{code:`-- DB2 (CLP: db2 -td@ -f proc.sql)
CREATE OR REPLACE PROCEDURE APP.GET_APPS_BY_STATUS (
    IN  P_STATUS   VARCHAR(15),
    IN  P_DISTRICT VARCHAR(40),
    OUT P_TOTAL    INTEGER)
  LANGUAGE SQL
  SPECIFIC APP_GET_APPS_BY_STATUS
  DYNAMIC RESULT SETS 1
  READS SQL DATA
BEGIN
  DECLARE C1 CURSOR WITH RETURN TO CALLER FOR
    SELECT APP_ID, APPLICANT_NAME, DISTRICT, SUBMIT_DATE
    FROM APP.APPLICATION
    WHERE STATUS = P_STATUS
      AND (P_DISTRICT IS NULL OR DISTRICT = P_DISTRICT)
    ORDER BY SUBMIT_DATE DESC, APP_ID DESC;

  SELECT COUNT(*) INTO P_TOTAL
  FROM APP.APPLICATION
  WHERE STATUS = P_STATUS
    AND (P_DISTRICT IS NULL OR DISTRICT = P_DISTRICT);

  OPEN C1;                      -- left open = returned to the caller
END@

// C#
using (var cmd = new DB2Command("APP.GET_APPS_BY_STATUS", con))
{
    cmd.CommandType = CommandType.StoredProcedure;
    cmd.Parameters.Add(new DB2Parameter("P_STATUS", DB2Type.VarChar, 15) { Value = "UNDER_REVIEW" });
    cmd.Parameters.Add(new DB2Parameter("P_DISTRICT", DB2Type.VarChar, 40)
        { Value = (object)district ?? DBNull.Value });
    var pTotal = new DB2Parameter("P_TOTAL", DB2Type.Integer) { Direction = ParameterDirection.Output };
    cmd.Parameters.Add(pTotal);
    using (var rd = cmd.ExecuteReader())
        while (rd.Read()) { /* map rows */ }
    int total = Convert.ToInt32(pTotal.Value);   // read after the reader is closed
}`,expl:"<p><b>Approach:</b> declare the cursor WITH RETURN, fill the OUT parameter with SELECT INTO, then OPEN the cursor and leave it open. <code>DYNAMIC RESULT SETS 1</code> tells DB2 a result set may be returned. The optional district uses <code>(P_DISTRICT IS NULL OR DISTRICT = P_DISTRICT)</code>.</p><p><b>Gotchas:</b> declarations must come before statements; a closed or un-opened cursor returns nothing; the CLP needs an alternate terminator. The optional-parameter pattern can produce a plan that's poor for one of the cases, so if both are hot paths, consider two separate queries inside the procedure, or REOPT options. The index on (STATUS, DISTRICT) supports both filters.</p><p><b>How to present:</b> show the DDL, then the C# call, and say \"parameters in signature order, OUT read after the reader closes, NULL as DBNull.Value\".</p><p class=\"note\">Hinglish: Cursor ko WITH RETURN ke saath declare karo, count OUT mein bharo, cursor OPEN karke chhod do. C# mein pehle rows padho, phir OUT value.</p>"}},
{t:"S22 · Audit trigger logging status changes with old/new values",p:"Whenever an application's <code>STATUS</code> or <code>FEE</code> changes, insert a row into <code>APP.APPLICATION_AUDIT</code> with old and new values, who changed it and when. Don't log updates where neither value actually changed. Also block any change once the status is final (APPROVED/REJECTED).",
sol:{code:`-- DB2: AFTER trigger for the audit trail
CREATE TRIGGER APP.TRG_APP_AUDIT
  AFTER UPDATE OF STATUS, FEE ON APP.APPLICATION
  REFERENCING OLD AS O NEW AS N
  FOR EACH ROW
  WHEN (O.STATUS <> N.STATUS
        OR COALESCE(O.FEE, -1) <> COALESCE(N.FEE, -1))
BEGIN ATOMIC
  INSERT INTO APP.APPLICATION_AUDIT
         (APP_ID, OLD_STATUS, NEW_STATUS, OLD_FEE, NEW_FEE, CHANGED_BY, CHANGED_TS)
  VALUES (N.APP_ID, O.STATUS, N.STATUS, O.FEE, N.FEE,
          COALESCE(N.UPDATED_BY, NULLIF(CURRENT CLIENT_USERID, ''), SESSION_USER),
          CURRENT TIMESTAMP);
END

-- DB2: BEFORE trigger to protect final statuses
CREATE TRIGGER APP.TRG_APP_LOCK_FINAL
  NO CASCADE BEFORE UPDATE OF STATUS, FEE ON APP.APPLICATION
  REFERENCING OLD AS O NEW AS N
  FOR EACH ROW
  WHEN (O.STATUS IN ('APPROVED', 'REJECTED'))
  SIGNAL SQLSTATE '75003' SET MESSAGE_TEXT = 'Final applications cannot be modified';

-- test
UPDATE APP.APPLICATION SET STATUS = 'APPROVED', UPDATED_BY = 'officer17' WHERE APP_ID = 101;
SELECT * FROM APP.APPLICATION_AUDIT WHERE APP_ID = 101 ORDER BY AUDIT_ID DESC;`,expl:"<p><b>Approach:</b> <code>AFTER UPDATE OF STATUS, FEE</code> fires only when those columns are in the SET list; the <code>WHEN</code> clause skips no-op updates (setting the same value). FEE is nullable, so it's compared through COALESCE (a plain <code>&lt;&gt;</code> with NULL is unknown and would skip real changes from or to NULL).</p><p><b>Who changed it:</b> with connection pooling SESSION_USER is the service account, so prefer UPDATED_BY set by the app, then the client user ID, then the session user.</p><p><b>Design notes:</b> the audit table has only a primary key, so inserts stay cheap; for big batch updates consider a FOR EACH STATEMENT version with transition tables. The BEFORE trigger rejects the change and the whole statement fails, which C# receives as a DB2Exception with SQLSTATE 75003. Grant only INSERT on the audit table to the app user, so history can't be edited.</p><p class=\"note\">Hinglish: AFTER trigger = har badlav ki entry register mein, purani aur nayi value ke saath. BEFORE trigger = final ho chuki file ko koi chhed na sake.</p>"}}]},
yourTurn:["What's the difference between IN, OUT and INOUT parameters?","How do you see the source of an existing procedure in DB2?","Write the DB2 expression for 'due date = submission date + 45 days, but if that falls on a Sunday, move it to Monday'.","Can a trigger call a stored procedure in DB2? Any caution?","Scenario: after a DB2 restart the next APP_ID jumped from 1050 to 1071. Is data lost? Explain to a non-technical manager."],
yourTurnAns:["IN passes a value into the procedure, OUT returns a value to the caller (its input is ignored), and INOUT does both.","Query SYSCAT.ROUTINES (the TEXT column) for the schema and routine name, or use a tool such as IBM Data Studio / db2look to extract the DDL.","CASE WHEN DAYOFWEEK(SUBMIT_DATE + 45 DAYS) = 1 THEN SUBMIT_DATE + 46 DAYS ELSE SUBMIT_DATE + 45 DAYS END (DAYOFWEEK returns 1 for Sunday). Holidays would need a calendar table.","Yes, with CALL inside the trigger body, but keep it light: it runs inside the same statement and transaction, slows every triggering write, and hides logic. Avoid long-running work or external calls.","No data is lost. The database hands out ID numbers in blocks for speed; unused numbers in the block are skipped after a restart. IDs are unique labels, not a count of applications, so gaps are normal."],
revision:["Procedure = CALL, can modify data and return result sets; function = used inside SQL.","SQL PL: declare variables, cursors, handlers, then statements; cursor WITH RETURN + OPEN = result set.","C#: CommandType.StoredProcedure, parameters in signature order, read OUT after closing the reader.","Use EXIT HANDLER + RESIGNAL; SIGNAL SQLSTATE '7xxxx' for business errors.","Table function: SELECT * FROM TABLE(fn(args)) AS T.","BEFORE trigger = validate/modify NEW; AFTER trigger = audit/side effects; add WHEN to skip no-ops.","Pooled connections hide the real user: pass UPDATED_BY or the client user ID.","Identity = per table; sequence = standalone, NEXT VALUE FOR; both have gaps.","Dates: + 30 DAYS, DAYS(b) - DAYS(a), LAST_DAY, VARCHAR_FORMAT, DATE(TO_DATE(...)).","Timestamp ranges: >= start AND < next day; pass DateTime parameters, never date strings."]};
