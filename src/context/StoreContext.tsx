import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback, useRef } from 'react';
import { 
  Product, 
  Order, 
  OrderStatus, 
  Seller, 
  UserProfile, 
  SiteSettings, 
  ThemeSettings, 
  FeatureToggles, 
  ContentBlock, 
  Announcement, 
  ContactMessage, 
  HomepageSection,
  PromoCampaign 
} from '../types';
import { db, auth } from '../firebase';
import {
  collection,
  onSnapshot,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  deleteField,
  getDoc,
  getDocs,
  query,
  where,
  Query,
  or,
  orderBy,
  limit,
  startAfter,
  documentId,
  writeBatch,
  QueryDocumentSnapshot,
} from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import { logSystemError, initGlobalErrorListeners } from '../services/loggingService';

const PRODUCTS_PAGE_SIZE = 12;

function cacheBoundedProducts(list: Product[]) {
  try {
    localStorage.setItem('solemate_cached_products', JSON.stringify(list.slice(0, PRODUCTS_PAGE_SIZE)));
  } catch {}
}

function mergeProductsById(existing: Product[], incoming: Product[]): Product[] {
  if (incoming.length === 0) return existing;
  const incomingMap = new Map(incoming.map(p => [p.id, p]));
  const seen = new Set<string>();
  const next: Product[] = [];

  for (const item of existing) {
    const updated = incomingMap.get(item.id);
    next.push(updated ?? item);
    seen.add(item.id);
  }
  for (const item of incoming) {
    if (!seen.has(item.id)) {
      next.push(item);
      seen.add(item.id);
    }
  }
  return next;
}

// Initialize global error listener once
if (typeof window !== 'undefined') {
  initGlobalErrorListeners();
}

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: any;
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  logSystemError('firebase', `Firestore ${operationType} on [${path}]: ${errInfo.error}`, errInfo, 'error').catch(() => {});
  throw new Error(JSON.stringify(errInfo));
}

function stripUndefined(obj: any) {
  const newObj = { ...obj };
  Object.keys(newObj).forEach(key => {
    if (newObj[key] === undefined) {
      delete newObj[key];
    }
  });
  return newObj;
}

function buildFirestoreUpdates(updates: Record<string, any>) {
  const out: Record<string, any> = {};
  Object.keys(updates).forEach(key => {
    if (updates[key] === undefined) {
      out[key] = deleteField();
    } else {
      out[key] = updates[key];
    }
  });
  return out;
}

