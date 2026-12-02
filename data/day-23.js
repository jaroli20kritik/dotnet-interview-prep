/* Day 23 */
DAYS[23]={title:"EF6 vs EF Core, DbContext, migrations",week:"Week 4 · Data access & Web API",
chips:["ORM basics","Database First vs Code First","DbContext & change tracker","Migrations","Raw SQL & procedures","EF with DB2"],
concepts:`
<h2>Day 22 recap (2 minute)</h2>
<ul><li>DB2 providers: <code>IBM.Data.DB2</code> (.NET Framework, client install) vs NuGet packages for .NET Core / modern .NET.</li><li>Parameters positional (<code>?</code>), signature order mein; OUT ke liye Direction + Size, reader band karke value padho.</li><li><code>DB2Transaction</code>: har command ko tx do; ReadCommitted = CS, Serializable = RR.</li><li>Pool full = connection leak; driver bitness = app pool bitness.</li></ul>
<h2>Aaj ka concept primer</h2>
<h3>ORM kya karta hai</h3>
<p>ORM (Object-Relational Mapper) tables ko classes se, rows ko objects se map karta hai. Tum LINQ likhte ho, ORM SQL banata hai, result ko objects mein bharta hai, aur changes track karke <code>SaveChanges()</code> pe INSERT/UPDATE/DELETE bhejta hai.</p>
<p><b>Analogy:</b> ORM ek translator hai. Tum Hindi (C# objects) mein bolte ho, woh DB2 se SQL mein baat karta hai. Achha translator time bachata hai, lekin agar tum dhyan na do to woh ek sentence ki jagah sau sentence bol sakta hai (N+1, kal dekhenge).</p>
<h3>EF6 vs EF Core</h3>
<ul><li><b>EF6:</b> mature, .NET Framework ke saath aaya; EF 6.3+ .NET Core 3.0+ pe bhi chalta hai. Database First (EDMX designer), Model First, Code First. Ab sirf maintenance mode mein.</li><li><b>EF Core:</b> rewrite, cross-platform, modern .NET ke liye. EDMX nahi hai — existing DB se <code>Scaffold-DbContext</code> karke classes banti hain. Naye features (split queries, ExecuteUpdate, compiled models) sirf yahan.</li></ul>
<h3>DbContext aur change tracker</h3>
<p><code>DbContext</code> = ek unit of work + database session. <code>DbSet&lt;T&gt;</code> = ek table ka gateway. Change tracker har entity ka state rakhta hai: <b>Added, Unchanged, Modified, Deleted, Detached</b>. SaveChanges inhi states se SQL banata hai, ek transaction mein.</p>
<p>Web app mein DbContext <b>per request</b> (scoped) hona chahiye. Woh thread-safe nahi hai, isliye singleton ya static kabhi nahi.</p>
<h3>Migrations</h3>
<p>Code First mein model badla → migration banao → database update karo. Migration = C# file jisme <code>Up()</code> aur <code>Down()</code> hote hain, jaise version control database schema ke liye. Production mein aksar migration ka <b>SQL script</b> generate karke DBA ko diya jaata hai, khaaskar DB2 jaise environments mein.</p>
<h3>DB2 ke saath EF</h3>
<p>IBM apne EF providers deta hai. Unki versions EF ke versions se match karni padti hain, aur kuch LINQ translations ya migration operations limited ho sakte hain. Isliye bahut DB2 teams EF ko simple CRUD ke liye aur complex kaam ke liye stored procedures ya raw SQL use karti hain.</p>`,
qa:[
{t:"What are the main differences between EF6 and EF Core?",s:0,
a:"EF6 is the mature ORM from the .NET Framework era. It supports EDMX-based Database First and Model First as well as Code First, and from version 6.3 it also runs on .NET Core 3.0 and later, but it's essentially in maintenance mode. EF Core is a rewrite for modern .NET. It has no EDMX; you reverse-engineer with scaffolding instead. It adds features like shadow properties, global query filters, split queries, ExecuteUpdate and ExecuteDelete, compiled models and better performance. Lazy loading is on by default in EF6 but opt-in in EF Core.",
h:"EF6 = purana, stable, Framework wala; EDMX designer yahi hai. EF Core = naya, fast, cross-platform; naye features sirf isme aate hain. Naye project mein EF Core, purane MVC 5 project mein aksar EF6 hi chalta hai.",
f:["Can you use EF Core in an MVC 5 app on .NET Framework? (EF Core 3.1 was the last version that ran on .NET Standard 2.0/.NET Framework.)","What's the namespace of each? (System.Data.Entity vs Microsoft.EntityFrameworkCore.)"],
tip:"Version facts sahi bolna yahan important hai: EF6 lazy loading default on, EF Core mein opt-in; EDMX sirf EF6 mein."},
{t:"Database First (EDMX) vs Code First: what's the difference and which would you choose?",s:0,
a:"In Database First the database is the source of truth. In EF6 you generate an EDMX model and classes from it, and refresh the model when the schema changes. In EF Core you scaffold classes and a DbContext with Scaffold-DbContext. In Code First, C# classes plus configuration are the source of truth and migrations evolve the schema. For a DB2 portal where DBAs own the schema and change it through scripts, I'd use database-first scaffolding. For a new service where the team owns the schema, Code First with migrations works well.",
h:"Database First = pehle table, phir classes. Code First = pehle classes, phir table. Kaun schema ka maalik hai — DBA ya developers — usi se decision hota hai.",
c:`# EF Core: generate classes from an existing database
dotnet ef dbcontext scaffold "<connection string>" <provider package> -o Models --schema APP

# Package Manager Console equivalent
Scaffold-DbContext "<connection string>" <provider package> -OutputDir Models`,
f:["What happens to your customisations when you re-scaffold? (Overwritten, so use partial classes.)","Can EF Core read an EDMX? (No.)"],
tip:"\"Who owns the schema?\" — yeh line bolna design maturity dikhata hai."},
{t:"What is DbContext, and what lifetime should it have in a web application?",s:0,
a:"DbContext represents a session with the database. It holds the connection, the change tracker and the model, and acts as a unit of work. In a web app it should be short-lived, one per request. In ASP.NET Core, AddDbContext registers it as scoped by default. It's not thread-safe, so it must never be a singleton or static, and you shouldn't run parallel queries on the same instance. In MVC 5 you'd create it per request through your DI container or a using block.",
h:"DbContext ek register jaisa hai jisme har change likha jaata hai. Har request ka apna register hona chahiye. Static banaoge to sab users ka data ek hi register mein mix hoga aur threading errors aayenge.",
c:`// ASP.NET Core
builder.Services.AddDbContext<PortalContext>(o => o.UseSqlServer(cs)); // scoped by default
// High-throughput option: context pooling (resets state between requests)
builder.Services.AddDbContextPool<PortalContext>(o => o.UseSqlServer(cs));
// For DB2, use the IBM EF Core provider's Use... extension instead of UseSqlServer`,
f:["What error do you get with concurrent use? (A second operation was started on this context instance...)","When do you use IDbContextFactory? (Blazor Server, background services.)"],
tip:"\"Scoped, not thread-safe\" — dono bolo. Static DbContext production bug ka common source hai."},
{t:"Explain the change tracker states and what SaveChanges does with them.",s:0,
a:"Every tracked entity has a state. Added means it'll be inserted, Modified means updated, Deleted means removed, Unchanged means nothing to do, and Detached means the context isn't tracking it. On SaveChanges, EF runs DetectChanges, generates the SQL for Added, Modified and Deleted entities in dependency order, wraps them in a transaction by default, and then marks them Unchanged and reads back generated values like identity keys.",
h:"Change tracker ek checklist hai: kaun naya hai, kaun badla, kaun hatana hai. SaveChanges us checklist ko SQL mein badal ke ek transaction mein bhej deta hai.",
c:`var app = await db.Applications.FindAsync(id);       // Unchanged
app.Status = "APPROVED";                              // Modified (after DetectChanges)
db.Payments.Add(new Payment { AppId = id, Amount = 500m }); // Added
Console.WriteLine(db.Entry(app).State);               // Modified
await db.SaveChangesAsync();                          // UPDATE + INSERT in one transaction`,
f:["What does Attach do? (Starts tracking as Unchanged.)","Does EF update all columns? (No, only modified properties for tracked entities; Update() marks all as modified.)"],
tip:"Paanchon states ka naam aur \"default transaction\" bolna zaroori hai."},
{t:"How do migrations work? How do you add, apply and roll back one in EF6 and EF Core?",s:0,
a:"A migration is a class with Up and Down methods plus a model snapshot. In EF6 you run Enable-Migrations once, then Add-Migration and Update-Database, and roll back with Update-Database -TargetMigration pointing to an earlier migration. In EF Core you use dotnet ef migrations add and dotnet ef database update, and roll back by running database update with the earlier migration's name. migrations remove deletes the last migration only if it hasn't been applied. Applied migrations are recorded in a history table: __MigrationHistory in EF6 and __EFMigrationsHistory in EF Core.",
h:"Migration = database ke liye Git commit. Up() aage le jaata hai, Down() peeche. History table yaad rakhta hai kaun-kaun si migration lag chuki hai.",
c:`# EF Core CLI
dotnet ef migrations add AddRemarksToApplication
dotnet ef database update
dotnet ef database update InitialCreate        # roll back to this one
dotnet ef migrations remove                    # only if not applied

# EF6 Package Manager Console
Add-Migration AddRemarksToApplication
Update-Database
Update-Database -TargetMigration:InitialCreate`,
f:["Can you roll back to an empty database? (EF Core: database update 0; EF6: -TargetMigration:$InitialDatabase.)","Why review the generated migration? (It can drop/recreate columns and lose data on renames.)"],
tip:"EF6 aur EF Core dono ke commands alag-alag bolna precise lagta hai. History table ke naam bonus hain."},
{t:"How do you deploy migrations to production when DBAs must review every DB2 change?",s:1,
a:"I don't run Update-Database or automatic migrations against production. I generate a SQL script from the migrations, ideally idempotent so it checks the history table and can be rerun safely, and give it to the DBA for review, adjustments like tablespaces or grants, and execution in the change window. In EF Core that's dotnet ef migrations script --idempotent, or a range from one migration to another. In EF6 it's Update-Database -Script with source and target migrations. I also keep the Down script or a rollback plan ready.",
h:"Production mein app khud schema nahi badlega. Script banao, DBA review kare, change window mein chalaye. Idempotent script dobara chalane pe bhi safe rehti hai.",
c:`# EF Core: script everything not yet applied, safe to rerun
dotnet ef migrations script --idempotent -o deploy.sql

# Only the delta between two migrations
dotnet ef migrations script AddPayment AddRemarksToApplication -o delta.sql

# EF6
Update-Database -Script -SourceMigration:AddPayment -TargetMigration:AddRemarks`,
f:["What are migration bundles? (EF Core 6+: a self-contained executable that applies migrations.)","Does the IBM provider support every migration operation? (Check; some operations may need manual SQL.)"],
tip:"Government/DB2 environment mein \"DBA reviewed script\" process jaanna practical experience dikhata hai."},
{t:"How do you seed reference data in EF6 and EF Core?",s:0,
a:"In EF6 Code First, the migrations Configuration class has a Seed method that runs after every Update-Database, so you write it with AddOrUpdate to stay idempotent. In EF Core, HasData in OnModelCreating puts the seed rows into migrations as inserts, updates and deletes, but you must provide key values and it suits static lookup data such as statuses or districts. EF Core 9 also added UseSeeding and UseAsyncSeeding for custom seeding logic. Large or environment-specific data is better handled by scripts.",
h:"Seed = shuru ka zaroori data, jaise status list ya districts. EF6 mein Seed() har update pe chalta hai, isliye AddOrUpdate. EF Core mein HasData migration ka hissa ban jaata hai, keys khud deni padti hain.",
c:`// EF Core
modelBuilder.Entity<AppStatus>().HasData(
    new AppStatus { Code = "SUBMITTED", Label = "Submitted" },
    new AppStatus { Code = "APPROVED",  Label = "Approved" });

// EF6: Migrations/Configuration.cs
protected override void Seed(PortalContext ctx)
{
    ctx.Statuses.AddOrUpdate(s => s.Code,
        new AppStatus { Code = "SUBMITTED", Label = "Submitted" });
}`,
f:["Why can't HasData use generated keys? (The migration needs deterministic values to diff.)","Where would you seed test users? (Not in migrations; a dev-only seeding step.)"],
tip:"EF6 Seed har baar chalta hai — isliye AddOrUpdate. Yeh detail bahut log nahi jaante."},
{t:"How do you run raw SQL in EF6 vs EF Core, and how do you keep it safe from SQL injection?",s:0,
a:"In EF6 you use Database.SqlQuery of T for queries and Database.ExecuteSqlCommand for commands, always passing parameters. In EF Core, FromSqlRaw and FromSqlInterpolated return entities from a DbSet and can be composed with LINQ, and ExecuteSqlRaw or ExecuteSqlInterpolated run commands. EF Core 7 added FromSql and EF Core 8 added SqlQuery for unmapped types. The interpolated versions turn each placeholder into a DbParameter, so they're safe. FromSqlRaw with string concatenation is not.",
h:"Interpolated version mein {value} parameter ban jaata hai, isliye safe. Raw version mein tumne string jodi to SQL injection ka darwaza khula. Raw use karo to placeholders aur parameters ke saath.",
c:`// EF Core: safe, becomes a parameter
var list = db.Applications
    .FromSqlInterpolated($"SELECT * FROM APP.APPLICATION WHERE STATUS = {status}")
    .Where(a => a.DistrictId == districtId)     // composed in SQL
    .ToList();

// UNSAFE: user input concatenated
db.Applications.FromSqlRaw("SELECT * FROM APP.APPLICATION WHERE STATUS = '" + status + "'");

// EF6
var rows = ctx.Database.SqlQuery<AppDto>(
    "SELECT APP_ID, STATUS FROM APP.APPLICATION WHERE STATUS = @p0", status).ToList();`,
f:["Why does passing an interpolated string to FromSqlRaw still work safely? (It doesn't; a pre-built string loses parameterisation. Use the Interpolated method.)","Can FromSqlRaw be composed? (Yes if the SQL is composable; a CALL usually isn't.)"],
tip:"FromSqlInterpolated vs FromSqlRaw + concatenation — yeh security wala fark clearly bolo."},
{t:"How do you map stored procedures in EF6 and EF Core?",s:0,
a:"In EF6 Database First, you import a procedure as a function import in the EDMX and call it as a method on the context. In EF6 Code First, MapToStoredProcedures makes inserts, updates and deletes for an entity go through procedures. In EF Core, you call query procedures with FromSql or SqlQuery and command procedures with ExecuteSql, and since EF Core 7 you can map an entity's inserts, updates and deletes to procedures with InsertUsingStoredProcedure, UpdateUsingStoredProcedure and DeleteUsingStoredProcedure. Provider support for those mappings varies, so with DB2 I'd verify first.",
h:"EF6 EDMX mein procedure ko \"function import\" bana ke method jaisa bulate the. EF Core mein seedha raw SQL se call karo, ya EF Core 7+ mein CUD operations ko procedures pe map kar sakte ho.",
c:`// EF6 Code First
modelBuilder.Entity<Payment>().MapToStoredProcedures();

// EF Core 7+
modelBuilder.Entity<Payment>()
    .InsertUsingStoredProcedure("SP_PAYMENT_INSERT", sp =>
    {
        sp.HasParameter(p => p.AppId);
        sp.HasParameter(p => p.Amount);
        sp.HasParameter(p => p.PaymentId, pb => pb.IsOutput());
    });`,
f:["Can a procedure result be composed with Where? (Usually not; EF runs it as-is and filters in memory if you continue.)","How do you return OUT values? (Output DbParameters, read after execution.)"],
tip:"Version (EF Core 7) ke saath answer do. DB2 provider support verify karna honest caveat hai."},
{t:"What caveats do you expect when using Entity Framework with DB2?",s:1,
a:"IBM ships its own EF providers, and their versions lag behind and must match the EF version you use, which can block upgrades. Some LINQ queries may not translate, or translate into inefficient SQL, so I check the generated SQL. Migration support can be incomplete, for example certain alter operations. Identifier casing matters, since DB2 folds unquoted names to upper case, so mapping table and column names explicitly avoids surprises. Connecting to z/OS or IBM i may need a DB2 Connect license. Because of this, many teams use EF for simple CRUD and procedures or Dapper for heavy queries.",
h:"DB2 + EF chal jaata hai, lekin har EF version ka DB2 provider turant nahi aata. Generated SQL dekhte raho, naam upper-case mein explicitly map karo, aur complex cheezein procedures se karo.",
c:`modelBuilder.HasDefaultSchema("APP");
modelBuilder.Entity<Application>(e =>
{
    e.ToTable("APPLICATION");
    e.Property(x => x.AppId).HasColumnName("APP_ID");
    e.Property(x => x.Status).HasColumnName("STATUS").HasMaxLength(20);
});`,
f:["How do you see EF's generated SQL? (LogTo / logging in EF Core, Database.Log in EF6, ToQueryString().)","Would you pick Dapper instead? (For procedure-heavy DB2 apps, often yes.)"],
tip:"Honest trade-off answer do — \"EF sab kuch kar dega\" bolna DB2 context mein naive lagta hai."},
{t:"Why might SaveChanges insert duplicate child rows when you attach a disconnected object graph?",s:1,
a:"When you call Add on a graph, EF marks every untracked entity in that graph as Added, including existing related entities such as a District or Applicant that only came back from the client. So it tries to insert them again, causing duplicates or a key violation. The fix is to set only the foreign key value instead of attaching the navigation object, or attach the existing entities as Unchanged before adding the new one. In EF Core, Update and Attach use key values to decide between Added and Modified for generated keys.",
h:"Naye application ke saath purana District object bhi chipka tha. Add() ne sabko \"naya\" samjha aur district dobara insert karne chala. Sirf DistrictId set karo, poora object nahi.",
c:`// Problem
var app = new Application { District = districtFromClient };   // existing district
db.Applications.Add(app);   // District also marked Added

// Fix 1: use the FK only
var app2 = new Application { DistrictId = districtFromClient.DistrictId };

// Fix 2: attach existing entity first
db.Attach(districtFromClient);          // Unchanged
db.Applications.Add(new Application { District = districtFromClient });`,
f:["What does TrackGraph do in EF Core? (Lets you decide each entity's state in a graph.)","Why keep FK properties on entities? (Makes disconnected updates simpler.)"],
tip:"Disconnected scenario (web/API) mein graph states ka samajh — yeh real-world bug hai, interviewers ise pasand karte hain."},
{t:"A teammate's migration renamed a property and production lost a column's data. What went wrong and how do you prevent it?",s:1,
a:"EF can't always tell a rename from a drop plus an add. If the property was renamed and the column mapping changed, the scaffolded migration may contain DropColumn and AddColumn, which loses the data. EF Core often detects simple renames, but not always. Prevention: always review the migration code and the SQL script, replace drop-and-add with RenameColumn by hand, or keep the old column name with HasColumnName. In the pipeline, a DBA review of the script and a backup before applying changes are the safety net.",
h:"EF ko lagaa purana column hatao, naya banao — data gaya. Migration file hamesha padho; rename ho to RenameColumn likho. Production se pehle backup aur script review zaroori.",
c:`// Generated (dangerous)
migrationBuilder.DropColumn(name: "REMARK", table: "APPLICATION");
migrationBuilder.AddColumn<string>(name: "REMARKS", table: "APPLICATION", maxLength: 500, nullable: true);

// Fixed by hand
migrationBuilder.RenameColumn(name: "REMARK", table: "APPLICATION", newName: "REMARKS");`,
f:["Does DB2 LUW support RENAME COLUMN? (Yes, ALTER TABLE ... RENAME COLUMN in recent versions; verify for your version.)","How would you recover? (Restore from backup or point-in-time recovery into a side table.)"],
tip:"\"Review the migration before applying\" — yeh habit wala answer interviewer sunna chahta hai."},
{t:"Your Update-Database or database update says the model has pending changes, or the migration fails halfway on DB2. How do you troubleshoot?",s:1,
a:"Pending model changes means the current model doesn't match the last snapshot, so someone changed entities without adding a migration, and I add one or revert the change. For a half-applied migration I check the history table to see whether it was recorded, then inspect the database to see which statements ran. DB2 runs DDL transactionally on LUW, but some operations, such as those that put a table into reorg-pending state, need a REORG before further changes. I fix the state manually or with a corrective migration, never by editing an already applied migration.",
h:"Pehle dekho history table mein migration likhi hai ya nahi, phir DB mein kya bana. Applied migration ko edit mat karo, naya corrective migration banao. DB2 mein kuch ALTERs ke baad REORG zaroori hota hai.",
c:`-- DB2: what EF thinks is applied
SELECT "MigrationId", "ProductVersion" FROM "__EFMigrationsHistory";

-- Table in reorg-pending state after certain ALTERs (SQL0668N reason 7)
CALL SYSPROC.ADMIN_CMD('REORG TABLE APP.APPLICATION');`,
f:["Why are the history table columns quoted? (EF creates them mixed-case; DB2 needs quotes for that.)","Should the app call Migrate() on startup in production? (Usually no; multiple instances and permissions issues.)"],
tip:"Applied migration edit karna sabse badi galti hai. DB2 REORG-pending ka mention bonus hai, lekin sure na ho to version-check bolke chhodo."},
{t:"When would you choose EF over plain ADO.NET or Dapper for a DB2 portal, and vice versa?",s:1,
a:"EF fits CRUD-heavy screens with straightforward relationships, where change tracking, LINQ and migrations save a lot of code. Plain ADO.NET or Dapper fits procedure-heavy systems, complex reporting SQL, bulk operations, and cases where the DB2 provider for EF lags or translates queries poorly. Dapper gives most of ADO.NET's control with much less mapping code. In practice I'd mix them: EF for typical module CRUD and Dapper or ADO.NET for reports and existing stored procedures, sharing the same connection string and conventions.",
h:"EF = productivity, simple CRUD ke liye best. Dapper/ADO.NET = control, reports aur procedures ke liye best. Real projects mein dono saath chalte hain, ek pe zid mat karo.",
f:["Can EF and Dapper share a transaction? (Yes, using the same DbConnection and DbTransaction.)","What does Dapper not do? (Change tracking, migrations, LINQ.)"],
tip:"\"It depends\" ke baad clear criteria do. Ek tool ka andh-bhakt dikhna weak lagta hai."},
{t:"What are shadow properties and global query filters in EF Core, and where would you use them?",s:0,
a:"A shadow property exists in the EF model and the database but not on the C# class, for example CreatedBy or LastUpdated, set in SaveChanges and read with EF.Property. A global query filter is a predicate applied automatically to every query for an entity type, which is ideal for soft delete with IsDeleted or for multi-tenant filtering by department. You can bypass it with IgnoreQueryFilters for admin screens. Both are EF Core features that EF6 doesn't have built in.",
h:"Shadow property = column jo DB mein hai lekin class mein nahi dikhta (audit fields). Global filter = har query mein apne aap lagne wali WHERE condition, jaise IsDeleted = false.",
c:`modelBuilder.Entity<Application>().Property<DateTime>("LAST_UPDATED");
modelBuilder.Entity<Application>().HasQueryFilter(a => !a.IsDeleted);

// set the shadow value
db.Entry(app).Property("LAST_UPDATED").CurrentValue = DateTime.UtcNow;

// admin screen
var all = db.Applications.IgnoreQueryFilters().ToList();`,
f:["Does a global filter apply to Include? (Yes, to the included entity type too.)","Risk of global filters? (Hidden rows surprise people; required navigation + filter can drop parents.)"],
tip:"Soft delete use-case ke saath batao (Day 25 S50 se link). EF6 mein built-in nahi tha — yeh mention karo."},
{t:"How do you log and inspect the SQL that EF generates?",s:0,
a:"In EF Core I use simple logging with LogTo, or the standard ILogger categories through the host, and ToQueryString on an IQueryable shows the SQL without running it. EnableSensitiveDataLogging adds parameter values, but only in development. In EF6 I set Database.Log to a delegate, or use an interceptor. On the database side I can use DB2 monitoring, like the package cache, to see actual statements and their cost. I check the SQL whenever a LINQ query is slow or looks complex.",
h:"EF ka SQL dekhna aadat honi chahiye — jaise translator ki baat ka recording sunna. ToQueryString() bina chalaaye SQL dikha deta hai. Sensitive data logging sirf dev mein.",
c:`// EF Core
optionsBuilder.LogTo(Console.WriteLine, LogLevel.Information)
              .EnableSensitiveDataLogging();          // dev only
var sql = db.Applications.Where(a => a.Status == "PENDING").ToQueryString();

// EF6
ctx.Database.Log = s => System.Diagnostics.Debug.WriteLine(s);`,
f:["Why not enable sensitive data logging in production? (It logs parameter values such as personal data.)","What is a DbCommandInterceptor? (Hooks into command execution for logging or tweaks.)"],
tip:"ToQueryString aur Database.Log — dono EF versions ka tareeka bolo."}
],
coding:[
{t:"C45 · Code First model with Fluent API config (keys, lengths, relationships)",p:"Model <code>Applicant</code> (1) → <code>Application</code> (many) → <code>Payment</code> (many) for EF Core using the Fluent API only (no attributes). Requirements: DB2 schema <code>APP</code>, upper-case table/column names, identity keys, required name max 100, status max 20, money as <code>DECIMAL(10,2)</code>, unique <code>GATEWAY_REF</code>, an index on <code>(DISTRICT_ID, STATUS)</code>, and no cascade delete from Application to Payment.",hint:"IEntityTypeConfiguration&lt;T&gt; classes banao, HasOne/WithMany/HasForeignKey, OnDelete(DeleteBehavior.Restrict). Column names explicitly map karo.",
sol:{code:`public class Applicant
{
    public int ApplicantId { get; set; }
    public string FullName { get; set; } = "";
    public string? Mobile { get; set; }
    public List<Application> Applications { get; set; } = new();
}
public class Application
{
    public int AppId { get; set; }
    public int ApplicantId { get; set; }
    public Applicant Applicant { get; set; } = null!;
    public int DistrictId { get; set; }
    public string Status { get; set; } = "SUBMITTED";
    public DateTime SubmittedOn { get; set; }
    public List<Payment> Payments { get; set; } = new();
}
public class Payment
{
    public int PaymentId { get; set; }
    public int AppId { get; set; }
    public Application Application { get; set; } = null!;
    public decimal Amount { get; set; }
    public string GatewayRef { get; set; } = "";
}

public class ApplicationConfig : IEntityTypeConfiguration<Application>
{
    public void Configure(EntityTypeBuilder<Application> e)
    {
        e.ToTable("APPLICATION");
        e.HasKey(x => x.AppId);
        e.Property(x => x.AppId).HasColumnName("APP_ID").ValueGeneratedOnAdd();
        e.Property(x => x.ApplicantId).HasColumnName("APPLICANT_ID");
        e.Property(x => x.DistrictId).HasColumnName("DISTRICT_ID");
        e.Property(x => x.Status).HasColumnName("STATUS").HasMaxLength(20).IsRequired();
        e.Property(x => x.SubmittedOn).HasColumnName("SUBMITTED_ON");
        e.HasIndex(x => new { x.DistrictId, x.Status }).HasDatabaseName("IX_APP_DIST_STATUS");

        e.HasOne(x => x.Applicant).WithMany(a => a.Applications)
         .HasForeignKey(x => x.ApplicantId).OnDelete(DeleteBehavior.Restrict);
        e.HasMany(x => x.Payments).WithOne(p => p.Application)
         .HasForeignKey(p => p.AppId).OnDelete(DeleteBehavior.Restrict);
    }
}
public class ApplicantConfig : IEntityTypeConfiguration<Applicant>
{
    public void Configure(EntityTypeBuilder<Applicant> e)
    {
        e.ToTable("APPLICANT");
        e.HasKey(x => x.ApplicantId);
        e.Property(x => x.ApplicantId).HasColumnName("APPLICANT_ID").ValueGeneratedOnAdd();
        e.Property(x => x.FullName).HasColumnName("FULL_NAME").HasMaxLength(100).IsRequired();
        e.Property(x => x.Mobile).HasColumnName("MOBILE").HasMaxLength(15);
    }
}
public class PaymentConfig : IEntityTypeConfiguration<Payment>
{
    public void Configure(EntityTypeBuilder<Payment> e)
    {
        e.ToTable("PAYMENT");
        e.HasKey(x => x.PaymentId);
        e.Property(x => x.PaymentId).HasColumnName("PAYMENT_ID").ValueGeneratedOnAdd();
        e.Property(x => x.AppId).HasColumnName("APP_ID");
        e.Property(x => x.Amount).HasColumnName("AMOUNT").HasPrecision(10, 2);
        e.Property(x => x.GatewayRef).HasColumnName("GATEWAY_REF").HasMaxLength(40).IsRequired();
        e.HasIndex(x => x.GatewayRef).IsUnique();
    }
}

public class PortalContext : DbContext
{
    public PortalContext(DbContextOptions<PortalContext> o) : base(o) { }
    public DbSet<Applicant> Applicants => Set<Applicant>();
    public DbSet<Application> Applications => Set<Application>();
    public DbSet<Payment> Payments => Set<Payment>();

    protected override void OnModelCreating(ModelBuilder mb)
    {
        mb.HasDefaultSchema("APP");
        mb.ApplyConfigurationsFromAssembly(typeof(PortalContext).Assembly);
    }
}`,expl:"<p><b>Complexity:</b> configuration only; the model is built once per context type and cached.</p><p><b>Common mistakes:</b> leaving cascade delete on (deleting an application silently deletes payments — bad for audit), not setting <code>HasPrecision</code> on decimals (provider default may not be (10,2)), relying on convention names that don't match upper-case DB2 objects, and putting all config in one giant <code>OnModelCreating</code>.</p><p><b>How to present:</b> \"Entities stay clean POCOs; each has a configuration class. I map names explicitly for DB2, set lengths and precision, define relationships with FKs, and restrict deletes for financial data.\" Notes: <code>HasPrecision</code> is EF Core 5+; nullable reference types (<code>string?</code>) need C# 8+. In EF6 the equivalent is <code>EntityTypeConfiguration&lt;T&gt;</code> with <code>HasRequired/WithMany</code> and <code>WillCascadeOnDelete(false)</code>.</p><p class=\"note\">Hinglish: Har entity ki config alag class mein. DB2 ke upper-case naam khud map karo, paise ke liye precision do, aur payment pe cascade delete band rakho.</p>"}},
{t:"C46 · Calling a stored procedure from EF Core safely with parameters",p:"From EF Core, (1) call <code>APP.SP_GET_APPLICATIONS</code> to get rows into a DTO, and (2) call <code>APP.SP_APPROVE_APPLICATION(IN P_APP_ID, IN P_OFFICER, OUT P_RESULT)</code> and read the OUT value. Show the safe way and point out the unsafe way.",hint:"Query ke liye SqlQuery&lt;T&gt; (EF Core 8+) ya FromSql on a keyless entity. Command + OUT ke liye DbParameter banao aur ExecuteSqlRaw. String concatenation kabhi nahi.",
sol:{code:`public class ApplicationRow       // unmapped DTO
{
    public int AppId { get; set; }
    public string ApplicantName { get; set; } = "";
    public string Status { get; set; } = "";
}

// (1) Query: EF Core 8+ SqlQuery for unmapped types; column names must match properties
//     (alias them in the procedure, or use a keyless entity with FromSql on older versions).
//     Plain values become parameters; a DbParameter object is passed through as-is.
public async Task<(List<ApplicationRow>, int)> GetAsync(int districtId, string? status)
{
    var pTotal = new DB2Parameter("P_TOTAL", DB2Type.Integer) { Direction = ParameterDirection.Output };
    var rows = await _db.Database
        .SqlQuery<ApplicationRow>($"CALL APP.SP_GET_APPLICATIONS({districtId}, {status}, {pTotal})")
        .ToListAsync();   // don't add Where(): a CALL can't be wrapped in a subquery
    int total = pTotal.Value == DBNull.Value ? 0 : Convert.ToInt32(pTotal.Value);
    return (rows, total);
}

// (2) Command with OUT parameter (use your provider's parameter type, e.g. DB2Parameter)
public async Task<string> ApproveAsync(int appId, string officer)
{
    var pId = new DB2Parameter("P_APP_ID", DB2Type.Integer) { Value = appId };
    var pOfficer = new DB2Parameter("P_OFFICER", DB2Type.VarChar, 50) { Value = officer };
    var pResult = new DB2Parameter("P_RESULT", DB2Type.VarChar, 30)
                  { Direction = ParameterDirection.Output };

    await _db.Database.ExecuteSqlRawAsync(
        "CALL APP.SP_APPROVE_APPLICATION(?, ?, ?)", pId, pOfficer, pResult);

    return pResult.Value == DBNull.Value ? "UNKNOWN" : (string)pResult.Value;
}

// UNSAFE - never do this
// _db.Database.ExecuteSqlRaw("CALL APP.SP_APPROVE_APPLICATION(" + appId + ", '" + officer + "', ?)");`,expl:"<p><b>Complexity:</b> one round trip per call.</p><p><b>Common mistakes:</b> concatenating input into <code>FromSqlRaw</code>/<code>ExecuteSqlRaw</code> (SQL injection), calling <code>.Where()</code> after a CALL (EF tries to wrap it as a subquery and fails, or you filter in memory), DTO property names not matching result column names, missing <code>Size</code> on the OUT VARCHAR, and assuming every provider binds OUT parameters through EF the same way.</p><p><b>How to present:</b> \"For results I use the interpolated APIs, so every value becomes a parameter. For OUT parameters I create provider parameters explicitly with Direction Output and pass them to ExecuteSqlRaw, then read Value.\" Version notes: <code>FromSqlRaw/FromSqlInterpolated</code> EF Core 3.0+, <code>FromSql</code> EF Core 7+, <code>SqlQuery&lt;T&gt;</code> for unmapped types EF Core 8+. With DB2, check how the IBM EF Core provider expects parameter markers (<code>?</code> vs named) for your version. In EF6 use <code>Database.SqlQuery&lt;T&gt;</code> and <code>ExecuteSqlCommand</code> with parameters.</p><p class=\"note\">Hinglish: Interpolated API mein har {value} parameter ban jaata hai — safe. OUT ke liye khud DbParameter banao, Direction Output do, call ke baad Value padho. String jodna = SQL injection.</p>"}}],
sql:{schema:`-- DB2 LUW (tables EF would manage for C45)
CREATE TABLE APP.APPLICANT (
  APPLICANT_ID INTEGER NOT NULL GENERATED BY DEFAULT AS IDENTITY,
  FULL_NAME    VARCHAR(100) NOT NULL,
  MOBILE       VARCHAR(15),
  CONSTRAINT PK_APPLICANT PRIMARY KEY (APPLICANT_ID)
);
CREATE TABLE APP.APPLICATION (
  APP_ID       INTEGER NOT NULL GENERATED BY DEFAULT AS IDENTITY,
  APPLICANT_ID INTEGER NOT NULL,
  DISTRICT_ID  INTEGER NOT NULL,
  STATUS       VARCHAR(20) NOT NULL,
  SUBMITTED_ON TIMESTAMP NOT NULL,
  CONSTRAINT PK_APPLICATION PRIMARY KEY (APP_ID)
);
CREATE TABLE APP.PAYMENT (
  PAYMENT_ID   INTEGER NOT NULL GENERATED BY DEFAULT AS IDENTITY,
  APP_ID       INTEGER NOT NULL,
  AMOUNT       DECIMAL(10,2) NOT NULL,
  GATEWAY_REF  VARCHAR(40) NOT NULL,
  CONSTRAINT PK_PAYMENT PRIMARY KEY (PAYMENT_ID)
);`,
items:[
{t:"S45 · Generate the DDL a migration would create for the C45 model (DB2)",p:"Write the DB2 DDL that an initial migration for the C45 model should produce: tables, primary keys, identity columns, foreign keys with <b>no cascade</b>, the unique index on <code>GATEWAY_REF</code>, the composite index, and indexes on FK columns. Include the migration history insert.",
sol:{code:`-- DB2 LUW
CREATE TABLE APP.APPLICANT (
  APPLICANT_ID INTEGER NOT NULL GENERATED BY DEFAULT AS IDENTITY (START WITH 1 INCREMENT BY 1),
  FULL_NAME    VARCHAR(100) NOT NULL,
  MOBILE       VARCHAR(15),
  CONSTRAINT PK_APPLICANT PRIMARY KEY (APPLICANT_ID)
);

CREATE TABLE APP.APPLICATION (
  APP_ID       INTEGER NOT NULL GENERATED BY DEFAULT AS IDENTITY (START WITH 1 INCREMENT BY 1),
  APPLICANT_ID INTEGER NOT NULL,
  DISTRICT_ID  INTEGER NOT NULL,
  STATUS       VARCHAR(20) NOT NULL,
  SUBMITTED_ON TIMESTAMP NOT NULL,
  CONSTRAINT PK_APPLICATION PRIMARY KEY (APP_ID),
  CONSTRAINT FK_APPLICATION_APPLICANT FOREIGN KEY (APPLICANT_ID)
      REFERENCES APP.APPLICANT (APPLICANT_ID) ON DELETE RESTRICT
);

CREATE TABLE APP.PAYMENT (
  PAYMENT_ID   INTEGER NOT NULL GENERATED BY DEFAULT AS IDENTITY (START WITH 1 INCREMENT BY 1),
  APP_ID       INTEGER NOT NULL,
  AMOUNT       DECIMAL(10,2) NOT NULL,
  GATEWAY_REF  VARCHAR(40) NOT NULL,
  CONSTRAINT PK_PAYMENT PRIMARY KEY (PAYMENT_ID),
  CONSTRAINT FK_PAYMENT_APPLICATION FOREIGN KEY (APP_ID)
      REFERENCES APP.APPLICATION (APP_ID) ON DELETE RESTRICT
);

CREATE INDEX APP.IX_APPLICATION_APPLICANT_ID ON APP.APPLICATION (APPLICANT_ID);
CREATE INDEX APP.IX_APP_DIST_STATUS        ON APP.APPLICATION (DISTRICT_ID, STATUS);
CREATE INDEX APP.IX_PAYMENT_APP_ID         ON APP.PAYMENT (APP_ID);
CREATE UNIQUE INDEX APP.IX_PAYMENT_GATEWAY_REF ON APP.PAYMENT (GATEWAY_REF);

-- EF Core history (table and quoted mixed-case columns created by EF)
INSERT INTO "__EFMigrationsHistory" ("MigrationId", "ProductVersion")
VALUES ('20261202093000_InitialCreate', '<ef version>');`,expl:"<p><b>Approach:</b> one table per entity, PK constraints, FKs with <code>ON DELETE RESTRICT</code> (matches <code>DeleteBehavior.Restrict</code>; <code>NO ACTION</code> is DB2's default and behaves similarly except for check timing), and an index for every FK because DB2 does <b>not</b> create FK indexes automatically.</p><p><b>Identity:</b> <code>GENERATED BY DEFAULT</code> lets seed data (HasData) insert explicit keys; <code>GENERATED ALWAYS</code> would reject them. After explicit inserts, restart the identity (<code>ALTER TABLE … ALTER COLUMN … RESTART WITH n</code>) to avoid -803 duplicates.</p><p><b>Interview angle:</b> the exact DDL depends on the IBM EF provider version; always generate the script (<code>dotnet ef migrations script</code>) and review it rather than trusting it blindly.</p><p class=\"note\">Hinglish: DB2 FK pe index khud nahi banata — migration mein ya DBA script mein add karo. BY DEFAULT identity seed data ke liye zaroori hai.</p>"}},
{t:"S46 · Find orphan child rows after a failed migration (no matching parent)",p:"A migration that was supposed to add the FK from <code>PAYMENT.APP_ID</code> to <code>APPLICATION</code> failed with SQLCODE -667 because existing data violates it. Find the orphan payments, count them by APP_ID, and show a safe way to move them aside so the constraint can be added.",
sol:{code:`-- DB2: orphans with NOT EXISTS (NULL-safe and usually the best plan)
SELECT P.PAYMENT_ID, P.APP_ID, P.AMOUNT, P.GATEWAY_REF
FROM APP.PAYMENT P
WHERE P.APP_ID IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM APP.APPLICATION A WHERE A.APP_ID = P.APP_ID)
ORDER BY P.APP_ID, P.PAYMENT_ID;

-- Same with LEFT JOIN ... IS NULL
SELECT P.APP_ID, COUNT(*) AS ORPHAN_COUNT, SUM(P.AMOUNT) AS ORPHAN_AMOUNT
FROM APP.PAYMENT P
LEFT JOIN APP.APPLICATION A ON A.APP_ID = P.APP_ID
WHERE A.APP_ID IS NULL AND P.APP_ID IS NOT NULL
GROUP BY P.APP_ID
ORDER BY ORPHAN_COUNT DESC;

-- Move aside (audit-friendly), then delete, in one unit of work
CREATE TABLE APP.PAYMENT_ORPHAN LIKE APP.PAYMENT;
INSERT INTO APP.PAYMENT_ORPHAN
SELECT P.* FROM APP.PAYMENT P
WHERE NOT EXISTS (SELECT 1 FROM APP.APPLICATION A WHERE A.APP_ID = P.APP_ID);
DELETE FROM APP.PAYMENT P
WHERE NOT EXISTS (SELECT 1 FROM APP.APPLICATION A WHERE A.APP_ID = P.APP_ID);
COMMIT;

ALTER TABLE APP.PAYMENT ADD CONSTRAINT FK_PAYMENT_APPLICATION
  FOREIGN KEY (APP_ID) REFERENCES APP.APPLICATION (APP_ID) ON DELETE RESTRICT;`,expl:"<p><b>Approach:</b> anti-join. <code>NOT EXISTS</code> is the safest; avoid <code>NOT IN (SELECT APP_ID …)</code> because a single NULL in the subquery makes it return no rows.</p><p><b>NULLs:</b> a NULL FK isn't an orphan (FKs allow NULL unless the column is NOT NULL), so it's excluded explicitly.</p><p><b>Index use:</b> the parent lookup uses the PK index on <code>APPLICATION.APP_ID</code>; an index on <code>PAYMENT.APP_ID</code> helps later.</p><p><b>Safety:</b> payments are financial data, so never just delete: copy to an orphan table, get business sign-off, and only then remove. An alternative is adding the FK <code>NOT ENFORCED</code> temporarily, but that hides the problem. In DB2, SQLCODE -667 means the FK can't be added because existing rows violate it.</p><p class=\"note\">Hinglish: Bina parent wale child = orphan. NOT EXISTS se dhundo, NOT IN se nahi (NULL trap). Payment data delete karne se pehle alag table mein backup lo.</p>"}}]},
yourTurn:["What are the five EntityState values, and which one does Attach set?","Which command generates an idempotent SQL script from EF Core migrations, and why would you use it?","Why is DbContext registered as scoped rather than singleton?","Is FromSqlRaw(\"... WHERE ID = \" + id) safe? What would you use instead?","Scenario: your team is on MVC 5 with EF6 Database First (EDMX) against DB2 and wants to move to .NET 8. Outline the data-access migration plan."],
yourTurnAns:["Added, Unchanged, Modified, Deleted and Detached. Attach marks the entity (and untracked reachable entities with set keys) as Unchanged.","dotnet ef migrations script --idempotent. The script checks the history table before each migration, so a DBA can review it and run it safely even if some migrations are already applied.","DbContext isn't thread-safe and holds a change tracker that should only contain one unit of work; a singleton would share tracked entities and connections across concurrent requests.","No, concatenation allows SQL injection. Use FromSqlInterpolated or FromSql with an interpolated string, or FromSqlRaw with placeholders and parameters.","EDMX isn't supported by EF Core, so scaffold a DbContext and entities from the DB2 schema with the IBM EF Core provider matching the target EF Core version, move procedure calls to FromSql/ExecuteSql, compare generated SQL and behaviour (lazy loading is off by default) with regression tests, and migrate module by module, keeping Dapper/ADO.NET for heavy procedures."],
revision:["EF6: mature, EDMX + Code First, maintenance mode; EF Core: rewrite for modern .NET, no EDMX, new features.","Database First when DBAs own the schema; Code First + migrations when the team owns it.","DbContext = unit of work, short-lived, scoped per request, not thread-safe.","States: Added, Unchanged, Modified, Deleted, Detached; SaveChanges runs in one transaction by default.","EF Core migrations: migrations add, database update, database update <earlier> to roll back, migrations remove only if unapplied.","Production: generate an idempotent script and let the DBA review it; always read generated migrations.","Seed: EF6 Seed() + AddOrUpdate; EF Core HasData (explicit keys) or UseSeeding (EF Core 9).","Raw SQL: SqlQuery/ExecuteSqlCommand (EF6), FromSqlInterpolated/ExecuteSqlInterpolated (EF Core) — never concatenate input.","EF with DB2: provider versions lag, verify LINQ translation, map upper-case names explicitly.","DB2 doesn't index foreign keys automatically; find orphans with NOT EXISTS, not NOT IN."]};
