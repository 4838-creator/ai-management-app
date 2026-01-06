import React from 'react';
import './SubscriptionTable.css';

const SubscriptionTable = ({ subscriptions, onEdit }) => {

    const getRowStatusClass = (renewalDate) => {
        if (!renewalDate) return '';
        const today = new Date();
        // Reset time for comparison
        today.setHours(0, 0, 0, 0);

        const renewal = new Date(renewalDate);
        const diffTime = renewal - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays >= 0 && diffDays <= 7) return 'row-critical';
        if (diffDays > 7 && diffDays <= 30) return 'row-warning';

        // Check if overdue? The prompt didn't specify, but red for "Today" includes overdue usually.
        // If diffDays < 0 (overdue), maybe also red?
        // Requirement: "Today ~ 7 days". Keep strictly to that for MVP or extend for overdue.
        // Let's make overdue critical too.
        if (diffDays < 0) return 'row-overdue';

        return '';
    };

    const formatCurrency = (amount, currency) => {
        // Simple formatter
        const symbol = currency === 'USD' ? '$' : '¥';
        return `${symbol}${amount.toLocaleString()}`;
    };

    const formatDate = (dateStr) => {
        // Keep it simple
        return dateStr;
    };

    return (
        <div className="table-container glass-panel">
            <table className="sub-table">
                <thead>
                    <tr>
                        <th>サービス名</th>
                        <th>更新日</th>
                        <th>金額</th>
                        <th>担当</th>
                        <th>状態</th>
                        <th className="th-action">操作</th>
                    </tr>
                </thead>
                <tbody>
                    {subscriptions.length === 0 ? (
                        <tr>
                            <td colSpan="6" className="empty-state">データがありません</td>
                        </tr>
                    ) : (
                        subscriptions.map(sub => (
                            <tr key={sub.id} className={getRowStatusClass(sub.renewalDate)}>
                                <td className="fw-bold">{sub.name}</td>
                                <td>
                                    <span className="date-badge">{formatDate(sub.renewalDate)}</span>
                                </td>
                                <td className="font-mono">{formatCurrency(sub.amount, sub.currency)} <span className="period-label">/{sub.interval === 'monthly' ? '月' : '年'}</span></td>
                                <td>{sub.owner}</td>
                                <td>
                                    <span className={`status-badge status-${sub.status}`}>
                                        {sub.status === 'active' ? '利用中' :
                                            sub.status === 'cancelling' ? '解約予定' : '解約済'}
                                    </span>
                                </td>
                                <td>
                                    <button className="edit-btn" onClick={() => onEdit(sub)}>編集</button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default SubscriptionTable;
