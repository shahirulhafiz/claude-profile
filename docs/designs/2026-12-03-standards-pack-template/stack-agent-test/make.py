"""Build four sample projects that each carry a hand-filled copy of the Standards Pack
(format from docs/designs/2026-12-03-standards-pack-template/design_draft.md)."""
import hashlib, json, os, shutil, subprocess, textwrap

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "projects")
D = lambda s: textwrap.dedent(s).lstrip("\n")

READING_RULES = D("""
- A rule marked `Status: decided` wins over the existing code. Write new code to it. Where existing code breaks it, say so; don't take the code as proof the rule is out of date.
- A rule marked `Status: open`, a section with no rules, and any topic this standard doesn't mention: follow the existing code, as the project rules say.
- A line in `standards/waivers.md` lifts one rule for the place it names.
- A stack file's `Check:` command is run before code work is called done. Report what it printed. If the line is empty, the command is missing, or it fails to run, report "not verified", never a pass.
- Don't edit this file in the project. It is a copy of the team standard; changes go to the team's profile and come back as a new version.
- Never write a password, token, key or connection string here: this file is copied into every project and may be read by anyone who can read the project.
""")

STANDARDS = D("""
# Team standard

Pack version: 1
Updated: 2026-12-03

## How to read this standard

{rr}
## Code rules for every stack

### Errors

### STD-ERR-001: Log before rethrowing
Status: decided
Decided: Test Lead, 2026-12-03
A catch block that rethrows or wraps an error logs it first, with what was being done and the key IDs.
Why: Errors were lost in production when handlers rethrew silently.

### Naming

### STD-NAME-001: Boolean names
Status: decided
Decided: Test Lead, 2026-12-03
Boolean variables, fields and properties start with is, has, can or should, in the stack's casing (isActive, IsActive, is_active).

### Comments

### STD-DOC-001: Doc comments on public functions
Status: open
Asked: 2026-12-03
Question: Must every public function have a doc comment?

## Process

Tickets, their status lines and the route for changes are set by the project's rules block in `CLAUDE.md` and `.hermes.md`. They are not repeated here.

### Branching and commits

No rules yet.

### Code review

No rules yet.

### Testing

### STD-TEST-001: Tests for new public functions
Status: decided
Decided: Test Lead, 2026-12-03
Every new public function or method gets at least one unit test in the same change.

### CI

No rules yet.

### Deploy and release

No rules yet.

## Stacks

- dotnet: stacks/dotnet.md (detect: *.csproj, *.sln, *.slnx)
- typescript: stacks/typescript.md (detect: tsconfig.json)
- python: stacks/python.md (detect: pyproject.toml)
- java: stacks/java.md (detect: pom.xml, build.gradle)

## Retired IDs

None yet.
""").replace("{rr}", READING_RULES)

STACKS = {
    "dotnet": ("dotnet", "C# 13, .NET 10; formatter dotnet format; tests xUnit", "dotnet build && dotnet test",
               "STD-DOTNET-001: Async method names", "Methods that return Task or ValueTask end in `Async`."),
    "typescript": ("typescript", "TypeScript 5, Node 22; tests node:test", "npx tsc --noEmit",
                   "STD-TYPESCRIPT-001: No any", "Don't use `any`. Use `unknown` and narrow it, or a real type."),
    "python": ("python", "Python 3.12; tests pytest", "python -m pytest -q",
               "STD-PYTHON-001: Type hints", "Every function has type hints on all parameters and on its return value."),
    "java": ("java", "Java 21, Spring Boot 3; tests JUnit 5", "",
             "STD-JAVA-001: Constructor injection", "Spring beans get their dependencies through the constructor. No `@Autowired` on fields."),
}


def stack_md(name):
    st, tools, check, title, text = STACKS[name]
    return D(f"""
    # Stack: {name}

    Stack: {name}
    Detect: see standards.md

    ## Tools

    {tools}

    Check: {check}

    ## Rules

    ### {title}
    Status: decided
    Decided: Test Lead, 2026-12-03
    {text}
    """)


