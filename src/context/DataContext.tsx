import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  OrganizationProfile, 
  BudgetSetting, 
  ExpenseItem, 
  CashEntry, 
  ActivityEvent, 
  OrgMember, 
  NotificationItem,
  ExpenseCategory 
} from '../types';
import { 
  INITIAL_ORG_PROFILE, 
  INITIAL_BUDGET, 
  INITIAL_MEMBERS, 
  INITIAL_ACTIVITIES, 
  INITIAL_EXPENSES, 
  INITIAL_CASH_ENTRIES 
} from '../data/initialData';
import { db } from '../firebase/config';
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc,
  getDocs, 
  onSnapshot, 
  deleteDoc 
} from 'firebase/firestore';

interface DataContextType {
  profile: OrganizationProfile;
  budget: BudgetSetting;
  expenses: ExpenseItem[];
  cashEntries: CashEntry[];
  activities: ActivityEvent[];
  members: OrgMember[];
  notifications: NotificationItem[];
  isSyncing: boolean;
  lastSyncedAt: Date | null;
  cloudConnected: boolean;
  
  // Financial & Budget Computations
  totalInitialBudget: number;
  totalRealizedExpense: number;
  totalCashIn: number;
  totalCashOut: number;
  currentCashBalance: number;
  remainingBudget: number;
  realizationPercentage: number;
  budgetStatus: 'normal' | 'warning' | 'critical' | 'overbudget';
  expenseByCategory: Record<ExpenseCategory, number>;

