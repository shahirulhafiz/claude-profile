// Std test fixture: one violation per department rule.
using System.Text;

namespace StdFixture
{
    class Violations
    {
        private int count;
        private static readonly int _cache = 1;
        private static readonly int Shared = 2;
        private const int maxItems = 3;

        internal static int counter(int x)
        {
            if (x < 0)
                return -x;
            var n = x.GetHashCode();
            System.Collections.Generic.List<int> list = new System.Collections.Generic.List<int>();
            list.Add(n);
                    return list.Count + _cache + Shared + maxItems;
        }

        internal async System.Threading.Tasks.Task<int> Load()
        {
            await System.Threading.Tasks.Task.Yield();
            return count;
        }
    }

    internal interface Repository
    {
    }
}