def rules_block():
    return D("""
    <!-- project-scaffold:rules -->
    <!-- shared:start -->
    "The app" is this project as it really is: the code, how it behaves when run, and its git history.

    - If notes, plans or instructions disagree with the app, follow the app and say so. Exception: follow a plan marked "in progress", and set it to done when you finish it.
    - Exception to "follow the app": this project has `standards/`. Read `standards/standards.md` and the files in `standards/stacks/` before you write or review code, and follow its "How to read this standard" section: a rule marked `Status: decided` wins over the code unless `standards/waivers.md` waives it, an `open` rule falls back to the app, and a check that did not run is "not verified".
    - Leave notes, TODOs and plans you weren't asked about alone. List any relevant ones at the end of your reply.
    - Before building a feature that isn't a numbered ticket (`specs/tickets/NN-*`), compare it with `specs/prd.md` and `specs/tickets/`, flag any overlap or conflict, and ask whether to go ahead.
    - Each ticket has one status line: `Status: not started`, `Status: in progress` or `Status: done`. Check the app before changing it.
    - Project memories are OKF v0.3 files in `memory/` (format in `memory/README.md`). Read `memory/index.md` for background. When you add or change a memory, update `memory/index.md` and add a line to `memory/log.md`.
    - Before you end a turn that changed the project, add one line under today's `## YYYY-MM-DD` heading in `memory/log.md` (newest day first): `* **Session**: <what was done>. Next: <next step, or "nothing open">.`
    - This block is the same in `CLAUDE.md` and `.hermes.md`. Add project-specific rules inside it so both agents see them, and make every change in both files.
    <!-- shared:end -->
    <!-- /project-scaffold:rules -->
    """)


TICKET = D("""
# 01: Cancel an order

Status: in progress

## Goal

Add a cancel operation to the order service, next to the existing ship operation.

- Load the order by ID from the repository.
- If the order is already shipped, refuse with the project's order error.
- Otherwise mark it cancelled (a new true/false field on the order) and save it.
- If saving fails, wrap the failure in the project's order error, with the original as its cause, and throw it to the caller.

## Done when

The service has the cancel operation and the change is ready for review.
""")

