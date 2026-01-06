import { db } from '../firebase'; // Ensure src/firebase.js exists and exports db
import {
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    getDocs,
    query,
    where
} from 'firebase/firestore';

const COLLECTION_NAME = 'subscriptions';

export const api = {
    // Fetch subscriptions for a specific company
    async fetchSubscriptions(companyCode) {
        if (!companyCode) return [];

        try {
            const q = query(
                collection(db, COLLECTION_NAME),
                where("companyCode", "==", companyCode)
            );

            const querySnapshot = await getDocs(q);
            const data = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            return data;
        } catch (error) {
            console.error("Error fetching subscriptions: ", error);
            return [];
        }
    },

    async addSubscription(subscription, companyCode) {
        try {
            const docRef = await addDoc(collection(db, COLLECTION_NAME), {
                ...subscription,
                companyCode,
                createdAt: new Date().toISOString(),
                status: subscription.status || 'active'
            });
            return { id: docRef.id, ...subscription, companyCode };
        } catch (error) {
            console.error("Error adding subscription: ", error);
            throw error;
        }
    },

    async updateSubscription(subscription) {
        try {
            const subRef = doc(db, COLLECTION_NAME, subscription.id);
            // Exclude id from the update data
            // eslint-disable-next-line no-unused-vars
            const { id, ...updateData } = subscription;
            await updateDoc(subRef, updateData);
            return subscription;
        } catch (error) {
            console.error("Error updating subscription: ", error);
            throw error;
        }
    },

    async deleteSubscription(id) {
        // Hard delete (if needed later)
        try {
            await deleteDoc(doc(db, COLLECTION_NAME, id));
            return id;
        } catch (error) {
            console.error("Error deleting subscription: ", error);
            throw error;
        }
    },

    // User Management
    async fetchUsers(companyCode) {
        try {
            const q = query(
                collection(db, "users"),
                where("companyCode", "==", companyCode)
            );
            const querySnapshot = await getDocs(q);
            return querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
        } catch (error) {
            console.error("Error fetching users: ", error);
            return [];
        }
    },

    async deleteUser(userId) {
        try {
            await deleteDoc(doc(db, "users", userId));
            return userId;
        } catch (error) {
            console.error("Error deleting user: ", error);
            throw error;
        }
    }
};
