/* Day 10 */
DAYS[10]={title:"Window functions, running totals, DB2 pagination",week:"Week 2 · SQL & IBM DB2",
chips:["ROW_NUMBER / RANK / DENSE_RANK","PARTITION BY","LAG / LEAD","Running totals & frames","Top-N per group","OFFSET vs keyset paging"],
concepts:`
<h2>Day 9 recap (2 minute)</h2>
<ul><li><code>NOT IN</code> + ek NULL = khaali result; "nahi hai" ke liye <code>NOT EXISTS</code>.</li><li>Scalar subquery ne 2 rows di to -811; SUM khaali set pe NULL deta hai, isliye <code>COALESCE</code>.</li><li>DB2 recursive CTE: <code>WITH ORG (cols) AS (anchor UNION ALL recursive)</code>, RECURSIVE keyword nahi, level guard lagao.</li><li>DB2 mein PIVOT nahi: <code>SUM(CASE WHEN ... THEN 1 ELSE 0 END)</code>; ROLLUP se totals.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>Window function kya hai?</h3>
<p>GROUP BY rows ko <b>ek row mein daba deta hai</b>. Window function (DB2 docs mein "OLAP functions") har row ko <b>rehne deta hai</b> aur saath mein ek calculated column jod deta hai, jaise rank, running total ya pichhli row ki value. Syntax: <code>FUNCTION() OVER (PARTITION BY ... ORDER BY ... frame)</code>.</p>
<p><b>Analogy:</b> Class ka result board. GROUP BY = "har section ka average" (ek line per section). Window function = har student ki line waise hi rahe, bas saath mein likh do "section mein rank 3" aur "section average 72".</p>
<h3>Teen ranking functions</h3>
<ul><li><code>ROW_NUMBER()</code>: 1, 2, 3, 4, tie ho to bhi alag number.</li><li><code>RANK()</code>: 1, 2, 2, 4, tie ke baad gap.</li><li><code>DENSE_RANK()</code>: 1, 2, 2, 3, koi gap nahi.</li></ul>
<h3>PARTITION BY, LAG/LEAD, frames</h3>
<p><code>PARTITION BY</code> data ko groups mein baant deta hai aur har group mein numbering/total naye sire se shuru hota hai. <code>LAG</code> pichhli row ki value, <code>LEAD</code> agli row ki value laata hai, self join ki zarurat nahi. Running total ke liye <code>SUM(AMOUNT) OVER (ORDER BY PAID_DATE ROWS UNBOUNDED PRECEDING)</code>. Frame na likho to default RANGE hota hai, jisme same date wali rows ek saath jud jaati hain, isliye <code>ROWS</code> explicitly likhna safe hai.</p>
<h3>DB2 mein pagination</h3>
<p><code>OFFSET 40 ROWS FETCH NEXT 20 ROWS ONLY</code> DB2 LUW 11.1+ (aur z/OS 12+) mein hai. Purane version mein <code>ROW_NUMBER() OVER (ORDER BY ...)</code> wali subquery aur <code>WHERE RN BETWEEN 41 AND 60</code>. Bahut gehre pages ke liye <b>keyset pagination</b>: "pichhle page ki aakhri ID ke baad wali 20 rows" lao, jo index se seedha wahan pahunch jaati hai.</p>`,
qa:[
{t:"What is a window function, and how is it different from GROUP BY?",s:0,
a:"A window function computes a value over a set of related rows but keeps every row in the result. GROUP BY collapses each group into one row. So with GROUP BY I get one row per district with the total, while with SUM(FEE) OVER (PARTITION BY DISTRICT) I get every application with its district total next to it. That makes ranking, running totals, comparisons with the previous row and percent-of-total possible without self joins.",
h:"GROUP BY = har group ki ek line. Window function = saari lines rehti hain, bas extra column judta hai. Detail aur summary ek saath chahiye to window function.",
c:`-- DB2
SELECT APP_ID, DISTRICT, FEE,
       SUM(FEE) OVER (PARTITION BY DISTRICT) AS DISTRICT_TOTAL,
       AVG(FEE) OVER ()                      AS OVERALL_AVG
FROM APP.APPLICATION;`,
f:["What does an empty OVER () mean? (The whole result set is one window.)","Can you use a window function in WHERE? (No, wrap it in a CTE or subquery.)"],
tip:"\"Rows are kept\" yeh ek line hi core difference hai. Ek example ke saath bolo."},
{t:"ROW_NUMBER vs RANK vs DENSE_RANK: show the difference with ties.",s:0,
a:"All three number rows in ORDER BY order within a partition. ROW_NUMBER always gives unique numbers, breaking ties arbitrarily unless I add a tie-breaker. RANK gives tied rows the same number and then skips, so 1, 2, 2, 4. DENSE_RANK gives the same number to ties without gaps, so 1, 2, 2, 3. For the nth highest value I use DENSE_RANK. For exactly one row per group, ROW_NUMBER.",
h:"Do log barabar salary pe. ROW_NUMBER = zabardasti alag number. RANK = dono ko 2, phir seedha 4. DENSE_RANK = dono ko 2, phir 3. \"Second highest salary\" mein DENSE_RANK sahi hai.",
c:`-- DB2: salaries 900, 800, 800, 700
SELECT EMP_NAME, SALARY,
       ROW_NUMBER() OVER (ORDER BY SALARY DESC) AS RN,   -- 1,2,3,4
       RANK()       OVER (ORDER BY SALARY DESC) AS RNK,  -- 1,2,2,4
       DENSE_RANK() OVER (ORDER BY SALARY DESC) AS DRNK  -- 1,2,2,3
FROM HR.EMPLOYEE;`,
f:["Which one is deterministic when there are ties? (RANK and DENSE_RANK; ROW_NUMBER needs a unique ORDER BY.)","What older DB2 name exists for ROW_NUMBER? (ROWNUMBER.)"],
tip:"Ek chhota data set bolke teeno outputs batao. Interviewer yahi table sunna chahta hai."},
{t:"PARTITION BY vs GROUP BY: can you use both in one query?",s:0,
a:"Yes. GROUP BY runs first and produces the grouped rows, then window functions run over those grouped rows. So I can group by district and month to get monthly counts, then use SUM of COUNT(*) over a partition by district to get a running total per district, or RANK over the month's count. PARTITION BY only defines windows. It doesn't reduce rows.",
h:"Pehle GROUP BY rows ko daba deta hai, phir window function un dabi hui rows pe chalta hai. Isliye SUM(COUNT(*)) OVER (...) jaisa likhna valid hai.",
c:`-- DB2: monthly count and running total per district
SELECT DISTRICT, MONTH(SUBMIT_DATE) AS MON, COUNT(*) AS CNT,
       SUM(COUNT(*)) OVER (PARTITION BY DISTRICT
                           ORDER BY MONTH(SUBMIT_DATE)
                           ROWS UNBOUNDED PRECEDING) AS RUNNING_CNT
FROM APP.APPLICATION
WHERE YEAR(SUBMIT_DATE) = 2026
GROUP BY DISTRICT, MONTH(SUBMIT_DATE);`,
f:["Where do window functions sit in the logical processing order? (After HAVING, before ORDER BY.)","Can ORDER BY use a window function? (Yes.)"],
tip:"SUM(COUNT(*)) OVER pattern bataoge to interviewer samjhega ki processing order clear hai."},
{t:"A status history table has many rows per application. How do you get only the latest status of each application?",s:1,
a:"This is top-N per group with N equal to one. I number the rows per application with ROW_NUMBER, partitioned by APP_ID and ordered by CHANGED_TS descending with HIST_ID as a tie-breaker, then keep rows where the number is 1. It's one pass and handles ties deterministically. An index on APP_ID and CHANGED_TS helps the sort. For top 3 per group I'd just change the filter to less than or equal to 3.",
h:"Har application ki history ko time ke ulte order mein number do, 1 wala sabse latest. Tie-breaker (HIST_ID) zaroor do, warna same timestamp pe random row aayegi.",
c:`-- DB2
WITH H AS (
  SELECT APP_ID, STATUS, CHANGED_TS,
         ROW_NUMBER() OVER (PARTITION BY APP_ID
                            ORDER BY CHANGED_TS DESC, HIST_ID DESC) AS RN
  FROM APP.STATUS_HISTORY
)
SELECT APP_ID, STATUS, CHANGED_TS FROM H WHERE RN = 1;`,
f:["How else could you do it? (A correlated subquery with MAX(CHANGED_TS), but ties then return two rows.)","If ties should all be returned, which function? (RANK or DENSE_RANK.)"],
tip:"Tie-breaker column aur index, yeh do details answer ko senior banaati hain."},
{t:"Remove duplicate applicants with the same email, keeping the lowest ID.",s:1,
a:"I first look at the duplicates with ROW_NUMBER partitioned by the normalised email and ordered by ID, so the row to keep gets number 1. In DB2 I can delete from that fullselect where the number is greater than 1. A portable alternative is DELETE with EXISTS for a row with the same email and a smaller ID. I'd run the SELECT first, back up or archive the rows, check foreign keys that point to them, and then add a unique constraint so it can't happen again.",
h:"Har email group mein sabse chhoti ID ko number 1 milega, baaki 2, 3... Woh delete karo. Pehle SELECT se dekho, child tables ka dhyaan rakho, phir unique constraint lagao.",
c:`-- DB2: preview
SELECT APPLICANT_ID, EMAIL,
       ROW_NUMBER() OVER (PARTITION BY LOWER(EMAIL) ORDER BY APPLICANT_ID) AS RN
FROM APP.APPLICANT;

-- DB2: delete from the numbered fullselect
DELETE FROM (SELECT ROW_NUMBER() OVER (PARTITION BY LOWER(EMAIL)
                                       ORDER BY APPLICANT_ID) AS RN
             FROM APP.APPLICANT) AS X
WHERE RN > 1;

-- portable alternative
DELETE FROM APP.APPLICANT A
WHERE EXISTS (SELECT 1 FROM APP.APPLICANT B
              WHERE LOWER(B.EMAIL) = LOWER(A.EMAIL) AND B.APPLICANT_ID < A.APPLICANT_ID);`,
f:["What if child tables reference the duplicates? (Re-point the foreign keys to the kept ID first, or the delete fails with -532.)","What do NULL emails do? (They're grouped together by PARTITION BY; exclude them if they aren't real duplicates.)"],
tip:"Delete se pehle preview, backup aur child rows, yeh process bolna zaroori hai. Seedha DELETE chalana red flag hai."},
{t:"How do you calculate a running total, and what's the difference between ROWS and RANGE frames?",s:0,
a:"I use SUM over an ORDER BY, like SUM(AMOUNT) OVER (ORDER BY PAID_TS ROWS UNBOUNDED PRECEDING). The frame defines which rows are added. ROWS counts physical rows, so each row adds exactly its own amount. RANGE works on the ORDER BY value, so all rows with the same value are treated as peers and get the same total. When ORDER BY is present and no frame is given, the default is RANGE from the start to the current row, which surprises people when there are ties.",
h:"ROWS = ek-ek line jodo. RANGE = same value wali saari lines ek saath jodo. Frame na likho to RANGE lagta hai, isliye explicitly ROWS likho.",
c:`-- DB2
SELECT PAYMENT_ID, PAID_DATE, AMOUNT,
       SUM(AMOUNT) OVER (ORDER BY PAID_DATE, PAYMENT_ID
                         ROWS UNBOUNDED PRECEDING) AS RUNNING_TOTAL,
       SUM(AMOUNT) OVER (PARTITION BY YEAR(PAID_DATE)
                         ORDER BY PAID_DATE, PAYMENT_ID
                         ROWS UNBOUNDED PRECEDING) AS YTD_TOTAL
FROM APP.PAYMENT
WHERE STATUS = 'SUCCESS';`,
f:["How do you reset the running total every year? (PARTITION BY YEAR(PAID_DATE).)","What's ROWS UNBOUNDED PRECEDING short for? (ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW.)"],
tip:"Default frame ka gotcha bolna 4-5 saal wale candidate ko alag karta hai."},
{t:"A running-total column shows the same value on several rows and then jumps. Is it a bug?",s:1,
a:"It's the default RANGE frame. The query ordered by PAID_DATE only, without a frame, so all payments on the same date are peers and each gets the total for the whole date. The fix is to add a unique tie-breaker to the ORDER BY, such as PAYMENT_ID, and specify ROWS UNBOUNDED PRECEDING. If the business actually wants a daily cumulative figure, I'd aggregate per day first and then run the total over days.",
h:"Same date ki paanch payments, aur ORDER BY sirf date pe. RANGE frame ne paanchon ko ek hi group maana aur sabko poore din ka total de diya. ROWS + unique tie-breaker lagao.",
c:`-- DB2: shows jumps (default RANGE, ties on PAID_DATE)
SUM(AMOUNT) OVER (ORDER BY PAID_DATE)

-- row-by-row running total
SUM(AMOUNT) OVER (ORDER BY PAID_DATE, PAYMENT_ID ROWS UNBOUNDED PRECEDING)`,
f:["Would ROW_NUMBER have the same issue? (No, but it would be non-deterministic on ties.)","How do you get a daily cumulative total? (GROUP BY date, then SUM(SUM(AMOUNT)) OVER (ORDER BY date).)"],
tip:"Pehle bolo \"it's the frame, not a bug\", phir fix. Diagnosis-first approach dikhao."},
{t:"How do you compute a 7-day moving average of daily collections?",s:0,
a:"I first aggregate payments to one row per day, then use AVG over ORDER BY day with ROWS BETWEEN 6 PRECEDING AND CURRENT ROW. The catch is missing days: ROWS counts rows, not calendar days, so if a day has no payments the window silently covers more than seven days. To be exact I'd join to a calendar of all dates, with zero for empty days, before applying the window.",
h:"Pehle har din ka total, phir pichhle 6 din + aaj ka average. Chhutti wale din row hi nahi hogi, to ROWS galat range le lega. Calendar table se gaps bharo.",
c:`-- DB2
WITH DAILY AS (
  SELECT PAID_DATE, SUM(AMOUNT) AS AMT
  FROM APP.PAYMENT WHERE STATUS = 'SUCCESS'
  GROUP BY PAID_DATE
)
SELECT PAID_DATE, AMT,
       AVG(AMT) OVER (ORDER BY PAID_DATE
                      ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS MA7
FROM DAILY;`,
f:["How do you generate a calendar in DB2 without a table? (A recursive CTE adding 1 DAY until the end date.)","Why are the first six values different? (The window has fewer than seven rows.)"],
tip:"Missing days wala catch khud bolo. Yeh real reporting experience jaisa lagta hai."},
{t:"What do LAG and LEAD do? Give a practical example.",s:0,
a:"LAG returns a value from a previous row in the window and LEAD from a following row, with an optional offset and a default for when there's no such row. I use them to compare each row with its neighbour without a self join, for example the number of days an application spent in each status, by taking the previous change timestamp per application. Earlier the same thing needed a self join on a row number, which was slower and harder to read.",
h:"LAG = pichhli row ki value, LEAD = agli row ki value. Status kitne din atka raha? Har change ke saath pichhle change ka time LAG se lao aur minus karo.",
c:`-- DB2: days spent before each status change
SELECT APP_ID, STATUS, CHANGED_TS,
       LAG(STATUS) OVER (PARTITION BY APP_ID ORDER BY CHANGED_TS) AS PREV_STATUS,
       DAYS(CHANGED_TS)
         - DAYS(LAG(CHANGED_TS) OVER (PARTITION BY APP_ID ORDER BY CHANGED_TS)) AS DAYS_IN_PREV
FROM APP.STATUS_HISTORY
ORDER BY APP_ID, CHANGED_TS;`,
f:["What does LAG return for the first row of a partition? (NULL, or the default you pass as the third argument.)","How would you find applications that went from APPROVED back to UNDER_REVIEW? (Filter where PREV_STATUS = 'APPROVED' and STATUS = 'UNDER_REVIEW', in an outer query.)"],
tip:"Self join ki jagah LAG, yeh modernization point bolo. Partition ke pehle row ka NULL bhi batao."},
{t:"LAST_VALUE returns the current row's value instead of the last one in the group. Why?",s:1,
a:"Because of the default frame. With an ORDER BY in the window, the frame ends at the current row, so the last value in the frame is the current row itself. I either specify ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING, or, simpler, use FIRST_VALUE with the order reversed. FIRST_VALUE doesn't have this problem, because the frame always starts at the beginning.",
h:"Frame current row pe khatam hota hai, to \"last\" = main khud. Frame ko UNBOUNDED FOLLOWING tak badhao, ya FIRST_VALUE ulte order ke saath use karo.",
c:`-- DB2: final status of each application, on every row
SELECT APP_ID, STATUS, CHANGED_TS,
       FIRST_VALUE(STATUS) OVER (PARTITION BY APP_ID ORDER BY CHANGED_TS DESC) AS FINAL_STATUS,
       LAST_VALUE(STATUS)  OVER (PARTITION BY APP_ID ORDER BY CHANGED_TS
                                 ROWS BETWEEN UNBOUNDED PRECEDING
                                          AND UNBOUNDED FOLLOWING) AS FINAL_STATUS_2
FROM APP.STATUS_HISTORY;`,
f:["How do you get the first status ever? (FIRST_VALUE ordered ascending.)","Do FIRST_VALUE and LAST_VALUE ignore NULLs by default? (No; DB2 supports an IGNORE NULLS option.)"],
tip:"Default frame wala concept dobara aa raha hai. Ek baar samajh liya to running total aur LAST_VALUE dono clear."},
{t:"How do you paginate in DB2, and which versions support OFFSET?",s:0,
a:"On DB2 LUW 11.1 and later, and DB2 for z/OS 12 and later, I use ORDER BY with OFFSET n ROWS FETCH NEXT m ROWS ONLY, like SQL Server 2012+ and Oracle 12c+. On older versions I use ROW_NUMBER over the same ORDER BY in a subquery and filter with BETWEEN. In both cases the ORDER BY must be unique, so I add the primary key as a tie-breaker. Otherwise rows can repeat or disappear across pages.",
h:"Naya DB2 (LUW 11.1+) = OFFSET ... FETCH NEXT. Purana = ROW_NUMBER subquery + BETWEEN. Dono mein ORDER BY unique hona chahiye, warna page 2 aur 3 mein same row dikh sakti hai.",
c:`-- DB2 LUW 11.1+ : page 3, size 20
SELECT APP_ID, APPLICANT_NAME, SUBMIT_DATE FROM APP.APPLICATION
ORDER BY SUBMIT_DATE DESC, APP_ID DESC
OFFSET 40 ROWS FETCH NEXT 20 ROWS ONLY;

-- older versions
SELECT APP_ID, APPLICANT_NAME, SUBMIT_DATE FROM (
  SELECT APP_ID, APPLICANT_NAME, SUBMIT_DATE,
         ROW_NUMBER() OVER (ORDER BY SUBMIT_DATE DESC, APP_ID DESC) AS RN
  FROM APP.APPLICATION) T
WHERE RN BETWEEN 41 AND 60
ORDER BY RN;`,
f:["What's the formula for the offset? ((page - 1) * pageSize.)","Is LIMIT supported in DB2? (Only with MySQL-compatibility settings; don't rely on it.)"],
tip:"Version (LUW 11.1+ / z/OS 12+) bolna DB2 experience ka proof hai. Unique ORDER BY ka point mat bhoolna."},
{t:"Users complain that the same application appears on page 2 and page 3, and another one never shows. What's wrong?",s:1,
a:"The ORDER BY isn't unique. If many applications share the same SUBMIT_DATE, the database is free to return ties in any order, and each page is a separate query, so the order can differ between requests. The fix is a deterministic order: add the primary key as the last ORDER BY column. Rows inserted or deleted between page requests can also shift results, which keyset pagination handles better.",
h:"100 applications ki same date hai aur sort sirf date pe. Har page alag query hai, DB2 har baar ties ko alag order mein de sakta hai. ORDER BY mein APP_ID jodo.",
f:["Does adding an index fix it? (It may change the order by luck, but only a unique ORDER BY guarantees it.)","What happens if a row is inserted while the user is on page 2? (Offset paging shifts rows; keyset doesn't.)"],
tip:"\"Non-deterministic order on ties\" yeh phrase bolo. Index se luck se theek hona fix nahi hai."},
{t:"Page 5,000 of the application list is very slow but page 1 is fast. Why, and what would you do?",s:1,
a:"With OFFSET or ROW_NUMBER paging, the database still has to produce and skip all the earlier rows, so page 5,000 reads around 100,000 rows to return 20. I'd switch to keyset, or seek, pagination: the client sends the sort key of the last row it saw, and the query asks for rows after that key with FETCH FIRST 20 ROWS ONLY. With an index on the sort columns, every page costs about the same. The trade-off is no jumping straight to page N, which fits next and previous buttons or infinite scroll.",
h:"OFFSET 100000 = pehle 1 lakh rows padho, phir phenk do. Keyset = \"aakhri dekhi row ke baad se 20 do\", index seedha wahan le jaata hai. Har page utna hi fast.",
c:`-- DB2: keyset pagination (newest first)
SELECT APP_ID, APPLICANT_NAME, SUBMIT_DATE
FROM APP.APPLICATION
WHERE SUBMIT_DATE < ?                              -- last row's date
   OR (SUBMIT_DATE = ? AND APP_ID < ?)             -- tie-breaker
ORDER BY SUBMIT_DATE DESC, APP_ID DESC
FETCH FIRST 20 ROWS ONLY;

CREATE INDEX APP.IX_APP_SUBMIT ON APP.APPLICATION (SUBMIT_DATE DESC, APP_ID DESC);`,
f:["What's the main limitation of keyset paging? (No random page jumps; total pages need a separate count.)","Why the OR with the tie-breaker? (So rows with the same date aren't skipped or repeated.)"],
tip:"Trade-off (page jump nahi hota) khud bolo. Sirf fayde batana one-sided lagta hai."},
{t:"From C#, how do you return one page of results plus the total count for the grid?",s:1,
a:"One option is COUNT(*) OVER () in the same query, which puts the total on every row, so it's one round trip. On large filtered sets that forces the whole result to be counted anyway, so another option is a separate COUNT query, maybe cached, or showing only next and previous. I pass page values as parameters after validating them as integers with a maximum page size, and I map rows to a list plus a total in a small PagedResult class.",
h:"COUNT(*) OVER () har row ke saath total de deta hai, ek hi query. Bahut badi table pe count mehenga hai, to alag count (cache ke saath) ya sirf Next/Previous. Page size ki upper limit zaroor lagao.",
c:`// C# (ROW_NUMBER paging works on any DB2 LUW version)
const string sql =
  "SELECT APP_ID, APPLICANT_NAME, TOTAL_ROWS FROM (" +
  " SELECT APP_ID, APPLICANT_NAME, COUNT(*) OVER () AS TOTAL_ROWS," +
  "  ROW_NUMBER() OVER (ORDER BY SUBMIT_DATE DESC, APP_ID DESC) AS RN" +
  " FROM APP.APPLICATION WHERE DISTRICT = ?) T" +
  " WHERE RN BETWEEN ? AND ? ORDER BY RN";
pageSize = Math.Min(Math.Max(pageSize, 1), 100);
int from = (page - 1) * pageSize + 1, to = page * pageSize;
cmd.Parameters.Add(new DB2Parameter { DB2Type = DB2Type.VarChar, Value = district });
cmd.Parameters.Add(new DB2Parameter { DB2Type = DB2Type.Integer, Value = from });
cmd.Parameters.Add(new DB2Parameter { DB2Type = DB2Type.Integer, Value = to });`,
f:["What if the page is beyond the last page? (No rows, so the total is unknown; run a count or clamp the page.)","Why clamp pageSize? (Stops a client asking for a million rows.)"],
tip:"Page size clamp aur round-trip trade-off, dono practical points hain. Injection-safe parameters bhi dikhao."},
{t:"Window functions made a report slow. How do you tune them?",s:0,
a:"Each distinct PARTITION BY and ORDER BY combination usually needs a sort, so I first reduce rows with WHERE before the window is applied and avoid several different window orderings in one query. An index whose columns match the partition and order columns can let DB2 read rows already in order and skip the sort. I check the access plan for SORT operators and their cost, and for big reports I consider pre-aggregating into a summary table.",
h:"Window function = sorting ka kaam. Pehle WHERE se rows kam karo, alag-alag ORDER BY wale windows kam rakho, aur (partition, order) columns pe index se sort bach sakta hai. Plan mein SORT dekho (Day 12).",
f:["Do two window functions with the same OVER clause cost two sorts? (Usually no, they can share one.)","Where do you see sort cost in DB2? (SORT operators in db2exfmt or Visual Explain output.)"],
tip:"\"Filter first, then window\" aur \"matching index avoids sort\" yeh do lines kaafi hain."}
],
coding:[
{t:"C19 · Binary search (iterative)",p:"Given a sorted <code>int[]</code> and a target, return its index or <code>-1</code>, without <code>Array.BinarySearch</code>. Then modify it to return the <b>first</b> occurrence when duplicates exist, e.g. <code>{1, 3, 3, 3, 8}</code>, target 3 → <code>1</code>.",hint:"low aur high rakho, beech wala dekho, aadha hissa phenk do. mid = low + (high - low) / 2. First occurrence ke liye match milne pe bhi left mein dhoondte raho.",
sol:{code:`public static int BinarySearch(int[] a, int target)
{
    int low = 0, high = a.Length - 1;
    while (low <= high)
    {
        int mid = low + (high - low) / 2;   // avoids int overflow
        if (a[mid] == target) return mid;
        if (a[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}

// First occurrence (lower bound) for arrays with duplicates
public static int FirstIndexOf(int[] a, int target)
{
    int low = 0, high = a.Length - 1, result = -1;
    while (low <= high)
    {
        int mid = low + (high - low) / 2;
        if (a[mid] >= target)
        {
            if (a[mid] == target) result = mid;   // remember, keep looking left
            high = mid - 1;
        }
        else low = mid + 1;
    }
    return result;
}`,expl:"<p><b>Complexity:</b> O(log n) time, O(1) space. A million items need about 20 comparisons.</p><p><b>Common mistakes:</b> <code>(low + high) / 2</code> overflowing for huge arrays, <code>while (low &lt; high)</code> missing the last element, setting <code>low = mid</code> (infinite loop), and running it on unsorted data.</p><p><b>How to present:</b> state the precondition (sorted input), then the loop invariant: \"the target, if present, is always between low and high.\" Mention that a DB2 index lookup works on the same halving idea in a B-tree.</p><p class=\"note\">Hinglish: Dictionary mein shabd dhoondhna: beech se kholo, shabd pehle aata hai to left aadha, warna right aadha. Har baar kaam aadha.</p>"}},
{t:"C20 · String compression (aaabbc → a3b2c1)",p:"Compress consecutive repeated characters as character + count: <code>\"aaabbc\"</code> → <code>\"a3b2c1\"</code>, <code>\"aabcccccaaa\"</code> → <code>\"a2b1c5a3\"</code>. Handle empty input and counts above 9. Variant: return the original string if the compressed one isn't shorter.",hint:"Ek loop, current char aur count. Char badla to pichhla likh do aur count reset. Loop ke baad aakhri group likhna mat bhoolna.",
sol:{code:`public static string Compress(string s)
{
    if (string.IsNullOrEmpty(s)) return s;
    var sb = new StringBuilder();
    int count = 1;
    for (int i = 1; i <= s.Length; i++)
    {
        if (i < s.Length && s[i] == s[i - 1])
        {
            count++;
        }
        else
        {
            sb.Append(s[i - 1]).Append(count);   // flush the previous run
            count = 1;
        }
    }
    return sb.ToString();
}

// Variant: only compress when it helps
public static string CompressIfShorter(string s)
{
    string c = Compress(s);
    return c != null && c.Length < s.Length ? c : s;
}`,expl:"<p><b>Complexity:</b> O(n) time, O(n) space for the output.</p><p><b>Common mistakes:</b> forgetting the last run (the loop going to <code>i &lt;= s.Length</code> handles it), appending the count as a char (<code>(char)count</code>) so 12 becomes a strange symbol, using string <code>+=</code>, and grouping all 'a's together with a dictionary, which is a different problem.</p><p><b>How to present:</b> \"I walk once, keep the current run's length and flush it when the character changes or the string ends.\" Ask whether it's case-sensitive and whether digits can appear in the input (decoding becomes ambiguous).</p><p class=\"note\">Hinglish: Line mein same rang ke gubbare gino; rang badla to \"rang + ginti\" likh do aur ginti 1 se shuru. Aakhri group ko likhna mat bhoolna.</p>"}}],
sql:{schema:`-- DB2
CREATE TABLE APP.APPLICATION (
  APP_ID         INTEGER      NOT NULL PRIMARY KEY,
  APPLICANT_NAME VARCHAR(100) NOT NULL,
  DISTRICT       VARCHAR(40)  NOT NULL,
  STATUS         VARCHAR(15)  NOT NULL,
  FEE            DECIMAL(10,2),
  SUBMIT_DATE    DATE         NOT NULL
);
CREATE TABLE APP.PAYMENT (
  PAYMENT_ID INTEGER       NOT NULL PRIMARY KEY,
  APP_ID     INTEGER       NOT NULL REFERENCES APP.APPLICATION (APP_ID),
  AMOUNT     DECIMAL(12,2) NOT NULL,
  STATUS     VARCHAR(10)   NOT NULL,   -- SUCCESS, FAILED
  PAID_DATE  DATE          NOT NULL
);
CREATE TABLE APP.STATUS_HISTORY (
  HIST_ID    BIGINT      NOT NULL PRIMARY KEY,
  APP_ID     INTEGER     NOT NULL REFERENCES APP.APPLICATION (APP_ID),
  STATUS     VARCHAR(15) NOT NULL,
  CHANGED_TS TIMESTAMP   NOT NULL
);
CREATE INDEX APP.IX_HIST_APP_TS ON APP.STATUS_HISTORY (APP_ID, CHANGED_TS);`,
items:[
{t:"S19 · Year-over-year change in collections using LAG",p:"From successful payments, show per year: total collected, previous year's total, the absolute change and the % change (2 decimals). Then do the same <b>per district</b>. Think about the first year and about a year with no collections at all.",
sol:{code:`-- DB2: overall
WITH Y AS (
  SELECT YEAR(PAID_DATE) AS YR, SUM(AMOUNT) AS TOTAL
  FROM APP.PAYMENT
  WHERE STATUS = 'SUCCESS'
  GROUP BY YEAR(PAID_DATE)
)
SELECT YR, TOTAL,
       LAG(TOTAL) OVER (ORDER BY YR)          AS PREV_TOTAL,
       TOTAL - LAG(TOTAL) OVER (ORDER BY YR)  AS CHANGE_AMT,
       DECIMAL((TOTAL - LAG(TOTAL) OVER (ORDER BY YR)) * 100.0
               / NULLIF(LAG(TOTAL) OVER (ORDER BY YR), 0), 7, 2) AS CHANGE_PCT,
       LAG(YR) OVER (ORDER BY YR)             AS PREV_YR   -- check for gaps
FROM Y
ORDER BY YR;

-- DB2: per district
WITH YD AS (
  SELECT A.DISTRICT, YEAR(P.PAID_DATE) AS YR, SUM(P.AMOUNT) AS TOTAL
  FROM APP.PAYMENT P
  JOIN APP.APPLICATION A ON A.APP_ID = P.APP_ID
  WHERE P.STATUS = 'SUCCESS'
  GROUP BY A.DISTRICT, YEAR(P.PAID_DATE)
)
SELECT DISTRICT, YR, TOTAL,
       LAG(TOTAL) OVER (PARTITION BY DISTRICT ORDER BY YR) AS PREV_TOTAL,
       DECIMAL((TOTAL - LAG(TOTAL) OVER (PARTITION BY DISTRICT ORDER BY YR)) * 100.0
               / NULLIF(LAG(TOTAL) OVER (PARTITION BY DISTRICT ORDER BY YR), 0), 7, 2) AS CHANGE_PCT
FROM YD
ORDER BY DISTRICT, YR;`,expl:"<p><b>Approach:</b> aggregate to one row per year first, then LAG brings the previous row's total onto the current row. PARTITION BY DISTRICT restarts the comparison for each district.</p><p><b>NULLs and edge cases:</b> the first year has no previous row, so PREV_TOTAL and the change are NULL (show \"-\" in the UI, don't show 0%). NULLIF protects against a previous total of zero. <b>Gaps:</b> LAG means previous <i>row</i>, not previous <i>year</i>; if 2024 had no collections, 2025 is compared with 2023. PREV_YR exposes this; to be strict, check <code>PREV_YR = YR - 1</code> or join to a list of all years first.</p><p><b>Index use:</b> an index on PAYMENT(STATUS, PAID_DATE) or (PAID_DATE) helps if you add a date range filter; YEAR(PAID_DATE) in WHERE would prevent index use, so filter with a date range instead.</p><p class=\"note\">Hinglish: Pehle saal-wise total, phir LAG se pichhle saal ka total usi line pe lao aur farak nikalo. Beech ka saal gayab ho to LAG galat saal se compare karega.</p>"}},
{t:"S20 · Paginated application list (page 3, size 20) two ways",p:"Return page 3 (rows 41–60) of applications in district <code>'JAIPUR'</code>, newest first. Write it (a) with <code>OFFSET/FETCH</code> and (b) with <code>ROW_NUMBER()</code> for older DB2 versions. Bonus: the keyset version for the next page.",
sol:{code:`-- (a) DB2 LUW 11.1+ / z/OS 12+
SELECT APP_ID, APPLICANT_NAME, STATUS, SUBMIT_DATE
FROM APP.APPLICATION
WHERE DISTRICT = 'JAIPUR'
ORDER BY SUBMIT_DATE DESC, APP_ID DESC
OFFSET 40 ROWS FETCH NEXT 20 ROWS ONLY;

-- (b) any DB2 version with OLAP functions
SELECT APP_ID, APPLICANT_NAME, STATUS, SUBMIT_DATE
FROM (SELECT APP_ID, APPLICANT_NAME, STATUS, SUBMIT_DATE,
             ROW_NUMBER() OVER (ORDER BY SUBMIT_DATE DESC, APP_ID DESC) AS RN
      FROM APP.APPLICATION
      WHERE DISTRICT = 'JAIPUR') T
WHERE RN BETWEEN 41 AND 60
ORDER BY RN;

-- (c) keyset: next page after the last row shown (date D, id N)
SELECT APP_ID, APPLICANT_NAME, STATUS, SUBMIT_DATE
FROM APP.APPLICATION
WHERE DISTRICT = 'JAIPUR'
  AND (SUBMIT_DATE < ? OR (SUBMIT_DATE = ? AND APP_ID < ?))
ORDER BY SUBMIT_DATE DESC, APP_ID DESC
FETCH FIRST 20 ROWS ONLY;

-- supporting index
CREATE INDEX APP.IX_APP_DIST_DATE
  ON APP.APPLICATION (DISTRICT, SUBMIT_DATE DESC, APP_ID DESC);`,expl:"<p><b>Approach:</b> offset = (page − 1) × size = 40, so page 3 is rows 41–60. Both (a) and (b) need the same <b>unique</b> ORDER BY (date + APP_ID) so pages never overlap. In (b) the WHERE filter goes <i>inside</i> the subquery, before numbering; putting it outside would number all districts.</p><p><b>Performance:</b> (a) and (b) still read and discard the first 40 rows, which is fine for early pages but grows linearly. (c) seeks straight to the position using the index on (DISTRICT, SUBMIT_DATE, APP_ID), so every page costs the same, but you can't jump to page N.</p><p><b>How to present:</b> give (a), name the version requirement, give (b) as the fallback, then mention (c) for deep pages. In C#, pass the boundaries as parameters, never by string concatenation.</p><p class=\"note\">Hinglish: Page 3 = 41 se 60. Naye DB2 mein OFFSET 40 FETCH NEXT 20, purane mein ROW_NUMBER BETWEEN 41 AND 60. Sort mein APP_ID zaroor jodo, warna pages mein same row dobara aa sakti hai.</p>"}}]},
yourTurn:["Find the second highest salary in each department using a window function. How do ties behave?","What's the difference between ROWS BETWEEN 2 PRECEDING AND CURRENT ROW and RANGE BETWEEN 2 PRECEDING AND CURRENT ROW?","Write the expression for each payment's share (%) of its application's total payments.","How would you number applications per district in submission order, restarting at 1 for each district?","Scenario: a manager wants 'top 3 districts by collection each month' on a dashboard. Outline the query."],
yourTurnAns:["Use DENSE_RANK() OVER (PARTITION BY DEPT_ID ORDER BY SALARY DESC) in a CTE and keep rank 2. With ties at the top, DENSE_RANK still gives the next distinct salary; employees sharing the second salary all appear.","ROWS counts physical rows (the current and the two before it). RANGE uses the ORDER BY value: rows whose value is within 2 of the current value, including all peers with equal values.","100.0 * AMOUNT / NULLIF(SUM(AMOUNT) OVER (PARTITION BY APP_ID), 0), wrapped in DECIMAL(..., 5, 2) for display.","ROW_NUMBER() OVER (PARTITION BY DISTRICT ORDER BY SUBMIT_DATE, APP_ID).","Aggregate successful payments by month and district in a CTE, then RANK() or DENSE_RANK() OVER (PARTITION BY month ORDER BY total DESC), and keep rank <= 3. Decide whether ties can show more than 3 rows, and filter by a date range so the index on PAID_DATE is used."],
revision:["Window functions keep every row; GROUP BY collapses rows.","ROW_NUMBER 1,2,3,4 · RANK 1,2,2,4 · DENSE_RANK 1,2,2,3.","Top-N per group = ROW_NUMBER() OVER (PARTITION BY g ORDER BY x) in a CTE, then filter.","Always add a unique tie-breaker to window ORDER BY and to paging ORDER BY.","Default frame with ORDER BY is RANGE to the current row: write ROWS UNBOUNDED PRECEDING explicitly.","LAG/LEAD replace self joins for previous/next row comparisons; first row gives NULL.","LAST_VALUE needs a frame to UNBOUNDED FOLLOWING; FIRST_VALUE with reversed order is simpler.","OFFSET ... FETCH NEXT needs DB2 LUW 11.1+ / z/OS 12+; otherwise ROW_NUMBER BETWEEN.","Deep pages are slow with offsets; keyset pagination seeks via the index.","Window functions sort: filter first and index the partition/order columns."]};