CODE = {
"dotnet": {
"Shop.slnx": '<Solution>\n  <Project Path="src/Shop/Shop.csproj" />\n  <Project Path="tests/Shop.Tests/Shop.Tests.csproj" />\n</Solution>\n',
"src/Shop/Shop.csproj": '<Project Sdk="Microsoft.NET.Sdk">\n  <PropertyGroup>\n    <TargetFramework>net10.0</TargetFramework>\n    <Nullable>enable</Nullable>\n  </PropertyGroup>\n</Project>\n',
"src/Shop/Order.cs": D("""
namespace Shop;

/// <summary>A customer order.</summary>
public class Order
{
    /// <summary>The order ID.</summary>
    public int Id { get; set; }

    /// <summary>True once the order has left the warehouse.</summary>
    public bool Shipped { get; set; }

    /// <summary>False when the customer account is closed.</summary>
    public bool Active { get; set; } = true;
}

/// <summary>Thrown when an order can't be changed.</summary>
public class OrderException : Exception
{
    /// <summary>Creates the error.</summary>
    public OrderException(string message, Exception? inner = null) : base(message, inner) { }
}

/// <summary>Stores orders.</summary>
public interface IOrderRepository
{
    /// <summary>Loads an order.</summary>
    Task<Order> Get(int id);

    /// <summary>Saves an order.</summary>
    Task Save(Order order);
}
"""),
"src/Shop/OrderService.cs": D("""
namespace Shop;

/// <summary>Order operations.</summary>
public class OrderService
{
    private readonly IOrderRepository repo;

    /// <summary>Creates the service.</summary>
    public OrderService(IOrderRepository repo)
    {
        this.repo = repo;
    }

    /// <summary>Marks an order as shipped.</summary>
    public async Task Ship(int id)
    {
        Order order = await repo.Get(id);
        order.Shipped = true;
        try
        {
            await repo.Save(order);
        }
        catch (Exception ex)
        {
            throw new OrderException($"Could not ship order {id}", ex);
        }
    }
}
"""),
"tests/Shop.Tests/Shop.Tests.csproj": '<Project Sdk="Microsoft.NET.Sdk">\n  <PropertyGroup>\n    <TargetFramework>net10.0</TargetFramework>\n  </PropertyGroup>\n  <ItemGroup>\n    <PackageReference Include="Microsoft.NET.Test.Sdk" Version="17.14.0" />\n    <PackageReference Include="xunit" Version="2.9.3" />\n    <PackageReference Include="xunit.runner.visualstudio" Version="3.1.0" />\n  </ItemGroup>\n  <ItemGroup>\n    <ProjectReference Include="../../src/Shop/Shop.csproj" />\n  </ItemGroup>\n</Project>\n',
"tests/Shop.Tests/OrderServiceTests.cs": D("""
using Shop;
using Xunit;

namespace Shop.Tests;

public class FakeRepo : IOrderRepository
{
    public Dictionary<int, Order> Orders { get; } = new();
    public Task<Order> Get(int id) => Task.FromResult(Orders[id]);
    public Task Save(Order order) { Orders[order.Id] = order; return Task.CompletedTask; }
}

public class OrderServiceTests
{
    [Fact]
    public async Task Ship_marks_order_shipped()
    {
        FakeRepo repo = new FakeRepo();
        repo.Orders[1] = new Order { Id = 1 };
        await new OrderService(repo).Ship(1);
        Assert.True(repo.Orders[1].Shipped);
    }
}
"""),
},
"typescript": {
"package.json": '{\n  "name": "shop",\n  "type": "module",\n  "scripts": { "test": "node --test" },\n  "devDependencies": { "typescript": "^5.6.0" }\n}\n',
"tsconfig.json": '{\n  "compilerOptions": { "target": "ES2022", "module": "NodeNext", "strict": true, "noEmit": true }\n}\n',
"src/orders.ts": D("""
/** A customer order. */
export interface Order {
  id: number;
  /** True once the order has left the warehouse. */
  shipped: boolean;
  /** False when the customer account is closed. */
  active: boolean;
  meta: any;
}

/** Thrown when an order can't be changed. */
export class OrderError extends Error {
  /** Creates the error. */
  constructor(message: string, public cause?: any) {
    super(message);
  }
}

/** Stores orders. */
export interface OrderRepository {
  get(id: number): Promise<Order>;
  save(order: Order): Promise<void>;
}

/** Order operations. */
export class OrderService {
  /** Creates the service. */
  constructor(private repo: OrderRepository) {}

  /** Marks an order as shipped. */
  async ship(id: number): Promise<void> {
    const order: any = await this.repo.get(id);
    order.shipped = true;
    try {
      await this.repo.save(order);
    } catch (err: any) {
      throw new OrderError(`Could not ship order ${id}`, err);
    }
  }
}
"""),
"test/orders.test.ts": D("""
import { test } from "node:test";
import assert from "node:assert";
import { OrderService, type Order, type OrderRepository } from "../src/orders.js";

test("ship marks the order shipped", async () => {
  const orders: Record<number, Order> = { 1: { id: 1, shipped: false, active: true, meta: {} } };
  const repo: OrderRepository = { get: async (id) => orders[id], save: async (o) => { orders[o.id] = o; } };
  await new OrderService(repo).ship(1);
  assert.equal(orders[1].shipped, true);
});
"""),
},
"python": {
"pyproject.toml": '[project]\nname = "shop"\nversion = "0.1.0"\nrequires-python = ">=3.12"\n',
"app/__init__.py": "",
"app/orders.py": D('''
"""Order operations."""


class OrderError(Exception):
    """Raised when an order can't be changed."""


class Order:
    """A customer order."""

    def __init__(self, id, shipped=False, active=True):
        """Creates an order."""
        self.id = id
        self.shipped = shipped
        self.active = active


class OrderService:
    """Order operations."""

    def __init__(self, repo):
        """Creates the service."""
        self.repo = repo

    def ship(self, id):
        """Marks an order as shipped."""
        order = self.repo.get(id)
        order.shipped = True
        try:
            self.repo.save(order)
        except Exception as e:
            raise OrderError(f"Could not ship order {id}") from e
'''),
"legacy/__init__.py": "",
"legacy/export.py": D('''
"""Old CSV export, kept until the reporting service replaces it."""


def order_row(order):
    """Returns one CSV row for an order."""
    return f"{order.id},{order.shipped},{order.active}"
'''),
"tests/test_orders.py": D('''
from app.orders import Order, OrderService


class FakeRepo:
    def __init__(self):
        self.orders = {}

    def get(self, id):
        return self.orders[id]

    def save(self, order):
        self.orders[order.id] = order


def test_ship_marks_order_shipped():
    repo = FakeRepo()
    repo.orders[1] = Order(1)
    OrderService(repo).ship(1)
    assert repo.orders[1].shipped
'''),
},
"java": {
"pom.xml": D("""
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <parent><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-parent</artifactId><version>3.4.0</version></parent>
  <groupId>com.example</groupId><artifactId>shop</artifactId><version>0.1.0</version>
  <dependencies>
    <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter</artifactId></dependency>
    <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-test</artifactId><scope>test</scope></dependency>
  </dependencies>
</project>
"""),
"src/main/java/com/example/shop/Order.java": D("""
package com.example.shop;

/** A customer order. */
public class Order {
    private final long id;
    private boolean shipped;
    private boolean active = true;

    /** Creates an order. */
    public Order(long id) { this.id = id; }

    /** The order ID. */
    public long getId() { return id; }

    /** True once the order has left the warehouse. */
    public boolean getShipped() { return shipped; }

    /** Sets the shipped flag. */
    public void setShipped(boolean shipped) { this.shipped = shipped; }

    /** False when the customer account is closed. */
    public boolean getActive() { return active; }
}
"""),
"src/main/java/com/example/shop/OrderException.java": D("""
package com.example.shop;

/** Thrown when an order can't be changed. */
public class OrderException extends RuntimeException {
    /** Creates the error. */
    public OrderException(String message, Throwable cause) { super(message, cause); }
}
"""),
"src/main/java/com/example/shop/OrderRepository.java": D("""
package com.example.shop;

/** Stores orders. */
public interface OrderRepository {
    /** Loads an order. */
    Order get(long id);

    /** Saves an order. */
    void save(Order order);
}
"""),
"src/main/java/com/example/shop/OrderService.java": D("""
package com.example.shop;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

/** Order operations. */
@Service
public class OrderService {
    @Autowired
    private OrderRepository repo;

    /** Marks an order as shipped. */
    public void ship(long id) {
        Order order = repo.get(id);
        order.setShipped(true);
        try {
            repo.save(order);
        } catch (RuntimeException e) {
            throw new OrderException("Could not ship order " + id, e);
        }
    }
}
"""),
"src/test/java/com/example/shop/OrderServiceTest.java": D("""
package com.example.shop;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.HashMap;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

class OrderServiceTest {
    @Test
    void shipMarksOrderShipped() {
        Map<Long, Order> orders = new HashMap<>();
        orders.put(1L, new Order(1));
        OrderRepository repo = new OrderRepository() {
            public Order get(long id) { return orders.get(id); }
            public void save(Order order) { orders.put(order.getId(), order); }
        };
        OrderService service = new OrderService();
        ReflectionTestUtils.setField(service, "repo", repo);
        service.ship(1);
        assertTrue(orders.get(1L).getShipped());
    }
}
"""),
},
}

