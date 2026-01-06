import React, { useState, useEffect } from 'react';
import './SubscriptionModal.css';

const SubscriptionModal = ({ isOpen, onClose, onSave, subscription, onDelete }) => {
    const [formData, setFormData] = useState({
        name: '',
        renewalDate: '',
        amount: '',
        currency: 'JPY',
        interval: 'monthly',
        owner: '',
        status: 'active',
        category: '',
        paymentMethod: '',
        memo: ''
    });

    useEffect(() => {
        if (subscription) {
            // Only update if it's a different subscription to avoid loops/warnings
            if (subscription.id !== formData.id) {
                // eslint-disable-next-line react-hooks/set-state-in-effect
                setFormData(subscription);
            }
        } else {
            // Default values for new entry
            setFormData({
                name: '',
                renewalDate: '',
                amount: '',
                currency: 'JPY',
                interval: 'monthly',
                owner: '',
                status: 'active',
                category: 'AI',
                paymentMethod: '',
                memo: ''
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [subscription, isOpen]);

    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Convert amount to number if present
        const payload = {
            ...formData,
            amount: formData.amount ? Number(formData.amount) : 0
        };
        onSave(payload);
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content glass-panel" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{subscription ? '編集' : '新規登録'}</h2>
                    <button className="close-btn" onClick={onClose}>&times;</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-grid">
                        <div className="form-group full-width">
                            <label>サービス名</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Ex. ChatGPT Plus"
                                autoFocus
                            />
                        </div>

                        <div className="form-group">
                            <label>次回更新日</label>
                            <input
                                type="date"
                                name="renewalDate"
                                value={formData.renewalDate}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>担当者</label>
                            <select name="owner" value={formData.owner} onChange={handleChange}>
                                <option value="">(選択)</option>
                                <option value="山田">山田</option>
                                <option value="佐藤">佐藤</option>
                                <option value="鈴木">鈴木</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>金額</label>
                            <div className="amount-group">
                                <input
                                    type="number"
                                    name="amount"
                                    value={formData.amount}
                                    onChange={handleChange}
                                />
                                <select name="currency" value={formData.currency} onChange={handleChange} className="currency-select">
                                    <option value="JPY">¥</option>
                                    <option value="USD">$</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label>期間</label>
                            <select name="interval" value={formData.interval} onChange={handleChange}>
                                <option value="monthly">月次</option>
                                <option value="yearly">年次</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>ステータス</label>
                            <select name="status" value={formData.status} onChange={handleChange}>
                                <option value="active">利用中</option>
                                <option value="cancelling">解約予定</option>
                                <option value="inactive">解約済</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>カテゴリ (任意)</label>
                            <select name="category" value={formData.category} onChange={handleChange}>
                                <option value="AI">AI</option>
                                <option value="OCR">OCR</option>
                                <option value="Design">デザイン</option>
                                <option value="Other">その他</option>
                            </select>
                        </div>

                        <div className="form-group full-width">
                            <label>メモ (任意)</label>
                            <textarea
                                name="memo"
                                value={formData.memo}
                                onChange={handleChange}
                                rows="2"
                            />
                        </div>
                    </div>

                    <div className="modal-actions">
                        {subscription && (
                            <button type="button" className="btn-delete" onClick={() => onDelete(subscription.id)}>削除</button>
                        )}
                        <div className="spacer"></div>
                        <button type="button" className="btn-cancel" onClick={onClose}>キャンセル</button>
                        <button type="submit" className="btn-save">保存</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SubscriptionModal;
