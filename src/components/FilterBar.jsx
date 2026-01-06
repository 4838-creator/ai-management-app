import React from 'react';
import './FilterBar.css';

const FilterBar = ({ filters, onFilterChange }) => {
    const handleChange = (key, value) => {
        onFilterChange({ ...filters, [key]: value });
    };

    return (
        <div className="filter-bar glass-panel">
            <div className="filter-group">
                <label>ステータス</label>
                <div className="toggle-group">
                    <button
                        className={`toggle-btn ${filters.status === 'active' ? 'active' : ''}`}
                        onClick={() => handleChange('status', 'active')}
                    >
                        利用中のみ
                    </button>
                    <button
                        className={`toggle-btn ${filters.status === 'all' ? 'active' : ''}`}
                        onClick={() => handleChange('status', 'all')}
                    >
                        すべて
                    </button>
                </div>
            </div>

            <div className="filter-group">
                <label>期間</label>
                <select
                    value={filters.interval}
                    onChange={(e) => handleChange('interval', e.target.value)}
                >
                    <option value="all">すべて</option>
                    <option value="monthly">月次</option>
                    <option value="yearly">年次</option>
                </select>
            </div>

            <div className="filter-group">
                <label>担当者</label>
                <select
                    value={filters.owner}
                    onChange={(e) => handleChange('owner', e.target.value)}
                >
                    <option value="all">全員</option>
                    <option value="山田">山田</option>
                    <option value="佐藤">佐藤</option>
                    <option value="鈴木">鈴木</option>
                </select>
            </div>

            <div className="filter-group search-group">
                <input
                    type="text"
                    placeholder="サービス名を検索..."
                    value={filters.search}
                    onChange={(e) => handleChange('search', e.target.value)}
                />
                <span className="search-icon">🔍</span>
            </div>
        </div>
    );
};

export default FilterBar;
