import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import { Link } from 'react-router-dom';

export default function TeamSettings() {
    const { userProfile, currentUser } = useAuth();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        if (userProfile?.companyCode) {
            loadUsers();
        }
    }, [userProfile]);

    const loadUsers = async () => {
        try {
            const data = await api.fetchUsers(userProfile.companyCode);
            // Filter out deleted users if you implement logical delete, or just show all
            // Assuming we want to show active users
            setUsers(data);
        } catch (err) {
            console.error(err);
            setError('ユーザー一覧の取得に失敗しました');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteUser = async (userToDelete) => {
        if (!window.confirm(`${userToDelete.displayName} さんを削除しますか？\n（契約担当者の場合は削除できません）`)) {
            return;
        }

        try {
            setError('');
            setSuccess('');

            // 1. Check if user is owner of any active subscription
            // We need to fetch subscriptions to check logic. 
            // Optimization: api service could have a 'checkUserActiveContracts' method, but fetching all for company is fine for this scale.
            const subscriptions = await api.fetchSubscriptions(userProfile.companyCode);

            const hasActiveContracts = subscriptions.some(sub =>
                sub.owner === userToDelete.displayName && sub.status === 'active'
            );

            if (hasActiveContracts) {
                setError(`${userToDelete.displayName} さんはアクティブな契約の担当者になっているため削除できません。先に担当者を変更するか、契約を解約してください。`);
                return;
            }

            // 2. Perform delete (Logical delete usually preferred, but here we might just delete doc or update status)
            // Since Auth is separate from Firestore User Doc, deleting Firestore doc removes them from the list but they can still login unless we disable Auth account (which requires Admin SDK).
            // For this scope, we'll delete the Firestore User Profile designated as "member". 
            // Ideally we update a 'status' field to 'inactive'.

            // Let's assume we delete the user document from 'users' collection for the UI.
            // NOTE: Use a deleteUser implementation in api.js
            await api.deleteUser(userToDelete.id); // You need to implement this in api.js

            setSuccess(`${userToDelete.displayName} さんを削除しました。`);
            loadUsers();

        } catch (err) {
            console.error(err);
            setError('削除に失敗しました: ' + err.message);
        }
    };

    return (
        <div className="container" style={{ padding: '2rem' }}>
            <div style={{ marginBottom: '2rem' }}>
                <Link to="/" style={{ color: '#007bff', textDecoration: 'none' }}>&larr; ダッシュボードに戻る</Link>
            </div>

            <h2>チーム設定 ({userProfile?.companyCode})</h2>
            <p style={{ marginBottom: '20px', color: '#666' }}>
                同じ会社コードに所属するメンバーを管理します。
            </p>

            {error && <div style={{ background: '#fee', color: '#c00', padding: '10px', borderRadius: '4px', marginBottom: '16px' }}>{error}</div>}
            {success && <div style={{ background: '#d4edda', color: '#155724', padding: '10px', borderRadius: '4px', marginBottom: '16px' }}>{success}</div>}

            {loading ? (
                <p>読み込み中...</p>
            ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                    <thead>
                        <tr style={{ background: '#f8f9fa', textAlign: 'left' }}>
                            <th style={{ padding: '12px', borderBottom: '2px solid #dee2e6' }}>名前</th>
                            <th style={{ padding: '12px', borderBottom: '2px solid #dee2e6' }}>メールアドレス</th>
                            <th style={{ padding: '12px', borderBottom: '2px solid #dee2e6' }}>登録日</th>
                            <th style={{ padding: '12px', borderBottom: '2px solid #dee2e6' }}>操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                                <td style={{ padding: '12px' }}>{user.displayName} {currentUser.uid === user.id && '(あなた)'}</td>
                                <td style={{ padding: '12px' }}>{user.email}</td>
                                <td style={{ padding: '12px' }}>{new Date(user.createdAt).toLocaleDateString()}</td>
                                <td style={{ padding: '12px' }}>
                                    {currentUser.uid !== user.id && (
                                        <button
                                            onClick={() => handleDeleteUser(user)}
                                            style={{
                                                background: '#dc3545',
                                                color: 'white',
                                                border: 'none',
                                                padding: '6px 12px',
                                                borderRadius: '4px',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            削除
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}
