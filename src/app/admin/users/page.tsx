import { connectToDatabase } from "@/lib/mongodb";
import OrderModel from "@/models/Order";
import UserModel from "@/models/User";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  await connectToDatabase();

  const [users, orderCounts] = await Promise.all([
    UserModel.find()
      .sort({ createdAt: -1 })
      .select("name email role createdAt")
      .lean<
        {
          _id: unknown;
          name: string;
          email: string;
          role: "USER" | "ADMIN";
          createdAt?: Date;
        }[]
      >(),
    OrderModel.aggregate<{ _id: unknown; count: number }>([
      { $group: { _id: "$user", count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map(orderCounts.map((c) => [String(c._id), c.count]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Users</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Registered customer and administrator accounts ({users.length} total).
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Joined</th>
              <th className="px-4 py-3 text-right font-medium">Orders</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {users.map((u) => (
              <tr key={String(u._id)}>
                <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                  {u.name}
                </td>
                <td className="px-4 py-3 font-mono text-slate-600 dark:text-slate-400">
                  {u.email}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                      u.role === "ADMIN"
                        ? "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
                        : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {u.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-500">
                  {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                </td>
                <td className="px-4 py-3 text-right font-mono font-semibold">
                  {countMap.get(String(u._id)) ?? 0}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
