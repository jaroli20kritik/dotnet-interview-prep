/* Day 8 */
DAYS[8]={title:"SQL basics, joins, DB2 vs other databases",week:"Week 2 · SQL & IBM DB2",
chips:["DML & TRUNCATE","INNER / OUTER joins","Self & cross join","DB2 data types","FETCH FIRST vs TOP/LIMIT","Schema & case rules"],
concepts:`
<h2>Week 1 recap (2 minute)</h2>
<ul><li>Value type = data ki copy, reference type = address ki copy; paise ke liye <code>decimal</code>, DB NULL = <code>DBNull.Value</code>.</li><li><code>override</code> = object type jeetta hai, <code>new</code> = reference type; abstract class shared code ke liye, interface contract ke liye.</li><li>Generics + LINQ + async/await se clean, non-blocking code; <code>IDisposable</code> wale objects ko <code>using</code> mein rakho.</li><li>SOLID + DI: interfaces pe depend karo, naya behaviour = nayi class (Strategy).</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Joins ek line mein</h3>
<ul><li><b>INNER JOIN:</b> sirf woh rows jinka match dono taraf mila.</li><li><b>LEFT JOIN:</b> left table ki saari rows, match na mile to right side NULL.</li><li><b>RIGHT JOIN:</b> ulta. Practice mein log tables swap karke LEFT hi likhte hain.</li><li><b>FULL OUTER JOIN:</b> dono taraf ki saari rows, jahan match nahi wahan NULL.</li><li><b>SELF JOIN:</b> table ko khud se jodna (employee aur uska manager).</li><li><b>CROSS JOIN:</b> har row × har row (cartesian product).</li></ul>
<p><b>Analogy:</b> Shaadi ki guest list. INNER = jo dono families ki list mein hain. LEFT = ladke wale ki poori list, ladki wale mein mile to tick. FULL = dono lists jod do, koi naam chhoote nahi.</p>
<h3>DB2 ka apna style</h3>
<p>DB2 mein <code>TOP</code> nahi hai: <code>FETCH FIRST 10 ROWS ONLY</code> likhte hain. Oracle ke <code>DUAL</code> ki jagah <code>SYSIBM.SYSDUMMY1</code> ya seedha <code>VALUES CURRENT DATE</code>. Aaj ki date <code>CURRENT DATE</code>, time ke saath <code>CURRENT TIMESTAMP</code>. String jodne ke liye <code>||</code> (SQL Server wala <code>+</code> nahi).</p>
<h3>Data types jo roz kaam aate hain</h3>
<p><code>CHAR(n)</code> fixed length (blank padding), <code>VARCHAR(n)</code> variable length, aur Unicode database mein length default roop se <b>bytes</b> mein hoti hai, characters mein nahi. <code>DECIMAL(p,s)</code> paise ke liye (C# <code>decimal</code>). <code>DATE</code> mein sirf date hoti hai (Oracle DATE ki tarah time nahi), time chahiye to <code>TIMESTAMP</code>.</p>
<h3>Schema aur case</h3>
<p>Table ka poora naam <code>SCHEMA.TABLE</code> hota hai. Schema na likho to DB2 <code>CURRENT SCHEMA</code> use karta hai, jo aksar login user hota hai. Bina quotes wale naam DB2 uppercase kar deta hai: <code>emp_name</code> = <code>EMP_NAME</code>. Lekin data comparison default roop se case-sensitive hai: <code>'amit'</code> aur <code>'AMIT'</code> alag hain, SQL Server ke default collation ki tarah nahi.</p>`,
qa:[
{t:"DELETE vs TRUNCATE vs DROP: what's different in DB2?",s:0,
a:"DELETE removes rows one by one, is fully logged, fires delete triggers, can have a WHERE clause and can be rolled back. DROP removes the table itself, including its definition, indexes and grants. TRUNCATE empties the whole table quickly. In DB2 LUW you write TRUNCATE TABLE name IMMEDIATE, and it must be the first statement in its unit of work. It doesn't fire delete triggers by default, and it fails if the table is the parent in an enforced foreign key.",
h:"DELETE = ek-ek row mitana, sab log hota hai, WHERE laga sakte ho. TRUNCATE = poori table ek jhatke mein khaali, structure bacha rehta hai. DROP = table hi gayab. DB2 mein TRUNCATE ke saath IMMEDIATE likhna padta hai, SQL Server se yeh fark hai.",
c:`-- DB2
DELETE FROM APP.STAGING_PAYMENT WHERE LOAD_DATE < CURRENT DATE - 30 DAYS;
COMMIT;

TRUNCATE TABLE APP.STAGING_PAYMENT IMMEDIATE;  -- first statement of the unit of work
COMMIT;

-- SQL Server equivalent: TRUNCATE TABLE dbo.StagingPayment;`,
f:["Why can a huge DELETE fill the transaction log? (Every row is logged; delete in batches with commits.)","Does TRUNCATE reset the identity counter in DB2 LUW? (No, it continues; use ALTER TABLE ... ALTER COLUMN ... RESTART WITH 1 if needed.)"],
tip:"IMMEDIATE keyword aur \"first statement in the unit of work\" bolna DB2 ka real experience dikhata hai."},
{t:"Explain INNER, LEFT, RIGHT and FULL OUTER JOIN with a practical example.",s:0,
a:"Take applications and payments. An INNER JOIN returns only applications that have a payment. A LEFT JOIN returns every application, with NULL payment columns where nothing was paid, which is how I'd find unpaid applications. A RIGHT JOIN is the mirror image, and I usually rewrite it as a LEFT JOIN for readability. A FULL OUTER JOIN returns everything from both sides, which is useful for reconciliation, such as payments that point to no valid application.",
h:"INNER = dono mein ho. LEFT = left wali sab, right mile to theek, warna NULL. FULL = dono taraf ka sab kuch. Unpaid applications dhoondhne ka sabse common pattern LEFT JOIN + WHERE right.key IS NULL hai.",
c:`-- DB2: applications with no payment (anti-join)
SELECT A.APP_ID, A.APPLICANT_NAME
FROM APP.APPLICATION A
LEFT JOIN APP.PAYMENT P ON P.APP_ID = A.APP_ID
WHERE P.PAYMENT_ID IS NULL;`,
f:["How else can you write this anti-join? (NOT EXISTS.)","Is LEFT JOIN the same as LEFT OUTER JOIN? (Yes, OUTER is optional.)"],
tip:"Har join ke saath ek real business use-case bolo. Sirf Venn diagram yaad karna 4-5 saal wale ke liye kaafi nahi."},
{t:"A report using a LEFT JOIN suddenly behaves like an INNER JOIN after a filter was added. Why?",s:1,
a:"The filter on the right-hand table was probably added in the WHERE clause. Rows without a match have NULL in those columns, and a condition like P.STATUS = 'SUCCESS' is never true for NULL, so those rows get removed and the outer join collapses into an inner join. If the condition is meant to restrict which right-side rows are matched, it belongs in the ON clause. Conditions on the left table can stay in WHERE.",
h:"LEFT JOIN ke baad unmatched rows mein right side NULL hota hai. WHERE mein right table pe condition lagaoge to NULL wali rows ud jaayengi. Matching ki condition ON mein daalo, final filtering WHERE mein.",
c:`-- DB2: wrong (drops applications without a successful payment)
SELECT A.APP_ID, P.AMOUNT
FROM APP.APPLICATION A
LEFT JOIN APP.PAYMENT P ON P.APP_ID = A.APP_ID
WHERE P.STATUS = 'SUCCESS';

-- right: keep all applications, attach only successful payments
SELECT A.APP_ID, P.AMOUNT
FROM APP.APPLICATION A
LEFT JOIN APP.PAYMENT P
       ON P.APP_ID = A.APP_ID
      AND P.STATUS = 'SUCCESS';`,
f:["Does ON vs WHERE matter for an INNER JOIN? (No, the result is the same.)","How would you keep the WHERE version but still be correct? (Add OR P.APP_ID IS NULL, but ON is cleaner.)"],
tip:"Yeh debugging favourite hai. \"WHERE on the right table turns it into an inner join\" yeh line seedha bolo."},
{t:"When do you use a self join? Give an example.",s:0,
a:"A self join joins a table to itself under two aliases. The classic case is a hierarchy stored in one table, such as EMPLOYEE with a MANAGER_ID column pointing back to EMP_ID. I join E to M on E.MANAGER_ID = M.EMP_ID to show each employee with their manager. Other uses are comparing rows within the same table, like finding two applications from the same applicant on the same day.",
h:"Ek hi table ko do naam (alias) de do aur jodo, jaise do alag tables hon. Employee ka manager bhi employee hi hai, isliye EMPLOYEE ko khud se jodte hain. Top boss ke liye LEFT JOIN, warna woh gayab ho jaayega.",
c:`-- DB2
SELECT E.EMP_NAME, M.EMP_NAME AS MANAGER_NAME
FROM HR.EMPLOYEE E
LEFT JOIN HR.EMPLOYEE M ON M.EMP_ID = E.MANAGER_ID;`,
f:["Why LEFT and not INNER here? (The top boss has a NULL MANAGER_ID.)","How do you go to unlimited levels? (Recursive CTE, Day 9.)"],
tip:"Aliases clearly naam do (E, M). Top-level employee ka case khud mention karo, interviewer wahi check karta hai."},
{t:"After adding a join to the payments table, a total collection report shows doubled amounts. What happened?",s:1,
a:"That's join fan-out. If one application has several payment rows, or several document rows, joining to that table repeats the application row once per match, and any SUM over the application side gets multiplied. I'd check the grain of each table first. The fix is to aggregate the many-side in a subquery or CTE before joining, or to use EXISTS when I only need to check presence, not values.",
h:"One-to-many join karte hi left ki row har match ke liye repeat hoti hai. Phir SUM karoge to paisa do-teen guna. Pehle many-side ko GROUP BY karke ek row per key banao, phir join karo.",
c:`-- DB2: aggregate first, then join (one row per APP_ID)
SELECT A.DISTRICT, SUM(P.PAID) AS TOTAL_PAID
FROM APP.APPLICATION A
JOIN (SELECT APP_ID, SUM(AMOUNT) AS PAID
      FROM APP.PAYMENT
      WHERE STATUS = 'SUCCESS'
      GROUP BY APP_ID) P ON P.APP_ID = A.APP_ID
GROUP BY A.DISTRICT;`,
f:["Is SELECT DISTINCT a good fix? (Usually no, it hides the real problem and can drop genuine duplicates.)","How do you check the grain quickly? (GROUP BY the join key HAVING COUNT(*) > 1.)"],
tip:"\"Grain\" aur \"fan-out\" shabd bolna senior lagta hai. DISTINCT laga ke chhupana red flag hai."},
{t:"What is a CROSS JOIN, and is it ever useful?",s:0,
a:"A CROSS JOIN returns every combination of rows from two tables, so 10 departments times 12 months gives 120 rows. It's useful when you deliberately need all combinations, for example a month-by-district grid so the report shows zero for months with no applications, which you then LEFT JOIN to the actual counts. An accidental cross join, from a missing join condition, is a classic cause of huge, slow result sets.",
h:"CROSS JOIN = har row ka har row se jodaa. Galti se ho to lakhon rows. Jaan-boojh ke karo to report ka grid banta hai jisme zero wale months bhi dikhte hain.",
c:`-- DB2: every district x month, then attach counts
SELECT D.DISTRICT, M.MON, COALESCE(C.CNT, 0) AS CNT
FROM (SELECT DISTINCT DISTRICT FROM APP.APPLICATION) D
CROSS JOIN (VALUES 1,2,3,4,5,6,7,8,9,10,11,12) AS M(MON)
LEFT JOIN (SELECT DISTRICT, MONTH(SUBMIT_DATE) AS MON, COUNT(*) AS CNT
           FROM APP.APPLICATION
           WHERE YEAR(SUBMIT_DATE) = 2026
           GROUP BY DISTRICT, MONTH(SUBMIT_DATE)) C
       ON C.DISTRICT = D.DISTRICT AND C.MON = M.MON;`,
f:["What does FROM A, B without a WHERE do? (An implicit cross join.)","What does VALUES do in a FROM clause? (Builds an inline table.)"],
tip:"Cross join ka ek legit use-case batana zaroori hai, warna lagta hai sirf \"avoid it\" yaad hai."},
{t:"Join vs subquery: which is faster?",s:0,
a:"There's no fixed rule. The DB2 optimizer often rewrites an IN or EXISTS subquery into a join internally, so well-written versions frequently get the same plan. I choose by meaning: a join when I need columns from both tables, EXISTS when I only need to check that a related row exists, because it avoids duplicates. Then I confirm with the access plan instead of guessing.",
h:"\"Join hamesha fast\" myth hai. DB2 ka optimizer dono ko aksar same plan mein badal deta hai. Columns chahiye to join, sirf existence check karna hai to EXISTS. Shak ho to EXPLAIN dekho (Day 12).",
f:["When can a correlated subquery be slow? (When it runs per outer row without a usable index.)","Which is safer with NULLs, NOT IN or NOT EXISTS? (NOT EXISTS, Day 9.)"],
tip:"\"It depends, verify with EXPLAIN\" practical answer hai. Ek absolute rule bologe to interviewer counter karega."},
{t:"CHAR vs VARCHAR in DB2, and what trips people up?",s:0,
a:"CHAR(n) is fixed length and pads with blanks, VARCHAR(n) stores only the actual characters plus a length. DB2 ignores trailing blanks when comparing, so 'AB' equals 'AB  ', but LENGTH on a CHAR column returns the full declared length, and C# receives the padded string unless you trim it. I use CHAR only for truly fixed codes, like a status code or state code, and VARCHAR for names and addresses.",
h:"CHAR(10) mein 'AB' rakho to 8 spaces bhi aa jaate hain. C# mein string compare karoge to \"AB\" != \"AB        \". Isliye fixed codes ke liye CHAR, baaki sab VARCHAR.",
c:`-- DB2
VALUES LENGTH(CAST('AB' AS CHAR(10)));    -- 10
VALUES LENGTH(CAST('AB' AS VARCHAR(10))); -- 2

// C#: trim CHAR columns when reading
string status = reader.GetString(0).TrimEnd();`,
f:["What does RTRIM do? (Removes trailing blanks.)","Why can CHAR keys cause mismatches in C# dictionaries? (Padded strings aren't equal to unpadded ones.)"],
tip:"C# side ka TrimEnd wala bug real projects mein bahut hota hai. Woh example do."},
{t:"Inserting Hindi applicant names fails with a \"value too long\" error even though they're under 50 characters. Why?",s:1,
a:"In a DB2 LUW Unicode database, VARCHAR length is counted in bytes by default, not characters. Devanagari characters take three bytes each in UTF-8, so a 20-character Hindi name can need around 60 bytes and overflow VARCHAR(50), raising SQLCODE -302 or -433. Options are to widen the column, or on DB2 LUW 10.5 and later, define it with character-based string units such as VARCHAR(50 CODEUNITS32). I'd also validate length in bytes on the C# side.",
h:"VARCHAR(50) ka matlab 50 bytes hai, 50 akshar nahi. English letter 1 byte, Hindi akshar 3 bytes. Isliye chhota naam bhi overflow ho jaata hai. Column badha do ya CODEUNITS32 use karo.",
c:`-- DB2 LUW (Unicode database)
VALUES LENGTH('Ramesh');                     -- 6 bytes
VALUES CHARACTER_LENGTH('Ramesh', CODEUNITS32); -- 6 characters

ALTER TABLE APP.APPLICANT ALTER COLUMN NAME_HI SET DATA TYPE VARCHAR(150);

// C# check before insert
int bytes = System.Text.Encoding.UTF8.GetByteCount(nameHindi);`,
f:["Which SQLSTATE goes with -433? (22001, string data right truncation.)","What is the maximum VARCHAR length? (It depends on the table space page size.)"],
tip:"Government portals mein Hindi data common hai. Bytes vs characters ka fark bolna interviewer ko impress karta hai."},
{t:"How do DECIMAL, DATE and TIMESTAMP in DB2 map to C#, and how do they differ from Oracle and SQL Server?",s:0,
a:"DECIMAL(p,s) holds exact numbers with up to 31 digits of precision in DB2 and maps to C# decimal, which is what I use for fees and amounts. DB2 DATE holds only a date, unlike Oracle's DATE which also stores time. DB2 TIMESTAMP has microsecond precision by default and maps to DateTime, similar to SQL Server's datetime2. Both DATE and TIMESTAMP map to DateTime in C#, so I'm careful not to compare a date-only column with a value that carries a time part.",
h:"Paisa = DECIMAL, C# mein decimal. DB2 DATE mein time nahi hota, Oracle DATE mein hota hai, yeh migration mein galti karwata hai. TIMESTAMP mein microseconds tak aate hain.",
c:`-- DB2
CREATE TABLE APP.FEE (
  FEE_ID     INTEGER NOT NULL PRIMARY KEY,
  AMOUNT     DECIMAL(12,2) NOT NULL,   -- C# decimal
  DUE_DATE   DATE,                     -- C# DateTime (time = 00:00)
  CREATED_TS TIMESTAMP NOT NULL DEFAULT CURRENT TIMESTAMP
);`,
f:["What happens if you insert 10.555 into DECIMAL(12,2)? (DB2 truncates the extra digits rather than rounding; round explicitly first.)","Which DB2 type stores only time? (TIME.)"],
tip:"Oracle DATE vs DB2 DATE wala fark migration questions mein aata hai. Decimal truncation ka point bonus hai."},
{t:"How do you get the top N rows in DB2 compared with SQL Server, Oracle and MySQL?",s:0,
a:"DB2 uses FETCH FIRST n ROWS ONLY at the end of the query, after ORDER BY. SQL Server uses TOP n after SELECT, or OFFSET FETCH. MySQL uses LIMIT n. Older Oracle used ROWNUM in a subquery, and Oracle 12c and later support FETCH FIRST like DB2. Without an ORDER BY, the top N isn't deterministic in any of them. In DB2 I may also add OPTIMIZE FOR n ROWS to hint that only the first rows matter.",
h:"DB2 mein TOP nahi chalta, FETCH FIRST 10 ROWS ONLY likho. ORDER BY ke bina \"top\" ka koi matlab nahi, koi bhi 10 rows aa sakti hain.",
c:`-- DB2
SELECT APP_ID, SUBMIT_DATE FROM APP.APPLICATION
ORDER BY SUBMIT_DATE DESC
FETCH FIRST 10 ROWS ONLY;

-- SQL Server: SELECT TOP 10 ... ORDER BY SUBMIT_DATE DESC
-- MySQL:      SELECT ... ORDER BY SUBMIT_DATE DESC LIMIT 10
-- Oracle 11g: SELECT * FROM (SELECT ... ORDER BY ...) WHERE ROWNUM <= 10`,
f:["Why does Oracle's WHERE ROWNUM <= 10 ORDER BY give wrong results? (ROWNUM is applied before ORDER BY.)","How do you skip rows in DB2? (OFFSET, on LUW 11.1+; Day 10.)"],
tip:"Chaaron databases ka syntax ek saath bolna aapko cross-database comfortable dikhata hai."},
{t:"What is SYSIBM.SYSDUMMY1, and what are DB2's special registers?",s:0,
a:"SYSIBM.SYSDUMMY1 is a one-row catalog table used when you want to evaluate an expression without a real table, like Oracle's DUAL. In DB2 you can also use a VALUES statement. Special registers are built-in values like CURRENT DATE, CURRENT TIME, CURRENT TIMESTAMP, CURRENT SCHEMA and USER. They correspond roughly to GETDATE() in SQL Server, SYSDATE in Oracle and NOW() in MySQL.",
h:"Koi table nahi, bas ek value nikalni hai (aaj ki date)? SYSDUMMY1 ek row wali dummy table hai, Oracle ke DUAL jaisi. VALUES CURRENT DATE bhi wahi kaam karta hai.",
c:`-- DB2
SELECT CURRENT DATE, CURRENT TIMESTAMP FROM SYSIBM.SYSDUMMY1;
VALUES CURRENT SCHEMA;

-- Oracle:     SELECT SYSDATE FROM DUAL;
-- SQL Server: SELECT GETDATE();
-- MySQL:      SELECT NOW();`,
f:["Is CURRENT TIMESTAMP the same value for every row of one statement? (Yes, it's evaluated once per statement.)","Can you use DUAL in DB2? (Only with Oracle compatibility enabled; don't rely on it.)"],
tip:"Space wala syntax (CURRENT DATE, underscore nahi) sahi bolna DB2 familiarity dikhata hai."},
{t:"How does string concatenation work in DB2, and how do NULLs behave?",s:0,
a:"DB2 uses the double-pipe operator or the CONCAT function, which takes exactly two arguments. If any operand is NULL, the result is NULL, so I wrap nullable columns in COALESCE. That differs from Oracle, where the pipes treat NULL as an empty string, and from SQL Server, which uses plus. In MySQL the double pipe means logical OR by default, so CONCAT is the safe choice there.",
h:"DB2 mein 'A' || NULL = NULL, poora naam hi gayab. Middle name NULL ho sakta hai to COALESCE lagao. Oracle mein NULL khaali string ban jaata hai, isliye wahan se aaye log yahan fasate hain.",
c:`-- DB2
SELECT FIRST_NAME || ' ' || COALESCE(MIDDLE_NAME || ' ', '') || LAST_NAME AS FULL_NAME
FROM APP.APPLICANT;

-- CONCAT takes two args in DB2: CONCAT(CONCAT(A, ' '), B)
-- SQL Server: FIRST_NAME + ' ' + LAST_NAME  (or CONCAT, which ignores NULL)`,
f:["What does TRIM do in DB2? (Removes leading and trailing blanks; LTRIM/RTRIM also exist.)","Why put COALESCE around MIDDLE_NAME plus the space? (So no double space when it's NULL.)"],
tip:"NULL concatenation ka behaviour har database mein alag hai. Yahi interviewer sunna chahta hai."},
{t:"A query works in dev but fails in production with SQLCODE -204. How do you troubleshoot it?",s:1,
a:"-204 means the object name is undefined. Most often the query doesn't qualify the schema, so DB2 uses CURRENT SCHEMA, which defaults to the connecting user. In dev that may be the owner, but production connects with a service account, so it looks in the wrong schema. I'd check the full name in the error, then fix it by qualifying names, setting CurrentSchema in the connection string, or running SET SCHEMA. I'd also confirm the object exists and the user has privileges, since that's a different error.",
h:"Schema nahi likha to DB2 login user ke naam wala schema maan leta hai. Dev mein owner se login, prod mein service account se, isliye table \"nahi mili\". Naam ke saath schema likho ya connection string mein CurrentSchema set karo.",
c:`-- DB2: check what the session sees
VALUES CURRENT SCHEMA;
SELECT TABSCHEMA, TABNAME FROM SYSCAT.TABLES WHERE TABNAME = 'APPLICATION';

SET SCHEMA APP;   -- for this session

// C# connection string (IBM .NET provider)
"Server=db2host:50000;Database=PORTALDB;UID=svc_portal;PWD=...;CurrentSchema=APP;"`,
f:["Which SQLCODE means no privilege? (-551.)","Is the table name stored uppercase in SYSCAT.TABLES? (Yes, unless it was created with a quoted mixed-case name.)"],
tip:"Step-by-step troubleshooting batao: error padho, CURRENT SCHEMA dekho, catalog check karo, fix karo."},
{t:"A search for applicant 'amit' misses 'AMIT', and a column called \"EmpName\" gives -206. Explain both.",s:1,
a:"These are two separate rules. For identifiers, DB2 folds unquoted names to uppercase, so emp_name becomes EMP_NAME. If a tool created the column with quotes as \"EmpName\", it's stored mixed case and must always be quoted exactly, otherwise you get -206, column not found. For data, the default collation compares strings case-sensitively, unlike SQL Server's usual default. I'd compare UPPER(NAME) = UPPER(?), and support it with an expression-based index on DB2 LUW 10.5+ or a stored uppercase search column.",
h:"Naam (identifiers) bina quotes ke uppercase ho jaate hain, quotes ke saath jaisa likha waisa. Data comparison case-sensitive hai, 'amit' != 'AMIT'. UPPER() se compare karo, aur index ka dhyaan rakho.",
c:`-- DB2
SELECT "EmpName" FROM HR.EMP_IMPORT;     -- works
SELECT EmpName  FROM HR.EMP_IMPORT;     -- -206: looks for EMPNAME

SELECT APP_ID FROM APP.APPLICANT
WHERE UPPER(APPLICANT_NAME) = UPPER(?);

CREATE INDEX APP.IX_APPLICANT_UNAME ON APP.APPLICANT (UPPER(APPLICANT_NAME)); -- LUW 10.5+`,
f:["Why can UPPER() on a column hurt performance? (A normal index on the column can't be used; Day 12.)","Is MySQL case-sensitive for data by default? (Usually not; it depends on the collation.)"],
tip:"Identifier case aur data case do alag cheezein hain. Jo candidate dono alag karke samjhaye, woh clear thinker lagta hai."},
{t:"Show how you run a parameterized DB2 query from C# and read nullable columns safely.",s:1,
a:"I open a DB2Connection in a using block, write the SQL with parameter markers, and add DB2Parameter objects in the same order as the markers, because the question-mark style is positional. I read with a DB2DataReader, check IsDBNull before reading nullable columns, and map them to nullable C# types. I never concatenate user input into the SQL text.",
h:"SQL mein ? markers, aur parameters usi order mein add karo. Nullable column padhne se pehle IsDBNull check karo, warna exception. Connection, command, reader sab using mein.",
c:`// C# with the IBM .NET provider (IBM.Data.DB2 / Net.IBM.Data.Db2)
const string sql = "SELECT APP_ID, APPLICANT_NAME, APPROVED_ON FROM APP.APPLICATION " +
                   "WHERE DISTRICT = ? AND STATUS = ? FETCH FIRST 50 ROWS ONLY";
using (var con = new DB2Connection(connString))
using (var cmd = new DB2Command(sql, con))
{
    cmd.Parameters.Add(new DB2Parameter("district", DB2Type.VarChar) { Value = district });
    cmd.Parameters.Add(new DB2Parameter("status", DB2Type.Char) { Value = "PEND" });
    con.Open();
    using (var rd = cmd.ExecuteReader())
        while (rd.Read())
        {
            int id = rd.GetInt32(0);
            string name = rd.GetString(1);
            DateTime? approvedOn = rd.IsDBNull(2) ? (DateTime?)null : rd.GetDateTime(2);
        }
}`,
f:["How do you pass NULL as a parameter value? (DBNull.Value, not C# null.)","Why use GetOrdinal? (Column names are safer than hard-coded positions if the SELECT changes.)"],
tip:"Positional ? markers ka order matter karta hai, yeh DB2 ka gotcha hai. Using blocks aur IsDBNull dono dikhana zaroori hai."},
{t:"After inserting a row with an identity key, how do you get the generated ID in DB2 compared with other databases?",s:1,
a:"The cleanest DB2 way is SELECT FROM FINAL TABLE wrapped around the INSERT, which returns the generated key in the same statement, and I call it from C# with ExecuteScalar. IDENTITY_VAL_LOCAL() also works, but only for single-row inserts in the same session. SQL Server uses SCOPE_IDENTITY() or OUTPUT INSERTED, Oracle uses RETURNING INTO, and MySQL uses LAST_INSERT_ID(). I avoid SELECT MAX(ID) because concurrent inserts make it wrong.",
h:"FINAL TABLE = insert ke baad jo row table mein gayi, wahi wapas dikha do, generated ID ke saath. Ek hi round trip. MAX(ID) wala jugaad do users saath insert karein to galat ID deta hai.",
c:`-- DB2
SELECT APP_ID FROM FINAL TABLE (
  INSERT INTO APP.APPLICATION (APPLICANT_NAME, DISTRICT, STATUS, SUBMIT_DATE)
  VALUES (?, ?, 'PEND', CURRENT DATE)
);

// C#
int newId = Convert.ToInt32(cmd.ExecuteScalar());`,
f:["What's the difference between FINAL TABLE and NEW TABLE? (FINAL TABLE also reflects AFTER triggers and fails if one changes the row; NEW TABLE shows values before AFTER triggers.)","Why is SELECT MAX(ID) unsafe? (Race condition with concurrent inserts.)"],
tip:"FINAL TABLE bahut kam candidates jaante hain. MAX(ID) ka race condition bolna bhi zaroori hai."},
{t:"You're porting a SQL Server query to DB2. What usually breaks?",s:1,
a:"TOP becomes FETCH FIRST. ISNULL becomes COALESCE. GETDATE() becomes CURRENT TIMESTAMP. String plus becomes double pipe. Square-bracket identifiers become double quotes or plain uppercase names. DATEADD becomes labelled durations like + 30 DAYS, and DATEDIFF becomes DAYS(a) - DAYS(b) or TIMESTAMPDIFF. LEN becomes LENGTH, and WITH (NOLOCK) becomes WITH UR. I'd also check case-sensitive comparisons and the default schema, then test with real data, especially NULLs and dates.",
h:"Syntax ki list yaad rakho: TOP, ISNULL, GETDATE, +, [ ], DATEADD, NOLOCK. Sabka DB2 version hai. Syntax ke baad case-sensitivity aur schema wale behaviour differences zaroor test karo.",
c:`-- SQL Server
SELECT TOP 5 ISNULL(Remarks,'-') + ' / ' + Status, DATEADD(day, 30, SubmitDate)
FROM dbo.Application WITH (NOLOCK) ORDER BY SubmitDate DESC;

-- DB2
SELECT COALESCE(REMARKS,'-') || ' / ' || STATUS, SUBMIT_DATE + 30 DAYS
FROM APP.APPLICATION
ORDER BY SUBMIT_DATE DESC
FETCH FIRST 5 ROWS ONLY
WITH UR;`,
f:["Is WITH UR always safe? (No, it reads uncommitted data; Day 13.)","Where does WITH UR go in DB2? (At the end of the statement.)"],
tip:"Sirf syntax nahi, behaviour differences (case, NULL concat, schema) bhi bolo. Wahi experienced answer hai."}
],
coding:[
{t:"C15 · Reverse the words in a sentence",p:"Given <code>\"  plot   allotment approved \"</code>, return <code>\"approved allotment plot\"</code>: words in reverse order, single spaces, no leading/trailing spaces. Write a quick version with built-ins, then one <b>without</b> Split.",hint:"Built-in: Split with RemoveEmptyEntries, phir ulta join. Manual: end se scan karo, har word ka start-end pakdo.",
sol:{code:`// Version 1: built-ins
public static string ReverseWords(string s)
{
    if (string.IsNullOrWhiteSpace(s)) return string.Empty;
    string[] words = s.Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries);
    Array.Reverse(words);
    return string.Join(" ", words);
}

// Version 2: manual scan from the end, no Split
public static string ReverseWordsManual(string s)
{
    if (string.IsNullOrWhiteSpace(s)) return string.Empty;
    var sb = new StringBuilder();
    int i = s.Length - 1;
    while (i >= 0)
    {
        while (i >= 0 && s[i] == ' ') i--;        // skip spaces
        if (i < 0) break;
        int end = i;
        while (i >= 0 && s[i] != ' ') i--;        // find word start
        if (sb.Length > 0) sb.Append(' ');
        sb.Append(s, i + 1, end - i);             // append the word
    }
    return sb.ToString();
}`,expl:"<p><b>Complexity:</b> O(n) time and O(n) space for both versions.</p><p><b>Common mistakes:</b> splitting on a single space without RemoveEmptyEntries (gives empty words and double spaces), reversing characters instead of words, and building the result with <code>+=</code> in a loop.</p><p><b>How to present:</b> \"First the readable built-in version, then if you don't want Split, I scan from the end, skip spaces, find each word's boundaries and append it.\" Mention that tabs need <code>char.IsWhiteSpace</code>.</p><p class=\"note\">Hinglish: Peeche se chalo: spaces chhodo, word ka end pakdo, start tak jao, word copy karo. Har word ke beech ek hi space.</p>"}},
{t:"C16 · Two-sum with a dictionary",p:"Given <code>int[] nums</code> and <code>target</code>, return the <b>indices</b> of two different elements that add up to target. Example: <code>{2, 7, 11, 15}</code>, target 9 → <code>[0, 1]</code>. Do it in one pass, better than O(n²).",hint:"Har number ke liye socho: mujhe kaunsa partner chahiye (target - num)? Kya woh pehle dekha hai? Dictionary mein value → index rakho.",
sol:{code:`public static int[] TwoSum(int[] nums, int target)
{
    if (nums == null) throw new ArgumentNullException(nameof(nums));
    var seen = new Dictionary<int, int>();          // value -> index
    for (int i = 0; i < nums.Length; i++)
    {
        int need = target - nums[i];
        if (seen.TryGetValue(need, out int j))
            return new[] { j, i };
        seen[nums[i]] = i;                           // store after checking
    }
    return Array.Empty<int>();                       // no pair found
}

// TwoSum(new[] { 3, 3 }, 6) -> [0, 1]
// TwoSum(new[] { 3, 2, 4 }, 6) -> [1, 2] (not [0, 0])`,expl:"<p><b>Complexity:</b> O(n) time, O(n) space, versus O(n²) for the nested-loop brute force.</p><p><b>Common mistakes:</b> inserting before checking (pairs an element with itself, e.g. 3 + 3 for target 6 using one 3), using <code>Add</code> which throws on duplicate keys, and returning values instead of indices.</p><p><b>How to present:</b> start with the brute force in one sentence, then: \"I trade space for time: for each number I look up its complement in a dictionary of what I've already seen.\" Mention <code>checked</code> arithmetic if values can be near int limits.</p><p class=\"note\">Hinglish: Har number aate hi poocho, \"mera jodidaar pehle aaya tha kya?\" Haan to jawab mil gaya, nahi to apna naam register kar do.</p>"}}],
sql:{schema:`-- DB2
CREATE TABLE HR.DEPARTMENT (
  DEPT_ID   INTEGER     NOT NULL PRIMARY KEY,
  DEPT_NAME VARCHAR(60) NOT NULL
);
CREATE TABLE HR.EMPLOYEE (
  EMP_ID     INTEGER     NOT NULL PRIMARY KEY,
  EMP_NAME   VARCHAR(60) NOT NULL,
  DEPT_ID    INTEGER     REFERENCES HR.DEPARTMENT (DEPT_ID),  -- NULL = not assigned yet
  MANAGER_ID INTEGER     REFERENCES HR.EMPLOYEE (EMP_ID),    -- NULL for the top boss
  SALARY     DECIMAL(10,2),
  JOIN_DATE  DATE
);`,
items:[
{t:"S15 · Employees with departments, including unassigned employees and empty departments",p:"List employee name and department name. Include employees who have <b>no department</b> and departments that have <b>no employees</b>. Show <code>'(unassigned)'</code> / <code>'(no employees)'</code> instead of NULL, sorted by department then employee.",
sol:{code:`-- DB2
SELECT COALESCE(D.DEPT_NAME, '(unassigned)')  AS DEPT_NAME,
       COALESCE(E.EMP_NAME,  '(no employees)') AS EMP_NAME
FROM HR.EMPLOYEE E
FULL OUTER JOIN HR.DEPARTMENT D
       ON D.DEPT_ID = E.DEPT_ID
ORDER BY DEPT_NAME, EMP_NAME;

-- Same result without FULL JOIN (for databases that lack it, e.g. MySQL)
SELECT COALESCE(D.DEPT_NAME, '(unassigned)'), E.EMP_NAME
FROM HR.EMPLOYEE E LEFT JOIN HR.DEPARTMENT D ON D.DEPT_ID = E.DEPT_ID
UNION ALL
SELECT D.DEPT_NAME, '(no employees)'
FROM HR.DEPARTMENT D
WHERE NOT EXISTS (SELECT 1 FROM HR.EMPLOYEE E WHERE E.DEPT_ID = D.DEPT_ID);`,expl:"<p><b>Approach:</b> FULL OUTER JOIN keeps unmatched rows from both sides; COALESCE replaces the NULLs with readable labels. ORDER BY can use the column aliases.</p><p><b>NULLs:</b> employees with NULL DEPT_ID never match anything, so they appear with a NULL department, which is exactly what we want. If you add a filter such as <code>WHERE D.DEPT_NAME LIKE 'R%'</code>, you remove the unassigned employees: filter carefully.</p><p><b>How to present:</b> mention that MySQL has no FULL JOIN, so the LEFT JOIN + UNION ALL + NOT EXISTS version is the portable answer. Use UNION ALL, not UNION, so legitimate duplicate names aren't merged. An index on EMPLOYEE(DEPT_ID) helps both the join and the NOT EXISTS.</p><p class=\"note\">Hinglish: FULL JOIN = dono lists ka sab kuch. Jahan jodidaar nahi mila wahan NULL aayega, use COALESCE se achha label do.</p>"}},
{t:"S16 · Employee, manager and manager's manager",p:"For every employee show: employee name, manager name and the manager's manager name (grand-manager). Employees at the top should still appear with blanks. Also list only the employees who report (directly) to someone in a different department.",
sol:{code:`-- DB2: two self joins, both LEFT so top-level people stay
SELECT E.EMP_NAME,
       COALESCE(M.EMP_NAME,  '-') AS MANAGER_NAME,
       COALESCE(GM.EMP_NAME, '-') AS GRAND_MANAGER_NAME
FROM HR.EMPLOYEE E
LEFT JOIN HR.EMPLOYEE M  ON M.EMP_ID  = E.MANAGER_ID
LEFT JOIN HR.EMPLOYEE GM ON GM.EMP_ID = M.MANAGER_ID
ORDER BY GRAND_MANAGER_NAME, MANAGER_NAME, E.EMP_NAME;

-- Employees whose direct manager sits in another department
SELECT E.EMP_NAME, E.DEPT_ID, M.EMP_NAME AS MANAGER_NAME, M.DEPT_ID AS MANAGER_DEPT
FROM HR.EMPLOYEE E
JOIN HR.EMPLOYEE M ON M.EMP_ID = E.MANAGER_ID
WHERE E.DEPT_ID <> M.DEPT_ID;   -- rows with NULL DEPT_ID are excluded`,expl:"<p><b>Approach:</b> alias the same table three times: E (employee), M (manager), GM (manager's manager). The second join hangs off M, not E. Both are LEFT JOINs: if the second were INNER, everyone directly under the top boss would vanish.</p><p><b>NULLs:</b> <code>E.DEPT_ID &lt;&gt; M.DEPT_ID</code> is unknown when either side is NULL, so those rows are dropped. Say so, and compare <code>COALESCE(E.DEPT_ID, -1) &lt;&gt; COALESCE(M.DEPT_ID, -1)</code> only if the business wants them included.</p><p><b>How to present:</b> \"Fixed depth = self joins; unknown depth = recursive CTE.\" Indexes: the primary key on EMP_ID serves both joins; an index on MANAGER_ID helps when you go top-down.</p><p class=\"note\">Hinglish: Ek hi table ke teen naam: E, M, GM. Har level ke liye ek LEFT JOIN. Levels pata nahi to recursive CTE (kal).</p>"}}]},
yourTurn:["What's the difference between UNION and UNION ALL, and which is faster?","In DB2, how would you show today's date plus 15 days without a table?","Can you use a column alias from the SELECT list in the WHERE clause? What about ORDER BY?","A colleague wrote SELECT TOP 1 * FROM APPLICATION ORDER BY SUBMIT_DATE DESC on DB2 and got a syntax error. Correct it and explain.","Scenario: a dashboard count of 'unpaid applications' is higher than the finance team's count. Both teams join APPLICATION and PAYMENT. What would you check?"],
yourTurnAns:["UNION removes duplicate rows (needs a sort or hash step); UNION ALL keeps everything and is faster. Use UNION ALL unless you really need de-duplication.","VALUES CURRENT DATE + 15 DAYS; or SELECT CURRENT DATE + 15 DAYS FROM SYSIBM.SYSDUMMY1.","Not in WHERE: WHERE is evaluated before the SELECT list, so repeat the expression or wrap the query in a subquery/CTE. ORDER BY can use the alias.","DB2 has no TOP. Use SELECT * FROM APP.APPLICATION ORDER BY SUBMIT_DATE DESC FETCH FIRST 1 ROW ONLY, and better, list the columns instead of *.","Compare definitions: which payment statuses count as paid (failed or refunded rows), whether a filter on PAYMENT sits in WHERE instead of ON (turning the LEFT JOIN into an inner join), fan-out from multiple payments per application, date ranges and time parts, and case or trailing-blank differences in status codes."],
revision:["LEFT JOIN + condition on right table in WHERE = accidental INNER JOIN; put match conditions in ON.","Fan-out: aggregate the many-side before joining; don't hide it with DISTINCT.","Self join = same table, two aliases; use LEFT so the top of the hierarchy stays.","DB2: FETCH FIRST n ROWS ONLY (no TOP / LIMIT); Oracle 12c+ has the same syntax.","SYSIBM.SYSDUMMY1 or VALUES = DB2's DUAL; CURRENT DATE / CURRENT TIMESTAMP are special registers.","Concatenate with ||; anything || NULL is NULL in DB2, so use COALESCE.","VARCHAR length is in bytes in a Unicode DB; Hindi text needs about 3 bytes per character.","Unquoted identifiers fold to uppercase; data comparisons are case-sensitive by default.","Qualify schemas or set CurrentSchema: -204 in prod is usually a schema mismatch.","Get identity values with SELECT ... FROM FINAL TABLE (INSERT ...), never MAX(ID)."]};
