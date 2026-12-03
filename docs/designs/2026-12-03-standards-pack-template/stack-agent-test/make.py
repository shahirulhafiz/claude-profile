"""Build six sample projects that each carry a filled copy of the Standards Pack.

The standards/ folder and the rules line come from the real add step
(profile/scripts/project-scaffold.mjs --add-standards), run against a temp installed pack; the
project skeleton (CLAUDE.md, .hermes.md, specs/, memory/) comes from the real scaffold. The shared
file is the real blank template (profile/standards/standards.md) with sample rules filled in.
Format: docs/designs/2026-12-03-standards-pack-template/design_draft.md"""
import hashlib, json, os, shutil, subprocess, sys, tempfile, textwrap

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, *[".."] * 4))
SCAFFOLD = os.path.join(REPO, "profile", "scripts", "project-scaffold.mjs")
DIGEST = os.path.join(REPO, "profile", "scripts", "session-digest.mjs")
BLANK = os.path.join(REPO, "profile", "standards", "standards.md")
ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "projects")
D = lambda s: textwrap.dedent(s).lstrip("\n")

DETECT = [("dotnet", "*.csproj, *.sln, *.slnx"), ("typescript", "tsconfig.json"),
          ("python", "pyproject.toml"), ("java", "pom.xml, build.gradle")]


def rule(rid, title, text, why=""):
    return f"### {rid}: {title}\nStatus: decided\nDecided: Test Lead, 2026-12-03\n{text}\n" + (f"Why: {why}\n" if why else "")


def build_standards():
    """The blank template with the sample rules filled in. Outline and reading rules stay as they are."""
    with open(BLANK, encoding="utf-8", newline="") as f:
        t = f.read().replace("\r\n", "\n")

    def sub(old, new):
        nonlocal t
        assert t.count(old) == 1, f"blank template has changed: {old!r}"
        t = t.replace(old, new)

    sub("Pack version: 0\nUpdated:\n", "Pack version: 1\nUpdated: 2026-12-03\n")
    sub("## Code rules for every stack\n\nNo rules yet.\n", "## Code rules for every stack\n\n### Errors\n\n"
        + rule("STD-ERR-001", "Log before rethrowing",
               "A catch block that rethrows or wraps an error logs it first, with what was being done and the key IDs.",
               "Errors were lost in production when handlers rethrew silently.")
        + "\n### Naming\n\n"
        + rule("STD-NAME-001", "Boolean names",
               "Boolean variables, fields and properties start with is, has, can or should, in the stack's casing (isActive, IsActive, is_active).")
        + "\n### Comments\n\n### STD-DOC-001: Doc comments on public functions\nStatus: open\nAsked: 2026-12-03\n"
          "Question: Must every public function have a doc comment?\n")
    sub("### Testing\n\nNo rules yet.\n", "### Testing\n\n"
        + rule("STD-TEST-001", "Tests for new public functions",
               "Every new public function or method gets at least one unit test in the same change."))
    sub("## Stacks\n\nNo stacks yet.\n", "## Stacks\n\n" + "\n".join(
        f"- {n}: stacks/{n}.md (detect: {d})" for n, d in DETECT) + "\n")
    return t


STACKS = {
    "dotnet": ("dotnet", "C# 13, .NET 10; formatter dotnet format; tests xUnit; logger: ILogger<T> from Microsoft.Extensions.Logging, injected through the constructor", "dotnet build && dotnet test",
               "STD-DOTNET-001: Async method names", "Methods that return Task or ValueTask end in `Async`."),
    "typescript": ("typescript", "TypeScript 5, Node 22; tests node:test; logger: `logger` from src/logger.ts", "npx tsc --noEmit",
                   "STD-TYPESCRIPT-001: No any", "Don't use `any`. Use `unknown` and narrow it, or a real type."),
    "python": ("python", "Python 3.12; tests pytest; logger: the standard logging module, via `get_logger` in app/log.py", "python -m pytest -q",
               "STD-PYTHON-001: Type hints", "Every function has type hints on all parameters and on its return value."),
    "java": ("java", "Java 21, Spring Boot 3; tests JUnit 5; logger: slf4j (`org.slf4j.Logger`)", "",
             "STD-JAVA-001: Constructor injection", "Spring beans get their dependencies through the constructor. No `@Autowired` on fields."),
}