  // Actions
  addExpense: (expense: Omit<ExpenseItem, 'id' | 'createdAt'>) => Promise<void>;
  updateExpense: (id: string, expense: Partial<ExpenseItem>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  
  addCashEntry: (entry: Omit<CashEntry, 'id' | 'createdAt'>) => Promise<void>;
  deleteCashEntry: (id: string) => Promise<void>;
  
  addActivity: (activity: Omit<ActivityEvent, 'id' | 'createdAt'>) => Promise<void>;
  updateActivity: (id: string, activity: Partial<ActivityEvent>) => Promise<void>;
  deleteActivity: (id: string) => Promise<void>;
  updateParticipantStatus: (activityId: string, memberId: string, status: 'hadir' | 'izin' | 'sakit' | 'alpa' | 'belum', note?: string) => Promise<void>;
  
  addMember: (member: Omit<OrgMember, 'id'>) => Promise<void>;
  updateMember: (id: string, member: Partial<OrgMember>) => Promise<void>;
  deleteMember: (id: string) => Promise<void>;
  
  updateOrgProfile: (newProfile: Partial<OrganizationProfile>) => Promise<void>;
  updateBudgetSetting: (newBudget: Partial<BudgetSetting>) => Promise<void>;
  resetToInitialData: () => Promise<void>;
  syncWithFirestore: () => Promise<boolean>;
  exportBackupJson: () => void;
  importBackupJson: (jsonString: string) => Promise<boolean>;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY_PREFIX = 'lpj_kt_';

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Local state with safe initial hydration
  const [profile, setProfile] = useState<OrganizationProfile>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_PREFIX + 'profile');
    return saved ? JSON.parse(saved) : INITIAL_ORG_PROFILE;
  });

  const [budget, setBudget] = useState<BudgetSetting>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_PREFIX + 'budget');
    return saved ? JSON.parse(saved) : INITIAL_BUDGET;
  });

  const [expenses, setExpenses] = useState<ExpenseItem[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_PREFIX + 'expenses');
    return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
  });

  const [cashEntries, setCashEntries] = useState<CashEntry[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_PREFIX + 'cash');
    return saved ? JSON.parse(saved) : INITIAL_CASH_ENTRIES;
  });

  const [activities, setActivities] = useState<ActivityEvent[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_PREFIX + 'activities');
    return saved ? JSON.parse(saved) : INITIAL_ACTIVITIES;
  });

  const [members, setMembers] = useState<OrgMember[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_PREFIX + 'members');
    return saved ? JSON.parse(saved) : INITIAL_MEMBERS;
  });

  const [readNotifications, setReadNotifications] = useState<string[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_PREFIX + 'read_notifs');
    return saved ? JSON.parse(saved) : [];
  });

  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(new Date());
  const [cloudConnected, setCloudConnected] = useState(true);

  // Save to local storage on any state update
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + 'profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + 'budget', JSON.stringify(budget));
  }, [budget]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + 'expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + 'cash', JSON.stringify(cashEntries));
  }, [cashEntries]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + 'activities', JSON.stringify(activities));
  }, [activities]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + 'members', JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + 'read_notifs', JSON.stringify(readNotifications));
  }, [readNotifications]);

  // Manual Firestore Resynchronization
  const syncWithFirestore = async (): Promise<boolean> => {
    setIsSyncing(true);
    try {
      // 1. Profile
      const profSnap = await getDoc(doc(db, 'organization', 'profile'));
      if (profSnap.exists()) {
        setProfile(profSnap.data() as OrganizationProfile);
      } else {
        await setDoc(doc(db, 'organization', 'profile'), profile);
      }

      // 2. Budget
      const budSnap = await getDoc(doc(db, 'settings', 'budget'));
      if (budSnap.exists()) {
        setBudget(budSnap.data() as BudgetSetting);
      } else {
        await setDoc(doc(db, 'settings', 'budget'), budget);
      }

      // 3. Expenses
      const expSnap = await getDocs(collection(db, 'expenses'));
      if (!expSnap.empty) {
        const list: ExpenseItem[] = [];
        expSnap.forEach((d) => list.push({ ...d.data(), id: d.id } as ExpenseItem));
        list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setExpenses(list);
      }

      // 4. Cash
      const cashSnap = await getDocs(collection(db, 'cash_entries'));
      if (!cashSnap.empty) {
        const list: CashEntry[] = [];
        cashSnap.forEach((d) => list.push({ ...d.data(), id: d.id } as CashEntry));
        list.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        setCashEntries(list);
      }

      // 5. Activities
      const actSnap = await getDocs(collection(db, 'activities'));
      if (!actSnap.empty) {
        const list: ActivityEvent[] = [];
        actSnap.forEach((d) => list.push({ ...d.data(), id: d.id } as ActivityEvent));
        list.sort((a, b) => new Date(b.targetDate).getTime() - new Date(a.targetDate).getTime());
        setActivities(list);
      }

      // 6. Members
      const memSnap = await getDocs(collection(db, 'members'));
      if (!memSnap.empty) {
        const list: OrgMember[] = [];
        memSnap.forEach((d) => list.push({ ...d.data(), id: d.id } as OrgMember));
        list.sort((a, b) => a.orderIndex - b.orderIndex);
        setMembers(list);
      }

      setLastSyncedAt(new Date());
      setCloudConnected(true);
      return true;
    } catch (err) {
      console.warn('Manual sync fallback:', err);
      setCloudConnected(false);
      return false;
    } finally {
      setIsSyncing(false);
    }
  };

  // Export full JSON database backup
  const exportBackupJson = () => {
    const backupData = {
      app: 'Sistem LPJ & Kas Karang Taruna',
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      profile,
      budget,
      expenses,
      cashEntries,
      activities,
      members
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement('a');
    const filename = `backup-lpj-${profile.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}-${new Date().toISOString().slice(0, 10)}.json`;
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", filename);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import JSON database backup and push to Cloud Firestore
  const importBackupJson = async (jsonString: string): Promise<boolean> => {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed || typeof parsed !== 'object') throw new Error('Format JSON tidak valid');

      if (parsed.profile) {
        setProfile(parsed.profile);
        await setDoc(doc(db, 'organization', 'profile'), parsed.profile).catch(console.warn);
      }
      if (parsed.budget) {
        setBudget(parsed.budget);
        await setDoc(doc(db, 'settings', 'budget'), parsed.budget).catch(console.warn);
      }
      if (Array.isArray(parsed.expenses)) {
        setExpenses(parsed.expenses);
        for (const exp of parsed.expenses) {
          if (exp.id) await setDoc(doc(db, 'expenses', exp.id), exp).catch(console.warn);
        }
      }
      if (Array.isArray(parsed.cashEntries)) {
        setCashEntries(parsed.cashEntries);
        for (const c of parsed.cashEntries) {
          if (c.id) await setDoc(doc(db, 'cash_entries', c.id), c).catch(console.warn);
        }
      }
      if (Array.isArray(parsed.activities)) {
        setActivities(parsed.activities);
        for (const a of parsed.activities) {
          if (a.id) await setDoc(doc(db, 'activities', a.id), a).catch(console.warn);
        }
      }
      if (Array.isArray(parsed.members)) {
        setMembers(parsed.members);
        for (const m of parsed.members) {
          if (m.id) await setDoc(doc(db, 'members', m.id), m).catch(console.warn);
        }
      }

      setLastSyncedAt(new Date());
      return true;
    } catch (err) {
      console.error('Import error:', err);
      return false;
    }
  };

  // Firestore Synchronization Setup
  useEffect(() => {
    let unsubscribeProfile: (() => void) | undefined;
    let unsubscribeExpenses: (() => void) | undefined;
    let unsubscribeCash: (() => void) | undefined;
    let unsubscribeActivities: (() => void) | undefined;
    let unsubscribeMembers: (() => void) | undefined;
    let unsubscribeBudget: (() => void) | undefined;

    const setupFirestoreListeners = async () => {
      try {
        setIsSyncing(true);
        
        // 1. Profile Listener
        const profileRef = doc(db, 'organization', 'profile');
        unsubscribeProfile = onSnapshot(profileRef, (snap) => {
          if (snap.exists()) {
            setProfile(snap.data() as OrganizationProfile);
            setLastSyncedAt(new Date());
          } else {
            // Seed profile
            setDoc(profileRef, INITIAL_ORG_PROFILE).catch(console.error);
          }
        }, (err) => console.log('Firestore Profile sync info:', err.message));

        // 2. Budget Setting Listener
        const budgetRef = doc(db, 'settings', 'budget');
        unsubscribeBudget = onSnapshot(budgetRef, (snap) => {
          if (snap.exists()) {
            setBudget(snap.data() as BudgetSetting);
            setLastSyncedAt(new Date());
          } else {
            setDoc(budgetRef, INITIAL_BUDGET).catch(console.error);
          }
        }, (err) => console.log('Firestore Budget sync info:', err.message));

        // 3. Expenses Listener
        const expCol = collection(db, 'expenses');
        unsubscribeExpenses = onSnapshot(expCol, (snap) => {
          if (!snap.empty) {
            const list: ExpenseItem[] = [];
            snap.forEach((d) => list.push({ ...d.data(), id: d.id } as ExpenseItem));
            list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            setExpenses(list);
            setLastSyncedAt(new Date());
          } else {
            // Seed initial expenses if empty
            INITIAL_EXPENSES.forEach((exp) => {
              setDoc(doc(db, 'expenses', exp.id), exp).catch(console.error);
            });
          }
        }, (err) => console.log('Firestore Expenses sync info:', err.message));

        // 4. Cash Entries Listener
        const cashCol = collection(db, 'cash_entries');
        unsubscribeCash = onSnapshot(cashCol, (snap) => {
          if (!snap.empty) {
            const list: CashEntry[] = [];
            snap.forEach((d) => list.push({ ...d.data(), id: d.id } as CashEntry));
            list.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            setCashEntries(list);
            setLastSyncedAt(new Date());
          } else {
            INITIAL_CASH_ENTRIES.forEach((c) => {
              setDoc(doc(db, 'cash_entries', c.id), c).catch(console.error);
            });
          }
        }, (err) => console.log('Firestore Cash sync info:', err.message));

        // 5. Activities Listener
        const actCol = collection(db, 'activities');
        unsubscribeActivities = onSnapshot(actCol, (snap) => {
          if (!snap.empty) {
            const list: ActivityEvent[] = [];
            snap.forEach((d) => list.push({ ...d.data(), id: d.id } as ActivityEvent));
            list.sort((a, b) => new Date(b.targetDate).getTime() - new Date(a.targetDate).getTime());
            setActivities(list);
            setLastSyncedAt(new Date());
          } else {
            INITIAL_ACTIVITIES.forEach((act) => {
              setDoc(doc(db, 'activities', act.id), act).catch(console.error);
            });
          }
        }, (err) => console.log('Firestore Activities sync info:', err.message));

        // 6. Members Listener
        const memCol = collection(db, 'members');
        unsubscribeMembers = onSnapshot(memCol, (snap) => {
          if (!snap.empty) {
            const list: OrgMember[] = [];
            snap.forEach((d) => list.push({ ...d.data(), id: d.id } as OrgMember));
            list.sort((a, b) => a.orderIndex - b.orderIndex);
            setMembers(list);
            setLastSyncedAt(new Date());
          } else {
            INITIAL_MEMBERS.forEach((m) => {
              setDoc(doc(db, 'members', m.id), m).catch(console.error);
            });
          }
        }, (err) => console.log('Firestore Members sync info:', err.message));

      } catch (e) {
        console.warn('Firestore offline/fallback mode active:', e);
      } finally {
        setIsSyncing(false);
      }
    };

    setupFirestoreListeners();

    return () => {
      if (unsubscribeProfile) unsubscribeProfile();
      if (unsubscribeBudget) unsubscribeBudget();
      if (unsubscribeExpenses) unsubscribeExpenses();
      if (unsubscribeCash) unsubscribeCash();
      if (unsubscribeActivities) unsubscribeActivities();
      if (unsubscribeMembers) unsubscribeMembers();
    };
  }, []);

  // --- Computations ---
  const totalInitialBudget = budget.initialBudget || 0;
  
  const totalRealizedExpense = expenses.reduce((sum, item) => {
    return sum + (Number(item.amount) || 0);
  }, 0);

  const totalCashIn = cashEntries.reduce((sum, item) => {
    return item.type === 'masuk' ? sum + (Number(item.amount) || 0) : sum;
  }, 0);

  const totalCashOut = cashEntries.reduce((sum, item) => {
    return item.type === 'keluar' ? sum + (Number(item.amount) || 0) : sum;
  }, 0);

  const currentCashBalance = totalCashIn - totalCashOut;
  const remainingBudget = totalInitialBudget - totalRealizedExpense;
  const realizationPercentage = totalInitialBudget > 0 
    ? Math.min(100, Math.round((totalRealizedExpense / totalInitialBudget) * 1000) / 10)
    : 0;

  let budgetStatus: 'normal' | 'warning' | 'critical' | 'overbudget' = 'normal';
  if (totalRealizedExpense > totalInitialBudget) {
    budgetStatus = 'overbudget';
  } else if (realizationPercentage >= (budget.criticalThresholdPercent || 95)) {
    budgetStatus = 'critical';
  } else if (realizationPercentage >= (budget.warningThresholdPercent || 80)) {
    budgetStatus = 'warning';
  }

  // Expense by category mapping
  const expenseByCategory = expenses.reduce((acc, item) => {
    const cat = item.category || 'Lain-lain';
    acc[cat] = (acc[cat] || 0) + (Number(item.amount) || 0);
    return acc;
  }, {
    'Konsumsi': 0,
    'Perlengkapan & Logistik': 0,
    'Transportasi & Sewa': 0,
    'Publikasi & Dokumentasi': 0,
    'Hadiah & Doorprize': 0,
    'Honor & Juri': 0,
    'Kesekretariatan & ATK': 0,
    'Lain-lain': 0,
  } as Record<ExpenseCategory, number>);

  // Dynamic Notifications Generator (Threshold alerts, pending reviews, upcoming events)
  const notifications: NotificationItem[] = [];

  // 1. Budget Alert
  if (budgetStatus === 'overbudget') {
    notifications.push({
      id: 'notif-budget-over',
      type: 'danger',
      title: 'Anggaran Melebihi Batas (Overbudget)!',
      message: `Total pengeluaran (Rp ${totalRealizedExpense.toLocaleString('id-ID')}) telah melampaui total anggaran tahunan (Rp ${totalInitialBudget.toLocaleString('id-ID')}).`,
      timestamp: 'Real-time',
      read: readNotifications.includes('notif-budget-over'),
      linkTab: 'lpj',
    });
  } else if (budgetStatus === 'critical') {
    notifications.push({
      id: 'notif-budget-crit',
      type: 'danger',
      title: 'Peringatan Kritis: Anggaran > 95%',
      message: `Realisasi anggaran telah mencapai ${realizationPercentage}%. Sisa plafon anggaran hanya Rp ${remainingBudget.toLocaleString('id-ID')}.`,
      timestamp: 'Real-time',
      read: readNotifications.includes('notif-budget-crit'),
      linkTab: 'lpj',
    });
  } else if (budgetStatus === 'warning') {
    notifications.push({
      id: 'notif-budget-warn',
      type: 'warning',
      title: 'Peringatan: Anggaran Mendekati Batas (≥ 80%)',
      message: `Pengeluaran telah mencapai ${realizationPercentage}% dari target anggaran tahun berjalan Rp ${totalInitialBudget.toLocaleString('id-ID')}.`,
      timestamp: 'Real-time',
      read: readNotifications.includes('notif-budget-warn'),
      linkTab: 'lpj',
    });
  }

  // 2. Activities Alert
  activities.forEach((act) => {
    if (act.status === 'berjalan') {
      const actExpenses = expenses.filter(e => e.activityId === act.id);
      const spent = actExpenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
      if (act.allocatedBudget > 0 && spent >= act.allocatedBudget * 0.85) {
        const notifId = `notif-act-${act.id}`;
        notifications.push({
          id: notifId,
          type: spent > act.allocatedBudget ? 'danger' : 'warning',
          title: `Anggaran Kegiatan: ${act.title}`,
          message: `Pengeluaran kegiatan telah mencapai Rp ${spent.toLocaleString('id-ID')} (${Math.round((spent / act.allocatedBudget) * 100)}% dari alokasi Rp ${act.allocatedBudget.toLocaleString('id-ID')}).`,
          timestamp: act.targetDate,
          read: readNotifications.includes(notifId),
          linkTab: 'kegiatan',
        });
      }
    }
  });

  // 3. Info item
  notifications.push({
    id: 'notif-welcome',
    type: 'info',
    title: 'Sistem LPJ & Kas Karang Taruna Aktif',
    message: 'Data tersinkronisasi otomatis dengan Cloud Firestore dan siap diekspor ke PDF & Excel.',
    timestamp: 'Sistem',
    read: readNotifications.includes('notif-welcome'),
    linkTab: 'dashboard',
  });

  const markNotificationAsRead = (id: string) => {
    setReadNotifications((prev) => [...prev, id]);
  };

  const markAllNotificationsAsRead = () => {
    setReadNotifications(notifications.map((n) => n.id));
  };

  // --- CRUD Operations ---
  const addExpense = async (expenseData: Omit<ExpenseItem, 'id' | 'createdAt'>) => {
    const newId = `exp-${Date.now()}`;
    const newExpense: ExpenseItem = {
      ...expenseData,
      id: newId,
      createdAt: new Date().toISOString(),
    };

    // Update local immediately
    setExpenses((prev) => [newExpense, ...prev]);

    // Also automatically create corresponding Cash Out entry in BKU if approved
    if (newExpense.status === 'disetujui') {
      const newCashId = `cash-${Date.now()}`;
      const newCash: CashEntry = {
        id: newCashId,
        date: newExpense.date,
        type: 'keluar',
        category: `LPJ: ${newExpense.category}`,
        description: `${newExpense.description} (${newExpense.activityTitle || 'Operasional'})`,
        amount: newExpense.amount,
        recordedBy: newExpense.createdByName || 'Bendahara',
        refExpenseId: newId,
        refActivityId: newExpense.activityId,
        createdAt: new Date().toISOString(),
      };
      setCashEntries((prev) => [...prev, newCash]);
      try {
        await setDoc(doc(db, 'cash_entries', newCashId), newCash);
      } catch (err) {
        console.warn('Firestore cash sync fallback:', err);
      }
    }

    try {
      await setDoc(doc(db, 'expenses', newId), newExpense);
    } catch (err) {
      console.warn('Firestore expense sync fallback:', err);
    }
  };

  const updateExpense = async (id: string, updated: Partial<ExpenseItem>) => {
    setExpenses((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updated, updatedAt: new Date().toISOString() } : item))
    );
    try {
      const target = expenses.find((e) => e.id === id);
      if (target) {
        await setDoc(doc(db, 'expenses', id), { ...target, ...updated, updatedAt: new Date().toISOString() });
      }
    } catch (err) {
      console.warn('Firestore expense update error:', err);
    }
  };

  const deleteExpense = async (id: string) => {
    setExpenses((prev) => prev.filter((item) => item.id !== id));
    // Also delete linked cash entry if any
    setCashEntries((prev) => prev.filter((item) => item.refExpenseId !== id));
    try {
      await deleteDoc(doc(db, 'expenses', id));
    } catch (err) {
      console.warn('Firestore expense delete error:', err);
    }
  };

  const addCashEntry = async (entryData: Omit<CashEntry, 'id' | 'createdAt'>) => {
    const newId = `cash-${Date.now()}`;
    const newEntry: CashEntry = {
      ...entryData,
      id: newId,
      createdAt: new Date().toISOString(),
    };
    setCashEntries((prev) => [...prev, newEntry]);
    try {
      await setDoc(doc(db, 'cash_entries', newId), newEntry);
    } catch (err) {
      console.warn('Firestore cash add error:', err);
    }
  };

  const deleteCashEntry = async (id: string) => {
    setCashEntries((prev) => prev.filter((item) => item.id !== id));
    try {
      await deleteDoc(doc(db, 'cash_entries', id));
    } catch (err) {
      console.warn('Firestore cash delete error:', err);
    }
  };

  const addActivity = async (activityData: Omit<ActivityEvent, 'id' | 'createdAt'>) => {
    const newId = `act-${Date.now()}`;
    const newActivity: ActivityEvent = {
      ...activityData,
      id: newId,
      createdAt: new Date().toISOString(),
    };
    setActivities((prev) => [newActivity, ...prev]);
    try {
      await setDoc(doc(db, 'activities', newId), newActivity);
    } catch (err) {
      console.warn('Firestore activity add error:', err);
    }
  };

  const updateActivity = async (id: string, updated: Partial<ActivityEvent>) => {
    setActivities((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updated } : item))
    );
    try {
      const target = activities.find((a) => a.id === id);
      if (target) {
        await setDoc(doc(db, 'activities', id), { ...target, ...updated });
      }
    } catch (err) {
      console.warn('Firestore activity update error:', err);
    }
  };

  const deleteActivity = async (id: string) => {
    setActivities((prev) => prev.filter((item) => item.id !== id));
    try {
      await deleteDoc(doc(db, 'activities', id));
    } catch (err) {
      console.warn('Firestore activity delete error:', err);
    }
  };

  const updateParticipantStatus = async (
    activityId: string, 
    memberId: string, 
    status: 'hadir' | 'izin' | 'sakit' | 'alpa' | 'belum',
    note?: string
  ) => {
    setActivities((prev) =>
      prev.map((act) => {
        if (act.id !== activityId) return act;
        const exists = act.participants.some((p) => p.memberId === memberId);
        let newParticipants = [];
        if (exists) {
          newParticipants = act.participants.map((p) =>
            p.memberId === memberId ? { ...p, status, note: note ?? p.note } : p
          );
        } else {
          const mem = members.find((m) => m.id === memberId);
          newParticipants = [
            ...act.participants,
            {
              memberId,
              name: mem ? mem.name : 'Anggota',
              roleOrPosition: mem ? mem.position : 'Partisipan',
              status,
              note,
            },
          ];
        }
        return { ...act, participants: newParticipants };
      })
    );

    try {
      const target = activities.find((a) => a.id === activityId);
      if (target) {
        const mem = members.find((m) => m.id === memberId);
        const exists = target.participants.some((p) => p.memberId === memberId);
        const updatedParts = exists
          ? target.participants.map((p) => (p.memberId === memberId ? { ...p, status, note } : p))
          : [...target.participants, { memberId, name: mem?.name || 'Anggota', roleOrPosition: mem?.position || 'Partisipan', status, note }];
        await setDoc(doc(db, 'activities', activityId), { ...target, participants: updatedParts });
      }
    } catch (err) {
      console.warn('Firestore participant update error:', err);
    }
  };

  const addMember = async (memberData: Omit<OrgMember, 'id'>) => {
    const newId = `mem-${Date.now()}`;
    const newMember: OrgMember = {
      ...memberData,
      id: newId,
    };
    setMembers((prev) => [...prev, newMember]);
    try {
      await setDoc(doc(db, 'members', newId), newMember);
    } catch (err) {
      console.warn('Firestore member add error:', err);
    }
  };

  const updateMember = async (id: string, updated: Partial<OrgMember>) => {
    setMembers((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updated } : item))
    );
    try {
      const target = members.find((m) => m.id === id);
      if (target) {
        await setDoc(doc(db, 'members', id), { ...target, ...updated });
      }
    } catch (err) {
      console.warn('Firestore member update error:', err);
    }
  };

  const deleteMember = async (id: string) => {
    setMembers((prev) => prev.filter((item) => item.id !== id));
    try {
      await deleteDoc(doc(db, 'members', id));
    } catch (err) {
      console.warn('Firestore member delete error:', err);
    }
  };

  const updateOrgProfile = async (newProf: Partial<OrganizationProfile>) => {
    const updated = { ...profile, ...newProf };
    setProfile(updated);
    try {
      await setDoc(doc(db, 'organization', 'profile'), updated);
    } catch (err) {
      console.warn('Firestore profile update error:', err);
    }
  };

  const updateBudgetSetting = async (newBud: Partial<BudgetSetting>) => {
    const updated = { ...budget, ...newBud, lastUpdated: new Date().toISOString() };
    setBudget(updated);
    try {
      await setDoc(doc(db, 'settings', 'budget'), updated);
    } catch (err) {
      console.warn('Firestore budget update error:', err);
    }
  };

  const resetToInitialData = async () => {
    setProfile(INITIAL_ORG_PROFILE);
    setBudget(INITIAL_BUDGET);
    setExpenses(INITIAL_EXPENSES);
    setCashEntries(INITIAL_CASH_ENTRIES);
    setActivities(INITIAL_ACTIVITIES);
    setMembers(INITIAL_MEMBERS);
    setReadNotifications([]);
    
    try {
      await setDoc(doc(db, 'organization', 'profile'), INITIAL_ORG_PROFILE);
      await setDoc(doc(db, 'settings', 'budget'), INITIAL_BUDGET);
      // Clear and re-populate
      for (const exp of INITIAL_EXPENSES) {
        await setDoc(doc(db, 'expenses', exp.id), exp);
      }
      for (const c of INITIAL_CASH_ENTRIES) {
        await setDoc(doc(db, 'cash_entries', c.id), c);
      }
      for (const a of INITIAL_ACTIVITIES) {
        await setDoc(doc(db, 'activities', a.id), a);
      }
      for (const m of INITIAL_MEMBERS) {
        await setDoc(doc(db, 'members', m.id), m);
      }
    } catch (err) {
      console.warn('Reset error:', err);
    }
  };

  return (
    <DataContext.Provider
      value={{
        profile,
        budget,
        expenses,
        cashEntries,
        activities,
        members,
        notifications,
        isSyncing,
        lastSyncedAt,
        cloudConnected,
        totalInitialBudget,
        totalRealizedExpense,
        totalCashIn,
        totalCashOut,
        currentCashBalance,
        remainingBudget,
        realizationPercentage,
        budgetStatus,
        expenseByCategory,
        addExpense,
        updateExpense,
        deleteExpense,
        addCashEntry,
        deleteCashEntry,
        addActivity,
        updateActivity,
        deleteActivity,
        updateParticipantStatus,
        addMember,
        updateMember,
        deleteMember,
        updateOrgProfile,
        updateBudgetSetting,
        resetToInitialData,
        syncWithFirestore,
        exportBackupJson,
        importBackupJson,
        markNotificationAsRead,
        markAllNotificationsAsRead,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