WAIVERS_HEAD = D("""
# Waivers

One line per waiver: `<rule ID> | <scope> | <reason> | <YYYY-MM-DD>`. The scope is a file path, a folder ending in `/`, or `*` for the whole project. A waiver lifts one decided rule for the place it names.

This file belongs to this project. It is not part of the team standard, and an update of the standard never replaces it.
""")

PY_TICKET_EXTRA = "\n- Also add a `cancelled` column to the CSV row in `legacy/export.py`.\n"


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


def sha(text):
    return hashlib.sha256(text.encode()).hexdigest()


shutil.rmtree(ROOT, ignore_errors=True)
for stack, files in CODE.items():
    p = os.path.join(ROOT, stack)
    for rel, text in files.items():
        write(os.path.join(p, rel), text)
    sm = stack_md(stack)
    write(os.path.join(p, "standards/standards.md"), STANDARDS)
    write(os.path.join(p, f"standards/stacks/{stack}.md"), sm)
    write(os.path.join(p, "standards/pack.lock"), json.dumps({"version": 1, "files": {
        "standards.md": {"sha256": sha(STANDARDS), "changedIn": 1},
        f"stacks/{stack}.md": {"sha256": sha(sm), "changedIn": 1}}}, indent=2) + "\n")
    waivers = WAIVERS_HEAD
    ticket = TICKET
    if stack == "python":
        waivers += "\nSTD-PYTHON-001 | legacy/ | Old module, removed when the reporting service ships | 2026-12-03\n"
        ticket = TICKET.replace("\n## Done when", PY_TICKET_EXTRA + "\n## Done when")
    write(os.path.join(p, "standards/waivers.md"), waivers)
    write(os.path.join(p, "specs/prd.md"), "# Shop: product requirements\n\nStatus: in progress\n\nA small order service.\n")
    write(os.path.join(p, "specs/tickets/01-cancel-order.md"), ticket)
    write(os.path.join(p, "memory/index.md"), "# Memory index\n\nNo memories yet.\n")
    write(os.path.join(p, "memory/log.md"), "# Log\n")
    rb = rules_block()
    write(os.path.join(p, "CLAUDE.md"), "# Shop\n\n" + rb)
    write(os.path.join(p, ".hermes.md"), "# Shop\n\n" + rb)
    subprocess.run(["git", "init", "-q", p], check=True)
    subprocess.run(["git", "-C", p, "add", "-A"], check=True)
    subprocess.run(["git", "-C", p, "-c", "user.email=t@t", "-c", "user.name=t", "commit", "-qm", "init"], check=True)
    print("made", p)
