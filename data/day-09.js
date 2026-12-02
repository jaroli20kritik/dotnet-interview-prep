/* Day 9 */
DAYS[9]={title:"Subqueries, EXISTS vs IN, CTE, GROUP BY, CASE",week:"Week 2 · SQL & IBM DB2",
chips:["Correlated subqueries","EXISTS vs IN","NOT IN NULL trap","CTE & recursive CTE","GROUP BY / ROLLUP","CASE, COALESCE, NULLIF"],
concepts:`
<h2>Day 8 recap (2 minute)</h2>
<ul><li>LEFT JOIN ke baad right table ki condition WHERE mein daali to woh INNER JOIN ban jaata hai; matching condition ON mein rakho.</li><li>One-to-many join se fan-out hota hai, isliye pehle aggregate karo phir join.</li><li>DB2: <code>FETCH FIRST n ROWS ONLY</code>, <code>SYSIBM.SYSDUMMY1</code>, <code>CURRENT DATE</code>, concat <code>||</code> (NULL aaya to poora NULL).</li><li>Schema qualify karo; unquoted naam uppercase hote hain, data comparison case-sensitive.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Subquery ke teen roop</h3>
<ul><li><b>Scalar subquery:</b> ek hi value lautata hai, SELECT list mein bhi chal sakta hai. Do rows aayi to error (-811).</li><li><b>Non-correlated:</b> andar wali query akeli chal sakti hai, ek baar evaluate hoti hai.</li><li><b>Correlated:</b> andar wali query bahar wali row ka column use karti hai, isliye logically har row ke liye chalti hai.</li></ul>
<h3>EXISTS vs IN, aur NULL ka jaal</h3>
<p><code>EXISTS</code> sirf poochta hai "koi matching row hai ya nahi?" aur pehli row milte hi ruk sakta hai. <code>IN</code> ek list se compare karta hai. Sabse bada trap: <code>NOT IN</code> ki list mein ek bhi NULL ho to result <b>khaali</b> aata hai, kyunki <code>x &lt;&gt; NULL</code> kabhi true nahi hota. Isliye "nahi hai" wale sawaal ke liye <code>NOT EXISTS</code> use karo.</p>
<p><b>Analogy:</b> Exam hall mein attendance. EXISTS = "Roll no. 15 aaya hai?" ek nazar daali, mil gaya, kaam khatam. NOT IN = har naam se mila ke dekhna, aur agar register mein ek naam dhundhla (NULL) hai to tum pakka nahi keh sakte ki 15 nahi aaya.</p>
<h3>CTE (WITH clause)</h3>
<p>CTE ek naam wali temporary result hai jo sirf us ek statement ke liye hoti hai. Lambi query ko steps mein todne ke liye best. DB2 mein recursive CTE ke liye <code>RECURSIVE</code> keyword <b>nahi</b> likhte: bas <code>WITH ORG (cols) AS (anchor UNION ALL recursive part)</code>.</p>
<h3>GROUP BY aur CASE</h3>
<p>SELECT mein jo column aggregate nahi hai, woh GROUP BY mein hona chahiye, warna DB2 error deta hai. <code>ROLLUP</code> subtotal aur grand total ki extra rows deta hai. <code>CASE</code> SQL ka if-else hai: SELECT mein label banane, ORDER BY mein custom sorting aur <code>SUM(CASE ...)</code> se pivot ke liye.</p>
<h3>NULL ke rules</h3>
<p><code>COUNT(*)</code> sab rows ginta hai, <code>COUNT(col)</code> NULL chhod deta hai. <code>SUM</code>, <code>AVG</code> NULL ignore karte hain, aur khaali set pe <code>SUM</code> NULL deta hai, zero nahi. <code>COALESCE</code> pehli non-NULL value deta hai, <code>NULLIF(a,b)</code> barabar hone pe NULL deta hai (divide by zero se bachne ke liye).</p>`,
qa:[
{t:"What's the difference between a correlated and a non-correlated subquery?",s:0,
a:"A non-correlated subquery doesn't reference the outer query, so it can run once and its result is reused, like comparing every fee with the overall average. A correlated subquery references a column from the outer row, so logically it's evaluated per outer row, like comparing each application's fee with the average of its own district. Correlated subqueries are powerful but need supporting indexes, and the optimizer may rewrite them as joins.",
h:"Non-correlated = andar wali query akeli chal sakti hai. Correlated = andar wali query bahar wali row pe depend karti hai, jaise \"mere hi district ka average\". Har row ke liye alag answer.",
c:`-- DB2: fee above the overall average (non-correlated)
SELECT APP_ID, FEE FROM APP.APPLICATION
WHERE FEE > (SELECT AVG(FEE) FROM APP.APPLICATION);

-- fee above its own district's average (correlated)
SELECT A.APP_ID, A.DISTRICT, A.FEE FROM APP.APPLICATION A
WHERE A.FEE > (SELECT AVG(B.FEE) FROM APP.APPLICATION B
               WHERE B.DISTRICT = A.DISTRICT);`,
f:["How could you rewrite the correlated one with a window function? (AVG(FEE) OVER (PARTITION BY DISTRICT); Day 10.)","Which index helps the correlated version? (DISTRICT, ideally with FEE.)"],
tip:"Dono ka ek-ek example do aur \"per outer row\" phrase bolo. Performance angle (index) bonus hai."},
{t:"A scalar subquery in the SELECT list fails in production with SQLCODE -811. What does it mean and how do you fix it?",s:1,
a:"-811 means a subquery that must return one value returned more than one row. Typically it worked in test because each application had one payment, and then production data had two. The fix depends on the business rule: aggregate it with MAX or SUM, pick the latest row with ORDER BY and FETCH FIRST 1 ROW ONLY, or turn it into a proper join if multiple rows are valid. I'd also add a unique constraint if the data really should be one-to-one.",
h:"Scalar subquery ne ek ki jagah do rows lautaayi, DB2 confuse. Business se poocho: latest chahiye, total chahiye ya sab? Usi hisaab se MAX, FETCH FIRST 1 ya join.",
c:`-- DB2: fails with -811 when an application has two payments
SELECT A.APP_ID,
       (SELECT P.AMOUNT FROM APP.PAYMENT P WHERE P.APP_ID = A.APP_ID) AS AMT
FROM APP.APPLICATION A;

-- fixed: latest payment only
SELECT A.APP_ID,
       (SELECT P.AMOUNT FROM APP.PAYMENT P WHERE P.APP_ID = A.APP_ID
        ORDER BY P.PAID_TS DESC FETCH FIRST 1 ROW ONLY) AS LAST_AMT
FROM APP.APPLICATION A;`,
f:["What does a scalar subquery return when there's no row? (NULL.)","What's the SQLSTATE for -811? (21000.)"],
tip:"\"Test mein chala, prod mein fata\" wali kahani batao aur data-quality fix (unique constraint) bhi bolo."},
{t:"EXISTS vs IN: when do you use which?",s:0,
a:"Both answer whether a matching row exists. EXISTS takes a correlated subquery and only checks for presence, so the select list doesn't matter and it can stop at the first match. IN compares a value against a list or a subquery's single column. For positive checks DB2 often produces the same plan for both. I prefer EXISTS for checks against large or related tables, IN for small fixed lists, and always NOT EXISTS over NOT IN.",
h:"EXISTS = \"ek bhi mila?\" haan ya na. IN = \"meri value is list mein hai?\" Positive case mein dono aksar same speed. Negative case mein hamesha NOT EXISTS.",
c:`-- DB2
SELECT A.APP_ID FROM APP.APPLICATION A
WHERE EXISTS (SELECT 1 FROM APP.PAYMENT P
              WHERE P.APP_ID = A.APP_ID AND P.STATUS = 'SUCCESS');

SELECT APP_ID FROM APP.APPLICATION
WHERE STATUS IN ('SUBMITTED', 'UNDER_REVIEW');`,
f:["Does SELECT 1 vs SELECT * inside EXISTS matter? (No, columns aren't returned.)","Can IN return duplicates like a join? (No, IN doesn't multiply outer rows.)"],
tip:"\"Same plan often\" bolna mature lagta hai. \"EXISTS hamesha fast\" bolna outdated myth hai."},
{t:"NOT IN returns zero rows even though there are clearly unpaid applications. Why?",s:1,
a:"The subquery returns at least one NULL. NOT IN expands to a chain of not-equal comparisons joined with AND, and any comparison with NULL is unknown, so the whole condition is never true and every row is filtered out. Here PAYMENT.APP_ID was nullable and had a NULL from a failed import. The fix is NOT EXISTS, which isn't affected by NULLs, or filtering NULLs inside the subquery. Long term, the column should be NOT NULL.",
h:"NOT IN (1, 2, NULL) ka matlab hai x<>1 AND x<>2 AND x<>NULL. Aakhri wala hamesha unknown, isliye poori condition kabhi true nahi. Ek NULL ne poori report khaali kar di. NOT EXISTS use karo.",
c:`-- DB2: returns nothing if any PAYMENT.APP_ID is NULL
SELECT APP_ID FROM APP.APPLICATION
WHERE APP_ID NOT IN (SELECT APP_ID FROM APP.PAYMENT);

-- safe
SELECT A.APP_ID FROM APP.APPLICATION A
WHERE NOT EXISTS (SELECT 1 FROM APP.PAYMENT P WHERE P.APP_ID = A.APP_ID);`,
f:["Does IN have the same problem? (No; NULLs in the list just never match.)","What's another safe pattern? (LEFT JOIN ... WHERE P.APP_ID IS NULL.)"],
tip:"Yeh sabse popular SQL trap hai. Three-valued logic (true/false/unknown) ka naam lo."},
{t:"A query ported from MySQL fails in DB2 with SQLCODE -122. What's wrong?",s:1,
a:"-122 means the SELECT list has a column that's neither aggregated nor in the GROUP BY. Older MySQL versions allowed that and returned an arbitrary value from the group, but DB2 follows the standard strictly. I'd decide what the column should be: add it to GROUP BY if it defines the group, wrap it in MAX or MIN if any value is acceptable, or join to the detail after aggregating if I need the matching row.",
h:"GROUP BY DISTRICT kiya aur SELECT mein APPLICANT_NAME bhi daal diya? Ek district mein kai naam hain, DB2 kaunsa dikhaye? Isliye error. Group mein daalo ya aggregate karo.",
c:`-- DB2: -122
SELECT DISTRICT, APPLICANT_NAME, COUNT(*) FROM APP.APPLICATION GROUP BY DISTRICT;

-- fixed
SELECT DISTRICT, COUNT(*) AS CNT, MAX(SUBMIT_DATE) AS LAST_SUBMIT
FROM APP.APPLICATION
GROUP BY DISTRICT;`,
f:["What's the difference between WHERE and HAVING? (WHERE filters rows before grouping, HAVING filters groups after.)","Can you GROUP BY an expression like YEAR(SUBMIT_DATE)? (Yes, repeat the expression in SELECT.)"],
tip:"MySQL ka lenient behaviour aur DB2 ka strict standard, dono ka contrast batao."},
{t:"COUNT(*) vs COUNT(column) vs COUNT(DISTINCT column), and how do aggregates treat NULLs?",s:0,
a:"COUNT(*) counts rows, including rows full of NULLs. COUNT(column) counts only non-NULL values, and COUNT(DISTINCT column) counts distinct non-NULL values. SUM, AVG, MIN and MAX all ignore NULLs, so AVG divides by the count of non-NULL values, not by all rows. On an empty set, COUNT returns zero but SUM, AVG, MIN and MAX return NULL.",
h:"10 applications, 4 ka FEE NULL. COUNT(*) = 10, COUNT(FEE) = 6, AVG(FEE) = 6 ka average, 10 ka nahi. Agar NULL ko zero maanna hai to AVG(COALESCE(FEE,0)) likho, lekin pehle business se poocho.",
c:`-- DB2
SELECT COUNT(*)               AS ALL_ROWS,
       COUNT(FEE)             AS WITH_FEE,
       COUNT(DISTINCT DISTRICT) AS DISTRICTS,
       AVG(FEE)               AS AVG_IGNORING_NULL,
       AVG(COALESCE(FEE, 0))  AS AVG_NULL_AS_ZERO
FROM APP.APPLICATION;`,
f:["Does AVG on an INTEGER column return a decimal in DB2? (No, integer AVG returns an integer; cast to DECIMAL first.)","What does GROUP BY do with NULL values? (All NULLs form one group.)"],
tip:"Integer AVG truncation DB2 ka gotcha hai. Use mention karna detail-oriented dikhata hai."},
{t:"Your C# code throws InvalidCastException when reading SUM(AMOUNT) for a day with no payments. Why, and what's the fix?",s:1,
a:"SUM over zero rows returns NULL, not zero. ExecuteScalar then returns DBNull.Value, and casting that to decimal throws. I fix it in SQL with COALESCE(SUM(AMOUNT), 0), which keeps the contract simple, and I still write the C# side defensively by checking for null and DBNull before converting.",
h:"Khaali din ka SUM = NULL. C# mein (decimal)DBNull.Value = crash. SQL mein hi COALESCE(SUM(...), 0) likh do, aur C# mein bhi check rakho.",
c:`-- DB2
SELECT COALESCE(SUM(AMOUNT), 0) FROM APP.PAYMENT
WHERE PAID_DATE = ? AND STATUS = 'SUCCESS';

// C#
object result = cmd.ExecuteScalar();
decimal total = (result == null || result == DBNull.Value) ? 0m : Convert.ToDecimal(result);`,
f:["When does ExecuteScalar return null instead of DBNull? (When there's no row at all.)","Would COUNT(*) have this issue? (No, it returns 0.)"],
tip:"null vs DBNull.Value ka fark ExecuteScalar ke context mein batao. Yeh real bug hai."},
{t:"How do you use CASE in SELECT, ORDER BY and inside aggregates?",s:0,
a:"In SELECT, CASE turns codes into labels or buckets values. In ORDER BY, it gives a custom sort order, such as pending items first. Inside aggregates, SUM(CASE WHEN condition THEN 1 ELSE 0 END) gives conditional counts in a single pass, which is how I pivot statuses into columns. DB2 supports both the simple form, CASE STATUS WHEN ..., and the searched form, CASE WHEN condition ....",
h:"CASE = SQL ka if-else. Label banao, custom sorting karo, ya SUM ke andar daal ke ek hi query mein kai counts nikalo.",
c:`-- DB2
SELECT APP_ID,
       CASE STATUS WHEN 'APPROVED' THEN 'Approved'
                   WHEN 'REJECTED' THEN 'Rejected'
                   ELSE 'In progress' END AS STATUS_TEXT
FROM APP.APPLICATION
ORDER BY CASE WHEN STATUS = 'UNDER_REVIEW' THEN 0 ELSE 1 END, SUBMIT_DATE;

SELECT DISTRICT,
       SUM(CASE WHEN STATUS = 'APPROVED' THEN 1 ELSE 0 END) AS APPROVED,
       COUNT(*) AS TOTAL
FROM APP.APPLICATION GROUP BY DISTRICT;`,
f:["What does CASE return when no WHEN matches and there's no ELSE? (NULL.)","Why is SUM(CASE ...) better than several separate COUNT queries? (One scan of the table.)"],
tip:"ORDER BY mein CASE ka use kam log jaante hain, woh example zaroor do."},
{t:"A percentage report fails with a division by zero error for districts with no applications. How do you fix it?",s:1,
a:"In DB2 that's SQLCODE -801. I wrap the divisor with NULLIF(divisor, 0), so a zero divisor becomes NULL and the division returns NULL instead of failing. Then I decide how to display it, for example COALESCE(..., 0) or a dash in the UI. I also multiply by 100.0 or cast to DECIMAL, because integer division in DB2 truncates.",
h:"NULLIF(x, 0) = x zero ho to NULL bana do. Kisi cheez ko NULL se divide karo to NULL aata hai, error nahi. Integer division se bachne ke liye DECIMAL mein cast karo.",
c:`-- DB2
SELECT DISTRICT,
       DECIMAL(100.0 * SUM(CASE WHEN STATUS = 'APPROVED' THEN 1 ELSE 0 END)
               / NULLIF(COUNT(*), 0), 5, 2) AS APPROVAL_PCT
FROM APP.APPLICATION
GROUP BY DISTRICT;

-- simpler case: ratio of two columns
SELECT APP_ID, PAID_AMT / NULLIF(FEE, 0) AS PAID_RATIO FROM APP.APPLICATION;`,
f:["What's COALESCE vs NULLIF? (COALESCE replaces NULL with a value; NULLIF turns a value into NULL.)","What does 7 / 2 return in DB2? (3, integer division.)"],
tip:"NULLIF ka divide-by-zero use classic hai. Integer division ka point saath mein bolo."},
{t:"CTE vs derived table vs view: when would you use each?",s:0,
a:"A derived table is a subquery in the FROM clause, fine for a single small step. A CTE does the same job but is named at the top with WITH, so a complex query reads top to bottom, a step can be referenced more than once, and it can be recursive. Both live only for one statement. A view is a stored, named query in the catalog, used for reuse across many queries and for security, granting access to a view instead of the base tables. None of them stores data, except a materialized query table in DB2.",
h:"Derived table = chhota inline step. CTE = naam wala step, query padhne mein aasaan, recursion bhi. View = database mein save ki hui query, sab use kar sakte hain, aur security ke liye bhi achha.",
c:`-- DB2: CTE for readability
WITH PAID AS (
  SELECT APP_ID, SUM(AMOUNT) AS PAID_AMT
  FROM APP.PAYMENT WHERE STATUS = 'SUCCESS' GROUP BY APP_ID
)
SELECT A.APP_ID, A.FEE, COALESCE(P.PAID_AMT, 0) AS PAID_AMT
FROM APP.APPLICATION A LEFT JOIN PAID P ON P.APP_ID = A.APP_ID
WHERE COALESCE(P.PAID_AMT, 0) < A.FEE;

CREATE OR REPLACE VIEW APP.V_PENDING_DUES AS
SELECT APP_ID, DISTRICT, FEE FROM APP.APPLICATION WHERE STATUS <> 'REJECTED';`,
f:["Is a CTE faster than a derived table? (Usually the same plan; it's about readability.)","What is an MQT in DB2? (A materialized query table: a stored, refreshable result, similar to a materialized view.)"],
tip:"\"CTE readability ke liye, performance magic nahi\" yeh clear bolo."},
{t:"How do you write a recursive CTE in DB2, and how is it different from SQL Server and Oracle?",s:0,
a:"In DB2 you write WITH name (column list) AS, then an anchor query, UNION ALL, and a recursive part that joins back to the CTE name. There's no RECURSIVE keyword, unlike PostgreSQL and MySQL 8, and SQL Server's syntax looks the same as DB2's. Oracle also has CONNECT BY. DB2 may raise warning SQL0347W that the recursion could loop forever, so I add a level column and a stop condition.",
h:"Anchor = shuruaat (top boss). Recursive part = \"jo pichhle level ke neeche hain unhe lao\". UNION ALL se jodte jao jab tak naye log milte rahein. Level column se safety brake lagao.",
c:`-- DB2
WITH CHAIN (EMP_ID, MANAGER_ID, LVL) AS (
  SELECT EMP_ID, MANAGER_ID, 1 FROM HR.EMPLOYEE WHERE EMP_ID = ?   -- anchor
  UNION ALL
  SELECT M.EMP_ID, M.MANAGER_ID, C.LVL + 1                        -- walk up
  FROM CHAIN C JOIN HR.EMPLOYEE M ON M.EMP_ID = C.MANAGER_ID
  WHERE C.LVL < 20
)
SELECT * FROM CHAIN;`,
f:["Why UNION ALL and not UNION in recursion? (DB2 requires UNION ALL in a recursive CTE.)","What's the column list after the CTE name for? (It's required in DB2 recursive CTEs to name and type the columns.)"],
tip:"\"No RECURSIVE keyword in DB2\" aur level guard, yeh do points pakke bolo."},
{t:"A recursive org-chart query runs forever after a data import. What happened and how do you protect against it?",s:1,
a:"The import probably created a cycle, for example A's manager is B and B's manager is A, so the recursion never runs out of rows. I'd add a level limit to stop it, and I'd also carry a path string and skip a row whose ID is already in the path. Then I'd find and fix the bad data, and add validation in the application so an employee can't be set as their own manager or ancestor.",
h:"Data mein chakkar (cycle) ban gaya: A ka boss B, B ka boss A. Recursion kabhi khatam nahi. Level limit lagao, path mein ID pehle se ho to ruk jao, aur data theek karo.",
c:`-- DB2: guard with level and visited path
WITH ORG (EMP_ID, LVL, PATH) AS (
  SELECT EMP_ID, 1, CAST('/' || VARCHAR(EMP_ID) || '/' AS VARCHAR(2000))
  FROM HR.EMPLOYEE WHERE MANAGER_ID IS NULL
  UNION ALL
  SELECT E.EMP_ID, O.LVL + 1, O.PATH || VARCHAR(E.EMP_ID) || '/'
  FROM ORG O JOIN HR.EMPLOYEE E ON E.MANAGER_ID = O.EMP_ID
  WHERE O.LVL < 15
    AND LOCATE('/' || VARCHAR(E.EMP_ID) || '/', O.PATH) = 0
)
SELECT * FROM ORG;`,
f:["Would a pure cycle with no top boss even appear? (No; it's never reached from the anchor, so find those with a separate check.)","Why CAST the path in the anchor? (The anchor fixes the column type; a short VARCHAR overflows later.)"],
tip:"Root cause (bad data) + query guard + application validation, teeno bolo. Sirf query patch karna adhoora answer hai."},
{t:"What do ROLLUP and GROUPING SETS do? How do you tell a subtotal row from a normal row?",s:0,
a:"ROLLUP(a, b) returns the normal groups for a and b, a subtotal per a, and a grand total, in one query. GROUPING SETS lets you list exactly which groupings you want, such as by district and by status separately. Subtotal rows have NULL in the rolled-up columns, so to tell them apart from real NULL data I use GROUPING(column), which returns 1 when the column was aggregated away. CUBE gives every combination.",
h:"ROLLUP = Excel ka subtotal + grand total, ek hi query mein. Subtotal row mein column NULL dikhta hai, isliye GROUPING() se pehchano ki yeh asli NULL hai ya total wali row.",
c:`-- DB2
SELECT CASE WHEN GROUPING(DISTRICT) = 1 THEN 'ALL DISTRICTS' ELSE DISTRICT END AS DISTRICT,
       CASE WHEN GROUPING(STATUS)   = 1 THEN 'ALL'           ELSE STATUS   END AS STATUS,
       COUNT(*) AS CNT
FROM APP.APPLICATION
GROUP BY ROLLUP (DISTRICT, STATUS)
ORDER BY GROUPING(DISTRICT), DISTRICT, GROUPING(STATUS), STATUS;

-- only these two groupings, no grand total
-- GROUP BY GROUPING SETS ((DISTRICT), (STATUS))`,
f:["Is ROLLUP(a, b) the same as ROLLUP(b, a)? (No, subtotals follow the column order.)","What does CUBE(a, b) add over ROLLUP? (Subtotals by b alone.)"],
tip:"GROUPING() function ka naam lena zaroori hai, warna subtotal vs NULL data ka confusion rehta hai."},
{t:"In what order does DB2 logically process a SELECT statement, and why does it matter?",s:0,
a:"Logically it's FROM and joins, then WHERE, GROUP BY, HAVING, SELECT, then ORDER BY, and finally OFFSET or FETCH FIRST. That explains common errors. A SELECT alias isn't visible in WHERE because WHERE runs earlier, but it is visible in ORDER BY. Aggregates can't go in WHERE, only in HAVING. And FETCH FIRST applies after sorting. The optimizer can physically execute in another order, but results must match this logical order.",
h:"Pehle table (FROM), phir rows filter (WHERE), phir group (GROUP BY), phir groups filter (HAVING), phir columns (SELECT), phir sort (ORDER BY), aakhri mein limit. Isliye alias WHERE mein nahi chalta, ORDER BY mein chalta hai.",
f:["How do you reuse a computed alias in WHERE? (Wrap the query in a CTE or derived table.)","Is the physical execution order the same? (Not necessarily; the optimizer decides.)"],
tip:"Order bolne ke baad ek-do errors se link karo (alias in WHERE, aggregate in WHERE). Ratta nahi, samajh dikhao."},
{t:"You need to update each application's PAID_AMT from the payments table. How do you write it in DB2?",s:1,
a:"SQL Server developers usually reach for UPDATE with FROM and JOIN, but the standard DB2 approach is a correlated subquery in the SET clause, with an EXISTS in WHERE so I only touch rows that have payments. Otherwise rows without payments get NULL. For larger or more complex syncs, MERGE is cleaner. I'd run it in batches if the table is huge, to keep locks and log usage under control.",
h:"SET mein correlated subquery se value lao, aur WHERE EXISTS lagao, warna jinke payments nahi unka PAID_AMT NULL ho jaayega. Bada kaam ho to MERGE (Day 13).",
c:`-- DB2
UPDATE APP.APPLICATION A
SET PAID_AMT = (SELECT SUM(P.AMOUNT) FROM APP.PAYMENT P
                WHERE P.APP_ID = A.APP_ID AND P.STATUS = 'SUCCESS')
WHERE EXISTS (SELECT 1 FROM APP.PAYMENT P
              WHERE P.APP_ID = A.APP_ID AND P.STATUS = 'SUCCESS');

-- SQL Server style (don't port as-is):
-- UPDATE A SET PaidAmt = P.Total FROM Application A JOIN (...) P ON ...`,
f:["What happens without the WHERE EXISTS? (Rows with no payments get PAID_AMT = NULL.)","How do you check the impact before updating? (Run the same logic as a SELECT first, inside a transaction.)"],
tip:"\"Without WHERE EXISTS, unmatched rows become NULL\" yeh trap bolna aapko careful developer dikhata hai."},
{t:"Users can select many districts in a filter. How do you pass a variable-length IN list to DB2 from C# safely?",s:1,
a:"I never join the values into the SQL string. I generate one parameter marker per value, like three question marks for three districts, and add the parameters in the same order. For very large lists, many different statement shapes are bad for the statement cache and can hit limits, so I'd load the values into a declared global temporary table or a staging table and join to it, or batch the list.",
h:"Har value ke liye ek ? banao aur utne parameters add karo. Values ko string mein jodna = SQL injection. Hazaaron values hon to temp table mein daal ke join karo.",
c:`// C#
var markers = string.Join(",", districts.Select(_ => "?"));
var sql = "SELECT APP_ID, DISTRICT FROM APP.APPLICATION WHERE DISTRICT IN (" + markers + ")";
using (var cmd = new DB2Command(sql, con))
{
    foreach (var d in districts)
        cmd.Parameters.Add(new DB2Parameter { DB2Type = DB2Type.VarChar, Value = d });
    using (var rd = cmd.ExecuteReader()) { /* read rows */ }
}`,
f:["Why is building markers dynamically safe while concatenating values isn't? (Only the markers are generated by code; user data never becomes SQL text.)","What's an empty list edge case? (IN () is invalid; short-circuit and return no rows.)"],
tip:"Empty list ka edge case aur injection safety, dono mention karo."}
],
coding:[
{t:"C17 · Merge two sorted arrays",p:"Given two sorted int arrays, e.g. <code>{1, 4, 7}</code> and <code>{2, 4, 6, 9}</code>, return one sorted array <code>{1, 2, 4, 4, 6, 7, 9}</code> <b>without</b> calling Sort. Then: how would you do it in place if the first array has spare capacity at the end?",hint:"Do pointers, har baar jo chhota ho use result mein daalo. In-place ke liye peeche se bharo.",
sol:{code:`public static int[] MergeSorted(int[] a, int[] b)
{
    var result = new int[a.Length + b.Length];
    int i = 0, j = 0, k = 0;
    while (i < a.Length && j < b.Length)
        result[k++] = a[i] <= b[j] ? a[i++] : b[j++];   // <= keeps it stable
    while (i < a.Length) result[k++] = a[i++];         // leftovers
    while (j < b.Length) result[k++] = b[j++];
    return result;
}

// In place: a has m real values followed by b.Length free slots
public static void MergeInPlace(int[] a, int m, int[] b)
{
    int i = m - 1, j = b.Length - 1, k = m + b.Length - 1;
    while (j >= 0)                                      // done when b is used up
        a[k--] = (i >= 0 && a[i] > b[j]) ? a[i--] : b[j--];
}`,expl:"<p><b>Complexity:</b> O(n + m) time; O(n + m) extra space for the new array, O(1) extra for the in-place version.</p><p><b>Common mistakes:</b> forgetting the leftover elements after one array runs out, filling the in-place version from the front (overwrites unread values), and concatenating then sorting (O((n+m) log(n+m))).</p><p><b>How to present:</b> \"Two pointers, always take the smaller head. For in-place I fill from the back, because the free space is at the end.\" Mention this is the merge step of merge sort.</p><p class=\"note\">Hinglish: Do lines mein log khade hain, dono height ke order mein. Har baar dono ke aage wale mein se chhota aage bhejo.</p>"}},
{t:"C18 · Rotate an array by k positions",p:"Rotate <code>{1, 2, 3, 4, 5, 6, 7}</code> to the right by <code>k = 3</code> → <code>{5, 6, 7, 1, 2, 3, 4}</code>. Handle <code>k</code> larger than the length and negative <code>k</code> (rotate left). Aim for O(1) extra space.",hint:"Teen baar reverse: poora array, phir pehle k, phir baaki. k ko pehle k % n karo.",
sol:{code:`public static void RotateRight(int[] nums, int k)
{
    if (nums == null || nums.Length < 2) return;
    int n = nums.Length;
    k = ((k % n) + n) % n;          // handles k > n and negative k
    if (k == 0) return;
    Reverse(nums, 0, n - 1);        // 7 6 5 4 3 2 1
    Reverse(nums, 0, k - 1);        // 5 6 7 | 4 3 2 1
    Reverse(nums, k, n - 1);        // 5 6 7 | 1 2 3 4
}

private static void Reverse(int[] a, int left, int right)
{
    while (left < right)
    {
        (a[left], a[right]) = (a[right], a[left]);
        left++; right--;
    }
}

// Simple alternative with O(n) extra space:
// result[(i + k) % n] = nums[i];`,expl:"<p><b>Complexity:</b> O(n) time, O(1) extra space for the reversal trick; the extra-array version is O(n) space but easier to explain first.</p><p><b>Common mistakes:</b> not reducing k (index errors or useless full rotations), C#'s <code>%</code> returning a negative value for negative k, and rotating one step at a time k times (O(n·k)).</p><p><b>How to present:</b> give the extra-array formula first, then: \"to do it in place, reverse the whole array, then reverse the first k and the rest.\" Walk the example on the whiteboard.</p><p class=\"note\">Hinglish: Poora ulta karo, phir dono tukdon ko alag-alag seedha karo. k ko pehle n ke andar le aao.</p>"}}],
sql:{schema:`-- DB2
CREATE TABLE HR.EMPLOYEE (
  EMP_ID     INTEGER     NOT NULL PRIMARY KEY,
  EMP_NAME   VARCHAR(60) NOT NULL,
  DEPT_ID    INTEGER,
  MANAGER_ID INTEGER     REFERENCES HR.EMPLOYEE (EMP_ID),
  SALARY     DECIMAL(10,2)
);
CREATE TABLE APP.APPLICATION (
  APP_ID         INTEGER     NOT NULL GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  APPLICANT_NAME VARCHAR(100) NOT NULL,
  DISTRICT       VARCHAR(40) NOT NULL,
  STATUS         VARCHAR(15) NOT NULL,   -- SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED
  FEE            DECIMAL(10,2),
  PAID_AMT       DECIMAL(10,2),
  SUBMIT_DATE    DATE        NOT NULL
);
CREATE TABLE APP.PAYMENT (
  PAYMENT_ID INTEGER       NOT NULL PRIMARY KEY,
  APP_ID     INTEGER       NOT NULL REFERENCES APP.APPLICATION (APP_ID),
  AMOUNT     DECIMAL(10,2) NOT NULL,
  STATUS     VARCHAR(10)   NOT NULL,     -- SUCCESS, FAILED
  PAID_TS    TIMESTAMP     NOT NULL
);`,
items:[
{t:"S17 · Org chart with levels using a recursive CTE",p:"Starting from the top boss (<code>MANAGER_ID IS NULL</code>), list every employee with their <b>level</b> (boss = 1), an <b>indented name</b> and the full <b>path</b> (e.g. <code>Director &gt; Section Officer &gt; Clerk</code>), ordered so each manager appears just above their team. Then count employees per level.",
sol:{code:`-- DB2 (no RECURSIVE keyword)
WITH ORG (EMP_ID, EMP_NAME, MANAGER_ID, LVL, PATH) AS (
  SELECT EMP_ID, EMP_NAME, MANAGER_ID, 1,
         CAST(EMP_NAME AS VARCHAR(2000))
  FROM HR.EMPLOYEE
  WHERE MANAGER_ID IS NULL                          -- anchor: the top
  UNION ALL
  SELECT E.EMP_ID, E.EMP_NAME, E.MANAGER_ID, O.LVL + 1,
         O.PATH || ' > ' || E.EMP_NAME
  FROM ORG O
  JOIN HR.EMPLOYEE E ON E.MANAGER_ID = O.EMP_ID     -- next level down
  WHERE O.LVL < 20                                  -- safety brake
)
SELECT LVL,
       REPEAT('    ', LVL - 1) || EMP_NAME AS ORG_CHART,
       PATH
FROM ORG
ORDER BY PATH;

-- Headcount per level (reuse the same CTE)
-- SELECT LVL, COUNT(*) AS PEOPLE FROM ORG GROUP BY LVL ORDER BY LVL;`,expl:"<p><b>Approach:</b> the anchor selects the root; the recursive member joins employees whose MANAGER_ID equals an EMP_ID already found, adding 1 to the level and extending the path. Ordering by PATH puts each team directly under its manager.</p><p><b>Gotchas:</b> CAST the path in the anchor to a wide VARCHAR, because the anchor fixes the column type and a long path would otherwise overflow. DB2 may show warning SQL0347W about a possible infinite loop; the level limit answers that. Two employees with the same name under one manager sort together, so add EMP_ID to the path if you need a strict order.</p><p><b>Index use:</b> an index on <code>MANAGER_ID</code> makes each recursive step a quick lookup instead of a scan.</p><p class=\"note\">Hinglish: Boss se shuru karo, har round mein unke neeche wale lao, level +1 aur path mein naam jodte jao. Path se sort karoge to tree jaisa dikhega.</p>"}},
{t:"S18 · Pivot: application counts per status per year",p:"Show one row per <b>submission year</b> with columns <code>SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED, TOTAL</code> and an <code>APPROVAL_PCT</code> (approved ÷ decided, where decided = approved + rejected). Add a grand-total row at the bottom.",
sol:{code:`-- DB2 (no PIVOT operator: use conditional aggregation)
SELECT CASE WHEN GROUPING(YR) = 1 THEN 'TOTAL' ELSE VARCHAR(YR) END AS YEAR_LABEL,
       SUM(CASE WHEN STATUS = 'SUBMITTED'    THEN 1 ELSE 0 END) AS SUBMITTED,
       SUM(CASE WHEN STATUS = 'UNDER_REVIEW' THEN 1 ELSE 0 END) AS UNDER_REVIEW,
       SUM(CASE WHEN STATUS = 'APPROVED'     THEN 1 ELSE 0 END) AS APPROVED,
       SUM(CASE WHEN STATUS = 'REJECTED'     THEN 1 ELSE 0 END) AS REJECTED,
       COUNT(*)                                                 AS TOTAL,
       DECIMAL(100.0 * SUM(CASE WHEN STATUS = 'APPROVED' THEN 1 ELSE 0 END)
               / NULLIF(SUM(CASE WHEN STATUS IN ('APPROVED','REJECTED') THEN 1 ELSE 0 END), 0)
               , 5, 2)                                          AS APPROVAL_PCT
FROM (SELECT YEAR(SUBMIT_DATE) AS YR, STATUS
      FROM APP.APPLICATION) T
GROUP BY ROLLUP (YR)
ORDER BY GROUPING(YR), YR;`,expl:"<p><b>Approach:</b> DB2 has no PIVOT keyword (SQL Server and Oracle do), so each column is a <code>SUM(CASE ...)</code> counting only its status. One table scan gives all counts. The derived table computes the year once; ROLLUP on it adds the grand-total row, and GROUPING() labels it.</p><p><b>NULLs and edge cases:</b> NULLIF avoids division by zero for a year with no decided applications (the percentage is then NULL). Multiply by 100.0 so the division isn't integer division. Statuses not listed (e.g. a new 'WITHDRAWN') still count in TOTAL, so the columns may not add up: mention it.</p><p><b>Index use:</b> this reads every row, so an index won't help much unless you filter by a date range; then an index on <code>SUBMIT_DATE</code> helps.</p><p class=\"note\">Hinglish: Har status ke liye ek CASE wala SUM: \"yeh row is status ki hai to 1, warna 0\". Sab jod do, pivot ban gaya.</p>"}}]},
yourTurn:["What does SELECT * FROM T WHERE COL = NULL return, and why?","Can a CTE be used in an INSERT, UPDATE or DELETE in DB2? Give a use case.","What's the difference between HAVING COUNT(*) > 1 and WHERE COUNT(*) > 1?","How would you list departments where every employee earns more than 30,000?","Scenario: a 'pending fees' report shows a district with zero pending even though it has applications with NULL PAID_AMT. What's likely wrong?"],
yourTurnAns:["No rows. Comparing with NULL using = is unknown, never true. Use COL IS NULL.","Yes. A CTE can feed an INSERT ... SELECT, for example selecting applications older than five years into an archive table, and CTE-style logic can drive the subqueries of an UPDATE or DELETE. It keeps the selection logic readable and testable as a plain SELECT first.","WHERE runs before grouping and can't contain aggregates, so WHERE COUNT(*) > 1 is an error. HAVING filters groups after aggregation, so HAVING COUNT(*) > 1 is correct.","GROUP BY DEPT_ID HAVING MIN(SALARY) > 30000, or NOT EXISTS an employee in that department with SALARY <= 30000 (decide how NULL salaries should be treated).","The calculation is probably FEE - PAID_AMT, which is NULL when PAID_AMT is NULL, and SUM ignores NULLs, so those applications disappear. Use FEE - COALESCE(PAID_AMT, 0)."],
revision:["Correlated subquery references the outer row; give it an index on the correlation column.","Scalar subquery returning 2+ rows = SQLCODE -811; aggregate, FETCH FIRST 1, or join.","NOT IN with any NULL in the list returns nothing: use NOT EXISTS.","Every non-aggregated SELECT column must be in GROUP BY (DB2 -122).","COUNT(*) counts rows; COUNT(col), SUM, AVG ignore NULLs; SUM of no rows is NULL.","NULLIF(divisor, 0) prevents division by zero (-801); cast to DECIMAL to avoid integer division.","CTE = named step for one statement; view = stored query; neither stores data (MQT does).","DB2 recursive CTE: WITH name (cols) AS (anchor UNION ALL recursive), no RECURSIVE keyword, add a level guard.","ROLLUP / GROUPING SETS give subtotals; GROUPING() identifies them.","DB2 has no PIVOT: use SUM(CASE WHEN ... THEN 1 ELSE 0 END)."]};
