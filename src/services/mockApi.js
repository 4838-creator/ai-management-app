const STORAGE_KEY = 'ai_billing_data';

const initialData = [
    { id: 1, name: 'ChatGPT Plus', renewalDate: '2026-01-20', amount: 3000, currency: 'JPY', interval: 'monthly', owner: '山田', status: 'active' },
    { id: 2, name: 'Notion AI', renewalDate: '2026-02-01', amount: 1000, currency: 'JPY', interval: 'monthly', owner: '佐藤', status: 'cancelling' },
    { id: 3, name: 'Midjourney', renewalDate: '2026-01-15', amount: 30, currency: 'USD', interval: 'monthly', owner: '山田', status: 'active' },
    { id: 4, name: 'Adobe CC', renewalDate: '2026-03-01', amount: 7800, currency: 'JPY', interval: 'monthly', owner: '鈴木', status: 'active' },
];

export const mockApi = {
    fetchSubscriptions: async () => {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
            return initialData;
        }
        return JSON.parse(stored);
    },

    addSubscription: async (subscription) => {
        await new Promise(resolve => setTimeout(resolve, 300));
        const current = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        const newSub = { ...subscription, id: Date.now() };
        const updated = [...current, newSub];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        return newSub;
    },

    updateSubscription: async (subscription) => {
        await new Promise(resolve => setTimeout(resolve, 300));
        const current = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        const updated = current.map(item => item.id === subscription.id ? subscription : item);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        return subscription;
    },

    deleteSubscription: async (id) => {
        // Soft delete implemented as status change in this app generally, 
        // but providing delete for completeness or if "delete" button is added.
        // For this app, we might just set status to 'cancelled' (解約済).
        await new Promise(resolve => setTimeout(resolve, 300));
        const current = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        const updated = current.filter(item => item.id !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        return id;
    }
};