interface StoreContextType {
  products: Product[];
  hasMoreProducts: boolean;
  loadingMoreProducts: boolean;
  allProductsLoaded: boolean;
  loadMoreProducts: () => Promise<number>;
  ensureAllProductsLoaded: () => Promise<void>;
  fetchProductById: (id: string) => Promise<Product | null>;
  addProduct: (p: Product) => Promise<void>;
  addProductsBatch: (products: Product[]) => Promise<void>;
  deleteProductsBatch: (productIds: string[]) => Promise<void>;
  updateProductsBatch: (updates: { id: string; changes: Partial<Product> }[]) => Promise<void>;
  updateProduct: (id: string, p: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  orders: Order[];
  addOrder: (o: Order) => Promise<void>;
  updateOrderStatus: (id: string, status: OrderStatus) => Promise<void>;
  sellers: Seller[];
  addSeller: (s: Seller) => Promise<void>;
  updateSeller: (id: string, s: Partial<Seller>) => Promise<void>;
  deleteSeller: (id: string) => Promise<void>;
  currentUser: User | null;
  userProfile: UserProfile | null;
  updateUserProfile: (profile: Partial<UserProfile>) => Promise<void>;
  isAdmin: boolean;
  authResolved: boolean;
  currentSellerId: string | null;
  unreadOrdersCount: number;
  markOrdersAsRead: () => void;
  loading: boolean;
  siteSettings: SiteSettings | null;
  updateSiteSettings: (settings: Partial<SiteSettings>) => Promise<void>;
  themeSettings: ThemeSettings | null;
  updateThemeSettings: (settings: Partial<ThemeSettings>) => Promise<void>;
  featureToggles: FeatureToggles | null;
  updateFeatureToggles: (toggles: Partial<FeatureToggles>) => Promise<void>;
  contentBlocks: ContentBlock[];
  addContentBlock: (block: ContentBlock) => Promise<void>;
  updateContentBlock: (id: string, block: Partial<ContentBlock>) => Promise<void>;
  deleteContentBlock: (id: string) => Promise<void>;
  announcements: Announcement[];
  addAnnouncement: (a: Announcement) => Promise<void>;
  updateAnnouncement: (id: string, a: Partial<Announcement>) => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;
  contactMessages: ContactMessage[];
  addContactMessage: (msg: ContactMessage) => Promise<void>;
  updateContactMessage: (id: string, updates: Partial<ContactMessage>) => Promise<void>;
  deleteContactMessage: (id: string) => Promise<void>;
  homepageSections: HomepageSection[];
  addHomepageSection: (section: HomepageSection) => Promise<void>;
  updateHomepageSection: (id: string, updates: Partial<HomepageSection>) => Promise<void>;
  deleteHomepageSection: (id: string) => Promise<void>;
  reorderHomepageSections: (sections: HomepageSection[]) => Promise<void>;
  promoCampaigns: PromoCampaign[];
  addPromoCampaign: (c: PromoCampaign) => Promise<void>;
  updatePromoCampaign: (id: string, c: Partial<PromoCampaign>) => Promise<void>;
  deletePromoCampaign: (id: string) => Promise<void>;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (val: boolean) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const cached = localStorage.getItem('solemate_cached_products');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed.slice(0, PRODUCTS_PAGE_SIZE);
      }
    } catch {}
    return [];
  });
  const [hasMoreProducts, setHasMoreProducts] = useState(true);
  const [loadingMoreProducts, setLoadingMoreProducts] = useState(false);
  const [allProductsLoaded, setAllProductsLoaded] = useState(false);
  const lastProductDocRef = useRef<QueryDocumentSnapshot | null>(null);
  const hasMoreProductsRef = useRef(true);
  const loadingMoreRef = useRef(false);
  const allProductsLoadedRef = useRef(false);
  const requestedPinnedIdsRef = useRef<Set<string>>(new Set());
  const productsRef = useRef<Product[]>(products);
  useEffect(() => {
    productsRef.current = products;
  }, [products]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [sellers, setSellers] = useState<Seller[]>(() => {
    try {
      const cached = localStorage.getItem('solemate_cached_sellers');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return [];
  });
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authResolved, setAuthResolved] = useState(false);
  const [currentSellerId, setCurrentSellerId] = useState<string | null>(null);
  const [unreadOrdersCount, setUnreadOrdersCount] = useState(0);
  const [loading, setLoading] = useState<boolean>(() => {
    // If cached products or sellers exist, start with loading=false for instant 0ms first paint
    try {
      return !localStorage.getItem('solemate_cached_products');
    } catch {
      return true;
    }
  });
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(() => {
    try {
      const cached = localStorage.getItem('solemate_cached_site_settings');
      if (cached) return JSON.parse(cached);
    } catch {}
    return null;
  });
  const [themeSettings, setThemeSettings] = useState<ThemeSettings | null>(() => {
    try {
      const cached = localStorage.getItem('solemate_cached_theme_settings');
      if (cached) return JSON.parse(cached);
    } catch {}
    return null;
  });
  const [featureToggles, setFeatureToggles] = useState<FeatureToggles | null>(() => {
    try {
      const cached = localStorage.getItem('solemate_cached_feature_toggles');
      if (cached) return JSON.parse(cached);
    } catch {}
    return null;
  });
  const [contentBlocks, setContentBlocks] = useState<ContentBlock[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    try {
      const cached = localStorage.getItem('solemate_cached_announcements');
      if (cached !== null) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [homepageSections, setHomepageSections] = useState<HomepageSection[]>(() => {
    try {
      const cached = localStorage.getItem('solemate_cached_homepage_sections');
      if (cached) return JSON.parse(cached);
    } catch {}
    return [];
  });
  const [promoCampaigns, setPromoCampaigns] = useState<PromoCampaign[]>(() => {
    try {
      const saved = localStorage.getItem('solemate_promo_campaigns');
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });
  const [lastReadTimestamp, setLastReadTimestamp] = useState<number>(() => {
    const saved = localStorage.getItem('lastReadOrders');
    if (saved) return parseInt(saved, 10);
    const now = Date.now();
    try { localStorage.setItem('lastReadOrders', now.toString()); } catch {}
    return now;
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setAuthResolved(false);
        const isDefaultAdmin = user.email === 'carlisat19@gmail.com';
        let resolvedAdmin = isDefaultAdmin;

        // Fetch user profile before marking auth resolved so orders query doesn't run twice
        try {
          const docRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data() as UserProfile;
            if (isDefaultAdmin && data.role !== 'admin') {
              const updatedProfile: UserProfile = {
                ...data,
                id: docSnap.id,
                role: 'admin'
              };
              await setDoc(docRef, updatedProfile, { merge: true });
              setUserProfile(updatedProfile);
            } else {
              if (data.role === 'admin') resolvedAdmin = true;
              setUserProfile({ id: docSnap.id, ...data } as UserProfile);
            }
          } else {
            // Create default profile
            const newProfile: UserProfile = {
              id: user.uid,
              email: user.email || '',
              displayName: user.displayName || '',
              role: isDefaultAdmin ? 'admin' : 'client'
            };
            await setDoc(docRef, newProfile);
            setUserProfile(newProfile);
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
        } finally {
          setCurrentUser(user);
          setIsAdmin(resolvedAdmin);
          setAuthResolved(true);
        }
      } else {
        setCurrentUser(null);
        setUserProfile(null);
        setIsAdmin(false);
        setCurrentSellerId(null);
        setAuthResolved(true);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadInitialProductBatch = async () => {
      try {
        const firstPageQuery = query(
          collection(db, 'products'),
          orderBy(documentId()),
          limit(PRODUCTS_PAGE_SIZE)
        );
        const snapshot = await getDocs(firstPageQuery);
        if (cancelled) return;

        const batch: Product[] = [];
        snapshot.forEach(docSnap => {
          batch.push({ id: docSnap.id, ...docSnap.data() } as Product);
        });

        const lastDoc = snapshot.docs[snapshot.docs.length - 1] ?? null;
        lastProductDocRef.current = lastDoc;

        const moreAvailable = snapshot.docs.length === PRODUCTS_PAGE_SIZE;
        hasMoreProductsRef.current = moreAvailable;
        setHasMoreProducts(moreAvailable);
        if (!moreAvailable) {
          allProductsLoadedRef.current = true;
          setAllProductsLoaded(true);
        }

        // Preserve any pinned/individually fetched products already resolved while refreshing first page
        setProducts(prev => {
          const batchIds = new Set(batch.map(p => p.id));
          const extraPinned = prev.filter(p => !batchIds.has(p.id) && requestedPinnedIdsRef.current.has(p.id));
          const merged = [...batch, ...extraPinned];
          cacheBoundedProducts(merged);
          return merged;
        });
      } catch (error) {
        if (!cancelled) {
          handleFirestoreError(error, OperationType.LIST, 'products');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadInitialProductBatch();

    const unsubSellers = onSnapshot(collection(db, 'sellers'), (snapshot) => {
      const slrs: Seller[] = [];
      snapshot.forEach(doc => slrs.push({ id: doc.id, ...doc.data() } as Seller));
      setSellers(slrs);
      try { localStorage.setItem('solemate_cached_sellers', JSON.stringify(slrs)); } catch {}
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'sellers');
    });

    const unsubSite = onSnapshot(doc(db, 'settings', 'site'), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data() as SiteSettings;
        setSiteSettings(data);
        try { localStorage.setItem('solemate_cached_site_settings', JSON.stringify(data)); } catch {}
      }
    }, (error) => {
      console.warn('Silent fallback for site settings subscription:', error.message);
    });

    const unsubTheme = onSnapshot(doc(db, 'settings', 'theme'), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data() as ThemeSettings;
        setThemeSettings(data);
        try { localStorage.setItem('solemate_cached_theme_settings', JSON.stringify(data)); } catch {}
      }
    }, (error) => {
      console.warn('Silent fallback for theme settings subscription:', error.message);
    });

    const unsubFeatures = onSnapshot(doc(db, 'settings', 'features'), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data() as FeatureToggles;
        setFeatureToggles(data);
        try { localStorage.setItem('solemate_cached_feature_toggles', JSON.stringify(data)); } catch {}
      }
    }, (error) => {
      console.warn('Silent fallback for feature toggles subscription:', error.message);
    });

    const unsubContent = onSnapshot(collection(db, 'content_blocks'), (snapshot) => {
      const blocks: ContentBlock[] = [];
      snapshot.forEach(doc => blocks.push({ id: doc.id, ...doc.data() } as ContentBlock));
      setContentBlocks(blocks);
    }, (error) => {
      console.warn('Silent fallback for content blocks subscription:', error.message);
    });

    const unsubAnnouncements = onSnapshot(collection(db, 'announcements'), (snapshot) => {
      const anns: Announcement[] = [];
      snapshot.forEach(doc => anns.push({ id: doc.id, ...doc.data() } as Announcement));
      setAnnouncements(anns);
      try { localStorage.setItem('solemate_cached_announcements', JSON.stringify(anns)); } catch {}
    }, (error) => {
      console.warn('Silent fallback for announcements subscription:', error.message);
    });

    const unsubHomepage = onSnapshot(query(collection(db, 'homepage_sections'), orderBy('order', 'asc')), (snapshot) => {
      const sections: HomepageSection[] = [];
      snapshot.forEach(doc => sections.push({ id: doc.id, ...doc.data() } as HomepageSection));
      setHomepageSections(sections);
      try { localStorage.setItem('solemate_cached_homepage_sections', JSON.stringify(sections)); } catch {}
    }, (error) => {
      console.warn('Silent fallback for homepage sections subscription:', error.message);
    });

    const unsubPromos = onSnapshot(collection(db, 'promo_campaigns'), (snapshot) => {
      const list: PromoCampaign[] = [];
      snapshot.forEach(docSnap => list.push({ id: docSnap.id, ...docSnap.data() } as PromoCampaign));
      list.sort((a, b) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return timeB - timeA;
      });
      setPromoCampaigns(list);
      try {
        localStorage.setItem('solemate_promo_campaigns', JSON.stringify(list));
      } catch {}
    }, (error) => {
      console.warn('Silent fallback for promo_campaigns subscription:', error.message);
    });

    return () => {
      cancelled = true;
      unsubSellers();
      unsubSite();
      unsubTheme();
      unsubFeatures();
      unsubContent();
      unsubAnnouncements();
      unsubHomepage();
      unsubPromos();
    };
  }, []);

  // Targeted fetch for admin-pinned featuredProductIds not yet in loaded page
  useEffect(() => {
    const pinnedIds = siteSettings?.featuredProductIds;
    if (!pinnedIds || pinnedIds.length === 0) return;

    const loadedIds = new Set(productsRef.current.map(p => p.id));
    const missingIds = pinnedIds.filter(id => !loadedIds.has(id) && !requestedPinnedIdsRef.current.has(id));
    if (missingIds.length === 0) return;

    missingIds.forEach(id => requestedPinnedIdsRef.current.add(id));

    let cancelled = false;
    const fetchMissingPinned = async () => {
      try {
        const fetched: Product[] = [];
        for (let i = 0; i < missingIds.length; i += 10) {
          const chunk = missingIds.slice(i, i + 10);
          const q = query(collection(db, 'products'), where(documentId(), 'in', chunk));
          const snap = await getDocs(q);
          snap.forEach(docSnap => {
            fetched.push({ id: docSnap.id, ...docSnap.data() } as Product);
          });
        }
        if (!cancelled && fetched.length > 0) {
          setProducts(prev => {
            const merged = mergeProductsById(prev, fetched);
            cacheBoundedProducts(merged);
            return merged;
          });
        }
      } catch (error) {
        console.warn('Could not fetch pinned landing products:', error);
      }
    };

    void fetchMissingPinned();
    return () => {
      cancelled = true;
    };
  }, [siteSettings?.featuredProductIds]);

  const loadMoreProducts = useCallback(async (): Promise<number> => {
    if (loadingMoreRef.current || !hasMoreProductsRef.current) return 0;

    loadingMoreRef.current = true;
    setLoadingMoreProducts(true);
    try {
      const q = lastProductDocRef.current
        ? query(
            collection(db, 'products'),
            orderBy(documentId()),
            startAfter(lastProductDocRef.current),
            limit(PRODUCTS_PAGE_SIZE)
          )
        : query(
            collection(db, 'products'),
            orderBy(documentId()),
            limit(PRODUCTS_PAGE_SIZE)
          );

      const snapshot = await getDocs(q);
      const batch: Product[] = [];
      snapshot.forEach(docSnap => {
        batch.push({ id: docSnap.id, ...docSnap.data() } as Product);
      });

      if (snapshot.docs.length > 0) {
        lastProductDocRef.current = snapshot.docs[snapshot.docs.length - 1];
      }

      const moreAvailable = snapshot.docs.length === PRODUCTS_PAGE_SIZE;
      hasMoreProductsRef.current = moreAvailable;
      setHasMoreProducts(moreAvailable);
      if (!moreAvailable) {
        allProductsLoadedRef.current = true;
        setAllProductsLoaded(true);
      }

      if (batch.length > 0) {
        setProducts(prev => mergeProductsById(prev, batch));
      }
      return batch.length;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'products_page');
      return 0;
    } finally {
      loadingMoreRef.current = false;
      setLoadingMoreProducts(false);
    }
  }, []);

  const ensureAllProductsLoaded = useCallback(async (): Promise<void> => {
    if (allProductsLoadedRef.current || !hasMoreProductsRef.current) return;
    if (loadingMoreRef.current) return;

    loadingMoreRef.current = true;
    setLoadingMoreProducts(true);
    try {
      const accumulated: Product[] = [];
      let cursor = lastProductDocRef.current;
      let more: boolean = hasMoreProductsRef.current;

      while (more) {
        const q = cursor
          ? query(
              collection(db, 'products'),
              orderBy(documentId()),
              startAfter(cursor),
              limit(50)
            )
          : query(
              collection(db, 'products'),
              orderBy(documentId()),
              limit(50)
            );
        const snap = await getDocs(q);
        snap.forEach(docSnap => {
          accumulated.push({ id: docSnap.id, ...docSnap.data() } as Product);
        });
        if (snap.docs.length > 0) {
          cursor = snap.docs[snap.docs.length - 1];
          lastProductDocRef.current = cursor;
        }
        more = snap.docs.length === 50;
      }

      hasMoreProductsRef.current = false;
      setHasMoreProducts(false);
      allProductsLoadedRef.current = true;
      setAllProductsLoaded(true);

      if (accumulated.length > 0) {
        setProducts(prev => mergeProductsById(prev, accumulated));
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'products_all');
    } finally {
      loadingMoreRef.current = false;
      setLoadingMoreProducts(false);
    }
  }, []);

  const fetchProductById = useCallback(async (id: string): Promise<Product | null> => {
    const existing = productsRef.current.find(p => p.id === id);
    if (existing) return existing;

    try {
      const snap = await getDoc(doc(db, 'products', id));
      if (!snap.exists()) return null;
      const fetched = { id: snap.id, ...snap.data() } as Product;
      requestedPinnedIdsRef.current.add(fetched.id);
      setProducts(prev => mergeProductsById(prev, [fetched]));
      return fetched;
    } catch (error) {
      console.warn(`Failed to fetch product ${id}:`, error);
      return null;
    }
  }, []);

  useEffect(() => {
    if (!currentUser?.email) {
      setCurrentSellerId(null);
      return;
    }
    const seller = sellers.find(s => s.email.toLowerCase() === currentUser.email?.toLowerCase());
    setCurrentSellerId(seller ? seller.id : null);
  }, [sellers, currentUser]);

  useEffect(() => {
    if (!isAdmin) {
      setContactMessages([]);
      return;
    }

    const unsubMessages = onSnapshot(collection(db, 'contact_messages'), (snapshot) => {
      const msgs: ContactMessage[] = [];
      snapshot.forEach(doc => msgs.push({ id: doc.id, ...doc.data() } as ContactMessage));
      msgs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setContactMessages(msgs);
    }, (error) => {
      console.warn('Silent fallback for contact_messages subscription error:', error);
    });

    return () => {
      unsubMessages();
    };
  }, [currentUser, isAdmin]);

  useEffect(() => {
    if (!authResolved) return;

    if (!currentUser) {
      setOrders([]);
      setUnreadOrdersCount(0);
      return;
    }

    let q: Query;
    if (isAdmin) {
      q = collection(db, 'orders');
    } else {
      // For non-admins, we show orders where they are either the customer or a seller
      q = query(
        collection(db, 'orders'), 
        or(
          where('userId', '==', currentUser.uid),
          where('sellerIds', 'array-contains', currentUser.uid)
        )
      );
    }

    const unsubOrders = onSnapshot(q, (snapshot) => {
      const ords: Order[] = [];
      snapshot.forEach(doc => ords.push({ id: doc.id, ...doc.data() } as Order));
      // Sort by date descending locally
      ords.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setOrders(ords);

      // Calculate unread orders for sellers
      if (currentSellerId) {
        const unread = ords.filter(o => 
          o.sellerIds?.includes(currentSellerId) && 
          new Date(o.date).getTime() > lastReadTimestamp
        ).length;
        setUnreadOrdersCount(unread);
      }
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'orders'));

    return () => unsubOrders();
  }, [authResolved, currentUser, isAdmin, currentSellerId, lastReadTimestamp]);

  const markOrdersAsRead = useCallback(() => {
    const now = Date.now();
    setLastReadTimestamp(now);
    localStorage.setItem('lastReadOrders', now.toString());
    setUnreadOrdersCount(0);
  }, []);

  const updateSiteSettings = useCallback(async (updates: Partial<SiteSettings>) => {
    try {
      await setDoc(doc(db, 'settings', 'site'), updates, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'settings/site');
    }
  }, []);

  const updateThemeSettings = useCallback(async (updates: Partial<ThemeSettings>) => {
    try {
      await setDoc(doc(db, 'settings', 'theme'), updates, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'settings/theme');
    }
  }, []);

  const updateFeatureToggles = useCallback(async (updates: Partial<FeatureToggles>) => {
    try {
      await setDoc(doc(db, 'settings', 'features'), updates, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'settings/features');
    }
  }, []);

  const addContentBlock = useCallback(async (block: ContentBlock) => {
    try {
      await setDoc(doc(db, 'content_blocks', block.id), stripUndefined(block));
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `content_blocks/${block.id}`);
    }
  }, []);

  const updateContentBlock = useCallback(async (id: string, updates: Partial<ContentBlock>) => {
    try {
      await setDoc(doc(db, 'content_blocks', id), buildFirestoreUpdates(updates), { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `content_blocks/${id}`);
    }
  }, []);

  const deleteContentBlock = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'content_blocks', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `content_blocks/${id}`);
    }
  }, []);

  const addAnnouncement = useCallback(async (a: Announcement) => {
    const clean = stripUndefined(a);
    try {
      await setDoc(doc(db, 'announcements', clean.id), clean);
      setAnnouncements(prev => {
        const updated = [clean, ...prev.filter(item => item.id !== clean.id)];
        try { localStorage.setItem('solemate_cached_announcements', JSON.stringify(updated)); } catch {}
        return updated;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `announcements/${clean.id}`);
    }
  }, []);

  const updateAnnouncement = useCallback(async (id: string, updates: Partial<Announcement>) => {
    const cleanUpdates = stripUndefined(updates);
    const firestoreUpdates = buildFirestoreUpdates(updates);
    try {
      await setDoc(doc(db, 'announcements', id), firestoreUpdates, { merge: true });
      setAnnouncements(prev => {
        const updated = prev.map(item => {
          if (item.id !== id) return item;
          const next: any = { ...item, ...cleanUpdates };
          Object.keys(updates).forEach(k => {
            if ((updates as any)[k] === undefined) delete next[k];
          });
          return next;
        });
        try { localStorage.setItem('solemate_cached_announcements', JSON.stringify(updated)); } catch {}
        return updated;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `announcements/${id}`);
    }
  }, []);

  const deleteAnnouncement = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'announcements', id));
      setAnnouncements(prev => {
        const updated = prev.filter(item => item.id !== id);
        try { localStorage.setItem('solemate_cached_announcements', JSON.stringify(updated)); } catch {}
        return updated;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `announcements/${id}`);
    }
  }, []);

  const addContactMessage = useCallback(async (msg: ContactMessage) => {
    try {
      await setDoc(doc(db, 'contact_messages', msg.id), stripUndefined(msg));
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `contact_messages/${msg.id}`);
    }
  }, []);

  const updateContactMessage = useCallback(async (id: string, updates: Partial<ContactMessage>) => {
    try {
      await setDoc(doc(db, 'contact_messages', id), buildFirestoreUpdates(updates), { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `contact_messages/${id}`);
    }
  }, []);

  const deleteContactMessage = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'contact_messages', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `contact_messages/${id}`);
    }
  }, []);

  const addHomepageSection = useCallback(async (section: HomepageSection) => {
    try {
      await setDoc(doc(db, 'homepage_sections', section.id), stripUndefined(section));
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `homepage_sections/${section.id}`);
    }
  }, []);

  const updateHomepageSection = useCallback(async (id: string, updates: Partial<HomepageSection>) => {
    try {
      await setDoc(doc(db, 'homepage_sections', id), buildFirestoreUpdates(updates), { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `homepage_sections/${id}`);
    }
  }, []);

  const deleteHomepageSection = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'homepage_sections', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `homepage_sections/${id}`);
    }
  }, []);

  const reorderHomepageSections = useCallback(async (sections: HomepageSection[]) => {
    try {
      const batch = writeBatch(db);
      sections.forEach((section, index) => {
        batch.update(doc(db, 'homepage_sections', section.id), { order: index });
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'homepage_sections_reorder');
    }
  }, []);

  const addProduct = useCallback(async (p: Product) => {
    const clean = stripUndefined(p) as Product;
    try {
      await setDoc(doc(db, 'products', p.id), clean);
      setProducts(prev => {
        const next = [clean, ...prev.filter(item => item.id !== clean.id)];
        cacheBoundedProducts(next);
        return next;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `products/${p.id}`);
    }
  }, []);

  const addProductsBatch = useCallback(async (newProds: Product[]) => {
    try {
      const CHUNK_SIZE = 250;
      for (let i = 0; i < newProds.length; i += CHUNK_SIZE) {
        const slice = newProds.slice(i, i + CHUNK_SIZE);
        const batch = writeBatch(db);
        slice.forEach(p => {
          batch.set(doc(db, 'products', p.id), stripUndefined(p));
        });
        await batch.commit();
      }
      setProducts(prev => {
        const next = mergeProductsById(newProds, prev);
        cacheBoundedProducts(next);
        return next;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products_batch');
    }
  }, []);

  const deleteProductsBatch = useCallback(async (productIds: string[]) => {
    try {
      const CHUNK_SIZE = 250;
      for (let i = 0; i < productIds.length; i += CHUNK_SIZE) {
        const slice = productIds.slice(i, i + CHUNK_SIZE);
        const batch = writeBatch(db);
        slice.forEach(id => {
          batch.delete(doc(db, 'products', id));
        });
        await batch.commit();
      }
      const idSet = new Set(productIds);
      setProducts(prev => {
        const next = prev.filter(p => !idSet.has(p.id));
        cacheBoundedProducts(next);
        return next;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'products_batch_delete');
    }
  }, []);

  const updateProductsBatch = useCallback(async (updates: { id: string; changes: Partial<Product> }[]) => {
    try {
      const CHUNK_SIZE = 250;
      for (let i = 0; i < updates.length; i += CHUNK_SIZE) {
        const slice = updates.slice(i, i + CHUNK_SIZE);
        const batch = writeBatch(db);
        slice.forEach(u => {
          batch.update(doc(db, 'products', u.id), stripUndefined(u.changes));
        });
        await batch.commit();
      }
      const changeMap = new Map(updates.map(u => [u.id, stripUndefined(u.changes)]));
      setProducts(prev => {
        const next = prev.map(p => (changeMap.has(p.id) ? { ...p, ...changeMap.get(p.id) } : p));
        cacheBoundedProducts(next);
        return next;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'products_batch_update');
    }
  }, []);
  
  const updateProduct = useCallback(async (id: string, updates: Partial<Product>) => {
    const clean = stripUndefined(updates);
    try {
      await updateDoc(doc(db, 'products', id), clean);
      setProducts(prev => {
        const next = prev.map(p => (p.id === id ? { ...p, ...clean } : p));
        cacheBoundedProducts(next);
        return next;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `products/${id}`);
    }
  }, []);
    
  const deleteProduct = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'products', id));
      setProducts(prev => {
        const next = prev.filter(p => p.id !== id);
        cacheBoundedProducts(next);
        return next;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
    }
  }, []);

  const addOrder = useCallback(async (o: Order) => {
    try {
      // Extract unique seller IDs from items
      const sellerIds = Array.from(new Set(o.items.map(item => item.sellerId).filter(Boolean)));
      
      // Strip any fields that may fail Firestore validation due to strict rules
      const { subtotal, discount, couponCode, vatAmount, ...safeOrder } = o;
      
      const orderWithSellers = { ...safeOrder, sellerIds };
      await setDoc(doc(db, 'orders', o.id), stripUndefined(orderWithSellers));
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `orders/${o.id}`);
    }
  }, []);
  
  const updateOrderStatus = useCallback(async (id: string, status: OrderStatus) => {
    try {
      await updateDoc(doc(db, 'orders', id), { status });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${id}`);
    }
  }, []);

  const addSeller = useCallback(async (s: Seller) => {
    try {
      await setDoc(doc(db, 'sellers', s.id), s);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `sellers/${s.id}`);
    }
  }, []);
  
  const updateSeller = useCallback(async (id: string, updates: Partial<Seller>) => {
    try {
      await updateDoc(doc(db, 'sellers', id), updates);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `sellers/${id}`);
    }
  }, []);
    
  const deleteSeller = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'sellers', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `sellers/${id}`);
    }
  }, []);

  const updateUserProfile = useCallback(async (profile: Partial<UserProfile>) => {
    if (!currentUser) return;
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), profile);
      setUserProfile(prev => prev ? { ...prev, ...profile } : null);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${currentUser.uid}`);
    }
  }, [currentUser]);

  const addPromoCampaign = useCallback(async (c: PromoCampaign) => {
    const clean = stripUndefined(c);
    try {
      await setDoc(doc(db, 'promo_campaigns', clean.id), clean);
      setPromoCampaigns(prev => {
        const updated = [clean, ...prev.filter(p => p.id !== clean.id)];
        try { localStorage.setItem('solemate_promo_campaigns', JSON.stringify(updated)); } catch {}
        return updated;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `promo_campaigns/${clean.id}`);
    }
  }, []);

  const updatePromoCampaign = useCallback(async (id: string, updates: Partial<PromoCampaign>) => {
    const cleanUpdates = stripUndefined(updates);
    const firestoreUpdates = buildFirestoreUpdates(updates);
    try {
      await setDoc(doc(db, 'promo_campaigns', id), firestoreUpdates, { merge: true });
      setPromoCampaigns(prev => {
        const updated = prev.map(p => {
          if (p.id !== id) return p;
          const next: any = { ...p, ...cleanUpdates };
          Object.keys(updates).forEach(k => {
            if ((updates as any)[k] === undefined) delete next[k];
          });
          return next;
        });
        try { localStorage.setItem('solemate_promo_campaigns', JSON.stringify(updated)); } catch {}
        return updated;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `promo_campaigns/${id}`);
    }
  }, []);

  const deletePromoCampaign = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'promo_campaigns', id));
      setPromoCampaigns(prev => {
        const updated = prev.filter(p => p.id !== id);
        try { localStorage.setItem('solemate_promo_campaigns', JSON.stringify(updated)); } catch {}
        return updated;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `promo_campaigns/${id}`);
    }
  }, []);

  return (
    <StoreContext.Provider value={{ 
      products,
      hasMoreProducts,
      loadingMoreProducts,
      allProductsLoaded,
      loadMoreProducts,
      ensureAllProductsLoaded,
      fetchProductById,
      addProduct, addProductsBatch, deleteProductsBatch, updateProductsBatch, updateProduct, deleteProduct, 
      orders, addOrder, updateOrderStatus,
      sellers, addSeller, updateSeller, deleteSeller,
      currentUser, userProfile, updateUserProfile, isAdmin, authResolved, currentSellerId,
      unreadOrdersCount, markOrdersAsRead,
      loading,
      siteSettings, updateSiteSettings,
      themeSettings, updateThemeSettings,
      featureToggles, updateFeatureToggles,
      contentBlocks, addContentBlock, updateContentBlock, deleteContentBlock,
      announcements, addAnnouncement, updateAnnouncement, deleteAnnouncement,
      contactMessages, addContactMessage, updateContactMessage, deleteContactMessage,
      homepageSections, addHomepageSection, updateHomepageSection, deleteHomepageSection, reorderHomepageSections,
      promoCampaigns, addPromoCampaign, updatePromoCampaign, deletePromoCampaign,
      isAuthModalOpen, setIsAuthModalOpen
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}
