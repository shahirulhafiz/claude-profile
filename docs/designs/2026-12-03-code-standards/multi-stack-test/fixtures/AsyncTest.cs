namespace StdFixture;

public class AsyncNaming
{
    public async System.Threading.Tasks.Task Adds()
    {
        await System.Threading.Tasks.Task.Yield();
    }
}
