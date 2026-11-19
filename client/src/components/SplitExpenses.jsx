import { useEffect, useState } from "react";
import { Plus, Wallet, Loader2, ReceiptText } from "lucide-react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

function SplitExpenses({ tripId, trip }) {
  const { user } = useAuth();

  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [paidBy, setPaidBy] = useState("");
  const [splitAmong, setSplitAmong] = useState([]);

  const getId = (value) =>
    value && typeof value === "object" ? value._id : value;

  const currentUserId = getId(user?._id || user?.id || user?.userId);

  // Build a unique list of trip members, including the creator.
  const members = [];
  const seenIds = new Set();

  [trip?.creator, ...(trip?.members || [])].forEach((member) => {
    if (!member) return;

    const memberId = getId(member);
    if (!memberId || seenIds.has(String(memberId))) return;

    seenIds.add(String(memberId));
    members.push({
      _id: String(memberId),
      name:
        typeof member === "object"
          ? member.name || "Trip member"
          : String(memberId) === String(currentUserId)
            ? user?.name || "You"
            : "Trip member",
    });
  });

  useEffect(() => {
    if (!currentUserId) return;

    setPaidBy(String(currentUserId));
    setSplitAmong([String(currentUserId)]);
  }, [currentUserId]);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(`/expenses/${tripId}`);
      setExpenses(response.data.expenses || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load expenses.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tripId) fetchExpenses();
  }, [tripId]);

  const handleMemberToggle = (memberId) => {
    setSplitAmong((previous) =>
      previous.includes(memberId)
        ? previous.filter((id) => id !== memberId)
        : [...previous, memberId],
    );
  };

  const handleAddExpense = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!title.trim()) {
      setError("Please enter an expense title.");
      return;
    }

    if (!amount || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }

    if (!paidBy || splitAmong.length === 0) {
      setError("Select who paid and at least one member to split with.");
      return;
    }

    try {
      setSaving(true);

      await API.post(`/expenses/${tripId}`, {
        title: title.trim(),
        amount: Number(amount),
        paidBy,
        splitAmong,
        notes: notes.trim(),
      });

      setTitle("");
      setAmount("");
      setNotes("");
      setSuccess("Expense added successfully!");

      await fetchExpenses();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to add expense.");
    } finally {
      setSaving(false);
    }
  };

  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0,
  );

  const balances = {};

  members.forEach((member) => {
    balances[member._id] = {
      id: member._id,
      name: member.name,
      balance: 0,
    };
  });

  expenses.forEach((expense) => {
    const amount = Number(expense.amount || 0);
    const payerId = getId(expense.paidBy);
    const participants = [
      ...new Set((expense.splitAmong || []).map(getId).filter(Boolean)),
    ];

    if (participants.length === 0 || amount <= 0) return;

    // The payer paid the full amount.
    if (balances[payerId]) {
      balances[payerId].balance += amount;
    }

    // Each selected participant owes an equal share.
    const share = amount / participants.length;

    participants.forEach((memberId) => {
      if (balances[memberId]) {
        balances[memberId].balance -= share;
      }
    });
  });

  const balanceList = Object.values(balances);

  // Round to cents to avoid floating-point display errors.
  balanceList.forEach((person) => {
    person.balance = Math.round(person.balance * 100) / 100;
  });

  const creditors = balanceList
    .filter((person) => person.balance > 0)
    .map((person) => ({ ...person }));

  const debtors = balanceList
    .filter((person) => person.balance < 0)
    .map((person) => ({ ...person }));

  // Match people who owe money with people who should receive it.
  const settlements = [];
  let debtorIndex = 0;
  let creditorIndex = 0;

  while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
    const debtor = debtors[debtorIndex];
    const creditor = creditors[creditorIndex];

    const amount =
      Math.round(Math.min(-debtor.balance, creditor.balance) * 100) / 100;

    if (amount > 0) {
      settlements.push({
        from: debtor.name,
        to: creditor.name,
        amount,
      });
    }

    debtor.balance = Math.round((debtor.balance + amount) * 100) / 100;
    creditor.balance = Math.round((creditor.balance - amount) * 100) / 100;

    if (Math.abs(debtor.balance) < 0.01) debtorIndex++;
    if (Math.abs(creditor.balance) < 0.01) creditorIndex++;
  }

  const formatMoney = (value) =>
    `₹${Number(value).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

  return (
    <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
          <Wallet size={24} />
        </div>

        <div>
          <h2 className="text-xl font-bold text-gray-900">Split Expenses</h2>
          <p className="text-sm text-gray-500">
            Track shared costs for your trip.
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-xl bg-emerald-50 p-5">
        <p className="text-sm text-emerald-700">Total trip expenses</p>
        <p className="mt-1 text-3xl font-bold text-emerald-900">
          {formatMoney(totalExpenses)}
        </p>
        <p className="mt-1 text-sm text-emerald-700">
          {expenses.length} expense{expenses.length === 1 ? "" : "s"} recorded
        </p>
      </div>

      <div className="mt-5 rounded-xl border border-gray-200 p-5">
        <h3 className="text-lg font-bold text-gray-900">Member Balances</h3>
        <p className="mt-1 text-sm text-gray-500">
          See who needs to pay and who should receive money.
        </p>

        <div className="mt-4 space-y-3">
          {balanceList.map((person) => (
            <div
              key={person.id}
              className="flex items-center justify-between gap-3 rounded-lg bg-gray-50 p-3"
            >
              <span className="font-medium text-gray-800">{person.name}</span>

              <span
                className={`font-bold ${
                  person.balance > 0
                    ? "text-emerald-700"
                    : person.balance < 0
                      ? "text-red-600"
                      : "text-gray-500"
                }`}
              >
                {person.balance > 0
                  ? `Gets ₹${person.balance.toLocaleString("en-IN")}`
                  : person.balance < 0
                    ? `Owes ₹${Math.abs(person.balance).toLocaleString("en-IN")}`
                    : "Settled"}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-6 border-t border-gray-100 pt-5">
          <h3 className="text-lg font-bold text-gray-900">Who Owes Whom?</h3>

          {settlements.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500">
              Everyone is settled up. No payments needed!
            </p>
          ) : (
            <div className="mt-3 space-y-3">
              {settlements.map((settlement, index) => (
                <div
                  key={`${settlement.from}-${settlement.to}-${index}`}
                  className="rounded-lg bg-blue-50 p-4"
                >
                  <p className="font-semibold text-gray-900">
                    {settlement.from} pays {settlement.to}
                  </p>
                  <p className="mt-1 text-lg font-bold text-blue-700">
                    ₹{settlement.amount.toLocaleString("en-IN")}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleAddExpense} className="mt-8 space-y-5">
        <h3 className="text-lg font-semibold text-gray-900">Add an expense</h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Expense title
            </label>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Dinner, Hotel, Taxi"
              maxLength={100}
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Amount (₹)
            </label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="e.g. 1200"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Who paid?
          </label>
          <select
            value={paidBy}
            onChange={(event) => setPaidBy(event.target.value)}
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3"
          >
            <option value="">Select payer</option>
            {members.map((member) => (
              <option key={member._id} value={member._id}>
                {member.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <p className="mb-3 text-sm font-medium text-gray-700">
            Split this expense among
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            {members.map((member) => (
              <label
                key={member._id}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-3"
              >
                <input
                  type="checkbox"
                  checked={splitAmong.includes(member._id)}
                  onChange={() => handleMemberToggle(member._id)}
                  className="h-4 w-4 accent-blue-600"
                />
                <span className="text-sm text-gray-800">
                  {member.name}
                  {member._id === String(currentUserId) ? " (You)" : ""}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Notes (optional)
          </label>
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Add a note about this expense"
            maxLength={500}
            rows={2}
            className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
          />
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        {success && (
          <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {success}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
        >
          {saving ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Plus size={18} />
          )}
          {saving ? "Saving..." : "Add Expense"}
        </button>
      </form>

      <div className="mt-10 border-t border-gray-100 pt-7">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
          <ReceiptText size={20} />
          Expense history
        </h3>

        {loading ? (
          <div className="flex items-center gap-2 py-8 text-gray-500">
            <Loader2 size={20} className="animate-spin" />
            Loading expenses...
          </div>
        ) : expenses.length === 0 ? (
          <p className="py-8 text-sm text-gray-500">
            No expenses yet. Add your first shared expense above.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {expenses.map((expense) => (
              <div
                key={expense._id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-gray-200 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-semibold text-gray-900">{expense.title}</p>
                  <p className="mt-1 text-sm text-gray-500">
                    Paid by {expense.paidBy?.name || "Trip member"}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Split among {expense.splitAmong?.length || 0} member(s)
                  </p>
                  {expense.notes && (
                    <p className="mt-2 text-sm text-gray-600">
                      {expense.notes}
                    </p>
                  )}
                </div>

                <p className="text-xl font-bold text-gray-900">
                  {formatMoney(expense.amount)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default SplitExpenses;