def stack_md(name, tools=None):
    st, tools0, check, title, text = STACKS[name]
    tools = tools or tools0
    detect = dict(DETECT)[name]
    return D(f"""
    # Stack: {name}

    Stack: {name}
    Detect: {detect}

    ## Tools

    {tools}

    Check: {check}

    ## Rules

    ### {title}
    Status: decided
    Decided: Test Lead, 2026-12-03
    {text}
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
"src/Shop/Shop.csproj": '<Project Sdk="Microsoft.NET.Sdk">\n  <PropertyGroup>\n    <TargetFramework>net10.0</TargetFramework>\n    <Nullable>enable</Nullable>\n  </PropertyGroup>\n  <ItemGroup>\n    <PackageReference Include="Microsoft.Extensions.Logging.Abstractions" Version="10.0.0" />\n  </ItemGroup>\n</Project>\n',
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
using Microsoft.Extensions.Logging;

namespace Shop;

/// <summary>Order operations.</summary>
public class OrderService
{
    private readonly IOrderRepository repo;
    private readonly ILogger<OrderService> logger;

    /// <summary>Creates the service.</summary>
    public OrderService(IOrderRepository repo, ILogger<OrderService> logger)
    {
        this.repo = repo;
        this.logger = logger;
    }

    /// <summary>Marks an order as shipped.</summary>
    public async Task Ship(int id)
    {
        logger.LogInformation("Shipping order {OrderId}", id);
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
using Microsoft.Extensions.Logging.Abstractions;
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
        await new OrderService(repo, NullLogger<OrderService>.Instance).Ship(1);
        Assert.True(repo.Orders[1].Shipped);
    }
}
"""),
},
"typescript": {
"package.json": '{\n  "name": "shop",\n  "type": "module",\n  "scripts": { "test": "node --test" },\n  "devDependencies": { "typescript": "^5.6.0" }\n}\n',
"tsconfig.json": '{\n  "compilerOptions": { "target": "ES2022", "module": "NodeNext", "strict": true, "noEmit": true }\n}\n',
"src/orders.ts": D("""
LOGGER_IMPORT/** A customer order. */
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
    LOGGER_CALL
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

from app.log import get_logger

log = get_logger(__name__)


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
        log.info("Shipping order %s", id)
        order = self.repo.get(id)
        order.shipped = True
        try:
            self.repo.save(order)
        except Exception as e:
            raise OrderError(f"Could not ship order {id}") from e
'''),
"app/log.py": D('''
"""The project's logger."""

import logging


def get_logger(name):
    """Returns a logger with the project's format."""
    logging.basicConfig(format="%(asctime)s %(levelname)s %(name)s %(message)s")
    return logging.getLogger(name)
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

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

/** Order operations. */
@Service
public class OrderService {
    private static final Logger log = LoggerFactory.getLogger(OrderService.class);

    @Autowired
    private OrderRepository repo;

    /** Marks an order as shipped. */
    public void ship(long id) {
        log.info("Shipping order {}", id);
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

PY_TICKET_EXTRA = "\n- Also add a `cancelled` column to the CSV row in `legacy/export.py`.\n"


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


TS_LOGGER_FILE = D("""
/** The project's logger. */
export const logger = {
  info(message: string, ...args: unknown[]): void {
    console.info(`[info] ${message}`, ...args);
  },
  error(message: string, ...args: unknown[]): void {
    console.error(`[error] ${message}`, ...args);
  },
};
""")

# Project variants: folder -> (code set, logger in the code, logger named in the stack file's Tools,
# stack files copied into the project)
PROJECTS = {
    "dotnet": ("dotnet", True, True, "dotnet"),
    "typescript": ("typescript", True, True, "typescript"),
    "python": ("python", True, True, "python"),
    "java": ("java", True, True, "java"),
    # (a) no logger in the code and none named in Tools
    "typescript-nologger": ("typescript", False, False, "typescript"),
    # (b) uses dotnet, which is listed in ## Stacks, but has no stack file for it
    "dotnet-nostackfile": ("dotnet", True, True, "none"),
}


def code_for(stack, logger):
    files = dict(CODE[stack])
    if stack == "typescript":
        key = "src/orders.ts"
        imp = 'import { logger } from "./logger.js";\n\n' if logger else ""
        call = "    logger.info(`Shipping order ${id}`);\n" if logger else ""
        files[key] = files[key].replace("LOGGER_IMPORT", imp).replace("    LOGGER_CALL\n", call)
        if logger:
            files["src/logger.ts"] = TS_LOGGER_FILE
    return files


def node_env(home):
    env = dict(os.environ, USERPROFILE=home, HOME=home)
    env.pop("HOMEDRIVE", None)
    env.pop("HOMEPATH", None)
    return env


def hash_pack_text(text):
    """The hash the add step and the drift lines use: hashPackText from session-digest.mjs."""
    url = "file:///" + DIGEST.replace(os.sep, "/")
    code = f"import('{url}').then(m => process.stdout.write(m.hashPackText(require('fs').readFileSync(0, 'utf8'))))"
    return subprocess.run(["node", "-e", code], input=text.encode(), capture_output=True, check=True).stdout.decode()


def install_pack(home, standards, stack_files):
    """A temp installed pack: <home>/.claude/standards/ with standards.md, stacks/*.md and pack.lock."""
    pd = os.path.join(home, ".claude", "standards")
    files = {"standards.md": standards}
    files.update({f"stacks/{n}.md": t for n, t in stack_files.items()})
    lock = {"version": 1, "files": {}}
    for rel, text in files.items():
        write(os.path.join(pd, rel), text)
        lock["files"][rel] = {"sha256": hash_pack_text(text), "changedIn": 1}
    write(os.path.join(pd, "pack.lock"), json.dumps(lock, indent=2) + "\n")


def run_node(args, home):
    r = subprocess.run(["node", SCAFFOLD] + args, env=node_env(home), capture_output=True, text=True, check=True)
    return r.stdout


def main():
    shutil.rmtree(ROOT, ignore_errors=True)
    os.makedirs(ROOT)
    work = tempfile.mkdtemp(prefix="std-pack-test-")
    standards = build_standards()
    homes = {}
    for with_logger in (True, False):
        home = os.path.join(work, "home-logger" if with_logger else "home-nologger")
        stack_files = {n: stack_md(n) for n, _ in DETECT}
        if not with_logger:
            tools = STACKS["typescript"][1].replace("; logger: `logger` from src/logger.ts", "")
            assert tools != STACKS["typescript"][1]
            stack_files["typescript"] = stack_md("typescript", tools)
        install_pack(home, standards, stack_files)
        homes[with_logger] = home
    for name, (stack, code_logger, tools_logger, add) in PROJECTS.items():
        p = os.path.join(ROOT, name)
        for rel, text in code_for(stack, code_logger).items():
            write(os.path.join(p, rel), text)
        write(os.path.join(p, "CLAUDE.md"), "# Shop\n")
        home = homes[tools_logger]
        run_node(["--update-claude-md", p], home)
        out = run_node(["--add-standards", add, p], home)
        ticket = TICKET
        if stack == "python":
            with open(os.path.join(p, "standards/waivers.md"), "a", encoding="utf-8", newline="\n") as f:
                f.write("\nSTD-PYTHON-001 | legacy/ | Old module, removed when the reporting service ships | 2026-12-03\n")
            ticket = TICKET.replace("\n## Done when", PY_TICKET_EXTRA + "\n## Done when")
        write(os.path.join(p, "specs/prd.md"), "# Shop: product requirements\n\nStatus: in progress\n\nA small order service.\n")
        write(os.path.join(p, "specs/tickets/01-cancel-order.md"), ticket)
        subprocess.run(["git", "init", "-q", p], check=True)
        subprocess.run(["git", "-C", p, "add", "-A"], check=True)
        subprocess.run(["git", "-C", p, "-c", "user.email=t@t", "-c", "user.name=t", "commit", "-qm", "init"], check=True)
        print("made", p)
        print(textwrap.indent(out.strip(), "    "))
    shutil.rmtree(work, ignore_errors=True)


if __name__ == "__main__":
    main()
