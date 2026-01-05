const { useState, useEffect } = React;

// Icons
const Plus = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const Trash2 = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>;
const DollarSign = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>;
const TrendingUp = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>;
const Edit2 = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>;
const Check = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>;

// Main App
function BudgetTracker() {
  const [startingBalance, setStartingBalance] = useState(() => {
    return parseFloat(localStorage.getItem('startingBalance')) || 5000;
  });
  const [isEditingBalance, setIsEditingBalance] = useState(false);
  const [tempBalance, setTempBalance] = useState(startingBalance);
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('transactions');
    return saved ? JSON.parse(saved) : [
      { id: 1, description: 'Rent', amount: -1200, category: 'Housing', date: '2026-01-01', type: 'expense' },
      { id: 2, description: 'Groceries', amount: -150, category: 'Food', date: '2026-01-02', type: 'expense' },
      { id: 3, description: 'Salary', amount: 3000, category: 'Income', date: '2026-01-03', type: 'income' }
    ];
  });
  const [newTransaction, setNewTransaction] = useState({
    description: '', amount: '', category: 'Food', date: new Date().toISOString().split('T')[0], type: 'expense'
  });

  const expenseCategories = ['Food', 'Housing', 'Transportation', 'Entertainment', 'Healthcare', 'Shopping', 'Other'];
  const incomeCategories = ['Salary', 'Freelance', 'Investment', 'Gift', 'Other'];
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6b7280'];

  // Persist data in localStorage
  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('startingBalance', startingBalance);
  }, [startingBalance]);

  // Calculations
  const getCurrentBalance = () => {
    let balance = startingBalance;
    const today = new Date(); today.setHours(23, 59, 59, 999);
    transactions.forEach(t => { if (new Date(t.date+'T00:00:00') <= today) balance += t.amount; });
    return balance;
  };

  const calculateNetworthHistory = () => {
    const sorted = [...transactions].sort((a,b)=>new Date(a.date)-new Date(b.date));
    let current = startingBalance;
    const history = [{ date: 'Start', networth: startingBalance, displayDate:'Initial' }];
    sorted.forEach(t=>{
      current += t.amount;
      const d = new Date(t.date); 
      history.push({ date:t.date, networth: current, displayDate: d.toLocaleDateString('en-US',{month:'short', day:'numeric'}) });
    });
    return history;
  };

  const getCategoryData = () => {
    const totals = {};
    transactions.filter(t=>t.type==='expense').forEach(t=>totals[t.category]=(totals[t.category]||0)+Math.abs(t.amount));
    return Object.keys(totals).map(cat=>({ name: cat, value: totals[cat] }));
  };

  const totalIncome = transactions.filter(t=>t.type==='income').reduce((sum,t)=>sum+t.amount,0);
  const totalExpenses = transactions.filter(t=>t.type==='expense').reduce((sum,t)=>sum+Math.abs(t.amount),0);
  const currentBalance = getCurrentBalance();
  const networthHistory = calculateNetworthHistory();

  // Transaction handlers
  const addTransaction = () => {
    if(newTransaction.description && newTransaction.amount){
      setTransactions([...transactions,{
        id: Date.now(),
        description:newTransaction.description,
        amount:newTransaction.type==='expense'?-Math.abs(parseFloat(newTransaction.amount)):Math.abs(parseFloat(newTransaction.amount)),
        category:newTransaction.category,
        date:newTransaction.date,
        type:newTransaction.type
      }]);
      setNewTransaction({description:'', amount:'', category:newTransaction.type==='expense'?'Food':'Salary', date:new Date().toISOString().split('T')[0], type:'expense'});
    }
  };

  const deleteTransaction = id => setTransactions(transactions.filter(t=>t.id!==id));
  const updateStartingBalance = () => { setStartingBalance(parseFloat(tempBalance)||0); setIsEditingBalance(false); };

  // Draw charts
  useEffect(()=>{
    // Net Worth Line Chart
    const netCtx = document.getElementById('networthChart')?.getContext('2d');
    if(netCtx){
      new Chart(netCtx, {
        type:'line',
        data:{
          labels: networthHistory.map(h=>h.displayDate),
          datasets:[{ label:'Net Worth', data: networthHistory.map(h=>h.networth), borderColor:'#3b82f6', backgroundColor:'rgba(59,130,246,0.2)', tension:0.3 }]
        },
        options:{ responsive:true, plugins:{ legend:{display:false} } }
      });
    }

    // Expenses Pie Chart
    const expenseCtx = document.getElementById('expenseChart')?.getContext('2d');
    if(expenseCtx){
      const catData = getCategoryData();
      new Chart(expenseCtx, {
        type:'pie',
        data:{
          labels: catData.map(c=>c.name),
          datasets:[{ data: catData.map(c=>c.value), backgroundColor: COLORS }]
        },
        options:{ responsive:true, plugins:{ legend:{position:'bottom'} } }
      });
    }
  }, [transactions, startingBalance]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-slate-800 mb-8">Personal Budget Tracker</h1>

        {/* Balance */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl shadow-lg p-8 mb-8 text-white">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="flex items-center gap-2 mb-2"><DollarSign /><p className="text-blue-100 text-lg">Current Balance (as of today)</p></div>
              <p className="text-5xl font-bold">${currentBalance.toFixed(2)}</p>
            </div>
            <div className="text-right">
              <p className="text-blue-100 mb-1">Starting Balance</p>
              {isEditingBalance?(
                <div className="flex items-center gap-2">
                  <input type="number" value={tempBalance} onChange={e=>setTempBalance(e.target.value)} className="px-3 py-1 rounded text-slate-800 w-32 text-xl font-semibold"/>
                  <button onClick={updateStartingBalance} className="bg-white text-blue-600 p-2 rounded hover:bg-blue-50"><Check/></button>
                </div>
              ):(
                <div className="flex items-center gap-2 justify-end">
                  <p className="text-3xl font-semibold">${startingBalance.toFixed(2)}</p>
                  <button onClick={()=>{setTempBalance(startingBalance); setIsEditingBalance(true)}} className="text-blue-100 hover:text-white"><Edit2/></button>
                </div>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-blue-400">
            <div><p className="text-blue-100 text-sm">Total Income</p><p className="text-2xl font-semibold text-green-200">+${totalIncome.toFixed(2)}</p></div>
            <div className="text-right"><p className="text-blue-100 text-sm">Total Expenses</p><p className="text-2xl font-semibold text-red-200">-${totalExpenses.toFixed(2)}</p></div>
          </div>
        </div>

        {/* Net Worth Chart */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex items-center gap-2 mb-4"><TrendingUp/><h2 className="text-2xl font-semibold text-slate-800">Net Worth Timeline</h2></div>
          <canvas id="networthChart" className="w-full h-64"></canvas>
        </div>

        {/* Transactions + Expenses */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* Transactions */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-2xl font-semibold text-slate-800 mb-4">Transactions</h2>
            <div className="bg-slate-50 rounded-xl p-4 mb-4">
              <div className="grid grid-cols-2 gap-3 mb-3">
                <select value={newTransaction.type} onChange={e=>setNewTransaction({...newTransaction,type:e.target.value})} className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium">
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
                <input type="number" placeholder="Amount" value={newTransaction.amount} onChange={e=>setNewTransaction({...newTransaction,amount:e.target.value})} className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"/>
              </div>
              <div className="grid grid-cols-1 gap-3 mb-3">
                <input type="text" placeholder="Description" value={newTransaction.description} onChange={e=>setNewTransaction({...newTransaction,description:e.target.value})} className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"/>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <select value={newTransaction.category} onChange={e=>setNewTransaction({...newTransaction,category:e.target.value})} className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  {(newTransaction.type==='expense'?expenseCategories:incomeCategories).map(c=><option key={c} value={c}>{c}</option>)}
                </select>
                <input type="date" value={newTransaction.date} onChange={e=>setNewTransaction({...newTransaction,date:e.target.value})} className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                <button onClick={addTransaction} className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"><Plus/>Add</button>
              </div>
            </div>

            <div className="max-h-96 overflow-y-auto">
              {transactions.length===0?<p className="text-slate-400 text-center py-8">No transactions yet</p>:(
                <table className="w-full">
                  <thead className="bg-slate-50 sticky top-0">
                    <tr>
                      <th className="text-left px-3 py-2 text-sm font-semibold text-slate-600">Date</th>
                      <th className="text-left px-3 py-2 text-sm font-semibold text-slate-600">Description</th>
                      <th className="text-left px-3 py-2 text-sm font-semibold text-slate-600">Category</th>
                      <th className="text-right px-3 py-2 text-sm font-semibold text-slate-600">Amount</th>
                      <th className="w-10"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...transactions].sort((a,b)=>new Date(b.date)-new Date(a.date)).map(t=>(
                      <tr key={t.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="px-3 py-3 text-slate-600 text-sm">{new Date(t.date).toLocaleDateString('en-US',{month:'short',day:'numeric'})}</td>
                        <td className="px-3 py-3 text-slate-700">{t.description}</td>
                        <td className="px-3 py-3"><span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${t.type==='income'?'bg-green-100 text-green-700':'bg-blue-100 text-blue-700'}`}>{t.category}</span></td>
                        <td className={`px-3 py-3 text-right font-semibold ${t.type==='income'?'text-green-600':'text-red-600'}`}>{t.type==='income'?'+':'-'}${Math.abs(t.amount).toFixed(2)}</td>
                        <td className="px-3 py-3"><button onClick={()=>deleteTransaction(t.id)} className="text-red-500 hover:text-red-700 transition-colors"><Trash2/></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Expenses Pie Chart */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-2xl font-semibold text-slate-800 mb-4">Expenses by Category</h2>
            <canvas id="expenseChart" className="w-full h-64"></canvas>
          </div>

        </div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<BudgetTracker />);
