export const P=[
{k:'order',t:'Order the async method',p:'Click the lines in the correct order to build a method that calls an API and calculates an order total.',
 lines:['public async Task<decimal> GetTotalAsync(string url) {','    var client = new HttpClient();','    var json = await client.GetStringAsync(url);','    var order = JsonConvert.DeserializeObject<Order>(json);','    var total = order.Items.Sum(i => i.Price);','    return total;','}'],
 e:'Each line depends on the previous one: the client is created before the request, the JSON is deserialized before summing, and the return comes last.'},
{k:'bug',t:'Find the bug',p:'This ASP.NET MVC 5 controller can deadlock under load. Click the offending line.',
 lines:['public ActionResult Index()','{','    var client = new HttpClient();','    var task = client.GetStringAsync(Url);','    var html = task.Result;','    return Content(html);','}'],a:4,
 e:'Calling .Result (or .Wait()) inside the ASP.NET SynchronizationContext blocks the request thread while the continuation waits for that same context. The fix is async Task<ActionResult> with await.'},
{k:'fill',t:'Complete the LINQ query',p:'Get the 5 most recent orders whose total is greater than 100.',
 parts:['var top = orders.',['Where','Select','Any'],'(o => o.Total > 100)\n    .',['Distinct','OrderByDescending','GroupBy'],'(o => o.Date)\n    .',['First','Skip','Take'],'(5)\n    .ToList();'],a:[0,1,2],
 e:'Where filters, OrderByDescending sorts newest first, and Take(5) keeps the first five results.'},
{k:'out',t:'Predict the output',p:'What does this code print to the console? Type the exact output with no spaces.',
 code:'var actions = new List<Action>();\nfor (int i = 0; i < 3; i++)\n    actions.Add(() => Console.Write(i));\nforeach (var a in actions) a();',a:'333',
 e:'The lambdas capture the variable i, not its value. By the time they run, the loop has finished and i is 3. Output: 333.'},
{k:'order',t:'Order the safe transaction',p:'Build an ADO.NET transaction flow that rolls back when a SQL error occurs.',
 lines:['SqlTransaction tx = conn.BeginTransaction();','try {','    cmd.Transaction = tx; cmd.ExecuteNonQuery();','    tx.Commit();','} catch (SqlException) {','    tx.Rollback();','}'],
 e:'Begin the transaction, execute inside the try, commit on success, and roll back in the catch block.'}
];
export const M=[
{t:'Entity Framework 6: N+1 queries',c:'foreach (var o in ctx.Orders.ToList())\n    Console.WriteLine(o.Customer.Name);',q:'With lazy loading enabled, this code runs an extra query for every order. What is the best fix?',
 o:['Add AsNoTracking() to the query','Use ctx.Orders.Include(o => o.Customer).ToList()','Call ToList() twice','Replace foreach with for'],a:1,
 e:'Include issues a JOIN and loads customers in a single query. AsNoTracking does not prevent lazy loading.'},
{t:'Dependency injection lifetimes',q:'A Singleton service receives a Scoped service (for example, a DbContext) through its constructor. What problem does this cause?',
 o:['None, the container creates a new instance every time','A captive dependency: the Scoped instance lives as long as the Singleton and is shared across requests','A compile-time error','The Singleton becomes Transient'],a:1,
 e:'The Scoped instance is captured by the Singleton, so it is not thread-safe and is never released when the request ends.'},
{t:'ConfigureAwait(false)',c:'var data = await repo.LoadAsync().ConfigureAwait(false);',q:'Why is ConfigureAwait(false) used in library code?',
 o:['To run the method synchronously','To avoid resuming on the original synchronization context, reducing the risk of deadlocks','To cancel the task on failure','To stop exceptions from propagating'],a:1,
 e:'It avoids resuming on the captured SynchronizationContext (UI or ASP.NET), which improves performance and prevents deadlocks.'},
{t:'SQL injection',c:'var sql = "SELECT * FROM Users WHERE Name = \'" + name + "\'";',q:'What is the primary defense against SQL injection here?',
 o:['Use Replace to escape single quotes','Validate only on the client with JavaScript','Use parameterized queries (SqlParameter)','Convert name to uppercase'],a:2,
 e:'Parameters keep data separate from SQL code. Manual escaping or client-side validation is not enough.'},
{t:'Struct vs. class',c:'struct P { public int X; }\nvar a = new P { X = 1 };\nvar b = a;\nb.X = 5;\nConsole.WriteLine(a.X);',q:'What does this code print?',
 o:['5','1','0','It does not compile'],a:1,
 e:'Structs are value types: b is a copy of a, so changing b.X does not affect a.X.'}
];
